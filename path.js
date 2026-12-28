"use strict";
const pathA=(()=>{
 const key="kirihodai-path-v1",all=()=>gear.all;
 let counted=false,p,levels,L,ready=false,run=0,pending=[],since=0,timer,pointers=new Set(),lastGesture=0;
 const rule=()=>levels[p.level-1],allowed=n=>all()||p.level>=n;
 const read=(k,f)=>playStats.read(k,f);
 const save=()=>{try{previewLocal.setItem(key,JSON.stringify(p))}catch{}};
 const fresh=level=>({level,n:0,total:0,tries:0,light:"#b2faff",mastered:level>=10,gold:false,newModes:[],since:Date.now()});
 const gate=id=>p?.kept?.includes(id)?1:1+(levels?.find(r=>r.opens.includes(id))?.level||0);
 const lock=id=>levels.find(r=>r.opens.includes(id))?.lock;
 const amount=()=>rule().event==="total"?p.total:rule().event==="normal"?Math.max(run,p.n):p.n;
 const left=()=>Math.max(0,rule().goal-amount());
 function remaining(short=false){
   const r=rule();
   if(p.gold)return L.all;
   const s=L.left+left().toLocaleString()+r.unit;
   const text=s+(r.fallback?L.alternative+Math.max(0,r.fallback-p.tries)+L.times:"");
   return short?text:text+L.join+(r.opens.some(k=>cfg.home.includes(k)&&!p.kept?.includes(k))?L.nextRoom:r.reward)
 }
 function grant(r){if(ledger.dev)return;
   if(r.ticket)catalog.pathTicket(r.ticket);
 }
 function art(r){
   const k=r.pic;
   if(k==="room"||k==="weapon")return '<i class="ticket129">'+L[k]+'</i>';
   if(k==="seal")return '<i class="seal129">'+L.seal+'</i>';
   const src=k==="street"?"./street-home.webp":["gold","sword","light"].includes(k)?gear.icon("katana").toDataURL():"./public/art/"+k+".webp";
   return '<img class="art129 '+k+'" alt="" src="'+src+'">'
 }
 const node=(tag,text="")=>{const e=document.createElement(tag);e.textContent=text;return e};
 function button(text,action){const b=node("button",text);b.onclick=action;return b}
 function box(id,title){
   const d=node("dialog");d.className="path129";d.id=id;d.append(node("h2",title));document.body.append(d);d.onclose=()=>d.remove();return d
 }
 function update(bounce=false){
   if(!ready)return;
   const r=rule(),goal=$("journey"),badge=L.level+" "+p.level+"　"+r.name;
   if(!bounce){
     goal.innerHTML='<span>'+badge+'</span><section><b>'+(p.gold?L.all:r.label)+'</b><small></small></section>'+art(r)+'<meter min="0" max="1"></meter>';
     goal.title=L.now;goal.setAttribute("aria-label",L.now+"　"+r.label+"　"+remaining());
     if($("level96"))$("level96").textContent=badge;
     $("progressText").textContent=r.label+"　"+remaining();
     $("lightChoice").hidden=!allowed(9)&&!catalog.title;
     $("goldTitle").hidden=!p.gold;
     MODES.forEach(([id],i)=>{
       const b=$("m"+i),locked=!allowed(gate(id));
       b.disabled=false;b.classList.toggle("sealed",locked);b.classList.toggle("just129",!locked&&p.newModes.includes(id));
       if(locked)b.querySelector("small").textContent=lock(id);
     });
     $("ken").disabled=$("blade").dataset.effect==="shuriken"||!allowed(gate("ken"));$("ken").title=allowed(gate("ken"))?"":lock("ken");
     $("levelPick").value=p.level;
     $("progress").hidden=p.gold||(!matGame.active&&(mode!=="normal"||rule().event!=="normal"))||(matGame.active&&gear.all)||(!matGame.active&&["menu","over"].includes(state))||(matGame.active&&$("arena").hidden)||state==="end";
   }
   if(!bounce){layout();if(mounted&&!$("menu").hidden)schedule()}
   goal.querySelector("small").textContent=remaining();
   goal.querySelector("meter").value=p.gold?1:Math.max(amount()/r.goal,r.fallback?p.tries/r.fallback:0);
   $("remain").textContent=remaining(true);
   $("remain").classList.toggle("last",left()<=5)
 }
 function promote(){
   const old=rule();grant(old);
   friendTest.progress("達成",old.level,Date.now()-p.since);
   pending.push(old);p.awards=pending.map(r=>r.level);
   for(const id of old.opens)if(cfg.home.includes(id)&&!p.kept?.includes(id)){p.newModes.push(id);(p.waiting??=[]).push(id)}
   if(old.level===10){p.gold=true;gear.repaint()}
   else{if(old.level===9)p.mastered=true;p.level++}
   p.n=p.tries=run=0;p.since=Date.now();save();update();
   schedule()
 }
 function record(event,n=1,cuts=n){
   if(!ready||all()||n<=0)return;
   p.total+=cuts;
   if(!p.gold){
     const r=rule();
     if(r.event===event){
       if(event==="normal")p.n=Math.max(p.n,++run);
       else if(event!=="total")p.n+=n
     }
     if(r.event===event||r.event==="total")update(true);
     while(!p.gold&&!left())promote()
   }
   save()
 }
 function schedule(){
   clearTimeout(timer);if(!mounted||all()||!pending.length)return;
   timer=setTimeout(()=>{
     if($("menu").hidden||state!=="menu"||document.body.classList.contains("opening")||$("doors")||document.hidden||matGame.active||pointers.size||document.querySelector("dialog[open]")||matGame.scene?.locked||
      performance.now()-lastGesture<470||(!matGame.active&&!["menu","over","end"].includes(state)&&!$("victory"))||
      (document.body.classList.contains("triumph")&&!$("victory"))||mix.drumBusy||$("award129"))return schedule();
     reveal()
   },250)
 }
 let cfg,preview=0,mounted=false;
 const ids=["maki","m0","runCity","m3","m2","m4"];
 const openCards=()=>cfg.home.filter(id=>p.level>=gate(id));
 function shown(){
   if(all())return cfg.home.slice(0,preview||6);
   return openCards().filter(id=>!(p.waiting||[]).includes(id))
 }
 function layout(cards=shown()){
   if(!mounted)return;
   const n=cards.length,menu=$("menu");
   menu.dataset.rooms=n;
   menu.classList.toggle("dayTwo",p.firstDay!==playStats.day());
   $("modes").style.setProperty("--rows",n<3?n:Math.ceil(n/2));
   ids.forEach((id,i)=>{
     const b=$(id),key=cfg.home[i],pos=cards.indexOf(key);
     b.hidden=pos<0;b.style.order=i;
     b.classList.toggle("wideRoom",n<=2||pos===n-1&&n%2===1);
     b.classList.remove("sealed");
     b.classList.toggle("just129",p.newModes.includes(key));
     b.querySelector("span").textContent=cfg.guide[key][0]
   });
   if($("stageTest"))$("stageTest").hidden=!ledger.dev||!all();
   if(n===1)$("maki").querySelector("small").textContent=cfg.guide.practice[1]
 }
 function reveal(){
   const got=pending.splice(0),next=p.waiting||[],old=shown();
   if(all()||!next.length&&!got.length)return;
   const el=node("button");el.id="doors";
   const names=got.map(r=>{const id=r.opens.find(k=>next.includes(k));return id?cfg.guide[id][0]+L.suffix:r.reward});
   el.append(node("i"),node("i"),node("strong",names.length?names.join("　"):got.map(r=>r.reward).join("　")));
   document.body.append(el);
   if(!feedback.motion)el.classList.add("still");
   let changed=false;
   function apply(animate){
     if(changed)return;
     changed=true;
     const before=ids.map(id=>$(id).getBoundingClientRect());
     p.waiting=[];p.awards=[];save();layout();ledger.home();
     if(!animate)return;
     ids.forEach((id,i)=>{
       const b=$(id);if(b.hidden)return;
       const a=before[i],z=b.getBoundingClientRect();
       const from=old.includes(cfg.home[i])?{transformOrigin:"0 0",transform:"translate("+(a.left-z.left)+"px,"+(a.top-z.top)+"px) scale("+a.width/z.width+","+a.height/z.height+")"}:{opacity:0,transform:"translateY(42px)"};
       b.animate([feedback.motion?from:{opacity:0},{transformOrigin:"0 0",transform:"none",opacity:1}],{duration:630,easing:"cubic-bezier(.19,.8,.28,1)"})
     })
   }
   const t=setTimeout(()=>apply(true),1120);
   const end=()=>{clearTimeout(t);apply(false);el.remove()};
   el.onclick=end;setTimeout(end,2010);
   if(!mute){audio();mix.dodon()}
 }
 function reload(){
   p=read(key,p);check();update();schedule()
 }
 function check(){
   while(!p.gold&&(!left()||rule().fallback&&p.tries>=rule().fallback))promote()
 }
 function start(action){
   audio();if(matGame.active)$("practiceHome").click();else if(state!=="menu")toMenu();
   const table={kyuri:["kyuri","kitchen"],root:["root","kitchen"],challenge:["maki","kitchen"],katana:["maki","katana"],ken:["maki","katana",true],desk:["desk","katana",true]};
   if(table[action])return matGame.direct(...table[action]);
   if(action==="dash"){$("runCity").click();$("tiers").querySelector("[data-tier]").click();$("begin").click();return}
   if(action==="rooms")return matGame.enter();
   if(action==="weapons")return gear.choose(null);
   if(action==="light")return $("feelSettings").click();
   arcade.resetTier();return launch(action)
 }
 function resume(){return start(rule().action)}
 function road(){
   const d=box("road129",L.path);
   const exit=button(L.close,()=>d.close());exit.className="exit132";d.firstChild.prepend(exit);
   const list=node("div");list.className="steps129";d.append(list);
   const intro=node("aside");intro.innerHTML=art(levels[0])+"<b>"+levels[0].reward+"</b>";list.append(intro);
   for(const r of levels){
     const past=p.gold||r.level<p.level,now=!past&&r===rule(),row=node("div");
     row.className=past?"past":now?"now":"future";
     row.innerHTML='<strong>'+(past?"✓ ":r.level+" ")+r.name+'</strong><div>'+r.label+(r.alternate?"<small>"+r.alternate+"</small>":"")+(now?"<small>"+remaining(true)+"</small>":"")+'</div>'+art(r);
     row.title=r.reward;row.setAttribute("aria-label",row.textContent+" "+r.reward);list.append(row)
   }
   d.append(button(L.start,()=>{d.close();resume()}));d.showModal();
   const row=list.querySelector(".now")||list.lastChild;
   function center(){const h=list.clientHeight;intro.style.height=(h-72)/2+"px";list.style.paddingBottom=h/2+"px";list.scrollTop=row.offsetTop+(row.offsetHeight-h)/2}
   center();requestAnimationFrame(center)
 }
 function locked(id){
   const r=rule(),d=box("locked129",lock(id));friendTest.progress("鍵",gate(id)-1,0,id);
   d.append(node("small",L.now),node("strong",r.label),node("p",remaining()),button(L.start,()=>{d.close();resume()}),button(L.later,()=>d.close()));d.showModal()
 }
 function play(id){
   if(id==="hard")id="normal";
   if(!all()&&p.newModes.includes(id)){p.newModes=p.newModes.filter(x=>x!==id);save();update()}
   guide129.start(["shuriken","odachi"].includes(gear.id)&&["normal","hard"].includes(id)?gear.id:id)
 }
 function mount(){
   const wrap=node("div");wrap.id="goal129";$("journey").before(wrap);
   const way=button(L.road,road);way.setAttribute("aria-label",L.path);wrap.append($("journey"),way);
   const badge=button("",road);badge.id="level96";$("level96").replaceWith(badge);
   $("modes").addEventListener("click",e=>{const b=e.target.closest("button.sealed");if(!b)return;e.stopImmediatePropagation();locked(MODES[Number(b.id.slice(1))][0])},true);
   $("feelDialog").querySelector("details").before(button(L.help,()=>guide129.menu()));
   mounted=true;
   if(ledger.dev){
     const sel=node("select");sel.id="stageTest";sel.setAttribute("aria-label",L.master);
     for(let i=0;i<=6;i++)sel.add(new Option(i?i+"枚":L.automatic,i));
     sel.onchange=()=>{preview=Number(sel.value);layout();ledger.home()};$("menu").append(sel)
   }
   update();ledger.home();schedule();
   if(!p.guided&&p.level===1){wrap.classList.add("start129");p.guided=true;save()}
 }
 function selectLevel(l){
   pending=[];p={...fresh(l),v129:true,staged:true,firstDay:p.firstDay};if(l===10)p.total=levels[8].goal;
   save();$("tune").open=false;if(matGame.active)$("practiceHome").click();else toMenu();
   gear.equip(l>=5?"katana":"kitchen");update()
 }
 async function init(){
   cfg=await guide129.ready;levels=cfg.levels;L=cfg.text;
   const prev=read(key,null);
   p={...fresh(prev?1:["v1-rank","v1-best","v1-rec","v1-hard","target","hint"].some(k=>read("kirihodai-"+k,null)!=null)?5:1),...prev};
   if(!p.staged){
     const old=!!prev||p.level>1||read("zubaban.records.2",null)?.total>0;
     if(old){
       const n=p.level;
       p.kept=["normal","dash",...(n>=2?["sen","root"]:[]),...(n>=3?["maki"]:[]),...(n>=4?["katana"]:[]),...(n>=5?["setsuna","ken"]:[]),...(n>=6?["spot"]:[])];
       if(n===1)p.n=Math.min(rule().goal-1,p.n||0);else if(n<9){p.n=0;p.tries=0}
     }else p.firstDay=playStats.day();
     p.staged=true;p.v129=true
   }
   pending=(p.awards||[]).map(n=>levels[n-1]);
   delete p.wood;delete p.teacher;delete p.day;
   for(const r of levels)if(r.level<p.level)grant(r);
   if(p.level>=gate("katana"))gear.equip("katana");
   $("journey").onclick=resume;
   for(const r of levels)$("levelPick").add(new Option(r.level+" "+r.name,r.level));
   $("levelPick").onchange=e=>selectLevel(+e.target.value);
   $("resetPath").onclick=()=>{selectLevel(1);resume()};
   $("lightChoice").value=p.light;$("lightChoice").onchange=e=>{p.light=$("lightChoice").value;save()};
   for(const type of ["pointerdown","pointerup","pointercancel"])document.addEventListener(type,e=>{
     if(type==="pointerdown")pointers.add(e.pointerId);else{pointers.delete(e.pointerId);lastGesture=performance.now()}
   },true);
   addEventListener("blur",()=>pointers.clear());
   ready=true;update();save();
   while(!p.gold&&(!left()||rule().fallback&&p.tries>=rule().fallback))promote()
 }
 return {reload,showTarget(id){const n=all()?preview||6:openCards().length;return ["desk","kyuri"].includes(id)||n>=3||n===2&&["root","maki"].includes(id)},init,mount,update,record,save,allowed,resume,gate,lock,play,
    get reward(){return p.gold?L.all:remaining()},
    get freeze(){return false},get p(){return p},get limit(){return levels.find(r=>r.event==="katana").goal},
    get light(){return p.gold?"#ffce44":allowed(9)||catalog.title?p.light:"#b2faff"},
    resetRun(){counted=false;run=0;update()},
    finishRun(){if(!all()&&!counted&&rule().event==="normal"&&++p.tries>=rule().fallback)promote();counted=true;save();update()},
    release(id){record("ken",1,0)}
 }
})();