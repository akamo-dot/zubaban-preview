"use strict";
// The music bus shares the game's context, limiter and mute control.
const arcadeMusic=(()=>{
 const levels={home:.31,normal:.205,hard:.2,sen:.195,spot:.18,setsuna:.092,practice:.16,dash:.195};
 let balance,low,duckBus,ctx,out,bus,live,wanted="",pending="",visible=!document.hidden,paused=false;
 const data=new Map(),buffers=new Map();
 function fetchTrack(key){
   if(!data.has(key))data.set(key,assets99.bytes("./public/audio/arc-"+key+".mp3").catch(()=>{data.delete(key);return null}));
   return data.get(key)
 }
 function decode(key){
   const context=ctx;
   if(!buffers.has(key)){
     const task=fetchTrack(key).then(bytes=>bytes&&context.decodeAudioData(bytes.slice(0))).catch(()=>null);
     buffers.set(key,task);
     task.then(buf=>{
       if(!buf&&buffers.get(key)===task)buffers.delete(key);
       for(const name of buffers.keys())if(buffers.size>4&&name!=="slash"&&name!==wanted&&name!==live?.key)buffers.delete(name)
     })
   }
   return buffers.get(key)
 }
 function fade(node,to,duration){
   const now=ctx.currentTime,p=node.gain;
   p.cancelScheduledValues(now);p.setValueAtTime(p.value,now);p.linearRampToValueAtTime(to,now+duration)
 }
 function sync(){
   if((typeof daily!=="undefined"&&daily.active&&document.getElementById("intro")&&!document.getElementById("intro").hidden)||!ctx||!wanted||!visible||paused||pending===wanted||live?.key===wanted)return;
   const key=pending=wanted,context=ctx;
   decode(key).then(buf=>{
     if(ctx!==context||pending!==key)return;
     pending="";
     if(!buf&&key==="hard"&&wanted===key){wanted="normal";sync();return}
     if(!buf||wanted!==key||!visible||paused||live?.key===key)return;
     if(live){fade(live.gain,0,.22);live.source.stop(ctx.currentTime+.24)}
     const source=ctx.createBufferSource(),gain=ctx.createGain();
     source.buffer=buf;source.loop=true;gain.gain.value=0;
     source.connect(gain).connect(bus);source.start();
     source.playbackRate.value=key==="hard"?.94:1;fade(gain,1,.2);live={key,source,gain}
   })
 }
 function attach(context,master){
   if(ctx===context)return;
   ctx=context;out=master;live=null;pending="";buffers.clear();
   bus=ctx.createGain();bus.gain.value=visible&&!paused?1:0;balance=ctx.createGain();duckBus=ctx.createGain();low=ctx.createBiquadFilter();low.type="lowpass";low.frequency.value=20000;
   bus.connect(balance).connect(duckBus).connect(low).connect(out);balance.gain.value=mix.music;sync()
 }
 function shape(){
   if(!ctx)return;
   if(!mix.music){balance.gain.cancelScheduledValues(ctx.currentTime);balance.gain.value=0}
   else fade(balance,mix.music,.05)
 }
 function duck(duration=0){
   if(!ctx)return;
   const p=duckBus.gain,t=ctx.currentTime;
   p.cancelScheduledValues(t);p.setValueAtTime(p.value,t);p.linearRampToValueAtTime(.32,t+.008);p.setValueAtTime(.32,t+(duration||.27));p.linearRampToValueAtTime(1,t+(duration?duration+.22:.4))
 }
 function danger(on){if(low)low.frequency.setTargetAtTime(on?1700:20000,ctx.currentTime,.055)}
 function play(key){
   if(duckBus)fade(duckBus,1,.12);
   if(mix.finished||key!==mix.mode||mix.stage||mix.phase)mix.enter(key);
   if(live&&key!==live.key){live.source.stop();live=null}
   danger(false);shape();
   if(!levels[key])return;
   wanted=key;paused=false;if(key!=="home")fetchTrack("home");
   if(bus)fade(bus,visible?1:0,.12);
   if(ctx?.state==="suspended"&&visible)ctx.resume().catch(()=>{});
   if(ctx||key!=="home")fetchTrack(key);sync()
 }
 function pause(){
   paused=true;if(bus)fade(bus,0,.08)
 }
 function visibility(show){
   visible=show;
   if(bus){bus.gain.cancelScheduledValues(ctx.currentTime);bus.gain.value=0}
   if(show&&!paused){if(bus)fade(bus,1,.15);sync()}
 }
 document.addEventListener("visibilitychange",()=>visibility(!document.hidden));
 addEventListener("pagehide",()=>visibility(false));
 addEventListener("pageshow",()=>visibility(!document.hidden));
 function slash(){
   if(!ctx)return;
   const context=ctx,when=performance.now();
   decode("slash").then(buf=>{
     if(ctx!==context||wanted!=="home"||!visible||performance.now()-when>160)return;
     if(!buf){edgeSound("katana");return}
     const src=ctx.createBufferSource(),g=ctx.createGain();
     src.buffer=buf;g.gain.value=mix.gain(mix.db.button);mix.track(src,.2,"button");src.connect(g).connect(out);src.start(0,0,.18)
   })
 }
 function home(){
   const menu=document.getElementById("menu");
   wanted="home";
   function unlock(e){
     if(daily.active||menu.hidden||document.hidden||e.target===document.getElementById("intro"))return;
     daily.homeInput(e);
     if(ctx){decode("slash");sync()}
   }
   for(const event of ["pointerup","touchend","keydown","click"])
     document.addEventListener(event,unlock,{capture:true,passive:true});
   let pressed,time=-1;
   function effect(e){
     if(menu.hidden||e.button>0)return;
     const button=e.target.closest("button");
     if(!button||button.disabled||!(menu.contains(button)||["snd","bg"].includes(button.id)))return;
     const now=performance.now();
     if(e.type==="click"&&button===pressed&&now-time<900){pressed=null;return}
     pressed=button;time=now;
     audio();
     if(!mute&&!daily.suppress&&button.id!=="snd")slash();
     if(!button.animate)return;
     const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
     button.animate(reduced?[{filter:"brightness(1.28)"},{filter:"brightness(1)"}]:
       [{filter:"brightness(1.7) saturate(.6)",offset:0},{filter:"brightness(.78)",offset:.36},
        {filter:"brightness(1.46)",offset:.62},{filter:"brightness(1)",offset:1}],{duration:175,easing:"ease-out"})
   }
   for(const event of ["pointerdown","click"])document.addEventListener(event,effect,true)
 }
 return {wake:sync,result(){wanted="home";paused=false;danger(false);if(bus)fade(bus,visible?1:0,.16);sync()},attach,shape,duck,danger,play,home,pause,prepare(key){if(levels[key])fetchTrack(key)},get current(){return live?.key}}
})();

