"use strict";
// dB relative to a normal edge. One budget shared by both game pages.
const mix=(()=>{
 const ring=.172, silence=.45;
 const db={edge:0,heavy:3,boom:4,hit:2,saya:0,pop:-1,shatter:-2,draw:-2,kamae:-3,crack:-5,button:-10,music:-14,air:-20,zuba:0};
 const synthDb={spot:-6,sen:-3,normal:-2,hard:-2,dash:-1,practice:-1,setsuna:0,home:0};
 const trim={home:-3,practice:-9,hard:-2,setsuna:-4,dash:-1,normal:0,sen:0,spot:0};
 const gain=d=>10**(d/20);
 let wet,amount,ctx,out,mode="home",stage="",phase="",result=false,old=false,epoch=0,edge=null,boot=false;
 let manifest,voices=[],lastChop=-1,spacing=0;
 const banks=new Map(),loads=new Map(),last=new Map();

 const current=k=>old&&["edge","saya","shatter"].includes(k)?"old_"+k:k;
 const primers=new Map();
 function prime(name){
   const url="./public/audio/"+name;
   if(!primers.has(name))primers.set(name,fetch(url).then(r=>r.ok?r.arrayBuffer():null).catch(()=>null));
   return primers.get(name)
 }
 if(document.getElementById("menu")&&!document.getElementById("dashShare")){
   manifest=fetch("./public/audio/index.json").then(r=>r.json()).catch(()=>{manifest=null;return {}});
   manifest.then(list=>{for(const key of ["edge","saya"])for(const name of list[current(key)]||[])prime(name)})
 }
 function load(keys){
   if(!ctx)return;
   const c=ctx;
   manifest??=fetch("./public/audio/index.json").then(r=>r.json()).catch(()=>{manifest=null;return {}});
   return manifest.then(list=>Promise.all(keys.map(k=>{
     if(c!==ctx)return;
     const name=current(k);
     if(!loads.has(name)){
       const files=list[name]||[];
       const bank=[];banks.set(name,bank);
       loads.set(name,Promise.all(files.map(async f=>{
         try{
           const data=await prime(f);primers.delete(f);if(!data)return;
           const buf=await c.decodeAudioData(data.slice(0));
           // Match the loudest 50 ms instead of normalizing long quiet tails.
           let power=0,peak=0;
           const x=buf.getChannelData(0),n=Math.round(buf.sampleRate*.05);
           for(let i=0;i<x.length;i++){
             power+=x[i]*x[i]-(i<n?0:x[i-n]*x[i-n]);peak=Math.max(peak,power)
           }
           bank.push({buf,g:Math.min(3,.153/Math.sqrt(peak/n))})
         }catch{}
       })).then(()=>{if(!bank.length&&ctx===c)loads.delete(name)}))
     }
     return loads.get(name)
   })))
 }
 function preload(m){
   return load(m==="home"?["edge","saya","shatter","crack"]:["edge","saya","draw","kamae","hit","crack","shatter","boom","heavy","zuba","pop",...(m==="practice"?["tv","speaker","car"]:[])])
 }
 function stop(v){
   try{v.node.disconnect();v.node.stop()}catch{}
   voices=voices.filter(x=>x!==v)
 }
 function flush(){
   for(const v of voices)stop(v);
   edge=null;for(const entry of last.values())entry.t=-10
 }
 function track(node,level=1,key="fx",cut=false){
   if(!ctx)return;
   const v={node,level,key,cut,t:ctx.currentTime};
   const remove=list=>{
     const value=a=>a.level/(1+Math.max(0,ctx.currentTime-a.t)*6);
     const victim=list.reduce((a,b)=>value(a)<=value(b)?a:b);
     stop(victim)
   };
   const cuts=voices.filter(x=>x.cut);
   if(cut&&cuts.length>=4)remove(cuts);
   if(voices.length>=(mode==="practice"?10:11))remove(voices);
   voices.push(v);
   node.addEventListener("ended",()=>{voices=voices.filter(a=>a!==v)},{once:true})
 }
 function attach(c,o){
   if(c===ctx)return;
   flush();ctx=c;out=o;loads.clear();banks.clear();preload(mode)
 }
 function enter(m,id=""){
   flush();if(wet){wet.gain.cancelScheduledValues(ctx.currentTime);wet.gain.setValueAtTime(0,ctx.currentTime);wet.gain.setTargetAtTime(amount,ctx.currentTime+.18,.03)}epoch++;mode=m;stage=id;phase="";result=false;lastChop=-1;spacing=0;
   arcadeMusic.shape();preload(m)
 }
 function play(key,rate=1,level=1,delay=0){
   if(!ctx||document.hidden)return false;
   if(phase==="wait")return true;
   if(old&&!["edge","saya","shatter","car","tv","speaker"].includes(key))return false;
   if(phase==="beat"&&key!=="saya")return true;
   const name=current(key),bank=banks.get(name);
   if(!bank?.length)return false;
   const time=ctx.currentTime,cut=key==="edge"||key==="heavy";
   if(cut&&edge&&time-edge.t<.035&&voices.some(v=>v.node===edge.src)){
     if(key==="heavy"&&edge.key!=="heavy")stop(voices.find(v=>v.node===edge.src));
     else{
       edge.src.playbackRate.setTargetAtTime(edge.rate*.92,time,.006);
       edge.amp.gain.setTargetAtTime(edge.level*1.17,time,.006);return true
     }
   }
   const prev=last.get(name);
   if(!cut&&prev&&time-prev.t<(key==="pop"?.014:.045))return true;
   const choices=bank.length===1?bank:bank.filter(b=>b!==prev?.item);
   const item=choices[Math.floor(Math.random()*choices.length)];
   last.set(name,{t:time,item});
   const src=ctx.createBufferSource(),amp=ctx.createGain();
   src.buffer=item.buf;
   rate*=.97+.06*Math.random();
   src.playbackRate.value=rate;
   level*=gain(db[key]??0)*item.g*(phase==="cut"&&cut?.5:1);
   amp.gain.value=level;
   src.connect(amp).connect(out);
   track(src,["kamae","hit","saya","boom","zuba"].includes(key)?10:Math.max(.35,level),key,cut);
   if(cut)edge={src,amp,key,rate,level,t:time};
   if(["hit","heavy","boom"].includes(key))arcadeMusic.duck();
   if(key==="saya"&&phase==="beat"){
     amp.gain.setValueAtTime(level,time+.104);amp.gain.exponentialRampToValueAtTime(.0001,time+ring);
     src.start(time,0,.18)
   }else src.start(time+delay);
   return true
 }
 function start(key){
   if(old||!ctx)return;
   const mark=epoch;
   if(!play(key))load([key]).then(()=>{if(epoch===mark&&!phase)play(key)})
 }
 function setPhase(p){
   if(phase===p)return;
   phase=p;
   if(wet){wet.gain.cancelScheduledValues(ctx.currentTime);wet.gain.value=p==='beat'||p==='wait'?0:amount}
   if(p==="beat"||p==="wait")flush();
   arcadeMusic.shape()
 }
 let drum,verdict;
 function taiko(){
   if(!ctx||document.hidden)return;
   if(mode==="normal"||mode==="hard"){
     // Short pickup, then a broad low drum with a much longer membrane decay.
     const sr=ctx.sampleRate;
     if(!verdict||verdict.sampleRate!==sr){
       verdict=ctx.createBuffer(1,Math.ceil(sr*2.2),sr);
       const wave=verdict.getChannelData(0);
       for(const [at,gain,base,decay] of [[0,.48,99,15],[.205,1,62,2.65]]){
         let wood=0;
         for(let j=Math.round(at*sr);j<wave.length;j++){
           const t=j/sr-at,phase=2*Math.PI*base*(t+.009*(1-Math.exp(-45*t)));
           wood+=.22*(Math.random()*2-1-wood);
           const body=.64*Math.sin(phase)+.43*Math.sin(phase*1.57)*Math.exp(-1.5*t)
             +.31*Math.sin(phase*2.39)*Math.exp(-2.2*t)+.22*Math.sin(phase*3.28)*Math.exp(-4*t);
           wave[j]+=gain*Math.min(1,t*800)*Math.exp(-decay*t)*(body+wood*1.24*Math.exp(-43*t)+.26*Math.sin(phase*5.6)*Math.exp(-22*t))
         }
       }
       let peak=.001;for(const x of wave)peak=Math.max(peak,Math.abs(x));
       for(let i=0;i<wave.length;i++)wave[i]*=.92/peak
     }
     const beat=ctx.createBufferSource();beat.buffer=verdict;beat.connect(out);
     track(beat,10,"drum");arcadeMusic.duck();beat.start(ctx.currentTime+.065);return
   }
   // Two bachi strikes on one skin, with inharmonic body resonances.
   if(!drum||drum.sampleRate!==ctx.sampleRate){
     const sr=ctx.sampleRate;
     drum=ctx.createBuffer(1,Math.floor(sr*1.52),sr);
     const x=drum.getChannelData(0);
     for(const [offset,amp,pitch] of [[0,.71,1.16],[.188,1,.95]]){
       let last=0;
       for(let j=0;j<x.length-offset*sr-1;j++){
         const t=j/sr,u=6.283185*pitch*(t+.0085*(1-Math.exp(-t*48)));
         const noise=(Math.random()*2-1);last+=(noise-last)*.29;
         const v=.57*Math.sin(72*u)*Math.exp(-4.9*t)+.33*Math.sin(116*u)*Math.exp(-6*t)
           +.24*Math.sin(159*u)*Math.exp(-7*t)+.19*Math.sin(228*u)*Math.exp(-9*t)
           +.14*Math.sin(326*u)*Math.exp(-15*t)+last*.83*Math.exp(-38*t)+noise*.11*Math.exp(-117*t);
         x[Math.floor(offset*sr)+j]+=v*amp*Math.min(1,t*1100)*.74
       }
     }
   }
   const node=ctx.createBufferSource();node.buffer=drum;node.playbackRate.value=.99+.02*Math.random();node.connect(out);track(node,10,"drum");arcadeMusic.duck();node.start()
 }
 function end(best){
   if(result)return;
   if(mode==="normal"||mode==="hard"){flush();epoch++}
   result=true;setPhase("");arcadeMusic.shape();
   if(["setsuna","sen","spot","normal","hard","dash"].includes(mode))taiko();else if(best)start("zuba")
 }
 function chop(){
   const now=ctx.currentTime,dt=now-lastChop;
   const even=lastChop>0&&dt<.7&&Math.abs(dt-spacing)<.045;
   spacing=dt;lastChop=now;return even
 }
 function title(){if(!boot&&ctx&&mode==="home"){boot=true;start("zuba")}}
 addEventListener("pagehide",flush);
 document.addEventListener("visibilitychange",()=>{if(document.hidden)flush()});
 return {reverb(v){wet=v;amount=v.gain.value},play,attach,track,enter,start,title,end,setPhase,flush,chop,db,gain,
   get beat(){return old?silence:ring+silence},get synth(){return gain(synthDb[mode]||0)*(phase==="cut"?.5:1)},get old(){return old},get phase(){return phase},get mode(){return mode},
   get count(){return voices.length},get cuts(){return voices.filter(v=>v.cut).length},
   get music(){return phase||stage.startsWith("suite_")?0:gain(db.music+(trim[mode]||0)+(result?-9:0))},
   get finished(){return result},get stage(){return stage}}
})();

// Consume hardware motion without waiting for the next display refresh.
// Fall back to pointermove on engines that do not deliver raw events.
function bladeListener(canvas,type,fn,options){
 if(type!=="pointermove"||!("onpointerrawupdate" in window))return canvas.addEventListener(type,fn,options);
 let rawId=null;
 canvas.addEventListener("pointerdown",()=>{rawId=null},options);
 canvas.addEventListener("pointerrawupdate",e=>{rawId=e.pointerId;fn(e)},options);
 canvas.addEventListener(type,e=>{if(rawId!==e.pointerId||!e.isTrusted)fn(e)},options)
}
