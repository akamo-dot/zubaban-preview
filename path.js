"use strict";
const pathA=(()=>{
 const key="kirihodai-path-v1",all=()=>gear.all;
 let counted=false,p,levels,L,ready=false,run=0,pending=[],since=0,timer,pointers=new Set(),lastGesture=0;
 const rule=()=>levels[p.level-1],allowed=n=>all()||p.level>=n;
 const read=(k,f)=>playStats.read(k,f);
 const save=()=>{try{previewLocal.setItem(key,JSON.stringify(p))}catch{}};
 const fresh=level=>({level,n:0,total:0,tries:0,light:"#b2faff",mastered:level>=10,gold:false,newModes:[],since:Date.now()});
 const gate=id=>1+(levels?.find(r=>r.opens.includes(id))?.level||0);
 const lock=id=>levels.find(r=>r.opens.includes(id))?.lock;
 function amount(){
   const e=rule().event;
   if(e==="kyuri"||e==="root")return ledger.progress(e);
   if(e==="katana")return Math.max(p.n,ledger.progress(e));
   if(e==="challenge"&&p.hasSword)return 1;
   return e==="total"?p.total:e==="normal"?Math.max(run,p.n):p.n
 }
 const left=()=>Math.max(0,rule().goal-amount());
 function remaining(short=false){
   const r=rule();
   if(p.gold)return L.all;
   const s=L.left+left().toLocaleString()+r.unit;
   if(r.fallback)return s+L.alternative+Math.max(0,r.fallback-p.tries)+L.times+(short?"":L.fallbackReward);
   return short?s:s+L.join+r.reward
 }
 function grant(r){
   if(r.ticket)catalog.pathTicket(r.ticket);
 }
 function art(r){
   const k=r.pic;
   if(k==="room"||k==="weapon")return '<i class="ticket129">'+L[k]+'</i>';
   if(k==="seal")return '<i class="seal129">'+L.seal+'</i>';
   const src=["gold","sword","light"].includes(k)?gear.icon("katana").toDataURL():"./public/art/"+k+".webp";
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
     $("progressText").textContent=r.label+" → "+r.reward;
     $("lightChoice").hidden=!allowed(9)&&!catalog.title;
     $("goldTitle").hidden=!p.gold;
     MODES.forEach(([id],i)=>{
       const b=$("m"+i),locked=!allowed(gate(id));
       b.disabled=false;b.classList.toggle("sealed",locked);b.classList.toggle("just129",!locked&&p.newModes.includes(id));
       if(locked)b.querySelector("small").textContent=levels[gate(id)-2].compact||lock(id);
     });
     $("ken").disabled=$("blade").dataset.effect==="shuriken"||!allowed(5);$("ken").title=allowed(5)?"":lock("ken");
     $("levelPick").value=p.level;
     $("progress").hidden=p.gold||(!matGame.active&&(mode!=="normal"||p.level!==6))||(matGame.active&&gear.all)||(!matGame.active&&["menu","over"].includes(state))||(matGame.active&&$("arena").hidden)||state==="end";
   }
   goal.querySelector("small").textContent=remaining();
   goal.querySelector("meter").value=p.gold?1:Math.max(amount()/r.goal,r.fallback?p.tries/r.fallback:0);
   $("remain").textContent=remaining(true);
   $("remain").classList.toggle("last",left()<=5)
 }
 function promote(){
   const old=rule();grant(old);
   friendTest.progress("達成",old.level,Date.now()-p.since);
   if(old.event!=="challenge"||!p.presentedSword)pending.push(old);
   for(const id of old.opens)if(["sen","spot","setsuna"].includes(id))p.newModes.push(id);
   if(old.level===10){p.gold=true;gear.repaint()}
   else{if(old.level===9)p.mastered=true;p.level++}
   p.n=p.tries=run=0;p.since=Date.now();save();update();
   schedule()
 }
 function record(event,n=1,cuts=n){
   if(!ready||n<=0)return;
   p.total+=cuts;
   if(event==="challenge"&&!p.hasSword&&p.level<4){
     p.hasSword=true;
     if(p.level<3){pending.push(levels[2]);schedule()}
   }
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
 // Award immediately in storage, but let the last straw cut play out before opening the dialog.
 let strawQuietSince=0;
 function waitingForStraw(){
   if(!matGame.active||matGame.subject!=="巻藁"||!matGame.scene)return false;
   const now=performance.now(),idle=now-lastGesture;
   const moving=matGame.scene.state?.parts?.some(q=>!q.fixed&&(
     q.wait>0||q.body&&!q.body.isSleeping&&(q.body.speed>.55||q.body.angularSpeed>.025)
   ));
   if(moving||matGame.scene.locked||pointers.size)strawQuietSince=0;
   else if(!strawQuietSince)strawQuietSince=now;
   return idle<1500||idle<3200&&(!strawQuietSince||now-strawQuietSince<350)
 }
 function schedule(){
   clearTimeout(timer);if(!pending.length)return;
   timer=setTimeout(()=>{
     if(document.hidden||waitingForStraw()||matGame.active&&!$("picker").hidden||pointers.size||document.querySelector("dialog[open]")||matGame.scene?.locked||
      performance.now()-lastGesture<470||(!matGame.active&&!["menu","over","end"].includes(state)&&!$("victory"))||
      (document.body.classList.contains("triumph")&&!$("victory"))||mix.drumBusy||$("award129"))return schedule();
     reveal()
   },250)
 }
 function reveal(){
   strawQuietSince=0;
   const got=pending.splice(0),last=got.at(-1);guide129.hide();
   const sword=got.find(o=>o.event==="challenge");if(sword){p.presentedSword=true;save()}
   const d=box("award129",L.level+p.level+"　"+rule().name);
   for(const item of got){const row=node("div");row.className="reward129";row.innerHTML=art(item)+"<b>"+item.reward+"</b>";if(item.notice)row.append(node("b",item.notice));d.append(row)}
   function choose(go){for(const r of got)friendTest.progress(go?"すぐ遊ぶ":"あとで",r.level);d.close();if(go)start((sword||last).play)}
   d.append(button(sword?.playLabel||L.nowPlay,()=>choose(true)),button(L.later,()=>choose(false)));
   d.oncancel=e=>{e.preventDefault();choose(false)};d.showModal();if(!mute)mix.dodon()
 }
 function start(action){
   audio();if(matGame.active)$("practiceHome").click();else if(state!=="menu")toMenu();
   const table={kyuri:["kyuri","kitchen"],root:["root","kitchen"],challenge:["maki","kitchen"],katana:["maki","katana"],ken:["maki","katana",true],desk:["desk","katana",true]};
   if(table[action])return matGame.direct(...table[action]);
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
   if(p.newModes.includes(id)){p.newModes=p.newModes.filter(x=>x!==id);save();update()}
   guide129.start(["shuriken","odachi"].includes(gear.id)&&["normal","hard"].includes(id)?gear.id:id)
 }
 function mount(){
   const wrap=node("div");wrap.id="goal129";$("journey").before(wrap);
   const way=button(L.road,road);way.setAttribute("aria-label",L.path);wrap.append($("journey"),way);
   const badge=button("",road);badge.id="level96";$("level96").replaceWith(badge);
   $("modes").addEventListener("click",e=>{const b=e.target.closest("button.sealed");if(!b)return;e.stopImmediatePropagation();locked(MODES[Number(b.id.slice(1))][0])},true);
   $("feelDialog").querySelector("details").before(button(L.help,()=>guide129.menu()));
   update();ledger.home();
   if(!p.guided&&p.level===1){wrap.classList.add("start129");p.guided=true;save()}
 }
 function selectLevel(l){
   pending=[];p={...fresh(l),v129:true};if(l===10)p.total=levels[8].goal;
   save();$("tune").open=false;if(matGame.active)$("practiceHome").click();else toMenu();
   gear.equip(l>=4?"katana":"kitchen");update()
 }
 async function init(){
   const cfg=await guide129.ready;levels=cfg.levels;L=cfg.text;
   const raw=read(key,null);
   const prev=raw&&typeof raw==="object"&&!Array.isArray(raw)?raw:null;
   p={...fresh(1),...prev};
   if(!Number.isInteger(p.level)||!levels[p.level-1])p.level=1;
   for(const field of ["n","total","tries"])if(!Number.isSafeInteger(p[field])||p[field]<0)p[field]=0;
   if(p.staged){
     // The staged build counted entirely different objectives at levels 1–8.
     if(p.level<=8)p.n=p.tries=0;
     for(const field of ["staged","firstDay","kept","awards","waiting"])delete p[field]
   }
   p.newModes=Array.isArray(p.newModes)?p.newModes.filter(k=>["sen","setsuna","spot"].includes(k)):[];
   p.gold=p.gold===true&&p.level===10;
   if(p.level===3&&(p.wood||p.n>0)){p.level=4;p.n=0}
   p.v129=true;delete p.legacyStages;
   delete p.wood;delete p.teacher;delete p.day;
   for(const r of levels)if(r.level<p.level)grant(r);
   if(p.level>=4||p.hasSword===true)gear.equip("katana");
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
 return {init,mount,update,record,save,allowed,resume,gate,lock,play,
    get sword(){return !!p&&(p.level>=4||p.hasSword===true)},get straw(){return !!p&&(p.level>=3||ledger.progress("root")>=10)},get reward(){return p.gold?L.all:remaining()},
    get freeze(){return false},get p(){return p},get limit(){return levels[2].goal},
    get light(){return p.gold?"#ffce44":allowed(9)||catalog.title?p.light:"#b2faff"},
    resetRun(){counted=false;run=0;update()},
    finishRun(){if(!counted&&p.level===6&&++p.tries>=rule().fallback)promote();counted=true;save();update()},
    release(id){record(p.level===8&&id==="desk"?"desk":"ken",1,0)}
 }
})();