"use strict";
const ledger=(()=>{
 const key="zubaban.records.2",tiers=["ノーマル","ハード","修羅"],slice=["normal","hard","shura"],dash=["dash","dash1","dash2"];
 const names={setsuna:"刹那斬り",sen:"千枚斬り",spot:"指定斬り"},targets=["仕事机","巻藁","大根","きゅうり","リビング","食器棚","美術館","バルーン"];
 const baseKey=k=>k.replace(/Claw$/,"");
 const unit=k=>dash.includes(baseKey(k))?"m":slice.includes(baseKey(k))?"斬":k==="sen"?"点":"本";
 const read=(k,d)=>playStats.read(k,d),save=()=>{try{previewLocal.setItem(key,JSON.stringify(data))}catch{}};
 const valid=v=>v&&typeof v==="object"&&!Array.isArray(v);
 function refresh(){
   const fresh=read(key,null);
   if(valid(fresh)&&valid(fresh.rows)){
     data=fresh;if(!Number.isFinite(data.total))data.total=0
   }
 }
 const row=k=>{
   const r=valid(data.rows[k])?data.rows[k]:(data.rows[k]={});
   for(const field of ["plays","cuts"])if(!Number.isFinite(r[field]))r[field]=0;
   for(const field of ['scores','weapons'])if(r[field]!=null&&!Array.isArray(r[field]))delete r[field];
   return r
 };
 let data=read(key,null),run,seq=0,last;
 const alias=t=>t==="テレビ台"?"リビング":t==="仕事場"?"仕事机":t;
 if(!valid(data)||!valid(data.rows))data=null;else if(!Number.isFinite(data.total))data.total=0;
 if(!data){
   data={rows:{},total:0};
   try{for(const k of Object.keys(previewLocal))if(k.startsWith(playStats.prefix)){
     for(const [id,[plays,,cuts]] of Object.entries(read(k,{}))){
       if(!/^[mt]\//.test(id))continue;
       const t=id.startsWith("t/"),m=alias(id.slice(2));
       if(!t)data.total+=cuts;
       if(t&&!targets.includes(m))continue;
       if(!t&&["dash","hard"].includes(m)){data[m+"History"]=(data[m+"History"]||0)+plays;continue}
       const r=row(m);r.plays+=plays;r.cuts+=cuts;
     }
   }}catch{}
   save()
 }
 function best(k){
   let r=row(k),v=r.best??null;
   const old=read("kirihodai-v1-rank",{})[k]?.[0]?.v;
   const i=slice.indexOf(k),j=dash.indexOf(k);
   if(i>=0){
     const a=read(["kirihodai-v1-rec","kirihodai-v1-hard","zubaban-shura"][i],{});
     r.combo=Math.max(r.combo||0,a.c||0);v=Math.max(v,a.n||0,i?0:read("kirihodai-v1-best",0),old||0)||v
   }else if(j>=0)v=Math.max(v,read(["zubaban-dash-city-best","zubaban-dash-hard","zubaban-dash-shura"][j],0))||v;
   else if(old>0)v=v==null?old:k==="setsuna"?Math.min(old,v):Math.max(old,v);
   return v
 }
 const format=(k,v)=>v==null?"－":v===false?"失敗":k==="setsuna"?(v/1000).toFixed(3)+"秒":v+unit(k);
 const place=m=>["住宅街","商店街","工事中","駅前","オフィス","妖怪街・宵の辻","妖怪街・傘小路","妖怪街・百鬼通り","妖怪街・鬼火横丁","学校","台所","宇宙","スーパー","虹の国","ゲームセンター","走破"][[125,250,375,500,1100,1225,1350,1475,1600,2200,2900,3500,4100,4700,5000,Infinity].findIndex(n=>m<n)];

 // Wall time spent actually in play, including slow-motion, excluding pause and background.
 let held132=false,from132=null;
 function clock132(held=held132){
   const now=performance.now();
   if(run&&!run.done&&from132!==null)run.ms+=Math.max(0,now-from132);
   held132=held;from132=held||document.hidden?null:now
 }
 document.addEventListener("visibilitychange",()=>clock132());
 function begin(m,weapon,target,sample){
   leave();
   let k=m==="practice"?alias(target):m==="dash"?dash[arcade.tier]:m==="hard"?slice[arcade.tier]:m;
   if((dash.includes(k)&&["大太刀","妖刀","手裏剣"].includes(weapon))||(slice.includes(k)&&["大太刀","妖刀","手裏剣","三本かぎ爪"].includes(weapon)))k+="Claw";
   from132=null;run={m,k,weapon,sample,base:best(k),cuts:0,pops:0,ms:0};clock132(false);last=null
 }
 function end(v,combo=0,aborted=false){
   if(!run||run.done)return;
   clock132(true);
   const {k,m,weapon,cuts,pops,base}=run;
   if(run.revived&&playStats.enabled()){
     const item=m==="dash"?"dash":"slice",ms=Math.round(run.ms);
     try{
       const key="zubaban.store.events."+playStats.day(),rows=playStats.read(key,{}),field="復活後/"+item+" 秒";
       rows[field]=(rows[field]||0)+ms/1000;previewLocal.setItem(key,JSON.stringify(rows))
     }catch{}
     friendTest.reviveTime?.(item,ms)
   }
   friendTest.score(v);run.done=true;refresh();best(k);const r=row(k);
   if(!run.revived&&!run.started)r.plays++;
   data.total+=cuts-(run.saved||0);r.cuts+=cuts-(run.saved||0);run.saved=cuts||0;
   if(m==="practice"){
     if(cuts||pops)r.fresh=true;
     if(k==="バルーン")r.pops=(r.pops||0)+pops;
     return save()
   }
   r.last=v;r.combo=Math.max(r.combo||0,combo);if(weapon)r.weapons=[...new Set([...(r.weapons||[]),weapon])];
   const fresh=v!==false&&v>0&&(base==null||(k==="setsuna"?v<base:v>base));
   if(fresh)r.fresh=true;
   if(v!==false)r.best=fresh?v:base??v;
   if(dash.includes(k)||slice.includes(k))data[m==="dash"?"runLast":"sliceLast"]=k;
   last={k,v,base,fresh,swings:cuts,revived:!!run.revived};
   if(slice.includes(baseKey(k))){r.swingBest=Math.max(r.swingBest||0,cuts);r.lastSwings=cuts;catalog.award("slice",slice.indexOf(baseKey(k)),cuts,!aborted)}
   if(dash.includes(baseKey(k))){
     catalog.award("dash",dash.indexOf(baseKey(k)),v,!aborted);
     if(!aborted&&!run.revived){
       const list=r.scores??=[];run.prior=list.slice();
       last.place=list.filter(x=>x>=v).length+1;
       list.push(v);list.sort((a,b)=>b-a);r.scores=list.slice(0,100)
     }
   }
   save()
 }
 function leave(){
   if(run&&!run.done&&(run.cuts||run.pops||run.revived)){const [v,c]=run.sample?.()||[0];end(v,c,true)};
   run=null
 }
 function stat(t){const r=row(alias(t));if(!r.cuts&&!r.pops)return "まだ斬っていない";return (t==="バルーン"?(r.pops??(r.plays?"－":0))+"個":r.cuts+"太刀")+"・"+r.plays+"回"}
 function home(consume=false){
   if(!document.querySelector("#maki small"))return;
   refresh();
   function write(id,str,ks){
     const el=document.querySelector("#"+id+" small");if(!el||el.parentElement.classList.contains("sealed"))return;
     el.innerHTML=str;el.parentElement.classList.toggle("fresh111",ks.some(k=>row(k).fresh)); if(consume)for(const k of ks)row(k).fresh=false
   }
   const value=k=>{
     const b=best(k);
     return '<b class="'+(row(k).fresh?'gold111':'')+'">'+(b==null?'－':k==="setsuna"?format(k,b):b+'<sub>'+unit(k)+'</sub>')+'</b>'
   };
   for(const [id,ks] of [["runCity",dash],["m0",slice]]){
     const none=ks.every(t=>best(t)==null);
     write(id,none?"まだ記録なし":ks.map((t,i)=>"<em>"+tiers[i]+value(t)+"</em>").join(""),ks)
   }
   for(const [i,k] of Object.keys(names).entries()){
     write("m"+(i+2),best(k)==null?"記録なし":value(k),[k])
   }
   const all=targets.filter(k=>data.rows[k]);
   const total=all.reduce((s,t)=>s+row(t).cuts,0);
   const gold=all.some(k=>row(k).fresh)?' class="gold111"':'';
   write("maki",'<b'+gold+'>合計 '+total.toLocaleString()+'太刀</b>',all);
   if(consume)save()
 }
 function details(){
   refresh();
   let h="<small>全モードの合計</small><strong>"+data.total.toLocaleString()+"太刀</strong>";
   for(const [name,ks,history] of [["疾走斬り",dash,data.dashHistory],["斬り放題",slice,data.hardHistory],["時間・精度",Object.keys(names)]]){
     h+="<h3>"+name+(ks===dash||ks===slice?" ・ 通常の部":"")+"</h3>";
     ks.forEach((k,i)=>{
       const b=best(k),r=row(k);
       h+="<section><b>"+(names[k]||tiers[i])+"</b>　"+format(k,b)+"　"+r.plays+"回";
       const extra=[r.last==null?"":"前回 "+format(k,r.last),ks===dash&&b!=null?place(b):"",r.combo?r.combo+"連斬":"",r.lastSwings!=null?"前回 "+r.lastSwings+"太刀":"",ks===slice?r.weapons?.join("、"):""].filter(Boolean);
       if(extra.length)h+="<small>"+extra.join(" ・ ")+"</small>";
       h+="</section>"
     });
     if(ks===dash||ks===slice){
       h+="<h3>"+name+" ・ 特別武器の部</h3>";
       ks.forEach((k,i)=>{
         const id=k+"Claw",r=row(id);
         h+="<section><b>"+tiers[i]+"</b>　"+format(id,best(id))+"　"+r.plays+"回<small>前回 "+format(id,r.last)+"</small></section>"
       })
     }
     if(history)h+="<small>難易度不明の過去分 "+history+"回</small>"
   }
   h+="<h3>試し斬り</h3>"+targets.map(t=>"<section>"+(t==="仕事机"?"仕事場":t)+"　"+stat(t)+"</section>").join("");
   return h
 }
 addEventListener("pagehide",leave);
 addEventListener("pointerdown",()=>seq++,true);
 function dashRank(i=arcade.tier,special=false){
   refresh();const r=row(dash[i]+(special?"Claw":""));
   return "<h3>疾走斬り ・ "+tiers[i]+(special?"　特別武器の部":"　通常の部")+"　端末内順位</h3>"+[...(r.scores||[])].sort((a,b)=>b-a).slice(0,10).map((n,i)=>"<section>"+(i+1)+"位　"+n+"m　"+place(n)+"</section>").join("")
 }
 function difference(){
   if(!last)return "";
   const {v,base,k,fresh}=last;
   if(v===false)return base?"自己最速 "+format(k,base):"記録なし";
   if(base==null)return v?"初記録":"記録なし";
   if(base===v)return "自己最高タイ";
   return (fresh?"自己新記録　":"自己最高まで ")+format(k,Math.abs(v-base))+(fresh?"更新":"")
 }
 function checkpoint(weapon){
   if(!run||run.done||run.m!=="practice"||run.cuts===(run.saved||0))return;
   const r=row(run.k),n=run.cuts-(run.saved||0);
   if(!run.started){r.plays++;run.started=true}
   if(run.k==="巻藁"&&weapon==="katana")r.katana=(r.katana||0)+n;
   r.cuts+=n;data.total+=n;run.saved=run.cuts;save()
 }
 function progress(event){
   if(event==="katana")return Number(row("巻藁").katana)||0;
   return event==="root"?row("大根").cuts:event==="kyuri"?row("きゅうり").cuts:0
 }
 return {checkpoint,progress,clock:clock132,eligible(){clock132();return !!run&&!run.revived&&run.ms>=30000},get swings(){return run?.cuts||0},dashRank,difference,begin,end,leave,stat,home,details,get last(){return last},get active(){return run&&!run.done},
 cut(flame){if(run&&!run.done&&(flame||run.seq!==seq)){run.cuts++;if(!flame)run.seq=seq;return true}return false},
 next(){seq++},pop(){if(run)run.pops++},revive(){if(run?.done&&!run.revived){if(run.prior){refresh();row(run.k).scores=run.prior;save()}run.done=false;run.revived=true;run.ms=0;clock132(false);return true}return false},
 get dev(){return new URLSearchParams(location.search).get("dev")==="1"}}
})();