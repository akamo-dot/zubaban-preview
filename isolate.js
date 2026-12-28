function isolated(type){
 const dev=new URLSearchParams(location.search).get("dev")==="1";
 const pre=dev?"zubaban.preview.dev:"+type+":":"zubaban.preview.v1:";
 if(dev)type="sessionStorage";
 return new Proxy({}, {get(_,key){
 const s=window[type];if(key==="getItem")return k=>s.getItem(pre+k);if(key==="setItem")return(k,v)=>s.setItem(pre+k,v);if(key==="removeItem")return k=>s.removeItem(pre+k)
 },ownKeys(){return Object.keys(window[type]).filter(k=>k.startsWith(pre)).map(k=>k.slice(pre.length))},getOwnPropertyDescriptor(){return {enumerable:true,configurable:true}}})}
const previewLocal=isolated("localStorage"),previewSession=isolated("sessionStorage");