"use strict";
// Daily challenge uses the same object outlines and section sprites as 指定斬り.
const daily=(()=>{
 const key="zubaban.daily.",today=playStats.day();
 const first=playStats.read(key+"seen","")!==today&&playStats.read(key+"done",null)?.date!==today;
 const read=()=>playStats.read(key+"done",null);
 const save=(k,v)=>{try{previewLocal.setItem(key+k,JSON.stringify(v))}catch{}};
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
   if(first)prepare();
   if(!intro){if(read()?.date!==today)controls()}else shatterScreen(true);
 }
 function enable(){if(!mute){audio();arcadeMusic.wake()}}
 function after(){
   intro=false;
   if(first){save("seen",today);present()}
   else {if(!heard)flash=true;if(read()?.date!==today)controls()}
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
 function controls(){
   const later=document.createElement("button");later.id="later111";later.textContent="今日の一太刀";later.onclick=present;
   if(read()?.date!==today)$("menu").append(later)
 }
 function present(){
   $("later111")?.remove();
   if(dialog?.open||read()?.date===today)return;
   save("seen",today);phase="covered";
   const loading=prepare();
   const d=dialog=document.createElement("dialog");d.id="daily111";
   d.innerHTML='<h2>今日の一太刀</h2><div class="dailyStage"><canvas width="720" height="720"></canvas><div class="silk111"></div></div><p></p><footer><button>開ける</button><button>あとで</button></footer>';
   document.body.append(d);d.showModal();if($("audioState"))d.append($("audioState"));
   const c=d.querySelector("canvas"),b=c.getContext("2d"),title=d.querySelector("h2"),hint=d.querySelector("p"),buttons=d.querySelector("footer"),[open,later]=d.querySelectorAll("button");
   b.scale(2,2);
   function leave(){if(phase==="covered")controls();if($("audioState"))document.body.append($("audioState"));d.close();d.remove();mix.setPhase("");finger=null}
   d.oncancel=e=>{e.preventDefault();if(["covered","done"].includes(phase))leave()};
   later.onclick=leave;
   function show(){
     if(!d.open)return;
     title.textContent="半分に斬れ";hint.textContent="剣豪　指を離すと斬れる";
     phase="ready";d.classList.add("reveal");paint()
   }
   open.onclick=async()=>{
     if(phase==="done"){leave();return}
     if(phase!=="covered")return;
     phase="loading";enable();
     let ok=false;
     const ready=Promise.all([ac?.resume(),mix.drumReady]).then(()=>{ok=true}).catch(()=>{});
     try{await Promise.all([loading,mute?null:Promise.race([ready,new Promise(r=>setTimeout(r,200))])])}
     catch{phase="covered";hint.textContent="読み込み失敗。もう一度開けてください";return}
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
       b.beginPath();b.moveTo(...swipe.a);b.lineTo(...swipe.z);b.stroke()
     }
     b.restore()
   }
   function pos(e){const r=c.getBoundingClientRect();return [(e.clientX-r.x)*360/r.width-180+object.w/2,(e.clientY-r.y)*360/r.height-180+object.h/2]}
   c.onpointerdown=e=>{
     if(phase!=="ready"||finger!=null)return;
     enable();finger=e.pointerId;c.setPointerCapture(finger);
     swipe={a:pos(e),z:pos(e)};feedback.emit("touch","katana");blades.ready();paint()
   };
   c.onpointermove=e=>{
     if(finger!==e.pointerId)return;
     const a=swipe.a,z=swipe.z=pos(e),len=hyp(z[0]-a[0],z[1]-a[1]);paint();
     swipe.line=null;if(len<18)return;
     const dx=(z[0]-a[0])/len,dy=(z[1]-a[1])/len;
     const span=ends(object.hull,...a,dx,dy);if(!span||span[0]>len||span[1]<0)return;
     swipe.line={x:a[0],y:a[1],dx,dy};
     if(!swipe.sounded){practiceHit("katana",object.photo.sound);swipe.sounded=true}
   };
   c.onpointercancel=()=>{if(finger==null)return;finger=swipe=null;mix.setPhase("");paint()};
   c.onpointerup=e=>{
     if(e.pointerId!==finger)return;
     c.onpointermove(e);finger=null;
     const l=swipe.line;
     if(l)bits=chop(object,180-object.w/2,180-object.h/2,[l],true);
     if(!l||bits.length!==2){swipe=null;mix.setPhase("");paint();hint.textContent="物の上をなぞってください";return}
     phase="beat";feedback.emit("lift","katana");blades.sheathe();hint.textContent="";
     const a=bits.map(o=>area(o.p)),pct=Math.round(10000*Math.min(...a)/(a[0]+a[1]))/100;
     setTimeout(()=>{
       blades.scatter(1,"straw");practiceHit("katana",object.photo.sound);swipe=null;
       const begin=performance.now();
       function frame(now){
         const u=clamp((now-begin)/560,0,1),f=1-(1-u)**3;
         b.clearRect(0,0,360,360);
         for(const part of bits){
           const s=part.spr,v=Math.sign((part.c[0]-l.x)*-l.dy+(part.c[1]-l.y)*l.dx)||1;
           b.save();b.translate(part.x-l.dy*v*f*22,part.y+l.dx*v*f*22+14*u*u);b.rotate(v*f*.09);
           if(s)b.drawImage(s.c,s.sx,s.sy,s.w,s.h,s.x0-part.c[0],s.y0-part.c[1],s.w/s.k,s.h/s.k);
           else{b.translate(-part.c[0],-part.c[1]);b.beginPath();for(const p of part.p)b.lineTo(...p);b.clip();b.drawImage(object.tex[0],0,0,object.w,object.h)}
           b.restore()
         }
         if(u<1)return requestAnimationFrame(frame);
         phase="done";title.textContent=pct===50?"真っ二つ":"今日の一太刀";
         hint.textContent=pct.toFixed(2)+"%　／　"+(100-pct).toFixed(2)+"%";
         if(pct===50&&!mute)mix.dodon();save("done",{date:today,pct});
         open.textContent="ホーム";later.remove();buttons.style.visibility="visible"
       }requestAnimationFrame(frame)
     },mix.beat*1000)
   };
 }
 return {init,after,homeInput,get active(){return intro||dialog?.open},get suppress(){return flash||performance.now()<quietUntil},touch(){enable();const second=heard;heard=true;return second},controls,read,today}
})();
