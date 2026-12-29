"use strict";
const catalog=(()=>{
 const key="zubaban.rewards.1",stats="zubaban.store.events.",swingKeys=["kirihodai-v1-rec","kirihodai-v1-hard","zubaban-shura"];
 const read=()=>{
   const raw=playStats.read(key,{}),d=raw&&typeof raw==="object"&&!Array.isArray(raw)?raw:{};
   for(const k of ["earned","used"])if(!d[k]||typeof d[k]!=="object"||Array.isArray(d[k]))d[k]={};
   for(const k of ["room","weapon"])if(!Number.isSafeInteger(d[k])||d[k]<0)d[k]=0;
   if(!Array.isArray(d.swings))d.swings=null;
   return d
 };
 let config,items=[],current={},pending={};
 const item=id=>items.find(v=>v.id===id),price=id=>item(id).prototype?"試作中":"¥"+item(id).price;
 const save=d=>previewLocal.setItem(key,JSON.stringify(d));
 const runner=!!document.getElementById("dashShare");
 function event(action,id){
   if(!playStats.enabled())return;friendTest.event(action,id);
   try{
     const k=stats+playStats.day(),rows=playStats.read(k,{}),field=action+"/"+id;
     rows[field]=(rows[field]||0)+1;previewLocal.setItem(k,JSON.stringify(rows))
   }catch{}
 }
 const ready=assets99.json("./products.json").then(c=>{
   config=c;items=c.items.filter(o=>o.public);
   const d=read();
   if(!d.yotoFireTrial){
     d.yotoFireTrial=true;
     if(d.used.odachi){d.used[d.yotoTrial?"legacyYoto":"legacyOdachi"]=true;delete d.used.odachi}
     save(d)
   }
   if(!d.swings){
     d.swings=swingKeys.map((k,i)=>Math.max(playStats.read(k,{}).n||0,i?0:playStats.read("kirihodai-v1-best",0),playStats.read("kirihodai-v1-rank",{})[["normal","hard","shura"][i]]?.[0]?.v||0));
     save(d)
   }
   for(const k of Object.keys(previewLocal))if(k.startsWith(stats)&&k.slice(stats.length)<playStats.day(new Date(Date.now()-89*864e5)))previewLocal.removeItem(k);
 });
 ready.catch(()=>{});
 const label=k=>k==="room"?"部屋お試し券":k==="weapon"?"武器お試し券":"称号と刃の光";
 function sheet(title){
   const d=document.createElement("dialog");d.className="sheet96 store99";
   d.innerHTML="<header><h2>"+title+"</h2><button>閉じる</button></header>";
   d.querySelector("button").onclick=()=>d.close();d.onclose=()=>d.remove();document.body.append(d);return d
 }
 function award(game,tier,n,notify=true){
   const d=read();if(game==="slice")d.swings[tier]=Math.max(d.swings[tier],n);
   const newOnes=[];
   config.thresholds[game].forEach((goal,i)=>{
     const id=game+i,type=["room","weapon","title"][i];
     if(n<goal||d.earned[id])return;
     d.earned[id]=true;if(i<2)d[type]++;
     newOnes.push(i<2?label(type):"称号「"+config.titles[game]+"」と刃の光");
     event("獲得",id+"-"+type)
   });
   save(d);
   if(!runner&&d.earned[game+"2"]&&document.getElementById("lightChoice")){
     const choice=document.getElementById("lightChoice");choice.hidden=false;
     if(![...choice.options].some(o=>o.value===config.lights[game]))choice.add(new Option(config.titles[game],config.lights[game]))
   }
   if(notify&&newOnes.length){
     if(ledger.last&&(!runner?mode==="normal"||mode==="hard":true)&&!document.body.classList.contains("opening")){window.earned102=newOnes.join(" ・ ")+" 獲得";return}
     const el=sheet("ごほうび獲得");el.id="earned99";
     el.insertAdjacentHTML("beforeend",'<div class="ticket99">✦<br>'+newOnes.join("<br>")+'</div><p>'+(game==="dash"?"疾走斬り　"+n+"m":"斬り放題　"+n+"太刀")+'</p><button>受け取る</button>');
     el.lastElementChild.onclick=()=>el.close();el.showModal()
   }
 }
 function migrate(){
   const d=read();
   award("slice",d.swings.indexOf(Math.max(...d.swings)),Math.max(...d.swings));
   award("dash",0,Math.max(...["zubaban-dash-city-best","zubaban-dash-hard","zubaban-dash-shura"].map(k=>playStats.read(k,0))));
 }
 function reward(game,n){
   const d=read(),i=config.thresholds[game].findIndex((v,i)=>!d.earned[game+i]);
   return i<0?"ごほうび全獲得":label(["room","weapon","title"][i])+"まで あと"+Math.max(0,config.thresholds[game][i]-n)+(game==="dash"?"m":"太刀")
 }
 function card(p){
   if(p.id==="shuriken")return '<article data-sku="shuriken"><img src="'+shuriken.icon().toDataURL()+'" style="object-fit:contain" alt=""><div><b>手裏剣</b><p>なぞった物に手裏剣が飛ぶ<br>試作中 ・ パック対象外</p><button>ほしい</button></div></article>';
   if(p.prototype)return '<article data-sku="'+p.id+'"><img src="./public/art/yoto.png" style="object-fit:contain" alt=""><div><b>妖刀（ようとう）</b><p>残り火で3秒間、次の物も斬れる<br>試作中 ・ パック対象外</p><button>ほしい</button></div></article>';
   return '<article data-sku="'+p.id+'"><img src="./public/art/shop-'+p.id+'.webp" alt=""><div><b>'+p.name+'</b><p>¥'+p.price+'</p><button>ほしい</button></div></article>'
 }
 function wire(d){
   const observer=new IntersectionObserver(list=>{for(const r of list)if(r.isIntersecting){event("表示",r.target.dataset.sku);observer.unobserve(r.target)}},{root:d,threshold:.3});
   d.addEventListener("close",()=>observer.disconnect());
   for(const a of d.querySelectorAll("[data-sku]")){
     observer.observe(a);
     const id=a.dataset.sku;
     const b=a.querySelector("button");
     if(!friendTest.src){
     a.querySelector("button").onclick=()=>{
       if(id==="odachi"||id==="shuriken")a.querySelector("button").textContent="ほしい！";event("ほしい",id);if(read().used[id])event("お試し後の希望",id);
       let msg=d.querySelector("output");if(!msg){msg=document.createElement("output");d.querySelector("header").after(msg)}
       msg.textContent="ありがとう！発売準備中です";msg.hidden=false;clearTimeout(msg.timer);msg.timer=setTimeout(()=>msg.hidden=true,2100)
     }
       continue
     }
     if(friendTest.safe()){
       for(const e of a.querySelectorAll("p,small,div:has(s)"))e.hidden=true;
       b.textContent="おうちの人に見せる";b.onclick=()=>{event("見せる",id);friendTest.parent(id==="pack"?config.pack:item(id))};continue
     }
     b.textContent=friendTest.wanted(id)?"ほしい！":"ほしい";
     b.setAttribute("aria-pressed",String(friendTest.wanted(id)));
     b.after(Object.assign(document.createElement("small"),{textContent:"まだ買えません"}));
     b.onclick=()=>{
       const on=friendTest.wish(id,a.querySelector("button"));event(on?"ほしい":"取消",id);if(on&&read().used[id])event("お試し後の希望",id);
       let msg=d.querySelector("output");if(!msg){msg=document.createElement("output");d.querySelector("header").after(msg)}
       msg.textContent=on?"ありがとう！ほしい人が多い物から準備します":"取り消しました";msg.hidden=false;clearTimeout(msg.timer);msg.timer=setTimeout(()=>msg.hidden=true,2100)
     }
   }
   d.showModal()
 }
 function shop(){
   const d=sheet("ショップ"),p=config.pack,sum=items.filter(i=>!i.prototype).reduce((n,i)=>n+i.price,0);
   d.id="shop99";
   d.insertAdjacentHTML("beforeend",'<article class="pack99" data-sku="pack"><b>'+p.name+'</b><p>'+p.copy+'</p><small>広告なしの復活つき</small><div><s>¥'+sum+'</s>　<strong>¥'+p.price+'</strong>　'+Math.round(100-p.price/sum*100)+'%引き</div><button>ほしい</button><small>'+p.notice+'</small></article>');
   for(const type of ["room","weapon"])d.insertAdjacentHTML("beforeend","<h3>"+(type==="room"?"試し斬りの部屋":"武器")+"　・　券 "+read()[type]+"枚</h3>"+items.filter(p=>p.kind===type).map(card).join(""));
   if(friendTest.src){   const poll=document.createElement("button");poll.id="poll125";poll.textContent="次は何を斬りたい？";poll.onclick=friendTest.vote;d.querySelector("header").after(poll);}
   wire(d)
 }
 function offer(id,go){
   const p=item(id);if(!p)return;
   if(current[p.kind]){const d=sheet("お試し中");d.insertAdjacentHTML("beforeend","<p>次のプレイで別の武器を選べます。</p>");d.showModal();return}
   const d=sheet(p.name),k=p.kind,n=read()[k],i=k==="room"?0:1;
   d.id="offer99";
   if(p.prototype){
     d.insertAdjacentHTML("beforeend",card(p)+(read().used[id]?"<p>無料お試し済み</p>":'<button class="use99">無料で1プレイ試す</button>'));
     const use=d.querySelector(".use99");
     if(use)use.onclick=()=>{pending[k]=id;d.close();go()};
     return wire(d)
   }
   d.insertAdjacentHTML("beforeend",card(p)+"<p>"+label(k)+"　"+n+"枚</p>"+(n?'<button class="use99">お試し券で遊ぶ</button><p>'+(i?"1プレイだけ使えます":"元に戻すか退出すると終了します")+"</p>":"<p>斬り放題で "+config.thresholds.slice[i]+"太刀<br>または疾走斬りで "+config.thresholds.dash[i]+"m<br>各1回、獲得できます</p>"));
   if(n)d.querySelector(".use99").onclick=e=>{
     if(!read()[k]||current[k])return d.close();
     e.currentTarget.disabled=true;pending[k]=id;d.close();go()
   };
   wire(d)
 }
 // Only commit after assets and scene are ready. Selections alone cost nothing.
 function activate(id){
   const p=item(id);if(!p)return true;
   const k=p.kind;if(current[k]===id)return true;
   if(pending[k]!==id)return false;
   const d=read();
   if(p.prototype){if(d.used[id])return false}
   else {if(!d[k])return false;d[k]--}
   d.used[id]=true;save(d);event("使用",id);current[k]=id;delete pending[k];return true
 }
 function end(kind){
   if(kind){delete current[kind];delete pending[kind]}
   else {current={};pending={}}
 }
 function can(id){const k=item(id)?.kind;return !!k&&(current[k]===id||pending[k]===id&&(item(id).prototype?!read().used[id]:read()[k]>0))}
 function sessionDash(id,unlock){
   previewSession.setItem("dashWeapon",JSON.stringify({id,unlock,trial:pending.weapon===id}))
 }
 function dashWeapon(){
   let a;try{a=JSON.parse(previewSession.getItem("dashWeapon"))}catch{}
   if(!a||!["kitchen","katana","claw","beam"].includes(a.id))return "katana";
   if(current.weapon)end("weapon");
   if(a.trial){pending.weapon=a.id;previewSession.removeItem("dashWeapon");return activate(a.id)?a.id:"katana"}
   return !item(a.id)||(a.unlock&&["1","2"].includes(previewSession.getItem("settings.unlock")))||ledger.dev&&a.unlock?a.id:"katana"
 }
 function revival(mode,cb){
   if(typeof window.adBreak!=="function"){cb();return}
   let ok=false;window.adBreak({type:"reward",name:mode+"-continue",beforeReward:go=>go(),adViewed:()=>ok=true,adBreakDone:()=>{if(ok)cb()}})
 }
 function pathTicket(kind){
   const d=read(),id="growth-"+kind;if(d.earned[id])return;
   d.earned[id]=true;d[kind]++;save(d);event("獲得",id)
 }
 return {pathTicket,ready,read,migrate,shop,offer,price,item,award,reward,activate,end,can,sessionDash,dashWeapon,event,revival,
   public:id=>["desk","maki","kyuri","root"].includes(id)||config.free?.includes(id)||!!item(id),get title(){const e=read().earned;return e.dash2?config.titles.dash:e.slice2?config.titles.slice:""}}
})();