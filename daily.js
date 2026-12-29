"use strict";
// Daily challenge uses the same object outlines and section sprites as 指定斬り.
const daily=(()=>{
 const key=()=>friendTest.dailyKey,today=playStats.day();
 const first=()=>playStats.read(key()+"seen","")!==today&&playStats.read(key()+"done",null)?.date!==today;
 let last;
 const read=()=>normalized(last?.role===friendTest.role?last.data:playStats.read(key()+"done",null));
 const save=(k,v)=>{try{previewLocal.setItem(key()+k,JSON.stringify(v))}catch{}};
 let intro=false,heard=false,flash=false,quietUntil=0;
 const day=Math.floor(Date.parse(today)/86400000);
 const subject=["apple","melon","pumpkin","onion","pine","cake","cabbage"][day%7];
 const prepare=()=>ensurePhoto(subject).catch(()=>ensurePhoto("apple"));
 let dialog,object,phase="",finger,swipe,bits;
 function init(){
   intro=!new URLSearchParams(location.search).has("home");
   if(ledger.dev){
     const badge=document.createElement("output");badge.id="audioState";document.body.append(badge);
     const update=()=>{badge.textContent=({interrupted:"中断",running:"再生中"})[ac?.state]||"停止"};
     update();setInterval(update,250)
   }
   if(first())prepare().catch(()=>{});
   if(!intro){friendTest.start().then(controls)}else shatterScreen(true);
 }
 function enable(){if(!mute){audio();arcadeMusic.wake()}}
 async function after(){
   await friendTest.start();
   intro=false;
   if(first()){save("seen",today);present()}
   else {if(!heard)flash=true;controls()}
 }
 function homeInput(e){
   if(intro||dialog?.open||$("menu").hidden||e.target.closest?.("#daily111"))return;
   enable();
   if(!flash)return;
   flash=false;quietUntil=performance.now()+480;
   $("replay").classList.add("glint111");
   if(!mute&&e.target.id!=="snd"){
     const play=()=>{if(!mute&&performance.now()<quietUntil)practiceHit("katana","metal")};
     Promise.all([ac?.resume(),mix.primeEdge()]).then(play).catch(()=>{})
   }
 }
 const names={apple:"りんご",melon:"スイカ",pumpkin:"かぼちゃ",onion:"玉ねぎ",pine:"パイナップル",cake:"ケーキ",cabbage:"キャベツ"};
 // Keep the stored percentages compatible. Calculate in hundredths of a point.
 const cents=r=>Math.round(r.pct*100)*2;
 const points=r=>(cents(r)/100).toFixed(2);
 function normalized(raw){
   if(!raw||typeof raw.date!=="string"||!Number.isFinite(raw.first??raw.pct))return null;
   const first=Math.round(100*(raw.first??raw.pct));
   if(first<0||first>10000)return null;
   return {...raw,first:first/100,pct:Math.min(first,10000-first)/100,score:2*Math.min(first,10000-first)/100}
 }
 function history(){
   const rows=playStats.read(key()+"week",[]);
   return Array.isArray(rows)?rows.map(normalized).filter(Boolean):[]
 }
 function shareImage(r){
   const cv=document.createElement("canvas");cv.width=720;cv.height=900;
   const g=cv.getContext("2d");g.fillStyle="#071529";g.fillRect(0,0,720,900);g.textAlign="center";
   g.fillStyle="#ffdfa1";g.font="bold 43px serif";g.fillText("ズバババーン　今日の一太刀",360,84);
   const source=document.querySelector("#daily111 .plate118 img");
   if(source?.naturalWidth&&source.complete)g.drawImage(source,110,103,500,500);
   g.fillStyle="white";g.font="bold 35px sans-serif";g.fillText(r.date+"　"+(names[r.id]||names[subject]),360,636);
   g.font="bold 46px sans-serif";g.fillText(ratio(r),360,719);
   g.fillStyle="#ffdfa1";g.font="bold 80px sans-serif";g.fillText(points(r)+"点",360,835);
   return new File([Uint8Array.from(atob(cv.toDataURL().split(",")[1]),c=>c.charCodeAt(0))],"daily.png",{type:"image/png"})
 }
 const ratio=r=>(r.first??r.pct).toFixed(2)+"% ／ "+(100-(r.first??r.pct)).toFixed(2)+"%";
 function controls(){
   let card=$("later111");
   if(!card){card=document.createElement("button");card.id="later111";$("feelSettings").before(card)}
   const r=read();
   card.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18v16H3zM7 2v5m10-5v5M3 10h18m-12 6 2 2 5-5"/></svg>今日の一太刀<span></span>';
   card.classList.toggle("done",r?.date===today);
   card.lastChild.textContent=r?.date===today?(r.first??r.pct).toFixed(2)+"%　"+points(r)+"点":"まだ斬っていない";
   card.title=card.lastChild.textContent;card.onclick=()=>present()
 }
 function week(d,leave,animate){
   phase="week";d.className="weekly";
   const badge=$("audioState");
   d.innerHTML='<h2>今日の記録</h2><div class="plate118"><img alt=""><b></b><strong></strong><span></span></div><div class="days118"></div><div class="stats118"></div><footer><button>共有</button><button>ホームへ</button></footer><button class="again118">記録なしで練習</button>';
   if(badge)d.append(badge);
   const days=d.querySelector(".days118"),plate=d.querySelector(".plate118");
   const list=history().filter(r=>r.date!==today);
   list.push(read());
   const played=[];
   let selected;
   function select(r,btn){
     selected=r;
     for(const b of days.children)b.setAttribute("aria-pressed",String(b===btn));
     plate.querySelector("img").src=r.image||"public/art/"+(Object.hasOwn(names,r.id)?r.id:subject)+"_out.webp";
     plate.querySelector("b").textContent=r.date.slice(5).replace("-","/")+"　"+(names[r.id]||names[subject]);
     plate.querySelector("strong").textContent=ratio(r);
     plate.querySelector("span").textContent=points(r)+"点"
   }
   const now=new Date(today+"T12:00:00");
   for(let i=0;i<7;i++){
     const dt=new Date(now);dt.setDate(dt.getDate()-(now.getDay()+6-i)%7);
     const date=playStats.day(dt),r=list.find(x=>x.date===date);
     const btn=document.createElement("button");days.append(btn);
     btn.textContent="月火水木金土日"[i];btn.disabled=!r;btn.title=date;
     if(!r){btn.append(document.createElement("small"));btn.lastChild.textContent="－";continue}
     played.push(r);
     const img=new Image();img.src=r.image||"public/art/"+(Object.hasOwn(names,r.id)?r.id:subject)+"_out.webp";img.alt="";
     btn.append(img,document.createElement("small"));btn.lastChild.textContent=r.pct.toFixed(2)+"%";
     btn.onclick=()=>select(r,btn);
     if(date===today){select(r,btn);if(animate)btn.className="stamp118"}
   }
   const best=played.reduce((a,b)=>cents(a)>cents(b)?a:b);
   const avg=(Math.round(played.reduce((s,r)=>s+cents(r),0)/played.length)/100).toFixed(2);
   d.querySelector(".stats118").innerHTML="<div>"+(played.length===1?"今日から記録スタート":"7日間の平均<b>"+avg+"点</b>")+"</div><div>7日間の最高<b>"+points(best)+"点　"+(names[best.id]||names[subject])+"</b></div>";
   const [share,home]=d.querySelectorAll("footer button");
   share.onclick=async()=>{
     const text="ズバババーン　今日の一太刀　"+selected.date+" "+(names[selected.id]||names[subject])+" "+ratio(selected)+" "+points(selected)+"点";
     const url=new URL("./",location.href).href;
     const payload={text,url};if(navigator.canShare){try{const files=[shareImage(selected)];if(navigator.canShare({...payload,files}))payload.files=files}catch{}}
     try{if(navigator.share)await navigator.share(payload);else{await navigator.clipboard.writeText(text+" "+url);share.textContent="コピー済み"}}catch(e){if(e.name!=="AbortError")prompt("共有用テキスト",text+" "+url)}
   };
   home.onclick=leave;
   const exit=document.createElement("button");exit.className="exit132";exit.textContent="‹ ホーム";exit.onclick=leave;d.querySelector("h2").prepend(exit);
   d.querySelector(".again118").onclick=()=>{leave();present(true)};
   if(animate&&!mute)mix.dodon()
 }
 function present(practice=false){
   if(dialog?.open)return;
   save("seen",today);phase="covered";swipe=finger=null;
   controls();
   let loading=prepare();loading.catch(()=>{});
   const d=dialog=document.createElement("dialog");d.id="daily111";
   d.innerHTML='<h2>今日の一太刀</h2><div class="dailyStage"><canvas width="720" height="720"></canvas><div class="silk111"></div></div><p></p><footer><button>開ける</button><button>あとで</button></footer>';
   document.body.append(d);d.showModal();if($("audioState"))d.append($("audioState"));
   const c=d.querySelector("canvas"),b=c.getContext("2d"),title=d.querySelector("h2"),hint=d.querySelector("p"),buttons=d.querySelector("footer"),[open,later]=d.querySelectorAll("button");
   b.scale(2,2);
   function leave(){controls();if($("audioState"))document.body.append($("audioState"));d.close();d.remove();mix.setPhase("");finger=null}
   d.oncancel=e=>{e.preventDefault();if(["covered","done","week","ready"].includes(phase))leave()};
   if(!practice&&read()?.date===today){week(d,leave,false);return}
   later.onclick=()=>{friendTest.daily("あとで");leave()};
   function show(){
     if(!d.open)return;
     guide129.show("daily");title.textContent=guide129.caption("daily");hint.textContent="";
     phase="ready";d.classList.add("reveal");paint()
   }
   open.onclick=async()=>{
     if(phase==="done"){leave();return}
     if(phase!=="covered")return;
     phase="loading";enable();friendTest.daily("開ける");
     let ok=false;
     const ready=Promise.all([ac?.resume(),mix.drumReady]).then(()=>{ok=true}).catch(()=>{});
     try{await Promise.all([loading??=prepare(),mute?null:Promise.race([ready,new Promise(r=>setTimeout(r,200))])])}
     catch{loading=null;phase="covered";hint.textContent="読み込み失敗。もう一度開けてください";return}
     const name=photos.has(subject)?subject:"apple",ratio=KIND[name][0]/KIND[name][1];
     object=tobj(name,268*Math.min(1,ratio),268/Math.max(1,ratio),photos.get(name).juice);
     buttons.style.visibility="hidden";d.classList.add("unwrap");if(ok&&!mute)mix.dodon();setTimeout(show,110)
   };
   function paint(){
     b.clearRect(0,0,360,360);b.save();
     b.translate(180-object.w/2,180-object.h/2);
     b.drawImage(object.tex[0],0,0,object.w,object.h);
     if(swipe){
       b.fillStyle="rgba(3,7,25,.38)";b.fillRect(-180,-180,720,720);
       b.shadowBlur=12;b.shadowColor="#22bfff";b.lineWidth=3;b.strokeStyle="white";
       b.beginPath();b.moveTo(...(swipe.start||swipe.a));b.lineTo(...swipe.z);b.stroke()
     }
     b.restore()
   }
   function pos(e){const r=c.getBoundingClientRect();return [(e.clientX-r.x)*360/r.width-180+object.w/2,(e.clientY-r.y)*360/r.height-180+object.h/2]}
   d.addEventListener("touchmove",e=>{if(phase!=="week"&&e.cancelable)e.preventDefault()},{passive:false});
   d.onpointerdown=e=>{
     if(phase!=="ready"||finger!=null)return;
     enable();finger=e.pointerId;d.setPointerCapture(finger);
     swipe={a:pos(e),z:pos(e)};feedback.emit("touch","katana");blades.ready();paint()
   };
   d.onpointermove=e=>{
     if(finger!==e.pointerId)return;
     const a=swipe.a,z=swipe.z=pos(e),len=hyp(z[0]-a[0],z[1]-a[1]);paint();
     swipe.line=null;if(len<18)return;
     const dx=(z[0]-a[0])/len,dy=(z[1]-a[1])/len;
     const span=ends(object.hull,...a,dx,dy);swipe.start=null;if(!span||span[0]>len||span[1]<0)return;
     if(span[0]<0){swipe.start=[a[0]+span[0]*dx,a[1]+span[0]*dy];paint()}else swipe.start=null;
     if(len<span[1]||inP(object.hull,...z))return;
     swipe.line={x:a[0],y:a[1],dx,dy};
     if(!swipe.sounded){practiceHit("katana",object.photo.sound);swipe.sounded=true}
   };
   d.onpointercancel=()=>{if(finger==null)return;finger=swipe=null;mix.setPhase("");paint()};
   d.onpointerup=e=>{
     if(e.pointerId!==finger)return;
     d.onpointermove(e);finger=null;
     const l=swipe.line;
     if(l)bits=chop(object,180-object.w/2,180-object.h/2,[l],true);
     if(!l||bits.length!==2){swipe=null;mix.setPhase("");paint();hint.textContent="";return}
     // Keep the fruit's own skin and silhouette. Tint only the exposed edge.
     if(subject==="pine")for(const part of bits){
       const face=document.createElement("canvas");
       face.width=Math.ceil(object.w*3);face.height=Math.ceil(object.h*3);
       const pen=face.getContext("2d");pen.scale(3,3);
       pen.beginPath();for(const p of part.p)pen.lineTo(...p);pen.closePath();pen.clip();
       pen.drawImage(object.tex[0],0,0,object.w,object.h);
       pen.globalCompositeOperation="source-atop";
       pen.beginPath();pen.moveTo(l.x-520*l.dx,l.y-520*l.dy);pen.lineTo(l.x+520*l.dx,l.y+520*l.dy);
       pen.lineWidth=5;pen.strokeStyle="#ffe480e0";pen.stroke();
       part.skin=face
     }
     pathA.record("practice");friendTest.cut();phase="beat";feedback.emit("lift","katana");blades.sheathe();hint.textContent="";
     const vertical=Math.abs(l.dy)>Math.abs(l.dx)+.001;
     const a=bits.slice().sort((u,v)=>vertical?u.x-v.x:u.y-v.y).map(o=>area(o.p));
     const first=Math.round(10000*a[0]/(a[0]+a[1]))/100,pct=Math.min(first,Math.round(100*(100-first))/100);
     setTimeout(()=>{
       blades.scatter(1,"straw");practiceHit("katana",object.photo.sound);swipe=null;
       const begin=performance.now();
       function frame(now){
         const u=clamp((now-begin)/560,0,1),f=1-(1-u)**3;
         b.clearRect(0,0,360,360);
         for(const part of bits){
           const s=part.spr,v=Math.sign((part.c[0]-l.x)*-l.dy+(part.c[1]-l.y)*l.dx)||1;
           b.save();b.translate(part.x-l.dy*v*f*22,part.y+l.dx*v*f*22+14*u*u);b.rotate(v*f*.09);
           if(part.skin)b.drawImage(part.skin,-part.c[0],-part.c[1],object.w,object.h);
           else if(s)b.drawImage(s.c,s.sx,s.sy,s.w,s.h,s.x0-part.c[0],s.y0-part.c[1],s.w/s.k,s.h/s.k);
           else{b.translate(-part.c[0],-part.c[1]);b.beginPath();for(const p of part.p)b.lineTo(...p);b.clip();b.drawImage(object.tex[0],0,0,object.w,object.h)}
           b.restore()
         }
         if(u<1)return requestAnimationFrame(frame);
         phase="done";title.textContent=pct===50?"真っ二つ":"今日の一太刀";
         const r=normalized({date:today,pct,first,id:object.t});
         hint.textContent=ratio(r)+"　"+points(r)+"点";
         if(practice){
           open.textContent="ホーム";later.remove();buttons.style.visibility="visible";return
         }
         const thumb=document.createElement("canvas");thumb.width=thumb.height=320;
         thumb.getContext("2d").drawImage(c,0,0,320,320);
         r.image=thumb.toDataURL("image/webp",.91);
         save("week",[...history().filter(x=>x.date!==today).slice(-6),r]);
         last={role:friendTest.role,data:r};friendTest.daily("割合",pct);save("done",r);controls();
         function advance(){
           if(!d.open||phase!=="done")return;
           d.onclick=null;week(d,leave,true)
         }
         d.onclick=advance;setTimeout(advance,1500)
       }requestAnimationFrame(frame)
     },mix.beat*1000)
   };
 }
 return {init,after,homeInput,get active(){return intro||dialog?.open},get suppress(){return flash||performance.now()<quietUntil},touch(){enable();const second=heard;heard=true;return second},controls,read,today}
})();
