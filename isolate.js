function isolated(type){
 const pre="zubaban.preview.v1:";
 const q=new URLSearchParams(location.search);
 if(location.pathname.endsWith("/dash.html")&&q.get("dev")==="1"&&(q.get("tea")==="1"||q.get("hall")==="1"||window[type].getItem(pre+"kirihodai.master")==="on")){
   const data=new Map();
   for(const key of Object.keys(window[type]))if(key.startsWith(pre))data.set(key.slice(pre.length),window[type].getItem(key));
   return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)};
 }
 return new Proxy({}, {get(_,key){
 const s=window[type];if(key==="getItem")return k=>s.getItem(pre+k);if(key==="setItem")return(k,v)=>s.setItem(pre+k,v);if(key==="removeItem")return k=>s.removeItem(pre+k)
 },ownKeys(){return Object.keys(window[type]).filter(k=>k.startsWith(pre)).map(k=>k.slice(pre.length))},getOwnPropertyDescriptor(){return {enumerable:true,configurable:true}}})}
const previewLocal=isolated("localStorage"),previewSession=isolated("sessionStorage");