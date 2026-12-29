"use strict";
const guide129=(()=>{
 const key="zubaban.coach.1",data=playStats.read(key,{}),ready=assets99.json("./levels.json?rev=164");
 let current=null,settings,tip,timer,at=0;
 const save=()=>{try{previewLocal.setItem(key,JSON.stringify(data))}catch{}};
 ready.then(x=>settings=x);
 function hide(){
   if(!tip)return;
   clearTimeout(timer);if(current==="daily"){if(tip.textContent===settings.guide.daily[1])tip.textContent=""}else tip.remove();tip=null;
   if(current)friendTest.progress("案内",0,Math.round(performance.now()-at),current);
   current=null
 }
 function touch(e){
   if(!tip)return;
   const duel=current==="setsuna";hide();
   if(duel&&e.target.id==="c")e.stopImmediatePropagation()
 }
 document.addEventListener("pointerdown",touch,true);
 function show(id,force=false,small=false){
   hide();
   if(!settings){ready.then(()=>show(id,force,small));return}
   const entry=settings.guide[id];
   if(!entry||(!force&&data[id]))return;
   data[id]=true;save();
   if(id==="daily"){current=id;at=performance.now();tip=document.querySelector("#daily111 h2");return}
   current=id;at=performance.now();
   tip=document.createElement("div");tip.id="coach129";tip.className=id+(small?" mini":"");
   tip.innerHTML='<b></b><div><svg viewBox="0 0 52 65" aria-hidden="true"><path fill="#fff3da" stroke="#422916" stroke-width="2" d="M15 56C12 48 2 40 3 35Q4 30 10 34L16 39V9Q16 0 23 4Q25 5 25 10V27Q29 21 34 27Q38 23 42 29Q51 27 49 43L44 58Z"/></svg></div>';
   const span=document.createElement("span"),words=entry[1];
   const accent=words.match(/斬るな|斬れ$|離せ$/)?.[0]||"";
   span.append(words.slice(0,words.length-accent.length));const red=document.createElement("em");red.textContent=accent;span.append(red);tip.firstChild.append(span);document.body.append(tip);timer=setTimeout(hide,small?1650:3600)
 }
 function result(id,fail){
   hide();const k="fail."+id;
   data[k]=fail?(data[k]||0)+1:0;save()
 }
 function start(id){
   const k="fail."+id,again=data[k]===2;
   if(again){data[k]=0;save()}
   show(id,again,again)
 }
 function menu(){
   const d=document.createElement("dialog");d.className="path129";d.id="help129";
   const h=document.createElement("h2");h.textContent=settings.text.help;d.append(h);const sub=document.createElement("small");sub.textContent=settings.text.replay;d.append(sub);
   for(const [id,[name,caption]] of Object.entries(settings.guide)){
     const b=document.createElement("button");b.textContent=name;
     const s=document.createElement("small");s.textContent=caption;b.append(s);
     b.onclick=()=>{delete data[id];save();b.setAttribute("aria-pressed","true");b.firstChild.textContent="✓ "+name};d.append(b)
   }
   const end=document.createElement("button");end.textContent=settings.text.close;end.onclick=()=>d.close();end.className="exit132";h.prepend(end);
   document.body.append(d);d.onclose=()=>d.remove();d.showModal()
 }
 return {caption:id=>settings.guide[id][1],ready,start,show,hide,menu,result,get waiting(){return !!tip&&current==="setsuna"}}
})();