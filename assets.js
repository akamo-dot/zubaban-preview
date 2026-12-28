// Retry transport errors without reusing a failed response.
const assets99=(()=>{
 let active=0;const queue=[];
 const wait=t=>new Promise(r=>setTimeout(r,t));
 async function get(file,read){
   if(active>=6)await new Promise(r=>queue.push(r));else active++;
   try{
     for(let i=0;i<3;i++){
       const url=new URL(file,location.href);
       if(i)url.searchParams.set("retry",i);
       const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),20000);
       try{
         const r=await fetch(url,{signal:abort.signal,cache:i?"reload":"default"});
         if(!r.ok)throw Error("HTTP "+r.status);
         return await read(r)
       }catch(e){
         console.warn("読み込み失敗",url.pathname,i+1,String(e));
         if(i===2){if(typeof friendTest!=="undefined")friendTest.load();throw e}
       }finally{clearTimeout(timer)}
       await wait(380*(i+1))
     }
   }finally{if(queue.length)queue.shift()();else active--}
 }
 return {json:path=>get(path,r=>r.json()),bytes:path=>get(path,r=>r.arrayBuffer()),image:path=>get(path,async r=>{
    const im=new Image(),url=URL.createObjectURL(await r.blob());
    try{im.src=url;await im.decode();return im}finally{URL.revokeObjectURL(url)}
 })}
})();