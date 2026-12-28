"use strict";
const arcade=(()=>{
 const el=id=>document.getElementById(id);
 const get=(k,d)=>{try{return JSON.parse(previewLocal.getItem(k))??d}catch{return d}};
 const save=(k,v)=>{try{previewLocal.setItem(k,JSON.stringify(v))}catch{}};
 const names=["ノーマル","ハード","修羅"];
 const gates={normal:[0,50,120],dash:[0,500,1500]};
 const dashKeys=["zubaban-dash-city-best","zubaban-dash-hard","zubaban-dash-shura"];
 const sliceKeys=["kirihodai-v1-rec","kirihodai-v1-hard","zubaban-shura"];
 let level=0,photo="",player=get("zubaban-profile",{});
 const record=(id,i)=>id==="dash"?get(dashKeys[i],0):Math.max(get(sliceKeys[i],{}).n||0,i===0?+get("kirihodai-v1-best",0):0);
 function masterEnabled(){try{return ["1","2"].includes(previewSession.getItem("settings.unlock"))||new URLSearchParams(location.search).get("dev")==="1"&&previewLocal.getItem("kirihodai.master")==="on"}catch{return false}}
 const can=(id,i)=>(el("dashShare")?masterEnabled():gear.all)||i===0||(id==="dash"?record(id,i-1):catalog.read().swings[i-1])>=gates[id][i];
 if(el("dashShare")){
   try{const n=Number(previewSession.getItem("runTier"));if([1,2].includes(n)&&can("dash",n))level=n}catch{}
 }
 function choose(id,go){

   const d=el("tiers"),unit=id==="dash"?" m":"斬";
   d.querySelector("h2").textContent=id==="dash"?"疾走斬り":"斬り放題";
   d.dataset.game=id;
   d.querySelectorAll("button[data-tier]").forEach((b,i)=>{
     b.disabled=!can(id,i);
     b.querySelector("small").textContent=b.disabled?"🔒 "+names[i-1]+"で "+gates[id][i]+(id==="dash"?unit:"太刀"):"最高 "+record(id,i)+unit+(id==="normal"?" ・ "+catalog.read().swings[i]+"太刀":"");
     b.onclick=()=>{if(!can(id,i))return;level=i;d.close();if(id==="dash")try{previewSession.setItem("runTier",i)}catch{}go(i)}
   });
   infinite157.menu(d,id);d.showModal()
 }
 const knownKey="kirihodai-v1-players";
 function recent(){
   const old=get("kirihodai-v1-rank",{});
   return [...new Set([player.name,...(Array.isArray(get(knownKey,[]))?get(knownKey,[]):[]),...Object.values(old||{}).flat().map(q=>q?.n)].filter(n=>typeof n==="string"&&n&&n!=="プレイヤー"&&n!=="名無し"))]
 }
 function remember(n){
   if(n&&n!=="プレイヤー")save(knownKey,[n,...recent().filter(x=>x!==n)])
 }
 function options(row,current,select){
   row.replaceChildren();
   for(const n of [...new Set([current,player.name||"プレイヤー",...recent(),"プレイヤー"])]){
     if(!n)continue;
     const b=document.createElement("button");b.type="button";b.textContent=n;
     b.setAttribute("aria-pressed",String(n===current));b.onclick=()=>select(n);row.append(b)
   }
 }
 function rename(current,done){
   const d=document.createElement("dialog");d.className="namePicker";
   d.innerHTML='<form><h2>今回の記録の名前</h2><div class="nameOptions"></div><label>新しい名前<input maxlength="8" placeholder="8文字まで" enterkeyhint="done"></label><div class="nameActions"><button type="button">戻る</button><button>この名前で保存</button></div></form>';
   document.body.append(d);
   const submit=n=>{remember(n);done(n);d.close()};
   options(d.querySelector(".nameOptions"),current,submit);
   d.querySelector(".nameActions button").onclick=()=>d.close();
   d.querySelector("form").onsubmit=e=>{e.preventDefault();submit(d.querySelector("input").value.trim()||"プレイヤー")};
   d.onclose=()=>d.remove();d.showModal()
 }
 function setup(){
   const menu=el("menu"),nav=menu.querySelector("nav");
   el("install").setAttribute("aria-label","ホーム画面に置く");el("m1").hidden=true;el("m1").disabled=true;
   const cards=el("modes");
   for(const id of ["maki","m0","runCity","m3","m2","m4"])cards.append(el(id));
   const profile=el("identity"),form=el("profileEdit");
   profile.append(el("journey"));menu.append(profile);
   const draw=()=>{el("avatar").src=player.photo||"./192.png";el("nick").textContent=player.name||"プレイヤー"};
   draw();
   el("editMe").onclick=()=>{photo=player.photo;el("displayName").value=player.name||"";el("pic").src=photo||"./192.png";
     const row=el("profileNames");
     const choose=n=>{el("displayName").value=n==="プレイヤー"?"":n;options(row,n,choose)};
     options(row,player.name||"プレイヤー",choose);form.showModal()};
   el("upload").onchange=async e=>{
     const file=e.target.files[0];if(!file)return;
     const url=URL.createObjectURL(file),im=new Image();im.src=url;
     try{await im.decode();const c=document.createElement("canvas");c.width=c.height=160;const a=Math.min(im.width,im.height);
       c.getContext("2d").drawImage(im,(im.width-a)/2,(im.height-a)/2,a,a,0,0,160,160);el("pic").src=photo=c.toDataURL("image/jpeg",.87)
     }catch{alert("別の画像を選んでください")}finally{URL.revokeObjectURL(url);e.target.value=""}
   };
   el("defaultPic").onclick=()=>{photo="";el("pic").src="./192.png"};
   el("saveMe").onclick=()=>{player={name:el("displayName").value.trim(),photo};remember(player.name);save("zubaban-profile",player);draw();form.close()};

 }
 function win(show,v){
   el("c")?.classList.toggle("resultPile",show&&!!el("medal")&&["normal","hard"].includes(mode));
   const meal=show&&!!el("medal")&&mode==="sen";document.body.classList.toggle("plate111",meal);
   document.body.classList.toggle("triumph",show);if(show)document.getElementById("hearts102")?.remove();resultPanel(show);
   if(!show){el("snow")?.remove();return}
   if(el("medal"))el("score87").textContent=v;
   if(el("medal")&&["sen","normal","hard"].includes(mode)){
     el("caption87").textContent=mode==="sen"?"千枚斬り　"+X.lines.length+"回":("斬り放題　"+names[level]);
     el("detail87").textContent=mode==="sen"?(X.newBest?"自己新記録":"千枚斬り完了"):"最大 "+maxc+" 連斬　・　最高 "+recs[mode]?.n+" 斬";
   }
   if(el("medal")&&mode==="setsuna"){
     el("caption87").textContent="刹那斬り　・　一閃";
     el("detail87").textContent=Z.phase==="foul"?"合図を待ってから画面に触れる":Z.best||!ranks.setsuna.length?"自己最速":"最速　"+fmt("setsuna",ranks.setsuna[0].v)
   }
   if(el("medal")&&mode==="spot"){
     el("caption87").textContent="指定斬り　・　命中";
     el("detail87").textContent=X.place===1?"自己新記録":"水色の帯を狙って一太刀"
   }
   if(el("medal")){
     el("detail87").textContent=[ledger.difference(),["normal","hard"].includes(mode)?catalog.reward("slice",ledger.last?.swings||0):["sen","spot"].includes(mode)&&pathA.p.level===7?pathA.reward:""].filter(Boolean).join("\n");
     el("send").hidden=false
   }
   if(meal||matchMedia("(prefers-reduced-motion: reduce)").matches||el("snow"))return;
   const snow=document.createElement("div");snow.id="snow";snow.setAttribute("aria-hidden","true");
   for(let i=0;i<32;i++){
     const b=document.createElement("i");b.style.cssText="left:"+Math.random()*115+"%;animation-duration:"+(4+Math.random()*6)+"s;animation-delay:"+(-Math.random()*9)+"s";snow.append(b)
   }
   document.body.append(snow)
 }
 return {resetTier(){level=0},setup,rename,choose,win,get tier(){return level},get name(){return names[level]},get dashKey(){return dashKeys[level]},get profile(){return player.name||""},get sliceKey(){return sliceKeys[level]},get hardRecord(){return get(sliceKeys[level],{n:0,c:0,g:0})}}
})();