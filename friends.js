"use strict";
const friendTest=(()=>{
 const q=new URLSearchParams(location.search),valid=x=>/^[af](0[1-9]|10)$/.test(x);
 const day=playStats.day,read=playStats.read;
 const put=(k,v)=>{try{previewLocal.setItem(k,JSON.stringify(v));return true}catch{return false}};
 const del=k=>{try{previewLocal.removeItem(k)}catch{}};
 const prefix="friends2.",pk=prefix+"source",dk=prefix+"developer";
 if(q.get("dev")==="1")put(dk,true);
 const dev=q.get("dev")==="1"||read(dk,false);
 const stored=read(pk,""),raw=q.get("src");
 const src=dev?"":valid(stored)?stored:valid(raw)?raw:valid(window.invite174)?window.invite174:"";
 if(src&&!dev)put(pk,src);
 const family=src.startsWith("f"),base=prefix+src+".",get=(k,f)=>read(base+k,f),set=(k,v)=>put(base+k,v);
 const endpoint=location.origin==="https://akamo-dot.github.io"&&location.pathname.startsWith("/zubaban-preview/")?"https://zubaban-test.akamo.workers.dev":"";
 const standalone=!!(navigator.standalone||matchMedia("(display-mode: standalone)").matches);
 const device=/iPhone|iPad|iPod/.test(navigator.userAgent)?"iOS":/Android/.test(navigator.userAgent)?"Android":"other";
 const current=()=>get("player",{});
 let role=family?(current().date===day()?current().role:"unknown"):"solo";
 const safe=()=>family&&role!=="adult";
 const allowed=()=>!!src&&!dev&&!read(dk,false)&&get("consent",null)===true&&!read(playStats.offKey,false);
 const names={solo:"大人だけ",adult:"大人",child:"子ども",unknown:"未選択"};
 const modes={normal:"斬り放題",hard:"斬り放題",dash:"疾走斬り",setsuna:"刹那斬り",spot:"指定斬り",sen:"千枚斬り",practice:"試し斬り",daily:"今日の一太刀"};
 const url=path=>{const u=new URL(path,location.href);if(src)u.searchParams.set("src",src);return u.href};

 const uid=()=>crypto.randomUUID();
 let user,session,screen="ホーム",clock=performance.now(),until=0,elapsed=0,firstCut=false,played=0;
 let ended=null,mode="",run="",cuts=0,ms=0,retry=false,score=null,started=false,hidden=false;
 let counts={slow:0,error:0,load:0},busy=false,items=[],flushTimer;
 const pending=()=>{try{return Object.keys(previewLocal).filter(k=>k.startsWith(base+"out.")).sort()}catch{return []}};
 function enter(){
   if(!allowed())return;
   user=get("user",null)||{id:uid(),key:uid()};set("user",user);
   const prev=get("session."+role,null),now=Date.now();
   session=prev&&now-prev.last<1800000?prev:{id:uid(),last:now,born:now,hit:false};
   firstCut=session.hit;started=true;clock=performance.now();until=clock+15000;
   log("open");flush()
 }
 function log(type,extra={}){
   if(!allowed()||!started)return;
   const ts=Date.now();session.last=ts;set("session."+role,session);
   items.push({id:uid(),ts,session:session.id,src,role,device,standalone,version:"preview170",screen,type,...extra});
   if(items.length>=20)persist()
 }
 function persist(){
   if(!items.length||!allowed())return;
   while(items.length){
     const events=items.slice(0,20);
     if(!set("out."+events[0].ts+"."+events[0].id,events))break;
     items.splice(0,events.length)
   }
 }
 function tick(){
   const now=performance.now();
   if(!hidden&&started)elapsed+=Math.max(0,Math.min(until,now)-clock);
   clock=now
 }
 function pulse(){tick();until=clock+15000}
 function sample(){
   tick();
   if(elapsed>=1||counts.load||counts.error||counts.slow||cuts||ms){
     log("time",{active:Math.round(elapsed),...counts,...(run?{run,mode,cuts,ms:Math.round(ms)}:{})});
     counts={slow:0,error:0,load:0};elapsed=ms=cuts=0
   }
 }
 async function send(beacon=false){
   if(!endpoint||!allowed()||!user||(busy&&!beacon))return;
   if(!beacon)busy=true;
   try{
     for(const key of pending()){
       if(!allowed())break;
       const events=read(key,[]).filter(e=>e.ts>Date.now()-90*86400000);
       if(!events.length){del(key);continue}
       const body=JSON.stringify({...user,events});
       if(beacon){if(!navigator.sendBeacon(endpoint+"/events",body))break;continue}
       const res=await fetch(endpoint+"/events",{method:"POST",body,credentials:"omit",referrerPolicy:"no-referrer",signal:AbortSignal.timeout(9000)});
       if(res.status===400){
         // Isolate invalid records without discarding the rest of the batch.
         if(events.length===1)del(key);
         else if(events.slice(1).every(e=>set("out."+e.ts+"."+e.id,[e])))set(key,[events[0]]);
         counts.error++;continue
       }
       if(!res.ok)break;
       del(key)
     }
   }catch{}finally{if(!beacon){busy=false;if(items.length>=20)flush()}}
 }
 function flush(beacon=false){
   if(!allowed()||!started)return;
   sample();persist();clearTimeout(flushTimer);
   if(beacon)send(true);else flushTimer=setTimeout(()=>send(),90)
 }
 function change(next){
   if(screen===next)return;
   sample();screen=next;log("screen");flush()
 }
 function begin(m,room,blade,ken){
   if(!allowed())return;
   if(!started)enter();
   if(run)finish(false);
   mode=modes[m];if(!mode)return;
   change(mode);run=uid();score=null;
   log("begin",{run,mode,room:room||"",blade:blade||"",ken:!!ken,retry,tier:["dash","normal","hard"].includes(m)?arcade.tier:0});retry=false;flush()
 }
 function finish(done=false){
   if(!run)return;
   ended={run,mode};sample();log("end",{mode,run,score,quit:!done});mode=run="";score=null;flush()
 }
 function cut(n=1){
   if(!started||!allowed())return;
   if(run)cuts+=n;
   if(!firstCut){firstCut=session.hit=true;log("first",{ms:Date.now()-session.born})}
 }
 function event(action,item){if(action==="復活使用"&&item==="dash"&&ended){run=ended.run;mode=ended.mode;change(mode)}log("store",{action,item});flush()}
 function screenNow(){
   for(const [sel,name] of [
    ["#parent125[open]","保護者確認"],["#vote125[open]","投票"],["#shop99[open],#offer99[open]","ショップ"],
    ["#daily111.weekly[open]","今日の記録"],["#daily111[open]","今日の一太刀"],["#feelDialog[open]","設定"],
    ["#victory","結果"],["#tiers[open]","難易度"],["#readyMode[open]","準備"],["#armory[open]","武器"],
    ["#rank:not([hidden])","順位"],["#picker:not([hidden])","試し斬り一覧"],["#menu:not([hidden]) #identity","ホーム"]]){
      if(document.querySelector(sel)?.getClientRects().length)return name
   }
   return mode||screen
 }
 function pause(){
   if(hidden||!started)return;
   tick();hidden=true;change(screenNow());flush(true)
 }
 function resume(){
   if(!hidden)return;hidden=false;clock=performance.now();
   if(session&&Date.now()-session.last>=1800000){const prev=mode;run="";enter();if(prev)begin(Object.keys(modes).find(k=>modes[k]===prev))}
   send()
 }
 function stop(){
   set("consent",false);started=false;run="";items=[];elapsed=cuts=ms=0;
   for(const k of pending())del(k)
 }
 async function erase(){
   const id=get("erase",null);if(!id||!endpoint||dev)return;
   try{const r=await fetch(endpoint+"/erase",{method:"POST",body:JSON.stringify(id),referrerPolicy:"no-referrer",credentials:"omit",signal:AbortSignal.timeout(8000)});
   if(r.ok)del(base+"erase")}catch{}
 }
 if(src&&!dev){
   for(const t of ["pointerdown","pointerup","keydown"])document.addEventListener(t,pulse,{capture:true,passive:true});
   document.addEventListener("pointermove",e=>{if(e.buttons&&until-performance.now()<14000)pulse()},{passive:true});
   document.addEventListener("click",e=>{if(e.target.closest("#again,#senAgain,#new")||e.target.closest("#go")&&document.querySelector("#victory"))retry=true},true);
   document.addEventListener("visibilitychange",()=>document.hidden?pause():resume());
   addEventListener("pagehide",pause);addEventListener("pageshow",resume);
   addEventListener("online",()=>{send();erase()});
   addEventListener("error",e=>{if(started)counts[e.target===window?"error":"load"]++},true);
   addEventListener("unhandledrejection",()=>{if(started)counts.error++});
   setInterval(()=>{if(started&&!hidden){if(run)log("screen");flush()}},15000);
   setInterval(()=>{if(started&&!hidden)change(screenNow())},350);
   let frame=0;
   function loop(t){if(run&&started&&!hidden&&frame&&t-frame>85&&t-frame<1500)counts.slow++;frame=t;requestAnimationFrame(loop)}
   requestAnimationFrame(loop);
   if(!dev)erase();
 }
 function node(tag,text){const el=document.createElement(tag);el.textContent=text;return el}
 function btn(label,fn){const el=node("button",label);el.onclick=fn;return el}
 function box(title,id){
   const d=document.createElement("dialog");d.className="friend125";d.id=id;
   d.append(node("h2",title));document.body.append(d);
   d.onclose=()=>d.remove();return d
 }
 function choice(title,body,items,id,cancel){
   const d=box(title,id);if(body)d.append(node("p",body));
   return new Promise(resolve=>{
     const pick=v=>{d.close();resolve(v)};
     for(const [k,label] of items)d.append(btn(label,()=>pick(k)));
     d.oncancel=e=>{e.preventDefault();pick(cancel)};d.showModal()
   })
 }
 function paint(){
   document.body.classList.toggle("young125",safe());
   for(const id of ["editMe","runOwner","owner89"]){const b=document.getElementById(id);if(b)b.disabled=safe()}
   const row=document.getElementById("players125");if(!row)return;
   row.firstChild.textContent="いま遊ぶ人："+(role==="unknown"?"　未選択":"");
   for(const b of row.querySelectorAll("button"))b.setAttribute("aria-pressed",String(b.dataset.role===role))
 }
 function select(next){
   if(role!==next){change("ホーム");flush();started=false;role=next;retry=false}
   set("player",{date:day(),role});paint();enter()
 }
 async function consent(){
   const ok=await choice(family?"おうちの方へ":"友達テスト", "ゲームをよくするため、招待番号「"+src+"」ごとに遊んだ記録を名前なしで集めています。モードや時間、ショップの反応などを90日間保存します。設定でいつでも停止・削除できます。",[[true,"OK"],[false,"集めない"]],"consent125",null);
   if(ok===null)return;
   if(ok)set("consent",true);else stop()
 }
 function restoreInvite(){
   const d=box("友達テストの招待番号","restore125");
   const list=node("select","");
   list.setAttribute("aria-label","招待番号");
   list.style.cssText="width:100%;min-height:46px;font-size:18px;border-radius:9px;padding:6px;color:#13273c;background:white";
   list.add(new Option("番号を選ぶ",""));
   for(const a of ["a","f"])for(let i=1;i<=10;i++)list.add(new Option(a+String(i).padStart(2,"0")));
   const go=btn("この番号で開く",()=>{
     if(!valid(list.value))return;
     location.replace("./?home=1&src="+list.value)
   });
   go.disabled=true;go.style.opacity=".5";
   list.onchange=()=>{go.disabled=!valid(list.value);go.style.opacity=go.disabled?".5":"1"};
   d.append(node("p","LINEで届いたURLの末尾を確認して、src= の後の番号を選んでください。"),list,go,
     btn("番号なしで遊ぶ",()=>d.close()),node("p","送信するかは次の画面で選べます。番号はあとから設定でも選べます。"));
   return new Promise(resolve=>{d.addEventListener("close",()=>resolve(),{once:true});d.showModal()})
 }
 async function start(){
   if(!src){
     const settings=document.getElementById("feelDialog");
     if(!dev&&settings&&!document.getElementById("test125")){
       const b=btn("友達テストの招待番号を選ぶ",restoreInvite);
       b.id="test125";settings.querySelector("details").before(b);
       if(standalone&&!read(prefix+"asked174",false)){
         put(prefix+"asked174",true);
         await restoreInvite()
       }
     }
     return
   }
   if(!dev&&get("consent",null)===null)await consent();
   if(family&&current().date!==day()){
     const picked=await choice("いま遊ぶ人","あとからホームで切り替えられます。",[["adult","大人"],["child","子ども"],["unknown","選ばずに進む"]],"who125","unknown");
     select(picked)
   }else{paint();enter()}
   if(family&&!document.getElementById("players125")){
     const row=node("div","");row.id="players125";row.append(node("span","いま遊ぶ人"));
     for(const k of ["adult","child"]){
       const b=btn(names[k],()=>{if(k===role)return;select(k);daily.controls()});b.dataset.role=k;row.append(b)
     }
     document.getElementById("menu").prepend(row);paint()
   }
   const settings=document.getElementById("feelDialog");
   if(settings&&!document.getElementById("test125")){
     const b=btn("友達テスト　"+src+" ・ "+(standalone?"ホーム画面":"ブラウザ"),options);b.id="test125";settings.querySelector("details").before(b);
     const link=settings.querySelector("a[href='./stats.html']");if(link)link.href="./stats.html?src="+src
   }
 }

 function options(){
   const d=box("友達テスト　"+src,"options125");
   d.append(node("p",names[role]+" ・ "+(standalone?"ホーム画面":"ブラウザ")+" ・ "+(dev?"開発用（集計対象外）":!allowed()?"集計なし":endpoint?"集計中":"接続前")));
   if(!dev){
     d.append(btn("集計の設定",async()=>{d.close();await consent();if(!started&&allowed())enter();options()}));
     if(get("user",null)||get("erase",null))d.append(btn("この端末の送信記録を消す",async()=>{
       if(!confirm("この端末の友達テストの記録を大人・子どもともに削除し、集計を停止します。ゲームの記録は残ります。"))return;
       stop();if(get("user",null)){set("erase",get("user"));del(base+"user")}
       await erase();d.querySelector("p").textContent=get("erase",null)?"削除依頼を保存しました。再接続時に送ります。":"集計記録を削除しました"
     }))
   }
   d.append(btn("閉じる",()=>d.close()));d.showModal()
 }
 const key=k=>k+"."+role;
 function wish(id,b){
   const obj=get(key("wishes"),{});obj[id]=!obj[id];set(key("wishes"),obj);
   b.textContent=obj[id]?"ほしい！":"ほしい";b.setAttribute("aria-pressed",String(obj[id]));return obj[id]
 }
 const wanted=id=>!!get(key("wishes"),{})[id];
 function vote(){
   const d=box("次は何を斬りたい？","vote125"),p=node("p","3つまで。投票の多い物から検討します。");
   const chosen=new Set(get(key("votes"),[]));d.append(p);
   const ids=["車庫","職員室","結婚式場","お父さんの宝物棚","炎の刀","氷結刀","紫電刀"];
   const icons=["🚙","🏫","🎂","🏆","🔥","❄","⚡"];
   let order=get(key("order"),null);
   if(!order){order=ids.map((_,i)=>i);for(let i=6;i;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]]}set(key("order"),order)}
   const grid=node("div","");grid.className="votes125";d.append(grid);
   for(const i of order){
     const b=btn(ids[i],()=>{if(chosen.has(i))chosen.delete(i);else if(chosen.size<3)chosen.add(i);else{p.textContent="3つまで選べます。選んだものを押すと外せます。";return}
       b.setAttribute("aria-pressed",String(chosen.has(i)));set(key("votes"),[...chosen]);log("vote",{choices:[...chosen]});flush()
     });
     b.prepend(node("i",icons[i]));b.setAttribute("aria-pressed",String(chosen.has(i)));grid.append(b)
   }
   if(!safe()&&allowed()){
     const area=node("textarea","");area.maxLength=100;area.placeholder="ひとこと（100文字まで）";
     const info=node("p","名前や連絡先は書かないでね。1日3回まで");
     const submit=btn("ひとことを送る",()=>{
       const k=key("notes."+day()),n=get(k,0),text=area.value.trim();
       if(safe()||!allowed()||!text||n>=3)return;
       if(/@|https?:|\d[\d -]{6,}\d/i.test(text)){info.textContent="連絡先やURLは書かないでね";return}
       log("note",{text});flush();set(k,n+1);area.value="";info.textContent="ありがとう！";submit.disabled=n>=2
     });submit.disabled=get(key("notes."+day()),0)>=3;d.append(info,area,submit)
   }
   d.append(btn("閉じる",()=>d.close()));d.showModal()
 }
 function parent(p){
   const intro={shuriken:"なぞった物に手裏剣が飛ぶ",odachi:"残り火で3秒間、次の物も斬れる",suite_tv:"テレビやスピーカーを斬る部屋",suite_pantry:"棚を斬ると食器が落ちて割れる部屋",suite_museum:"壺や絵を斬れる美術館",suite_balloon:"風船をタップや斬撃で割る遊び",beam:"切り口が赤く焦げる光の刃",claw:"一振りで三本の斬撃が走る武器",pack:"部屋4つと武器2本、広告なしの復活"};
   const d=box("おうちの方へ","parent125");
   d.append(node("strong",p.name+(p.prototype?"　試作中":"　¥"+p.price)),node("p",intro[p.id]),node("p","ご意見だけを伺います。購入や支払いはありません。"));
   for(const label of ["買ってもいい","今はいらない"])d.append(btn(label,()=>{event(label,p.id);d.close()}));
   d.append(btn("閉じる",()=>d.close()));d.showModal()
 }

 return {reviveTime(item,ms){log("resumed",{item,ms});flush()},progress(action,level,ms=0,subject=""){
   if(dev||!playStats.enabled()||src&&!allowed())return;
   ms=Math.min(1e10,Math.max(0,ms));
   const k="zubaban.store.events."+day(),d=read(k,{}),tag="腕前 "+(level||subject)+" "+action;
   d[tag]=(d[tag]||0)+1;
   if(ms)d[tag+" 秒"]=(d[tag+" 秒"]||0)+ms/1000;
   put(k,d);
   if(src){log("growth",{action,level,ms,subject});flush()}},src,family,allowed,start,paint,url,begin,event,parent,flush,finish,safe,cut,wanted,wish,vote,change,log,enter,
 get role(){return role},get dailyKey(){return family?base+role+".daily.":"zubaban.daily."},
 time(n){if(run)ms+=n},score(v){if(run)score=Number.isFinite(v)?v:0},config(blade,ken){if(run)log("gear",{run,blade:blade||"",ken:!!ken})},
 daily(action,pct=0){log("daily",{action,pct});flush()},load(){if(started)counts.load++}}
})();