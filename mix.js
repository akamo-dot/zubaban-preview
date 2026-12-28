"use strict";
// dB relative to a normal edge. One budget shared by both game pages.
const mix=(()=>{
 const ring=.172, silence=.45;
 const db={edge:0,heavy:3,boom:4,hit:2,saya:0,pop:-1,shatter:-2,draw:-2,kamae:-3,crack:-5,button:-10,music:-14,air:-20,zuba:0};
 const synthDb={spot:-6,sen:-3,normal:-2,hard:-2,dash:-1,practice:-1,setsuna:0,home:0};
 const trim={home:-3,practice:-9,hard:0,setsuna:-4,dash:-1,normal:0,sen:0,spot:0};
 const gain=d=>10**(d/20);
 let wet,amount,ctx,out,mode="home",stage="",phase="",result=false,old=false,epoch=0,edge=null,boot=false;
 let manifest,voices=[],lastChop=-1,spacing=0;
 const banks=new Map(),loads=new Map(),last=new Map();

 const current=k=>old&&["edge","saya","shatter"].includes(k)?"old_"+k:k;
 const primers=new Map();
 function prime(name){
   const url="./public/audio/"+name;
   if(!primers.has(name))primers.set(name,assets99.bytes(url).catch(()=>null));
   return primers.get(name)
 }
 if(document.getElementById("menu")&&!document.getElementById("dashShare")){
   manifest=assets99.json("./public/audio/index.json").catch(()=>{manifest=null;return {}});
   manifest.then(list=>{for(const key of ["edge","saya"])for(const name of list[current(key)]||[])prime(name)})
 }
 function load(keys){
   if(!ctx)return;
   const c=ctx;
   manifest??=assets99.json("./public/audio/index.json").catch(()=>{manifest=null;return {}});
   return manifest.then(list=>Promise.all(keys.map(k=>{
     if(c!==ctx)return;
     const name=k==="katana"?"edge":current(k);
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
   load(["katana"]);return load(m==="home"?["edge","saya","shatter","crack"]:["edge","saya","draw","kamae","hit","crack","shatter","boom","heavy","zuba","pop",...(m==="practice"?["tv","speaker","car"]:[])])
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
 function play(key,rate=1,level=1,delay=0,fixed=false){
   if(!ctx||document.hidden)return false;
   if(phase==="wait")return true;
   if(old&&!["edge","saya","shatter","car","tv","speaker"].includes(key))return false;
   if(phase==="beat"&&key!=="saya")return true;
   const name=fixed?key:current(key),bank=banks.get(name);
   if(!bank?.length)return false;
   const time=ctx.currentTime,cut=key==="edge"||key==="heavy";
   if(cut&&edge&&time-edge.t<.035&&voices.some(v=>v.node===edge.src)){
     if(edge.fixed||fixed)return true;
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
   if(!fixed)rate*=.97+.06*Math.random();
   src.playbackRate.value=rate;
   level*=gain(db[key]??0)*item.g*(phase==="cut"&&cut?.5:1);
   amp.gain.value=level;
   src.connect(amp).connect(out);
   track(src,["kamae","hit","saya","boom","zuba"].includes(key)?10:Math.max(.35,level),key,cut);
   if(cut)edge={fixed,src,amp,key,rate,level,t:time};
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

 // This is the only drum sample. Decode while the title animates, before a gesture.
 let drum;
 const drumReady=prime("taiko_dodon.mp3").then(async bytes=>{
   if(!bytes)return;
   const Offline=window.OfflineAudioContext||window.webkitOfflineAudioContext;
   drum=await new Offline(2,1,44100).decodeAudioData(bytes.slice(0))
 }).catch(()=>{});
 let drumTo=0;function dodon(){
   if(!ctx||!drum||ctx.state!=="running"||document.hidden||!out.gain.value)return false;
   const src=ctx.createBufferSource(),amp=ctx.createGain();
   src.buffer=drum;amp.gain.value=.68;src.connect(amp).connect(out);
   drumTo=performance.now()+1000*drum.duration;track(src,10,"dodon");arcadeMusic.duck(drum.duration);src.start();return true
 }
 function end(best,failed=false){
   if(result)return;
   flush();epoch++;result=true;setPhase("");arcadeMusic.shape();arcadeMusic.result();
   if(!failed&&["setsuna","sen","spot","normal","hard","dash"].includes(mode)){
     if(!dodon()&&!drum){const token=epoch;drumReady.then(()=>{if(result&&token===epoch)dodon()})}
   }
 }
 function chop(){
   const now=ctx.currentTime,dt=now-lastChop;
   const even=lastChop>0&&dt<.7&&Math.abs(dt-spacing)<.045;
   spacing=dt;lastChop=now;return even
 }
 function title(){if(!boot&&ctx&&mode==="home"){boot=true;start("zuba")}}
 addEventListener("pagehide",flush);
 document.addEventListener("visibilitychange",()=>{if(document.hidden)flush()});
 return {get drumBusy(){return performance.now()<drumTo},dodon,drumReady,primeEdge:()=>load(['katana']),reverb(v){wet=v;amount=v.gain.value},play,attach,track,enter,start,title,end,setPhase,flush,chop,db,gain,
   get beat(){return old?silence:ring+silence},get synth(){return gain(synthDb[mode]||0)*(phase==="cut"?.5:1)},get old(){return old},get phase(){return phase},get mode(){return mode},
   get count(){return voices.length},get cuts(){return voices.filter(v=>v.cut).length},
   get music(){return result?gain(db.music-3):phase||stage.startsWith("suite_")?0:gain(db.music+(trim[mode]||0))},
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
