"use strict";
// Aggregate locally. No player names, identifiers, raw gestures or network calls.
const playStats=(()=>{
 const prefix="zubaban.stats.1.",offKey="zubaban.stats.off";
 const read=(key,fallback)=>{try{return JSON.parse(previewLocal.getItem(key))??fallback}catch{return fallback}};
 const enabled=()=>!new URLSearchParams(location.search).has('dev')&&!read(offKey,false);
 const day=(d=new Date())=>new Date(+d-d.getTimezoneOffset()*60000).toISOString().slice(0,10);
 function prune(){
   const d=new Date();d.setDate(d.getDate()-89);
   try{for(const key of Object.keys(previewLocal))if(key.startsWith(prefix)&&key.slice(prefix.length)<day(d))previewLocal.removeItem(key)}catch{}
 }
 prune();
 let run=null,last=[],delta={},clock=0,activeUntil=0,paused=false;
 function flush(){
   if(!Object.keys(delta).length)return;
   if(!enabled()){delta={};return}
   try{
     for(const [key,rows] of Object.entries(delta)){
       const total=read(key,{});
       for(const [name,row] of Object.entries(rows)){
         const dest=total[name]??=[0,0,0,0,0];
         row.forEach((v,i)=>dest[i]+=v)
       }
       previewLocal.setItem(key,JSON.stringify(total));delete delta[key]
     }
   }catch{}
 }
 // Each row holds plays, foreground milliseconds, successful cuts, repeats and early exits.
 function add(keys,i,n=1){
   const rows=delta[run.key]??={};
   for(const name of keys)(rows[name]??=[0,0,0,0,0])[i]+=n
 }
 function tick(now=performance.now()){
   if(!run)return;
   const ms=paused?0:Math.max(0,Math.round(Math.min(activeUntil,now)-clock));
   if(ms){add(run.keys,1,ms);run.ms+=ms;friendTest.time(ms)}
   clock=now
 }
 function pulse(){if(run&&!paused){tick();activeUntil=clock+15000}}
 function pause(on){tick();paused=on||document.hidden;if(!paused)pulse();else flush()}
 function finish(complete=false){
   if(!run)return;
   tick();friendTest.finish(complete);
   if(!complete&&run.ms<10000)add([...run.seen],4);
   last=[...run.seen];run=null;flush()
 }
 function config(blade,ken,initial=false){
   if(!run)return;
   if(!initial)tick();
   if(!initial)friendTest.config(blade,ken);run.keys=[...run.fixed];
   if(blade)run.keys.push("b/"+blade);
   if(ken!=null)run.keys.push("k/"+(ken?"剣豪":"通常"));
   for(const name of run.keys)if(!run.seen.has(name)){
     run.seen.add(name);add([name],0);
     if(last.includes(name))add([name],3)
   }
 }
 function begin(mode,blade,target,ken){
   finish(true);held=false;
   if(!enabled())return;
   if(last[0]!=="m/"+mode)last=[];
   run={key:prefix+day(),ms:0,fixed:["m/"+mode],seen:new Set()};
   if(target)run.fixed.push("t/"+target);
   clock=performance.now();paused=document.hidden;activeUntil=clock+15000;
   friendTest.begin(mode,target,blade,ken);config(blade,ken,true)
 }
 function cut(n=1){if(run){add(run.keys,2,n);friendTest.cut(n)}}
 function menu(){finish();last=[];held=false}
 for(const type of ["pointerdown","pointerup","keydown"])document.addEventListener(type,pulse,{passive:true,capture:true});
 document.addEventListener("pointermove",e=>{if(e.buttons&&activeUntil-performance.now()<14000)pulse()},{passive:true,capture:true});
 let held=false;
 document.addEventListener("visibilitychange",()=>pause(held));
 addEventListener("pagehide",()=>{pause(true);flush()});
 addEventListener("pageshow",()=>pause(held));
 addEventListener("storage",e=>{if(e.key===offKey||e.key===null){delta={};run=null;last=[]}});
 setInterval(()=>{if(run){tick();flush()}},5000);
 return {begin,config,cut,finish,menu,pause(on){held=on;pause(on)},prefix,offKey,enabled,read,day};
})();
