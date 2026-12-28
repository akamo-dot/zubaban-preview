"use strict";
function reviewUI(){
 const el=id=>document.getElementById(id),dash=!!el("dashShare");
 const node=(tag,id,text="")=>{let n=document.createElement(tag);n.id=id;n.textContent=text;return n};
 const button=(id,text,fn)=>{let n=node("button",id,text);n.onclick=fn;return n};
 const dialog=(id,title)=>{
   const d=node("dialog",id);d.className="sheet96";d.append(node("h2","",title));document.body.append(d);return d
 };
 const log=dialog("log96","記録"),content=node("div","history96");
 const history=()=>{content.innerHTML=ledger.details();log.showModal();log.scrollTop=0};
 log.querySelector("h2").prepend(button("close96","閉じる",()=>{log.close();if(el("rank"))el("rank").hidden=true}));log.append(content);
 window.dashRanks99=()=>{
   const show=i=>{
     content.innerHTML='<select aria-label="難易度">'+["ノーマル","ハード","修羅"].map((n,j)=>'<option '+(i===j?'selected':'')+'>'+n+'</option>').join('')+'</select>'+ledger.dashRank(i)+ledger.dashRank(i,true);
     content.querySelector("select").onchange=e=>show(e.target.selectedIndex)
   };show(dash?arcade.tier:0);log.showModal();log.scrollTop=0
 };
 const back=()=>{document.body.classList.toggle("shade96");return document.body.classList.contains("shade96")?"背景　暗め":"背景　通常"};
 if(dash){
   document.body.classList.add("runner96");
   el("pause").className="pause96";
   el("quit2").textContent="やり直す";
   el("quit2").onclick=()=>window.restartDash96();
   const shade=button("dashBg96","背景　通常",()=>shade.textContent=back());
   const nav=el("menu").querySelector("nav");nav.append(shade);
   nav.prepend(button("dashRank96","順位",window.dashRanks99));
   nav.prepend(el("dashShare"));
   el("tag").after(el("ttl"));el("sub").after(el("runOwner"));
   return
 }
 el("mr").textContent="順位";
 el("rank").querySelector("h2").textContent="端末内順位";
 el("tabs").before(button("logButton","記録を見る　›",history));

 el("feelDialog").querySelector("details").before(el("install"));
 installed();
 const shop=button("shop96","ショップ",catalog.shop);el("menu").querySelector("nav").append(shop);

 el("modes").before(el("journey"));el("identity").append(node("span","level96",catalog.title||el("journey").querySelector("span").textContent));
 const stop=dialog("stop96","一時停止");

 let started;function close(){odachi.resume();if(mode==="setsuna"&&Z?.shown)Z.shown+=performance.now()-started;stop.close();ledger.clock(false);playStats.pause(false);arcadeMusic.play(mode)}
 const audioButton=button("snd96","",()=>{el("snd").click();audioButton.textContent=el("snd").textContent;el("matSound").textContent=audioButton.textContent});
 const bg=button("bg96","背景",()=>{{el("bg").click();bg.textContent="背景　"+(bgi+1)+" / "+BGS.length}});
 stop.append(button("","再開",close),button("","やり直す",()=>{close();launch(mode,lastTarget)}),button("","ホーム",()=>{close();toMenu()}),audioButton,bg);
 stop.oncancel=e=>{e.preventDefault();close()};
 const pauseButton=button("pause96","一時停止",()=>{
   if(stop.open||matGame.active)return;guide129.hide();
   audioButton.textContent=el("snd").textContent;bg.textContent="背景";
   started=performance.now();odachi.pause();stop.showModal();ledger.clock(true);playStats.pause(true);arcadeMusic.pause();mix.flush();blades.stop()
 });
 pauseButton.className="pause96";document.body.append(pauseButton);
 el("end").prepend(el("medal"));
}
// Preserve native controls (share activation, retry and rename handlers) across both pages.
function resultPanel(show){
 const id=k=>document.getElementById(k);
 id('victory')?.restore();
 if(!show)return;
 queueMicrotask(()=>{
 if(!document.body.classList.contains('triumph')||id('victory'))return;
 const dash=!!id('runOwner'),box=document.createElement('div'),back=[];
 box.id='victory';
 box.innerHTML='<section><h2></h2><strong></strong><p></p><footer></footer></section>';
 const panel=box.firstChild,nav=panel.lastChild;
 panel.children[0].textContent=dash?'疾走斬り　'+arcade.name:id('caption87').textContent;
 panel.children[1].textContent=id(dash?'ttl':'score87').textContent;
 panel.children[2].textContent=id(dash?'sub':'detail87').textContent;
 function move(key,where=panel){
 const b=key==='home'?document.querySelector('#menu nav a'):id(key);
 if(!b)return;
 const mark=document.createComment(key);b.before(mark);back.push(()=>mark.replaceWith(b));
 where.append(b);
 }
 panel.removeChild(nav);
 const owner=dash?'runOwner':'owner89';
 if(!id(owner).hidden)move(owner);
 if(window.earned102){const bonus=document.createElement("b");bonus.textContent=window.earned102;bonus.style.color="#ffda79";panel.append(bonus);window.earned102=""}
 move(dash?'revive':'continue99'); move(dash?'go':'again');

 panel.append(nav);
 for(const k of dash?['dashShare','dashRank96','home']:['send','er','em'])move(k,nav);
 box.restore=()=>{back.forEach(fn=>fn());box.remove()};

 if(ledger.last?.fresh)box.classList.add("new111");
 if(!dash&&mode==="sen"){
   box.classList.add("meal111");
   const c=document.createElement("canvas");c.width=800;c.height=640;box.prepend(c);
   const ctx=c.getContext("2d");ctx.scale(2,2);serveCabbage(X,ctx,true);
   // Crop the transparent headroom to centre the visible plate and panel as one unit.
   const portion=X.lines.length?Math.min(1,.14+.86*Math.log1p(X.lines.length/4)/Math.log1p(35)):0;
   const h=Math.min(640,Math.ceil(2*(122+234*portion)));
   const pixels=ctx.getImageData(0,640-h,800,h);c.height=h;ctx.putImageData(pixels,0,0)
 }
 document.body.append(box);
 });
}

function showLife(n,el,guard=false){
 if(!el){
 el=document.getElementById("hearts102");
 if(!el){el=document.createElement("div");el.id="hearts102";document.body.append(el)}
 }
 const key=n+":"+guard;
 if(el.dataset.hp===key)return;
 const old=Number(el.dataset.hp?.split(":")[0]);
 el.dataset.hp=key;el.className="life102";el.setAttribute("aria-label","ライフ "+n);
 el.innerHTML=[1,2,3].map(i=>'<img alt="" src="./city/heart.svg" class="'+(i>n?i<=old?"lose empty":"empty":i>old?"heal":"")+'">').join("")+(guard?'<img alt="防御" src="./city/guard.svg">':"")
}

function continue132(button,mode,resume){
  if(button.disabled||button.hidden)return;
  button.disabled=true;
  const cancel=()=>{button.disabled=false};
  const done=()=>{
    if(!button.isConnected||button.hidden||!button.closest("#victory")||document.getElementById("count132"))return cancel();
    const dialog=document.createElement("dialog");dialog.id="count132";document.body.append(dialog);
    dialog.oncancel=e=>e.preventDefault();dialog.showModal();
    let n=3;
    function tick(){
      if(document.hidden){setTimeout(tick,150);return}
      if(!n){dialog.close();dialog.remove();cancel();resume();return}
      const mark=document.createElement("b");mark.textContent=n--;dialog.replaceChildren(mark);
      setTimeout(tick,850)
    }
    tick()
  };
  catalog.event("復活使用",mode);
  if(typeof window.adBreak!=="function")return done();
  let watched=false;
  try{window.adBreak({type:"reward",name:mode+"-continue",beforeReward:go=>go(),adViewed:()=>watched=true,adBreakDone:()=>watched?done():cancel()})}catch{cancel()}
}
