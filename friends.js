"use strict";
const friendTest=(()=>{
 const dev=new URLSearchParams(location.search).get("dev")==="1",src="",read=playStats.read,day=playStats.day,skip=()=>{};
 function put(k,v){try{previewLocal.setItem(k,JSON.stringify(v))}catch{}}
 return {role:"",dailyKey:"zubaban.daily.",start:async()=>{},url:x=>x,load:skip,cut:skip,begin:skip,score:skip,config:skip,paint:skip,finish:skip,time:skip,daily:skip,progress(action,level,ms=0,subject=""){
   if(dev||!playStats.enabled())return;
   ms=Math.min(1e10,Math.max(0,ms));
   const k="zubaban.store.events."+day(),d=read(k,{}),tag="腕前 "+(level||subject)+" "+action;
   d[tag]=(d[tag]||0)+1;
   if(ms)d[tag+" 秒"]=(d[tag+" 秒"]||0)+ms/1000;
   put(k,d);
   }}
})();