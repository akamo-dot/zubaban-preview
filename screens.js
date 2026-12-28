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
 log.querySelector("h2").append(button("close96","閉じる",()=>log.close()));log.append(content);
 const back=()=>{document.body.classList.toggle("shade96");return document.body.classList.contains("shade96")?"背景　暗め":"背景　通常"};
 if(dash){
   document.body.classList.add("runner96");
   el("pause").className="pause96";
   el("quit2").textContent="やり直す";
   el("quit2").onclick=()=>window.restartDash96();
   const shade=button("dashBg96","背景　通常",()=>shade.textContent=back());
   const nav=el("menu").querySelector("nav");nav.append(shade);
   nav.prepend(button("dashRank96","順位",()=>{content.innerHTML=ledger.dashRank()+ledger.details();log.showModal();log.scrollTop=0}));
   nav.prepend(el("dashShare"));
   el("tag").after(el("ttl"));el("sub").after(el("runOwner"));
   return
 }
 el("mr").textContent="順位";
 el("rank").querySelector("h2").textContent="端末内順位";
 el("tabs").before(button("logButton","記録を見る　›",history));

 el("feelDialog").querySelector("details").before(el("install"));
 installed();
 const shop=button("shop96","ショップ",()=>info("ショップ","準備中です。"));
 shop.disabled=true;shop.title="準備中";el("menu").querySelector("nav").append(shop);
 const note=dialog("info96",""),copy=node("p","");note.append(copy,button("","閉じる",()=>note.close()));
 function info(title,str){note.querySelector("h2").textContent=title;copy.textContent=str;note.showModal()}
 window.ticketInfo=t=>info(t,"お試し券は腕前のごほうびで入手できます。券の配布は準備中です。");
 window.living96=()=>{
   if(playStats.read("living.prompt",false))return;
   try{previewLocal.setItem("living.prompt","true")}catch{}
   const d=dialog("invite96","次はリビングを斬る？");
   d.append(button("","リビングを見る",async()=>{
      d.close();if(!matGame.active)await matGame.enter();
      const card=el("cards").querySelector('[data-id="suite_tv"]');card?.scrollIntoView({block:"center"});card?.focus()
   }),button("","あとで",()=>d.close()));d.showModal()
 };
 el("modes").before(el("journey"));el("identity").append(node("span","level96",el("journey").querySelector("span").textContent));
 const stop=dialog("stop96","一時停止");
 const onMat=()=>matGame.active;
 let started;function close(){if(mode==="setsuna"&&Z?.shown)Z.shown+=performance.now()-started;stop.close();playStats.pause(false);arcadeMusic.play(onMat()?"practice":mode)}
 const audioButton=button("snd96","",()=>{el("snd").click();audioButton.textContent=el("snd").textContent;el("matSound").textContent=audioButton.textContent});
 const bg=button("bg96","背景",()=>{if(onMat())bg.textContent=back();else{el("bg").click();bg.textContent="背景　"+(bgi+1)+" / "+BGS.length}});
 stop.append(button("","再開",close),button("","やり直す",()=>{close();if(onMat())el("new").click();else launch(mode,lastTarget)}),button("","ホーム",()=>{close();if(onMat())el("practiceHome").click();else toMenu()}),audioButton,bg);
 stop.oncancel=e=>{e.preventDefault();close()};
 const pauseButton=button("pause96","一時停止",()=>{
   if(stop.open)return;
   audioButton.textContent=el("snd").textContent;bg.textContent="背景";
   started=performance.now();stop.showModal();playStats.pause(true);arcadeMusic.pause();mix.flush();blades.stop()
 });
 pauseButton.className="pause96";document.body.append(pauseButton);
 el("end").prepend(el("medal"));
}