"use strict";
const infinite157=(()=>{
 const $=id=>document.getElementById(id),dev=new URLSearchParams(location.search).get("dev")==="1",demo=dev&&new URLSearchParams(location.search).get("hall")==="1";
 const items="melon apple cabbage pine camera daruma neko clock egg guitar bread alien cake pumpkin burger log earth rock fridge onion".split(" ");
 const city="paperLamp:hoops kasa:hoops geta:timber tubspirit:oakIn speaker:microIn milkBox:milkIn kettle:microIn cocoa:crumbIn comet:geode solar:circuit eraser:pagesIn brief:pagesIn banana:fruitIn ricepot:microIn sugarStar:starIn satchel:pagesIn prize:prizeIn cabinet:circuit basket:fruitIn notebook:pagesIn".split(" ");
 const assets=new Map(),cache={},rnd=Math.random,clamp=(x,l,h)=>Math.max(l,Math.min(h,x)),PI=Math.PI;
 const W=390;
 const cfg={cap:17,bits:54,sparks:72};
 const get=f=>{if(!assets.has(f))assets.set(f,assets99.image("./"+f).catch(e=>{assets.delete(f);throw e}));return assets.get(f)};
 const surface=(w,h)=>Object.assign(document.createElement("canvas"),{width:w,height:h});
 async function pair(id,infile){
   const f=infile?"city/"+id:"public/art/"+id+"_out";
   const [img,inside]=await Promise.all([get(f+".webp"),get((infile?"city/"+infile:"public/art/"+id+(id==="bomb"?"_out":"_in"))+".webp")]);
   const k=180/Math.max(img.width,img.height),s=surface(Math.ceil(img.width*k)+26,Math.ceil(img.height*k)+26),b=s.getContext("2d");
   b.drawImage(img,13,13,s.width-26,s.height-26);
   const pixels=b.getImageData(0,0,s.width,s.height).data;
   b.globalCompositeOperation="source-in";b.fillStyle="#fff1a2";b.fillRect(0,0,s.width,s.height);
   const aura=surface(s.width,s.height),a=aura.getContext("2d");a.shadowBlur=10;a.shadowColor="#ffae02";
   for(let i=0;i<8;i++)a.drawImage(s,3*Math.cos(i*PI/4),3*Math.sin(i*PI/4));
   // Sample once per asset, excluding translucent shadows and grazing contact.
   const mask=new Uint8Array(s.width*s.height);
   for(let i=0;i<mask.length;i++){
     if(id==="bomb"){mask[i]=pixels[4*i+3]>55;continue}
     const j=4*i+3,d=s.width*8;
     mask[i]=pixels[j]>150&&pixels[j-8]>90&&pixels[j+8]>90&&pixels[j-d]>90&&pixels[j+d]>90
   }
   return {id,img,inside,aura,mask,ratio:img.width/img.height}
 }
 function prepare(run){
   const key=run?"road":"ink";
   if(!cache[key])cache[key]=Promise.all([get("city/"+key+"157.webp"),...items.map(id=>pair(id)),...city.map(spec=>pair(...spec.split(":"))),...(run?["heart","guard"].map(async id=>({id,img:await get("city/"+id+".svg"),ratio:1})).concat("oniLamp:hoops soulmirror:circuit curry:crumbIn copier:pagesIn saucer:circuit grabber:microIn mailbeast_out:mailbeast_in dispenser_out:dispenser_in berryRing:fruitIn fruitCart:fruitIn".split(" ").map(v=>pair(...v.split(":")))):[pair("bomb")])]).then(([bg,...list])=>({bg,list})).catch(e=>{cache[key]=null;throw e});
   return cache[key]
 }
 const started=()=>[0,1,2].filter(i=>Number(previewLocal.getItem(["zubaban-dash-city-best","zubaban-dash-hard","zubaban-dash-shura"][i]))>=5000);
 function eligible(){const a=catalog.read().swings||[];return a[2]>=150||a[1]>=300}
 function offer(run,tier=0){
   const d=$("readyMode");d.querySelector("h2").textContent=(run?"疾走斬り":"斬り放題")+" ・ 無限の間";
   d.querySelector("p").textContent=run?"金色の物を、ぶつかる前に斬れ":"光が消えるまで斬れ。ドクロは斬るな";
   $("chooseGear").hidden=false;$("begin").textContent="ズバる";
   prepare(run).catch(()=>{});
   $("begin").onclick=()=>{
     d.close();audio();let weapon=gear.id;
     if(!gear.all&&catalog.item(weapon)&&!catalog.activate(weapon)){gear.settle();weapon=gear.id}
     start({run,weapon,tier})
   };d.showModal()
 }
 function menu(d,id){
   d.querySelectorAll(".extra157").forEach(b=>b.remove());
   const master=dev&&gear.all,run=id==="dash";
   const add=(title,small,fn)=>{
    const b=document.createElement("button");b.className="extra157";b.innerHTML=title+"<small>"+small+"</small>";b.onclick=fn;d.querySelector("form").before(b);return b
   };
   if(run){
     const keys=master?[0,1,2]:started();
     if(keys.length)add("無限の間から","5,000 m から始める",()=>{d.close();offer(true,keys.at(-1))});
     return
   }
   const a=catalog.read().swings||[],open=master||eligible();
   const b=add(open?"無限の間":"？？？",open?"全方向からの猛攻":"修羅で150太刀、またはハードで300太刀",()=>{if(open){d.close();offer(false)}else if(!dev)catalog.event("？？？","無限の間")});
   if(!open){b.style.background="#080a10";b.lastChild.append(document.createElement("br"),"あと "+(150-(a[2]||0))+"太刀 ／ あと "+(300-(a[1]||0))+"太刀")}
 }
 function home(){
   if(!started().length||$("direct157"))return;
   const b=document.createElement("button");b.id="direct157";b.textContent="疾走斬り　無限の間から ›";b.onclick=()=>offer(true,started().at(-1));
   $("modes").after(b)
 }
 function unlock(){
   if(!eligible()||dev||previewLocal.getItem("hall.notified"))return;
   previewLocal.setItem("hall.notified","1");
   const d=document.createElement("dialog");d.className="sheet96";d.innerHTML="<h2>無限の間が開いた</h2><button>すぐ遊ぶ</button><button>あとで</button>";
   document.body.append(d);d.lastChild.onclick=()=>d.close();d.querySelector("button").onclick=()=>{d.close();offer(false)};
   d.onclose=()=>d.remove();d.showModal();mix.dodon()
 }
 const area=p=>Math.abs(p.reduce((v,a,i)=>{const b=p[(i+1)%p.length];return v+a.x*b.y-b.x*a.y},0))/2;
 function half(poly,dist){
    const out=[];let a=poly.at(-1);
    for(const b of poly){let u=dist(a),v=dist(b);if((u>0)!==(v>0)){let f=u/(u-v);out.push({x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f})}
    if(v>0)out.push(b);a=b}return out
 }
 const tpl=`<style>
 :host{all:initial}*{box-sizing:border-box;color:#fff;text-align:center;font:700 15px system-ui,sans-serif;touch-action:none;user-select:none;-webkit-user-select:none}
 main{position:fixed;inset:0;z-index:2147483600;background:#030407;display:flex;justify-content:center;overscroll-behavior:none}
 section{width:min(100%,560px);position:relative;overflow:hidden;background:#050608}
 canvas,.cover{position:absolute;inset:0;width:100%;height:100%}
 header{position:absolute;inset:max(12px,env(safe-area-inset-top)) 10px auto;display:grid;grid-template-columns:1fr 1.45fr 1fr;align-items:start;pointer-events:none;text-shadow:0 2px 5px black}
 #hp{color:#ff4b52;font-size:clamp(17px,5vw,23px);letter-spacing:2px;padding-top:5px}
 b,h1,#num,#wave{font-family:"Yu Mincho","Hiragino Mincho ProN",serif;font-weight:900}
 b{letter-spacing:.08em;font-size:18px}
 #num{font-size:28px;margin:3px 0}#wave{color:#ffe0a0;letter-spacing:.15em;font-size:17px}
 button{border:1px solid #d9bc8e90;background:#12151fe8;border-radius:12px;padding:9px 14px;min-height:44px;cursor:pointer;pointer-events:auto}
 #pause{justify-self:end;font-size:13px;padding:6px 9px}
 .cover{background:#03050865;display:flex;align-items:center;justify-content:center;padding:16px}
 [hidden]{display:none!important}
 article{background:linear-gradient(140deg,#272b35ed,#040710ed);border-block:1px solid #d3ad6d;width:min(100%,355px);padding:20px 14px;box-shadow:0 18px 55px #0008}
 h1{color:#ffe4ad;font-size:29px;margin:8px auto 14px}
 p{line-height:1.7}article button{width:100%;margin-top:8px}
 article button:first-of-type{background:linear-gradient(#a93620,#6d1815);border-color:#f4c572}
 #combo{position:absolute;top:clamp(82px,11%,118px);left:0;width:100%;font-size:20px;text-shadow:0 2px 4px black;color:#ffd575;pointer-events:none}
 #combo small{display:block;font-size:13px}
 </style><main><section><canvas></canvas><header hidden><div id="hp"></div><div><b>無限の間</b><div id="num"></div><div id="wave"></div></div><button id="pause">一時停止</button></header><div id="combo"></div><div class="cover"><article></article></div></section></main>`;

 async function start(opt){
   const {run,weapon,through=false,tier=0}=opt;
   let snapshot;
   if(through){
     snapshot=surface(520,1000);const g=snapshot.getContext("2d");
     for(const id of ["street","c"])if($(id))g.drawImage($(id),0,0,520,1000);
   }
   const host=document.createElement('div');host.id="hall157";document.body.append(host);
   const root=host.attachShadow({mode:"open"});root.innerHTML=tpl;
   const find=s=>root.querySelector(s),canvas=find('canvas'),c=canvas.getContext("2d"),top=find("header"),layer=find(".cover"),card=find("article"),mode=run?"dash":"normal";
   const calm=flair.reduce,key="hall157."+ (run?(through?"full":"direct")+tier:weapon==="claw"?"claw":"normal");
   let best=Number(previewLocal.getItem(key))||0;
   let bg,list,H,plate,t=0,phase="load",age=0,score=0,combo=through?opt.combo||0:0,life=3,shield=false,
   inv=0,hits=0,swings=0,used=!!opt.used,revives=0,elapsed=opt.seconds||0,
   spawn=0,seq=0,groupNo=0,bag=[],balls=[],scraps=[],lines=[],sparks=[],history=[],shake=0,slow=0,
   last=performance.now(),bestFlash=-3,notice="",until=0,lastScore="",pressed=null,dead=false,raf,freeze=0;
   function close(){cancelAnimationFrame(raf);dead=true;window.removeEventListener("resize",resize);document.removeEventListener("visibilitychange",visibility);host.remove();mix.flush()}
   function leave(){close();location.replace("./?home=1"+(dev?"&dev=1":""))}
   function panel(title,sub,buttons){
      pressed=null;layer.hidden=false;card.innerHTML="<b>"+(run?"疾走斬り":"斬り放題")+"　／　無限の間</b><h1>"+title+"</h1><p>"+sub+"</p>";
      for(const [text,fn] of buttons){const b=document.createElement("button");b.textContent=text;b.onclick=fn;card.append(b)}
   }
   function resize(){
     const w=canvas.clientWidth,scale=Math.min(2,devicePixelRatio||1);H=canvas.clientHeight/w*W;
     canvas.width=w*scale;canvas.height=canvas.clientHeight*scale;c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
     if(!bg)return;
     plate=surface(canvas.width,canvas.height);const p=plate.getContext('2d');
     const zoom=Math.max(plate.width/bg.width,plate.height/bg.height);
     p.fillStyle="#030408";p.fillRect(0,0,plate.width,plate.height);p.globalAlpha=.48;p.filter="blur(.86px)";
     p.drawImage(bg,(plate.width-bg.width*zoom)/2,(plate.height-bg.height*zoom)/2,bg.width*zoom,bg.height*zoom);
   }
   function enter(state){phase=state;age=0;last=performance.now();layer.hidden=true;top.hidden=state!=="play";find("#combo").hidden=top.hidden;pressed=null}
   function visibility(){if(document.hidden&&phase==="play")pause()}
   function pause(){
     if(phase!=="play")return;
     phase="paused";arcadeMusic.pause();mix.flush();
     panel("一時停止",value(),[["再開",()=>{opt.audio?.();enter("play");arcadeMusic.play(mode)}],["最初から",again],["ホーム",leave]])
   }
   function again(){close();if(through){location.reload();return}start({...opt,through:false})}
   function value(){return run?(5000+Math.floor(score)).toLocaleString('ja-JP')+" m":score+" 斬"}
   function finish(cleared){
     if(phase!=="play")return;enter("over");mix.end(false);
     if(!dev)previewLocal.setItem(key,String(Math.max(best,Math.floor(score))));
     if(!run){
       balls=[];scraps=[];
       history.slice(-64).forEach((q,i)=>scraps.push({...q,x:55+rnd()*280,y:-30-i*10,vx:(rnd()-.5)*100,vy:140,rot:rnd()*6,spin:4*rnd()-2,ttl:99}));
     }
     const buttons=[];
     if(!used&&!cleared&&elapsed>=30)buttons.push(["無料で続きから（1回だけ）",()=>catalog.revival(mode,()=>{
       if(used||dead)return;used=true;revives++;life=3;inv=2;combo=0;balls=[];scraps=[];spawn=t+.4;enter("count");arcadeMusic.play(mode)
     })]);
     buttons.push(["もう一回ズバる",again],["ホーム",leave]);
     setTimeout(()=>{if(!dead&&phase==="over")panel(value(),(cleared?"今回の確認区間を走破".replace("走破",run?"走破":"完了"):"ライフがなくなった")+"<br>"+swings+" 太刀　・　"+hits+" 個",buttons)},run?420:1800)
   }
   function hurt(){
     if(inv>0||phase!=="play")return;
     inv=1.6;
     if(shield){shield=false;mix.play("saya");return}
     life--;mix.play("hit");combo=0;shake=.27;if(!life)finish(false)
   }
   function noticeFor(text,d=1){notice=text;until=t+d}
   function nextArt(big){
     if(big)return list[[0,3,7,12,16,18,23,26,37][seq++%9]];
     if(!bag.length){bag=Array.from({length:40},(_,i)=>i);for(let i=39;i;i--){const j=Math.floor(rnd()*(i+1));[bag[j],bag[i]]=[bag[i],bag[j]]}}
     return list[bag.pop()]
   }
   // All enemies originate at depth. Each formation expands about the vanishing point.
   const enemyPool=[20,21,23,24,42,43,44,45,46,47,48,49,50,51];
   let nextGift=14,lifeAt=-500,bombLane=-1,bombAt=6;
   // Distance and depth share the same speed. Smooth acceleration into two rushes, then a lull.
   function surge(){
     const u=t%15;
     return .5-.5*Math.cos(2*PI*(u<6?u/6:u<12?(u-6)/6:0))
   }
   const worldSpeed=()=>Math.min(25,18.5+4.8*surge()+Math.min(3,score/600));
   function assault(){
     const level=Math.min(8,Math.floor(score/250)),breath=t%15>12;
     if(t>=nextGift&&balls.length<cfg.cap){
       const heal=life<3&&score-lifeAt>=500;
       if(heal)lifeAt=score;
       runner(0,0,heal?"life":"shield");nextGift=t+30;
     }
     if(t<spawn||balls.length>cfg.cap-3)return;
     groupNo++;
     const beat=groupNo%8,burst=surge();
     const n=breath?1:[2,3,2,3,3,2,3,2][beat];
     // Each formation remains on one slash line even while it opens out.
     const height=(groupNo%2?1:-1)*[.18,.13,.21,.16,.12,.19,.14,.21][beat];
     const slope=[0,.35,-.25,0,-.4,.25,.38,-.28][beat];
     for(let i=0;i<n;i++){
       const dx=(i-(n-1)/2)*(n===2?178:118);
       runner(dx,height+dx*slope/H);
     }
     spawn=t+(breath?1.2:.78-.265*burst-.015*level)+rnd()*.045;
   }
   function runner(offset,height,bonus=""){
     const art=bonus?list[bonus==="life"?40:41]:list[enemyPool[(seq++*5+Math.floor(seq/14))%enemyPool.length]];
     balls.push({art,bonus,age:0,warning:0,offset,height,r:0,z:36,born:t,
       size:bonus?74:offset===0?139+rnd()*20:112+rnd()*15})
   }
   function approach(q,dt){
     q.z-=dt*worldSpeed();
     const u=clamp(1-q.z/36,0,1),p=.044+.956*(.47*u+.53*u**3);
     const angle=calm?0:.065*Math.sin(q.born*.9)*u;
     const x=q.offset,y=q.height*H;
     q.x=W*.5+(x*Math.cos(angle)-y*Math.sin(angle))*p;
     q.y=H*.5+(x*Math.sin(angle)+y*Math.cos(angle))*p;
     q.r=q.size*.5*p;
     if(q.z<=0){q.gone=true;if(!q.bonus)hurt()}
   }
   // Rain never waits for the previous group to be cut. Reserve a clear strip for skulls.
   function rain(){
     const level=Math.min(9,Math.floor(score/50)),rush=t%9<2.6;
     if(t<spawn||balls.length>=cfg.cap)return;
     if(bombLane!==-1&&t<bombAt&&!balls.some(q=>q.bomb))bombLane=-1;
     if(t>=bombAt&&balls.length<cfg.cap-1){
        if(bombLane===-1)bombLane=groupNo%2?36:354;
        const edge=bombLane;
        if(balls.every(q=>Math.min(Math.abs(q.sx-edge),Math.abs(q.tx-edge))>q.size*.5+51)&&scraps.every(f=>!f.risk||Math.abs(f.x-edge)>f.r+36)){
           bombLane=edge;drop(edge,52,true);bombAt=t+6+rnd()*3;return
        }
     }
     const low=bombLane===36?90:4,high=bombLane===354?300:386;
     const large=groupNo%8===4,giant=large&&groupNo%24===12;
     let sizes=large?[giant?177:123+rnd()*26,45+rnd()*15]:[40+rnd()*24,62+rnd()*40];
     if(!large||rush)sizes.push(44+rnd()*29);
     while(sizes.reduce((a,b)=>a+b,0)>high-low)sizes.pop();if(groupNo%2)sizes.reverse();
     let free=high-low-sizes.reduce((a,b)=>a+b,0),x=low+rnd()*free*.45;
     for(const size of sizes){
       if(balls.length>=cfg.cap)break;
       drop(x+size/2,size,false,giant&&size>160);
       x+=size+free*.26;
     }
     groupNo++;spawn=t+Math.max(.34,(rush?.37:t%9>7.4?.76:.49)-.013*level)+rnd()*.05
   }
   function drop(x,size,bomb=false,giant=false){
     const span=(size*.5+4),sx=clamp(x,span,W-span);
     const tx=bomb?sx:clamp(sx+(rnd()-.5)*74,bombLane===36?90+span:span,bombLane===354?300-span:W-span);
     balls.push({art:bomb?list[40]:nextArt(size>118),size,sx,sy:-size*.51,tx,age:-.51,warning:.51,r:size*.5,bomb,giant,
       duration:(giant?2.85:2.04-.23*Math.cos(t*2*PI/9)+rnd()*.22)-Math.min(.46,Math.floor(score/50)*.046)})
   }
   function update(q,dt){
     if(!q.seen){q.seen=true;if(q.warning)return}
     q.age+=dt;if(q.age<0)return;
     if(run){approach(q,dt);return}
     const u=Math.min(1,q.age/q.duration);
     q.x=q.sx+(q.tx-q.sx)*u;q.y=q.sy+(H-q.sy+q.r)*(.57*u+.43*u*u);
     if(q.giant&&!q.frozen&&q.y>H*.38){q.frozen=true;slow=.42}
     if(u>=1){q.gone=true;if(!q.bomb){history.push({art:q.art,r:q.r,poly:poly(q)});if(history.length>64)history.shift();hurt()}}
   }
   function poly(q){
     const x=q.r*Math.min(1,q.art.ratio),y=q.r*Math.min(1,1/q.art.ratio);
     return [{x:-x,y:-y},{x,y:-y},{x,y},{x:-x,y}]
   }
   function clip(p){c.beginPath();p.forEach(({x,y})=>c.lineTo(x,y));c.closePath()}
   function sprite(q){
     const {art,r}=q,x=r*Math.min(1,art.ratio),y=r*Math.min(1,1/art.ratio);
     if(!q.bomb&&!q.bonus&&(!q.poly||q.risk)){
       const k=2*r/180;c.drawImage(art.aura,-art.aura.width*k/2,-art.aura.height*k/2,art.aura.width*k,art.aura.height*k)
     }else if(q.bomb||q.bonus){
       c.strokeStyle=q.bomb?"#ff5045":"#ecfcff";c.lineWidth=2;c.beginPath();c.arc(0,0,r+4,0,2*PI);c.stroke()
     }
     c.drawImage(art.img,-x,-y,2*x,2*y)
   }
   function recover(){if(life<3){life++;noticeFor("ライフ回復")}else noticeFor(combo+"連斬り！");mix.play("saya")}
   function markHit(q,dx,dy,a){
     if(q.bomb){mix.play("boom");hurt();return}
     if(q.bonus){if(q.bonus==="life")life=Math.min(3,life+1);else shield=true;mix.play("pop");return}
     const p=poly(q),dir=Math.atan2(dy,dx),nx=-Math.sin(dir),ny=Math.cos(dir),d=clamp((a.x-q.x)*nx+(a.y-q.y)*ny,-q.r*.68,q.r*.68);
     const lanes=weapon==="claw"?[-.32,0,.32]:[0],base=area(p);
     let parts=[p];
     for(const k of lanes){
       const test=o=>o.x*nx+o.y*ny-d-k*q.r;
       parts=parts.flatMap(s=>[half(s,test),half(s,o=>-test)]).filter(s=>s.length>=3&&area(s)>4)
     }
     const owner={missed:false,base};
     for(const s of parts){
       const x=s.reduce((v,o)=>v+o.x,0)/s.length,y=s.reduce((v,o)=>v+o.y,0)/s.length,sign=Math.sign(nx*x+ny*y-d)||1;
       const risk=!run&&area(s)>3000&&area(s)>base*.3;
       const f={art:q.art,x:q.x,y:q.y,r:q.r,poly:s,rot:0,spin:sign*.83,vx:nx*sign*80+x,vy:ny*sign*84-115,risk,owner,ttl:risk?6:.78};
       if(run){
         f.vx=(q.x-W/2)*1.75+nx*sign*124+x;
         f.vy=(q.y-H/2)*1.75+ny*sign*124+y;
         f.ttl=.54
       }
       scraps.push(f);history.push(f);if(history.length>64)history.shift()
     }
     hits++;if(!run)score++;
     combo++;if(!run&&combo%50===0)recover()
     if(q.giant)freeze=.085;
     mix.play(q.giant?"heavy":weapon==="beam"?"shatter":"edge",weapon==="kitchen"?1.24:weapon==="beam"?.8:1,.92);
     for(let i=0;i<7&&sparks.length<cfg.sparks;i++)sparks.push({x:q.x,y:q.y,vx:rnd()*320-160,vy:rnd()*260-200,ttl:.28});
   }

   function swipe(a,b){
     const dx=b.x-a.x,dy=b.y-a.y,len=dx*dx+dy*dy;if(len<.2)return;
     const n=Math.sqrt(len);
     lines.push({a,b,ttl:.145});if(lines.length>56)lines.shift();
     let count=false;
     for(const q of balls){
       if(phase!=="play")break;
       if(q.gone||q.age<0||q.r<4)continue;
       const {art,r}=q,w=r*Math.min(1,art.ratio),h=r*Math.min(1,1/art.ratio);
       let hit=false;
       const steps=Math.ceil(n/2);
       for(let i=0;i<=steps;i++){
         const x=(a.x+dx*i/steps-q.x)/w,y=(a.y+dy*i/steps-q.y)/h;
         if(Math.abs(x)>1||Math.abs(y)>1)continue;
         if(q.bonus){if(x*x+y*y<=1){hit=true;break}continue}
         const ix=Math.floor(13+(x+1)*(art.aura.width-26)/2),iy=Math.floor(13+(y+1)*(art.aura.height-26)/2);
         if(art.mask[iy*art.aura.width+ix]){hit=true;break}
       }
       if(hit){q.gone=true;count=true;markHit(q,dx,dy,a)}
     }
     if(phase!=="play")return;
     for(const f of scraps.slice()){
       if(!f.risk||f.owner.missed||f.ttl>5.94)continue;
       const co=Math.cos(f.rot),si=Math.sin(f.rot);
       const local=p=>({x:(p.x-f.x)*co+(p.y-f.y)*si,y:-(p.x-f.x)*si+(p.y-f.y)*co});
       const A=local(a),B=local(b),dist=p=>(B.x-A.x)*(p.y-A.y)-(B.y-A.y)*(p.x-A.x);
       if(!Array.from({length:Math.ceil(n/4)+1},(_,i)=>{const u=i/Math.ceil(n/4);return cpoint(f.poly,A.x+(B.x-A.x)*u,A.y+(B.y-A.y)*u)}).some(Boolean))continue;
       const l=half(f.poly,dist),r=half(f.poly,p=>-dist(p));if(Math.min(area(l),area(r))<25)continue;
       f.ttl=0;f.risk=false;
       for(const poly of [l,r]){const risk=area(poly)>3000&&area(poly)>f.owner.base*.3;scraps.push({...f,poly,risk,vx:f.vx+(poly===l?86:-86),vy:-80,ttl:risk?6:.65})}
       count=true;score++;hits++;combo++;if(combo%50===0)recover();mix.play("edge")
     }
     if(count&&pressed&&!pressed.scored){swings++;pressed.scored=true}
   }
   function cpoint(poly,x,y){return poly.every((a,i)=>{let b=poly[(i+1)%poly.length];return (b.x-a.x)*(y-a.y)-(b.y-a.y)*(x-a.x)>=0})}
   const pos=e=>{const r=canvas.getBoundingClientRect();return {x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height}};
   canvas.onpointerdown=e=>{if(phase!=="play"||pressed)return;canvas.setPointerCapture(e.pointerId);pressed={id:e.pointerId,p:pos(e)}};
   canvas.onpointermove=e=>{
     const hold=pressed;if(phase!=="play"||!hold||hold.id!==e.pointerId)return;
     let b=pos(e);swipe(hold.p,b);hold.p=b
   };
   canvas.onpointerup=canvas.onpointercancel=e=>{if(pressed?.id===e.pointerId)pressed=null};
   function step(dt){
     if(freeze>0){freeze-=dt;return}
     elapsed+=dt;inv-=dt;shake-=dt;slow-=dt;if(slow>0)dt*=.24;
     t+=dt;
     if(run){
       const before=score;score+=dt*worldSpeed();
       if(Math.floor(score/500)>Math.floor(before/500)){noticeFor(value(),1.4);mix.play("saya")}
     }
     if(best>0&&score<=best&&score>=best-(run?100:20)&&!stageWarn){stageWarn=true;noticeFor("自己最高まであと "+Math.ceil(best-score)+(run?"m":"斬"),1.5)}
     if(best>0&&score>best&&bestFlash<0){bestFlash=t;noticeFor("自己新記録")}

     if(run)assault();else rain();for(const q of balls){if(!q.gone)update(q,dt);if(phase!=="play")return}
     balls=balls.filter(q=>!q.gone);if(run)balls.sort((a,b)=>b.z-a.z);
     for(const f of scraps){
       f.ttl-=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;if(!run)f.vy+=1050*dt;f.rot+=dt*f.spin;
       if(f.risk){
         const lo=bombLane===36?76+f.r:15,hi=bombLane===354?314-f.r:W-15;
         if(f.x<lo||f.x>hi)f.vx=(f.x<lo?1:-1)*Math.abs(f.vx);
         if(f.y>=H-f.r*.5){if(!f.owner.missed){f.owner.missed=true;hurt()}f.ttl=0;if(phase!=="play")return}
       }else if(f.y>H+f.r||f.x< -f.r||f.x>W+f.r)f.ttl=0
     }
     scraps=scraps.filter(f=>f.ttl>0);
     while(scraps.length>cfg.bits){let index=-1;for(let i=0;i<scraps.length;i++)if(!scraps[i].risk&&(index<0||scraps[i].r<scraps[index].r))index=i;if(index<0)break;scraps.splice(index,1)}
     for(const p of sparks){p.ttl-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(!run)p.vy+=500*dt}
     sparks=sparks.filter(p=>p.ttl>0&&p.x>=0&&p.x<W&&p.y>=0&&p.y<H);
     lines=lines.filter(p=>(p.ttl-=dt)>0)
   }
   let stageWarn=false;
   function pile(dt){
     for(const f of scraps){
       f.vy+=1630*dt;f.y+=f.vy*dt;f.x+=f.vx*dt;f.rot+=f.spin*dt;
       if(f.x<f.r||f.x>W-f.r){f.x=clamp(f.x,f.r,W-f.r);f.vx*=-.5}
       let floor=H-f.r*.36;
       for(const s of scraps){if(s===f||s.y<=f.y)continue;
         const R=.54*(s.r+f.r),x=s.x-f.x;if(Math.abs(x)<R)floor=Math.min(floor,s.y-Math.sqrt(R*R-x*x))}
       if(f.y>floor){f.y=floor;f.vy*=-.12;f.vx*=.85;f.spin*=.76}
     }
   }
   function text(str,y,size,color="#fff"){
     c.save();c.textAlign="center";c.shadowBlur=9;c.shadowColor="#05070a";c.font="900 "+size+"px serif";c.fillStyle=color;c.fillText(str,W/2,y);c.restore()
   }
   // Static, seamless cloud texture. Stream depth separately from the slow bank of the sky.
   const sky=run?cosmos():null;
   function cosmos(){
     let state=691;
     const random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
     const noise=Float32Array.from({length:65536},random);
     const n=(x,y)=>{
       const i=Math.floor(x),j=Math.floor(y),k=((i&255)+256*j)&65535;
       let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);
       return (noise[k]*(1-u)+noise[(k+1)&65535]*u)*(1-v)+(noise[(k+256)&65535]*(1-u)+noise[(k+257)&65535]*u)*v
     };
     const N=640,s=surface(N,N),g=s.getContext('2d'),image=g.createImageData(N,N);
     for(let y=0;y<N;y++)for(let x=0;x<N;x++){
       let X=x/N-.5,Y=y/N-.5,d=Math.hypot(X,Y),a=Math.atan2(Y,X);
       let u=X*6+17+n(X*5,Y*5)*.76,v=Y*6+7+n(Y*5+90,X*5)*.75;
       let f=0,amp=.54;
       for(let i=0;i<7;i++){f+=amp*n(u,v);amp*=.56;let tmp=1.63*u-1.24*v;v=1.24*u+1.63*v;u=tmp}
       const band=d-.23+.075*Math.sin(2*a+5*d)+.17*(f-.59);
       const radiance=Math.exp(-band*band*86)*Math.max(0,f-.32)**2*500;
       const light=(.52+.48*Math.sin(a*3+8*d));
       let i=(y*N+x)*4;image.data[i]=3+radiance*(.48+.18*light);image.data[i+1]=5+radiance*(.58+.21*light);image.data[i+2]=13+radiance*.99;image.data[i+3]=255
     }
     g.putImageData(image,0,0);
     for(let i=0;i<4500;i++){
       const x=random()*N,y=random()*N,r=random()**5;
       g.fillStyle="rgba(212,232,255,"+(.18+r*.8)+")";g.fillRect(x,y,.48+r,.48+r)
     }
     return {s,points:Array.from({length:275},()=>({a:random()*2*PI,z:random(),v:.7+random()*.6}))}
   }
   function flight(){
     const travel=calm?0:score,angle=travel*.006+.07*Math.sin(travel*.031),boost=calm?0:surge();
     const R=Math.hypot(W,H)*.58;
     c.save();c.translate(W*.5,H*.5);c.rotate(angle);
     c.drawImage(sky.s,-R,-R,R*2,R*2);
     const glint=c.createRadialGradient(0,0,1,0,0,100);
     glint.addColorStop(0,"#95baf353");glint.addColorStop(.3,"#5a83e123");glint.addColorStop(1,"#15244800");
     c.fillStyle=glint;c.fillRect(-100,-100,200,200);
     for(const [i,e] of sky.points.entries()){
       const z=1-(e.z+travel*.018*e.v)%1;
       const r=26/(z+.038)-15,dx=Math.cos(e.a),dy=Math.sin(e.a);
       if(Math.abs(r*dx)>R||Math.abs(r*dy)>R)continue;
       c.globalAlpha=Math.min(.82,.03+r/300);
       const tail=calm?0:(.00052+.00072*boost)*r*r;
       c.beginPath();c.moveTo(r*dx,r*dy);c.lineTo((r+tail+1)*dx,(r+tail+1)*dy);
       c.lineWidth=Math.min(2,.55+r*.004);c.strokeStyle=i%4?"#d5eaff":"#888dc8";c.stroke()
     }
     for(let i=0;i<24;i++){
       const p=sky.points[i],z=1-(p.z+travel*.008)%1;
       const r=93/(z+.12),a=p.a+angle*.27,k=r*.28*p.v;
       c.save();c.translate(Math.cos(a)*r,Math.sin(a)*r);c.rotate(a+i*3);
       c.globalAlpha=clamp((r-95)/95,0,.68);c.beginPath();c.moveTo(-k,-.32*k);c.lineTo(.2*k,-.56*k);c.lineTo(.8*k,.8*k);c.lineTo(-.5*k,.31*k);c.closePath();
       c.strokeStyle="#b7c7e5a0";c.lineWidth=1;c.stroke();c.clip();
       c.drawImage(plate,plate.width*(i%3)*.28,plate.height*(i%5)*.16,plate.width*.31,plate.height*.18,-k,-k,2*k,2*k);c.restore()
     }
     c.restore()
   }
   function background(){
     const clock=calm?0:t;
     if(run){flight();return}else{
       c.fillStyle="#040408";c.fillRect(0,0,W,H);
       c.save();c.translate(W/2,H/2);c.rotate(Math.sin(clock*.17)*.023);c.drawImage(plate,-W*.53,-H*.52,W*1.06,H*1.04);c.restore()
     }
     for(let i=0;i<9;i++){
       const x=i%2?W-10:12,y=(.2+i*.078)*H+Math.sin(clock*.4+i)*10;
       c.save();c.translate(x,y);c.rotate(i+clock*.02);c.beginPath();c.moveTo(-13,-19);c.lineTo(12,-10);c.lineTo(21,24);c.lineTo(-17,12);c.closePath();c.strokeStyle="#acbed560";c.stroke();c.clip();c.globalAlpha=.28;c.drawImage(plate,-125+(i%3)*35,-80,180,210);c.restore()
     }
   }
   function draw(){
     if(!plate)return;
     background();
     if(phase==="clear"||phase==="count"){
       if(phase==="clear"&&snapshot&&age<2.88){
         const progress=clamp((age-2)/.88,0,1);
         if(calm||!progress){c.globalAlpha=1-progress;c.drawImage(snapshot,0,0,W,H);c.globalAlpha=1}
         else for(let row=0;row<5;row++)for(let col=0;col<4;col++)for(let half=0;half<2;half++){
           const x=W*col/4,y=H*row/5,w=W/4,h=H/5,k=progress**(1+(col+row)%3*.25);
           c.save();c.translate(W*.5,H*.575);c.rotate((half?-1:1)*k*.32);c.scale(1-k,1-k);c.translate(-W*.5,-H*.575);
           c.beginPath();c.moveTo(x,y);c.lineTo(x+w,half?y+h:y);c.lineTo(half?x:x+w,y+h);c.closePath();c.clip();c.globalAlpha=1-k;
           c.drawImage(snapshot,0,0,W,H);c.strokeStyle="#9ca3b3";c.stroke();c.restore()
         }
         c.fillStyle="#01040a77";c.fillRect(0,0,W,H)
       }
       if(phase==="clear"&&age>=2&&!calm){
         const u=Math.min(1,(age-2)/.88);
         c.fillStyle="rgba(0,0,0,"+(.15*(1-u))+")";c.fillRect(0,0,W,H)
       }
       text(phase==="clear"&&age<2?"走破！":"無限の間",H*.44,47,"#ffe5ab");
       if(phase==="clear"&&age<2)text("無限の間　解放",H*.62,18);
       text(phase==="clear"&&age<2?"5,000 m":String(Math.max(1,Math.ceil((phase==="count"?3:5)-age))),H*.55,39);
       return
     }
     c.save();if(shake>0&&!calm)c.translate(Math.sin(shake*110)*shake*14,0);
     for(const f of scraps){
       c.save();c.translate(f.x,f.y);c.rotate(f.rot);if(run){const grow=1+(.54-f.ttl)*1.6;c.scale(grow,grow)}clip(f.poly);c.globalAlpha=f.risk?1:Math.min(1,f.ttl*2);
       c.clip();sprite(f);
       c.lineWidth=weapon==="beam"?7:5;c.strokeStyle=weapon==="beam"?"#ff5626":c.createPattern(f.art.inside,"repeat");c.stroke();if(f.risk){c.strokeStyle="#ffc443";c.lineWidth=2;c.stroke()}c.restore()
     }
     if(phase==="play"){
       for(const q of balls){
         if(q.age<0){
           const v=1+q.age/q.warning;
           c.save();c.translate(clamp(q.sx,5,W-5),clamp(q.sy,6,H-6));

           c.fillStyle=q.bomb?"#ff4646":"#ffdb70";c.globalAlpha=.55+.45*v;c.shadowBlur=15;c.shadowColor=c.fillStyle;c.fillRect(-19-v*15,-4,38+30*v,8);c.restore();continue
         }
         c.save();if(!run)c.globalAlpha=clamp((q.y+q.r)/(H*.22),.14,1);c.translate(q.x,q.y);sprite(q);c.restore()
       }
       c.fillStyle="#ffe4a7";for(const p of sparks)c.fillRect(p.x,p.y,2,3);
       for(const l of lines){
         c.save();c.translate(l.a.x,l.a.y);c.rotate(Math.atan2(l.b.y-l.a.y,l.b.x-l.a.x));c.globalAlpha=l.ttl/.145;
         const len=Math.hypot(l.b.x-l.a.x,l.b.y-l.a.y);
         for(const y of weapon==="claw"?[-11,0,11]:[0]){
           c.fillStyle="#249cff99";c.fillRect(0,y-4,len,8);c.fillStyle="#ebfbff";c.fillRect(0,y-1.4,len,2.8)
         }c.restore()
       }
       if(t-bestFlash<.55){c.fillStyle="#ffcf4b75";c.fillRect((t-bestFlash)*800,0,8,H)}
       if(t<until)text(notice,H*.325,21,"#ffde91");
       const v=value()+":"+life+":"+combo+":"+shield;
       if(v!==lastScore){lastScore=v;find("#hp").textContent="♥".repeat(life)+"♡".repeat(3-life)+(shield?" 🛡":"");find("#num").textContent=value();find("#combo").innerHTML=combo>1?combo+"連斬り"+(run?"":"<small>あと"+(50-combo%50)+"で回復</small>"):""}
       const busy=balls.some(q=>q.age>=0&&q.y+q.r>H*.085&&q.y-q.r<H*.26&&Math.abs(q.x-195)<80+q.r);
       top.style.background="linear-gradient(#050610b0,transparent)";find("#combo").style.opacity=busy?".88":"1";find("#combo").style.textShadow="0 2px 4px #000,0 0 10px #000,0 0 6px #000";
       if(shake>0){c.strokeStyle="#fb785778";c.lineWidth=7;c.strokeRect(0,0,W,H)}
     }
     c.restore()
   }
   function frame(now){
     const dt=clamp((now-last)/1000,0,.05);last=now;
     if(!document.hidden&&phase!=="paused"&&!(phase==="over"&&age>5)){
       age+=dt;
       if(phase==="count"&&age>=3||phase==="clear"&&age>=5){enter("play");mix.play("draw")}
       if(phase==="play")step(dt);
       if(phase==="over"&&!run&&age<5)pile(dt);
       draw()
     }
     if(!dead)raf=requestAnimationFrame(frame)
   }
   find("#pause").onclick=pause;
   panel("無限の間","準備中…",[["ホーム",leave]]);
   try{({bg,list}=await prepare(run))}catch(e){console.warn(e);panel("通信を確認してください","読み込めませんでした",[["もう一度読み込む",again],["ホーム",leave]]);return}
   if(dead)return;resize();window.addEventListener("resize",resize);document.addEventListener("visibilitychange",visibility);
   mix.enter(mode);arcadeMusic.play(mode);if(through)mix.dodon();enter(through?"clear":"count");
   raf=requestAnimationFrame(frame)
 }
 return {prepare,menu,home,start,unlock,eligible,demo}
})();
