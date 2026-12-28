"use strict";
// Each row follows targets.json. Approximate intact kg, exposed depth in scene
// pixels, friction, rebound and acoustic material. Mass is conserved on recuts.
const suiteStock={
 tv:[[21,30,.55,.018,"panel"],[9,34,.62,.04,"speaker"],[4,28,.65,.04,"pot"],[3,22,.41,.08,"device"],[.14,13,.42,.12,"device"],[.24,9,.8,.04,"wire"],[37,25,.64,.02,"wood"]],
 garage:[[1460,49,.87,.006,"steel"],[12,17,.46,.1,"tube"],[5,16,.39,.09,"tube"],[31,26,.91,.26,"rubber"],[15,27,.58,.04,"steel"],[6,21,.43,.08,"water"]],
 treasure:[[.8,29,.47,.05,"model"],[1.35,29,.34,.035,"bottle"],[.13,24,.39,.08,"clock"],[2.1,18,.34,.07,"brass"],[1.4,32,.49,.035,"camera"],[.45,15,.51,.12,"reel"]],
 staff:[[7,29,.51,.01,"paper"],[1.2,18,.39,.13,"hollow"],[2,18,.46,.02,"paper"],[1.8,20,.38,.04,"bottle"],[2.4,18,.57,.04,"mic"],[.016,9,.27,.16,"pen"]],
 museum:[[17,25,.49,.025,"porcelain"],[6,20,.57,.04,"wood"],[220,39,.85,.006,"stone"],[39,14,.54,.025,"glass"],[10,14,.69,.06,"rope"]],
 wedding:[[18,48,.72,.002,"cake"],[2,10,.31,.06,"glass"],[3,19,.5,.03,"pot"],[.46,21,.47,.04,"fold"],[.01,6,.48,.008,"paper"],[.004,2,.5,.05,"latex"]]
};
function suiteStockFor(row,P,cell){
 const [kg,depth,grip,bounce,voice]=row;
 return {kg,depth,grip,bounce,voice,cell,whole:area(P)}
}
const suiteWeight=q=>q.stock.kg*area(q.P)/q.stock.whole;
function suiteFoley(q,land,speed=1,weapon,volume=1){
 const v=q.stock.voice,m=suiteWeight(q),weight=Math.log2(1+m);
 const rate=clamp(1.13-.072*weight,.65,1.17)*rnd(.96,1.04);
 const gain=volume*(land?Math.min(.58,speed*.055)*clamp(.48+weight*.18,.32,1.21):q.gen?.44:.82);
 const noise=(a,b,d,g,t=0)=>nz("bandpass",a*rate,b*rate,.91,d,g*gain,t);
 const knock=(f,g,d=.13)=>osc("sine",f*rate,f*rate*.39,d,g*gain);
 const ring=(f,d=.25)=>[1,1.72,2.64].forEach((r,i)=>osc("sine",f*r*rate,f*r*rate*.97,d/(1+i*.3),gain*.13/(1+i),i*.009,true));
 if(q.shard&&land&&speed<5)return;
 if(land&&m>5&&!mix.old)recording("hit",rate,.56*volume);
 if(land)knock(172,.49,.09+.019*Math.min(6,weight));
 switch(v){
 case "panel":case "speaker":case "device":case "mic":
   if(!land&&recording(v==="panel"?"tv":"speaker",rate*(v==="device"?1.4:1),gain))break;
   noise(v==="panel"?1750:770,147,.18,.64);knock(124,.49);break;
 case "porcelain":if(!q.shard){if(!land){if(weapon==="katana"||weapon==="kitchen")recording("crack",.94,.48);else recording("edge",.94,.78)}else knock(295,.4);break}
 case "glass":case "bottle":case "pot":
   if(!land)recording("crack",rate);
   if(!recording("shatter",rate*(v==="glass"?1.13:v==="bottle"?.9:.72),gain*(land?.42:.9),land?0:.033))noise(4520,1630,.17,.29);
   if(v!=="glass")knock(286,.32);break;
 case "cake":case "cloth":case "rug":case "rope":
   noise(v==="cake"?570:1390,106,.2,.64);knock(149,.29);
   if(v==="cake")noise(920,211,.145,.3,.076);break;
 case "fold":case "paper":case "book":case "box":
   for(let i=0;i<(land?2:5);i++)noise(5390-i*620,920,.065,.33,i*.022);
   if(v==="book"||v==="box")knock(v==="box"?266:155,.5);break;
 case "steel":case "tube":case "brass":
   noise(2350,185,.24,.66);ring(v==="steel"?409:v==="tube"?802:663,.39);knock(156,.49,.23);break;
 case "camera":case "clock":case "reel":
   ring(v==="camera"?810:1290,.12);
   for(let i=0;i<4;i++)noise(3660+i*270,865,.046,.48,.028*i);break;
 case "water":noise(1570,347,.29,.68);knock(357,.37);break;
 case "rubber":case "wire":noise(1390,249,.124,.55);knock(v==="wire"?313:126,.58);break;
 case "stone":noise(740,90,.31,.83);knock(112,.62,.27);
   for(let i=0;i<5;i++)noise(2160,440,.07,.3,.041*i);break;
 default:noise(v==="pen"?3310:1800,382,.112,.71);noise(3127,587,.061,.42,.029);
   knock(v==="hollow"?362:v==="model"?286:194,.42)
 }
}
// Photo coordinates remain stable across DPR changes and rotation.
function makeSuite(t,images,host){
 const cv=$("mat"),g=cv.getContext("2d"),photo=images[t.background],cores=images[t.extra[0]],
   id=t.id.slice(6),arena=$("arena"),end=$("suiteEnd");


 const motes=[],charges=[],circuit=circuitFX(()=>motes);
 let lastZap=-1;
 function pulse(part,edge,size){
   const [A,B]=[worldPoint(part,edge[0]),worldPoint(part,edge.at(-1))];
   const at=u=>A.map((x,i)=>x+u*(B[i]-x));
   const dim=calm||flair.reduce;
   const count=Math.max(1,Math.round(size*(dim?.34:1)));
   for(let j=0;j<count;j++)circuit.sparks(...at((j+Math.random())/count),1,2.35);
   const u=rnd(.16,.62);
   circuit.bolt(...at(u),...at(u+(dim?.1:.32)));
   if(!dim&&size>=10)circuit.bolt(...at(.05),...at(.36));
   if(realTime-lastZap>.08){circuit.zap(size>8?.18:.085);lastZap=realTime}
 }
 function electricity(dt){
   for(let i=motes.length-1;i>=0;i--){
     const f=motes[i];f.l-=dt;
     if(f.l<=0){motes.splice(i,1);continue}
     if(f.k==="spark"){f.x+=dt*f.vx;f.y+=dt*f.vy;f.vy+=1250*dt}
   }
   for(let i=charges.length-1;i>=0;i--){
     const c=charges[i];c.age+=dt;
     if(c.age>1||!pieces.includes(c.part))charges.splice(i,1);
     else if(c.age>=c.next){pulse(c.part,c.edge,2);c.next+=.32}
   }
 }
 const pantry=id==="pantry";
 if(id==="museum"){
   const frame=images["interiors/layers/gallery1.webp"],painting=mk(frame.width,frame.height),art=painting.getContext("2d");
   art.drawImage(frame,0,0);
   const fuji=images["interiors/layers/fuji-landscape.webp"];
   art.drawImage(fuji,0,fuji.height*.055,fuji.width,fuji.width*frame.height/frame.width,frame.width*.085,frame.height*.13,frame.width*.83,frame.height*.74);
   images.landscape=painting;
   // The posts and the soft rope must never share a convex collision hull.
   const source=images["interiors/layers/museum4.webp"];
   for(const [key,x,y,w,h] of [["leftPole",0,0,137,383],["rightPole",329,0,137,383],["rope",86,48,294,184]]){
     const art=mk(w,h),dc=art.getContext("2d");dc.drawImage(source,x,y,w,h,0,0,w,h);
     if(key!=="rope")dc.clearRect(key==="leftPole"?86:0,58,51,200);
     images[key]=art
   }
 }
 // Cache walnut joinery and the recessed, lit display back once per room.
 let cabinet,underShelf;
 if(pantry){
   const wood=images["interiors/layers/rail.webp"],post=images["interiors/layers/pillar.webp"];
   const shade=(c,x,y,w,h,colors,vertical=true)=>{
     const ramp=c.createLinearGradient(x,y,x+(vertical?0:w),y+(vertical?h:0));
     colors.forEach((color,i)=>ramp.addColorStop(i/(colors.length-1),color));c.fillStyle=ramp;c.fillRect(x,y,w,h)
   };
   const brass=["#472209","#f1ca77","#9e6726","#422003"];
   const slab=(c,x,y,w,h)=>{
     c.drawImage(wood,wood.width*.08,wood.height*.1,wood.width*.8,wood.height*.77,x,y,w,h);
     shade(c,x,y,w,h,["#ffcd8c55","#340e0455","#16050699"]);
     shade(c,x,y+2,w,4,brass);shade(c,x,y+h-7,w,5,brass)
   };
   cabinet=mk(1024,1536);const back=cabinet.getContext("2d");back.drawImage(photo,0,0,1024,1536);
   back.shadowColor="#130603c0";back.shadowBlur=35;back.shadowOffsetY=18;
   back.fillStyle="#281309";back.fillRect(49,174,926,1131);back.shadowColor="transparent";
   for(let j=0;j<7;j++){
     const x=100+j*118;back.drawImage(post,post.width*.18,45,post.width*.56,post.height*.78,x,200,118,1080);
     shade(back,x,200,118,1080,["#130806aa","#42190883","#1a060683","#110404ab"],false)
   }
   shade(back,103,200,818,1080,["#100602dd","#1a07044a","#1a07042a","#100602dd"],false);
   for(const x of [124,900])shade(back,x-5,210,10,1064,brass,false);
   for(const x of [190,834]){
     const glow=back.createRadialGradient(x,224,2,x,224,600);
     glow.addColorStop(0,"#ffba5e70");glow.addColorStop(1,"#e1872900");
     back.fillStyle=glow;back.fillRect(125,215,774,1060)
   }
   for(const [x,y,w,h] of [[14,146,996,29],[31,175,962,22],[46,197,932,50],[26,1267,972,31],[14,1298,996,24]])slab(back,x,y,w,h);
   images.post89=mk(106,1130);const pc=images.post89.getContext("2d");
   pc.drawImage(post,10,0,86,1130);shade(pc,13,66,80,992,["#260b07aa","#efb76344","#21070677","#1d0704bb"],false);
   shade(pc,10,45,86,1045,["#2c120be5","#ec994045","#00000025","#14060460","#fcbd7052","#170806ee"],false);
   for(const x of [23,79])shade(pc,x,61,3,1010,brass,false);
   for(const y of [246,497,748,999]){
     shade(pc,13,y,80,68,["#0a030300","#12050398","#1e0906bc","#d5914328","#240c0000"]);
     for(const x of [26,78]){
       const bolt=pc.createRadialGradient(x-1.2,y+35,1,x,y+37,6);
       bolt.addColorStop(0,"#fdd688");bolt.addColorStop(.45,"#9d6435");bolt.addColorStop(1,"#1c0e09");
       pc.fillStyle=bolt;pc.beginPath();pc.arc(x,y+37,6,0,TAU);pc.fill()
     }
   }
   for(const y of [0,1049]){slab(pc,0,y,106,52);slab(pc,4,y+52,98,25)}
   images.shelf89=mk(808,91);const sc=images.shelf89.getContext("2d");
   slab(sc,0,0,808,91);shade(sc,0,0,808,56,["#0b0206bb","#8f532444","#ffd49155"]);shade(sc,0,56,808,4,brass);
   shade(sc,0,0,808,91,["#0a0303bb","#1c070317","#fbb65720","#13070736","#0a0303cd"],false);
   shade(sc,0,59,808,32,["#120b04a1","#efb77522","#3213049e","#0f0604dc"]);
   for(const side of [0,1]){
     sc.save();if(side){sc.translate(808,0);sc.scale(-1,1)}
     sc.beginPath();sc.moveTo(0,0);sc.lineTo(62,0);sc.lineTo(15,56);sc.lineTo(0,56);sc.closePath();sc.fillStyle="#16070468";sc.fill();sc.restore()
   }
   underShelf=mk(768,200);
   const occlusion=underShelf.getContext("2d");
   shade(occlusion,0,0,768,200,["#100303d9","#240b0464","#32140900"]);
   shade(back,0,1320,1024,74,["#16090094","#1b090026","#11030000"]);

 }
 // The broken liquid-crystal panel stays in the local coordinates of each fragment.
 const lcd=id==="tv"?mk(768,420):null;
 if(lcd){
   const a=lcd.getContext("2d");
   for(let j=0;j<16;j++){
     const x=17+Math.random()*720,wide=2+Math.random()**2*42;
     for(let v=0;v<wide;v+=1.35){
       a.fillStyle=["#35cfff","#fc2a85","#451ada","#83faec","#eefcfb","#08111a"][Math.floor(Math.random()*6)];
       a.globalAlpha=.3+Math.random()*.7;
       a.fillRect(x+v,0,1.35,420)
     }
   }
   for(let j=0;j<40;j++){
      a.globalAlpha=Math.random()*.75;a.fillStyle=j%2?"#b3faff":"#02040b";a.fillRect(0,Math.random()*420,768,.4+Math.random()*1.6)
   }
 }
 const latex=[.004,2,.5,.05,"latex"];
 const original=t.items.map(([mat,cx,bottom,maxW,maxH,src],i)=>{
   const image=images[src],z=Math.min(maxW/image.width,maxH/image.height);
   const w=image.width*z,h=image.height*z,l=cx-w/2,top=bottom-h;
   // Generate a compact collision outline once, read transparency only on load.
   const pixels=mk(160,160),ctx=pixels.getContext("2d",{willReadFrequently:true});
   ctx.drawImage(image,0,0,160,160);
   const rgba=ctx.getImageData(0,0,160,160).data;
   const solid=(x,y)=>{
     const u=Math.floor((x-l)*160/w),v=Math.floor((y-top)*160/h);
     return u>=0&&v>=0&&u<160&&v<160&&rgba[(v*160+u)*4+3]>60
   };
   let drained;
   if(i===t.whisky){
     // Keep reflections in the glass as the amber liquid drains.
     drained=mk(image.width,image.height);const dc=drained.getContext("2d");
     dc.drawImage(image,0,0);const layer=dc.getImageData(0,0,image.width,image.height);
     for(let j=Math.floor(image.height*.32)*image.width*4;j<layer.data.length;j+=4){
       const p=layer.data,s=clamp((p[j]-p[j+2]-28)/85,0,1),light=p[j]*.34+p[j+1]*.58+p[j+2]*.08;
       p[j]+=s*(light-p[j]);p[j+1]+=s*(light-p[j+1]);p[j+2]+=s*(light+6-p[j+2]);p[j+3]*=1-.53*s
     }
     dc.putImageData(layer,0,0)
   }
   const points=[];
   for(let j=0;j<160;j++){
     let first=160,last=-1;
     for(let u=0;u<160;u++)if(rgba[(j*160+u)*4+3]>85){first=Math.min(first,u);last=u}
     if(last>=0)points.push({x:l+w*first/160,y:top+h*j/160},{x:l+w*(last+1)/160,y:top+h*(j+1)/160})
   }
   const P=Matter.Vertices.hull(points).map(p=>[p.x,p.y]);
   const [a,b]=cen(P);
   const balloon=id==="balloon"||id==="wedding"&&(i===5||i===6);
   const row=pantry?(i<6?[6,16,.59,.018,"wood"]:mat===2?[.18,6,.39,.14,"glass"]:[.57,9,.48,.075,"porcelain"]):
      id==="museum"&&i===11?suiteStock.museum[4]:id==="museum"&&i>=8?[6,9,.6,.05,"brass"]:id==="museum"&&i===3?suiteStock.museum[1]:balloon?latex:id==="museum"&&i>=5?suiteStock.museum[1]:
      id==="wedding"&&i===7?[3,18,.53,.02,"porcelain"]:
      id==="wedding"&&i===8?[35,29,.72,.01,"cloth"]:suiteStock[id][i];
   const cell=id==="tv"&&i===1?1:pantry?(i<6?1:mat===2?3:0):id==="museum"&&(i===3||i>=8)?1:id==="museum"&&i>=5?1:id==="wedding"&&i>=7?i===7?4:6:i;
   return {balloon,stock:suiteStockFor(row,P,cell),i,mat,P,a,b,x:a,y:b,r:0,gen:0,edges:[],vx:0,vy:0,spin:0,wait:0,age:0,
     art:{image,l,top,w,h,solid,drained}}
 });
 const sky=id==="balloon";
 let lean=1;
 let colors=[],serial=0,popped=0,nextFloat=0,lastPop=-1;
 function spawnBalloon(y){
   const lane=(serial*3)%5;
   if(!colors.length)colors=[0,1,2,3];
   const color=colors.splice(Math.floor(Math.random()*colors.length),1)[0];
   const q=original[color+4*Math.floor(Math.random()*3)],x=clamp(109+lane*199+rnd(-52,52),110,914);
   pieces.push({...q,i:serial++,x,y,home:x,drift:rnd(1.1,2.3),lift:rnd(235,360)+q.art.w*.37,seed:rnd(0,TAU)})
 }
 function floatStep(dt){
   for(const q of pieces){
     q.y-=q.lift*dt;
     q.x=q.home+39*Math.sin(q.seed+clock*q.drift);
     q.r=.12*Math.sin(q.seed+clock*2.1)
   }
   pieces=pieces.filter(q=>q.y>-190);
   if(clock>=nextFloat&&pieces.length<24){
     spawnBalloon(1700);nextFloat=clock+rnd(.16,.26)
   }
 }
 function tally(n=count){
   $("read").textContent=sky?popped+" 個":matGame.swings+" 太刀"
 }
 function balloonThread(q){
   const dog=sky&&original.findIndex(o=>o.art===q.art)%4===2;
   const [x,y]=worldPoint(q,[q.art.l+q.art.w/2,q.art.top+q.art.h*(dog?.66:.99)]);
   const bend=Math.sin(clock*2+q.i)*14;
   g.save();g.beginPath();g.moveTo(x,y);
   g.bezierCurveTo(x+10+bend,y+65,x-23+bend,y+93,x+7,y+166);
   g.strokeStyle="#fff5ddbb";g.lineWidth=2;g.stroke();g.restore()
 }
 const physics=suitePhysics(id,t);

 let drops=[],pools=[],blast=-1,ignition=-1,crackle=0,burst=[],paper=[],lastPour=-1;
 const worldPoint=(q,[x,y])=>{
   const c=Math.cos(q.r),s=Math.sin(q.r),u=x-q.a,v=y-q.b;
   return [q.x+c*u-s*v,q.y+s*u+c*v]
 };
 function liquid(q){
   return q.P.reduce((b,p)=>{
     const y=worldPoint(q,p)[1];return [Math.min(y,b[0]),Math.max(y,b[1])]
   },[Infinity,-Infinity])
 }
 function startFlow(q,pair){
   const level=q.level??q.art.top+q.art.h*.45;
   for(const p of pair){
     const [lo,hi]=liquid(p);p.fill=clamp((hi-level)/Math.max(hi-lo,1),0,1);p.level=level;
     p.next=0
   }
 }
 function pour(dt){
   if(t.whisky!==undefined)for(const q of pieces){
     if(q.i!==t.whisky||!q.gen||!q.fill)continue;
     const [lo,hi]=liquid(q),span=Math.max(hi-lo,1);
     q.level=hi-q.fill*span;
     let rim,edge;
     for(const e of q.rims??=rims(q))for(const d of [0,e.L]){
       const p=worldPoint(q,[e.x+d*Math.cos(e.theta),e.y+d*Math.sin(e.theta)]);
       if(!rim||p[1]>rim[1]){rim=p;edge=e}
     }
     if(!rim)continue;
     const head=rim[1]-q.level;
     if(head<1.5)continue;
     const speed=Math.sqrt(2*2070*head),rate=Math.min(1,head/75);
     q.fill=Math.max(0,q.fill-dt*(.16+rate*.72));q.next-=dt;
     if(clock-lastPour>.085){
       lastPour=clock;
       const f=rnd(390,880);nz("bandpass",f*2,f,1.4,.119,.12*rate);
       osc("sine",f*.65,f,.053,.052*rate)
     }
     while(q.next<=0&&drops.length<108){
       const side=rim[0]<q.x?-1:1;
       const slope=edge.theta+q.r,vertical=Math.abs(Math.sin(slope));
       const rise=Math.min(head*.7,edge.L*vertical*.84);
       const lip=vertical>.68?rise:0;
       drops.push({x:rim[0]-(lip?lip/Math.tan(slope):0),y:rim[1]-lip,
         vx:clamp(q.vx,-170,170)+side*(lip?23+speed*.083:38+speed*.18)*rnd(.94,1.06),
         vy:Math.max(12,q.vy*.42),r:(1.5+rate*4)*rnd(.88,1.08),floor:t.floors[q.i],owner:q});
       q.next+=.009
     }
   }
   for(const d of drops){
     d.vy+=2130*dt;d.y+=d.vy*dt;d.x+=d.vx*dt;
     if(d.y<d.floor)continue;
     d.gone=true;
     if(d.foam||d.x<0||d.x>1024)continue;
     let pool=pools.find(p=>Math.abs(p.x-d.x)<90);
     if(!pool){pool={x:d.x,y:d.floor,r:2};pools.push(pool)}
     pool.r=Math.min(118,Math.sqrt(pool.r**2+d.r*30))
   }
   drops=drops.filter(d=>!d.gone)
 }
 function puddle(){
   for(const p of pools){
     g.save();g.translate(p.x,p.y);g.scale(p.r,p.r*.095);
     const fill=g.createRadialGradient(0,0,.1,0,0,1);
     fill.addColorStop(0,"#803706dc");fill.addColorStop(.85,"#a04f0da1");fill.addColorStop(1,"#ffbd5360");
     g.fillStyle=fill;g.beginPath();g.arc(0,0,1,0,TAU);g.fill();
     g.strokeStyle="#ffc972";g.lineWidth=.055;g.beginPath();g.arc(0,0,.86,.28,1.72);g.stroke();g.restore()
   }
 }
 function splash(){
   const prev=new Map();
   for(const d of drops){
     const p=prev.get(d.owner);
     g.lineCap="round";
     if(p&&!d.foam&&hyp(p.x-d.x,p.y-d.y)<33){
       g.beginPath();g.moveTo(p.x,p.y);g.lineTo(d.x,d.y);
       g.strokeStyle="#b15b0ab9";g.lineWidth=1.65*d.r;g.stroke();
       g.strokeStyle="#ffe3a57a";g.lineWidth=1;g.stroke()
     }else{
       g.fillStyle=d.foam?"#fff2adcf":"#bc670eca";
       g.beginPath();g.ellipse(d.x,d.y,d.r,d.r*1.4,0,0,TAU);g.fill()
     }
     prev.set(d.owner,d)
   }
 }
 function cupTower(q,h){
   const {l,top,w,h:height}=q.art,unit=w/4,dy=height/4;
   const cups=[];let broken=-1;
   for(let row=0;row<4;row++)for(let j=0;j<=row;j++){
     const x=l+w/2+(j-row/2)*unit,y=top+row*dy;
     const P=[[x-unit/2,y],[x+unit/2,y],[x+unit/2,y+dy*.29],[x+unit*.15,y+dy*.55],
       [x+unit*.15,y+dy*.9],[x+unit*.35,y+dy],[x-unit*.35,y+dy],[x-unit*.15,y+dy*.9],
       [x-unit*.15,y+dy*.55],[x-unit/2,y+dy*.29]];
     const [a,b]=cen(P),c={...q,P,a,b,x:a,y:b,gen:1,cup:true};
     const [X,Y]=h.ends[0],halves=split(P,X,Y,h.nx,h.ny);
     if(halves.every(p=>area(p)>32)){
       broken=Math.max(row,broken);cups.push(...halves.map((p,k)=>child(c,p,k,h)));
       for(let n=0;n<9;n++)drops.push({x:a,y:b,vx:rnd(-150,150),vy:rnd(-310,-38),r:rnd(1,3.5),foam:true,floor:physics.ground(q)})
     }else cups.push(c)
   }
   for(const c of cups){
     const row=Math.floor((c.b-top)/dy),side=c.x<q.x?-1:1;
     if(row>broken)continue;
     c.front=row<broken&&row%2===0;
     c.vx=side*rnd(45,117);c.vy=rnd(-18,2);
     c.spin=side*rnd(1.5,3.1);
     if(c.gen===2){c.vx*=1.28;c.spin*=1.44}
   }
   return cups
 }
 function sheets(q){
   for(let j=0;j<(q.i===0?22:13);j++)paper.push({
     x:q.x+rnd(-89,89),y:q.art.top+rnd(42,149),vx:rnd(-610,610),vy:rnd(-1180,-670),source:q.art.image,
     angle:rnd(-.45,.45),turn:rnd(-1.1,1.1),delay:rnd(0,.16),seed:rnd(0,6),speed:rnd(4,8),
     floor:rnd(1118,1372),w:rnd(64,138)
   })
 }
 function paperStep(dt){
   for(const p of paper){
     if(p.delay>0){p.delay-=dt;continue}
     if(p.landed)continue;
     p.seed+=dt*p.speed;p.vx*=Math.exp(-1.6*dt);
     p.vy=Math.min(330+95*Math.sin(p.seed),p.vy+dt*1420);
     p.x+=dt*(p.vx+Math.sin(p.seed)*100);p.y+=p.vy*dt;p.angle+=p.turn*dt*.54;
     if(p.y>=p.floor){p.landed=true;p.angle*=.14;p.seed=0}
   }
 }
 function drawSheets(){
   for(const p of paper){
     if(p.delay>0)continue;
     g.save();g.translate(p.x,p.y);g.rotate(p.angle);
     const h=p.w*(p.landed?.17:.86*Math.sin(p.seed)),curl=p.landed?1:6*Math.cos(p.seed);
     const im=p.source;
     for(let j=p.half===1?4:0;j<(p.half===-1?4:8);j++){
       g.save();g.translate((j/8-.5)*p.w,Math.sin(j*Math.PI/8)*curl);
       g.transform(1,(Math.sin((j+1)*Math.PI/8)-Math.sin(j*Math.PI/8))*curl*8/p.w,0,h/p.w,0,0);
       g.drawImage(im,im.width*(.16+.085*j),im.height*.23,im.width*.085,im.height*.235,0,-p.w/2,p.w/8+.5,p.w);
       g.restore()
     }
     g.restore()
   }
 }
 function pop(q,h){
   const k=original.findIndex(o=>o.art===q.art)%4;
   const base=sky?["#ee3935","#fc419d","#ffbe09","#09bcd9"][k]:q.i===5?"#ed8f96":"#f1dec6";
   // Low tension opens as two sheets. Tighter lobes separate into longer strips.
   const n=sky&&k===2?5:sky&&k===3?3:2;
   const axis=Math.atan2(h.ny,h.nx)+q.r;
   for(let j=0;j<n&&burst.length<110;j++){
     const angle=axis+j*TAU/n+rnd(-.19,.19),v=rnd(450,750);
     const dx=Math.cos(angle),dy=Math.sin(angle);
     burst.push({latex:true,x:q.x+dx*q.art.w*.18,y:q.y+dy*q.art.h*.18,
       vx:dx*v,vy:dy*v-(sky?106:0),r:angle+Math.PI/2,spin:rnd(-8,8),seed:rnd(0,6),
       w:q.art.w*(n===2?.85:.59),h:q.art.h*(n===2?.46:.26),
       c:base,age:0,life:rnd(.48,.74),tie:j===0})
   }
   if(sky)for(let j=0;j<22&&burst.length<190;j++){
     const a=rnd(-1.14,1.14),v=rnd(380,1040);
     burst.push({fest:true,x:q.x,y:q.y,vx:Math.sin(a)*v*.7,vy:-Math.cos(a)*v,age:0,life:rnd(1.3,2.25),r:rnd(0,6),c:["#ff407d","#ffe778","#83ffff","#a780ff","#ff8938"][j%5]})
   }
   if(!mix.old&&recording("pop",clamp(184/q.art.w,.82,1.18)))return;
   const delay=Math.min(.16,Math.max(0,lastPop+.026-clock));
   lastPop=clock+delay;
   const pitch=clamp(184/q.art.w,.73,1.4)*rnd(.95,1.06);
   nz("bandpass",2550*pitch,405,.66,.062,.94,delay,false,.0006);
   osc("sine",251*pitch,73,.056,.29,delay);
   nz("lowpass",1600*pitch,305,.88,.14,.73,delay+.003,true,.001)
 }
 function crumbs(q,h){
   const [a,b]=[h.ends[0],h.ends[h.ends.length-1]];
   const n=Math.min(17,Math.ceil(hyp(a[0]-b[0],a[1]-b[1])/22));
   for(let j=0;j<n&&burst.length<68;j++){
     const t=(j+Math.random())/n,u=a[0]+(b[0]-a[0])*t,v=a[1]+(b[1]-a[1])*t;
     if(!q.art.solid(u,v))continue;
     const [x,y]=worldPoint(q,[u,v]);
     burst.push({x,y,vx:q.vx*.4+rnd(-74,74),vy:rnd(-19,64),age:0,life:rnd(.69,1.16),
       crumb:rnd(2,7),floor:physics.ground(q),sx:rnd(.08,.39),sy:rnd(.04,.21)})
   }
 }
 function burstStep(dt){
   if(ignition>=0&&clock>crackle&&!mute&&!document.hidden){
     crackle=clock+rnd(.135,.29);
     nz("lowpass",365,124,.71,.36,.15);
     nz("bandpass",rnd(2100,4600),600,1,.04,rnd(.043,.11))
   }
   for(const p of burst){p.age+=dt;p.x+=dt*p.vx;p.y+=dt*p.vy;if(p.fest){p.vx*=Math.exp(-dt*2);p.vx+=Math.sin(p.age*11+p.r)*dt*440;p.vy=Math.min(248,p.vy+dt*990)}else if(!p.smoke)p.vy+=dt*(p.crumb?3030:1110);
     if(p.latex){const drag=Math.exp(-dt*4.7);p.vx*=drag;p.vy=p.vy*drag+dt*800}
     if(p.crumb&&p.y>=p.floor){p.y=p.floor;p.vx*=.49;p.vy=0}
   }
   burst=burst.filter(p=>p.age<p.life);
   if(blast>=0&&clock>=blast){
     ignition=clock;blast=-1;if(!recording("boom"))recording("car",.83,.86);else osc("sine",232,118,.24,.41);feedback.emit("explosion");
     for(let j=0;j<32;j++)burst.push({x:rnd(421,584),y:rnd(820,906),vx:rnd(-690,690),vy:rnd(-845,-120),age:0,life:rnd(.15,.48),ember:true});
     burst.push({x:510,y:923,vx:22,vy:-136,age:0,life:.84,smoke:true})
   }
 }
 function drawLatex(p){
   const recoil=1-Math.exp(-p.age*35),fold=Math.sin(p.age*21+p.seed);
   g.rotate(p.r+p.spin*p.age*recoil);
   g.scale(p.w*(1-.66*recoil),p.h*(1-.64*recoil)*(.88+.25*fold));
   // Rolled edge and a rippling, torn inner lip.
   g.beginPath();g.moveTo(-.52,.13);
   g.bezierCurveTo(-.4,-.66,.36,-.68,.52,.12);
   for(let i=10;i>=0;i--){
     const f=i/10;
     g.lineTo(f-.5,.13+Math.sin(f*Math.PI)*(.12+.23*Math.sin(i*2+p.seed+fold)*recoil))
   }
   g.closePath();g.fillStyle=p.c;g.fill();
   if(p.tie){
     g.beginPath();g.moveTo(-.04,-.42);g.lineTo(-.08,-.68);g.lineTo(.06,-.66);g.lineTo(.04,-.41);g.fill()
   }
   g.clip();
   const sheen=g.createLinearGradient(-.46,0,.48,.08);
   for(let i=0;i<=12;i++)sheen.addColorStop(i/12,i%3===0?"#47052b75":i%3===1?"#ffffff82":"#ffffff08");
   g.globalAlpha*=.45+.55*recoil;g.fillStyle=sheen;g.fillRect(-.55,-.6,1.1,1.2)
 }
 function drawBurst(){
   for(const p of burst){
     const a=p.age/p.life;
     g.save();g.translate(p.x,p.y);g.globalAlpha=1-a;
     if(p.fest){g.rotate(p.r+p.age*6);g.fillStyle=p.c;g.fillRect(-7,-4,14,9*Math.cos(p.age*15+p.r))}else if(p.latex)drawLatex(p);else if(p.crumb){
       g.rotate(a*6);g.drawImage(cores,p.sx*cores.width,p.sy*cores.height,18,14,-p.crumb/2,-p.crumb/2,p.crumb,p.crumb*.78)
     }else if(p.ember){
       g.strokeStyle="#ffc767";g.lineWidth=2.2;g.beginPath();g.moveTo(0,0);g.lineTo(p.vx*.026,p.vy*.026);g.stroke()
     }else if(p.smoke){
       const w=190+538*(1-Math.exp(-a*5)),h=w*2/3;
       g.globalAlpha=Math.pow(1-a,1.35);
       g.drawImage(images["interiors/layers/plume.webp"],-w/2,-h,w,h)
     }else{
       g.rotate(a*9);g.fillStyle=p.c;g.beginPath();g.moveTo(-8,0);g.lineTo(6,-5);g.lineTo(2,6);g.fill()
     }
     g.restore()
   }
 }
 let pieces,clock,phase,age,count,done,ken=host.ken,sword=host.effect,
   pid=null,last,trail,marks,stroke,seen,k,air,stamp,scored;
 const fx=practiceLight(g,2.55,arena);let ending=false,fallTime=2,pending=0,realTime=0,velocity=0,lastMove=0;
 const bind=(type,fn)=>bladeListener(cv,type,fn,{signal:host.signal});
 function resize(){
   const w=arena.clientWidth,h=arena.clientHeight;if(!w||!h)return;
   const width=Math.min(w,(h-Math.min(105,h*.18))/1.5);
   k=Math.min(1.4,width*devicePixelRatio/1024);
   cv.width=Math.round(1024*k);cv.height=Math.round(1536*k);
   cv.style.cssText="width:"+width+"px;height:"+width*1.5+"px;top:"+(-Math.min(52,h*.06))+"px;left:0";
 }
 function reset(){
   motes.length=charges.length=0;lastZap=-1;blades.beamOff();pid=null;fx.reset();fallTime=2;physics.reset();drops=[];pools=[];paper=[];burst=[];lastPour=blast=ignition=-1;crackle=0;pieces=original.slice();clock=age=count=air=0;
   ending=false;stamp=-1;done=new Set();marks=[];trail=[];phase="idle";
   if(sky){
     pieces=[];colors=[];serial=popped=nextFloat=0;lastPop=-1;
     for(let i=0;i<16;i++)spawnBalloon(175+i*88)
   }
   end.hidden=true;host.startSwings();tally();
 }
 function finish(){
   if(phase==="end")return;
   if(pid!==null)lift();
   if(phase==="beat"){ending=true;return}
   ending=false;pid=null;blades.beamOff();mix.flush();mix.setPhase("");phase="end";ledger.leave();playStats.finish(true);
   end.querySelector("small").textContent=t.name+"　"+(sky?popped+" 個":matGame.swings+" 太刀");
   end.querySelector("h2").textContent="試し斬り";
   end.hidden=false
 }
 function local(q,[x,y]){
   const c=Math.cos(q.r),s=Math.sin(q.r);
   return [q.a+(x-q.x)*c+(y-q.y)*s,q.b+(y-q.y)*c-(x-q.x)*s]
 }
 function section(q,A,Z){
   const [x,y]=local(q,A),[u,v]=local(q,Z),d=hyp(u-x,v-y);if(d<.1)return;
   const nx=(y-v)/d,ny=(u-x)/d,ps=split(q.P,x,y,nx,ny);
   if(ps.some(p=>area(p)<(q.gen?290:id==="tv"&&q.i===6?34:115)))return;
   const ends=ps[0].filter(([a,b])=>Math.abs((a-x)*nx+(b-y)*ny)<.01);
   if(ends.length<2)return;
   ends.sort(([a,b],[c,d])=>(a-c)*ny-(b-d)*nx);
   const along=ends.map(([a,b])=>(a-x)*ny-(b-y)*nx);
   if(Math.min(...along)>d+2||Math.max(...along)<-2)return;
   // A stroke through the air between two limbs of a concave outline is a miss.
   if(ends.length>2){
     let contact=false;
     for(let j=1;j<along.length;j++){
       const u=Math.max(0,along[j-1]),v=Math.min(d,along[j]);
       if(v<=u)continue;
       const px=x+ny*(u+v)/2,py=y-nx*(u+v)/2;
       let inside=false;
       q.P.forEach(([ax,ay],i)=>{
         const [bx,by]=q.P[(i+1)%q.P.length];
         if((ay>py)!==(by>py)&&px<ax+(py-ay)*(bx-ax)/(by-ay))inside=!inside
       });
       if(inside){contact=true;break}
     }
     if(!contact)return
   }
   {
     const lo=Math.max(0,Math.min(...along)),hi=Math.min(d,Math.max(...along));
     let hit=false;
     for(let r=lo;r<=hi+.01;r+=1.7){
       const X=x+ny*r,Y=y-nx*r;

       if(q.balloon&&Y>q.art.top+q.art.h*.945)continue;
       if(q.art.solid(X,Y)||id==="tv"&&q.i===6&&!q.gen&&Y<1067&&Math.abs(X-512)<348){hit=true;break}
     }
     if(!hit)return
   }
   return {ps,ends,nx,ny}
 }
 // A horizontal cut through the U-shaped rope can separate both hooks.
 function ropePieces(q,P){
   const {l,top,w,h,solid}=q.art,parts=[];
   let run=[];
   function flush(){
     if(run.length>=4){
       const poly=Matter.Vertices.hull(run).map(v=>[v.x,v.y]);
       if(poly.length>=3&&area(poly)>18)parts.push(poly)
     }
     run=[]
   }
   for(let x=l;x<=l+w;x+=1.5){
     let low=Infinity,high=-Infinity;
     for(let y=top;y<=top+h;y+=1.5)if(solid(x,y)&&inP(P,x,y)){low=Math.min(low,y);high=y}
     if(low<=high)run.push({x,y:low},{x,y:high});
     else if(run.length&&x-run.at(-1).x>4)flush()
   }
   flush();return parts
 }
 function child(q,P,j,h){
   const [a,b]=cen(P),c=Math.cos(q.r),s=Math.sin(q.r),dir=j?-1:1;
   return {...q,P,a,b,x:q.x+c*(a-q.a)-s*(b-q.b),y:q.y+s*(a-q.a)+c*(b-q.b),
    rims:null,gen:q.gen+1,age:q.age,wait:0,slid:0,slide:false,edges:[...q.edges,Object.assign(h.ends.slice(),{burn:sword==='beam'?clock:null})],
    vx:q.vx-q.spin*(s*(a-q.a)+c*(b-q.b))+dir*(c*h.nx-s*h.ny)*13,
    vy:q.vy+q.spin*(c*(a-q.a)-s*(b-q.b))+dir*(s*h.nx+c*h.ny)*5,
    spin:q.spin+dir*.042}
 }
 function tidy(){
   const limit=pantry?162:100;
   if(pieces.length<=limit)return;
   const small=pieces.filter(p=>p.gen&&(!pantry||p.shard)).sort((a,b)=>area(a.P)-area(b.P));
   for(const q of small){
     if(pieces.length<=limit)break;
     physics.remove(q);pieces.splice(pieces.indexOf(q),1)
   }
 }
 function fire(){
   if(ignition<0)return;
   const age=clock-ignition,flame=images["art/flame.webp"],smoke=images["interiors/layers/plume.webp"];
   const parts=pieces.filter(q=>!q.i);
   if(!parts.length){ignition=-1;return}
   // Track a point on the hood as it falls or gets sliced again.
   const hood=parts.find(p=>Matter.Vertices.contains(p.P.map(([x,y])=>({x,y})),{x:503,y:880}));
   const q=hood||
     parts.reduce((a,b)=>area(a.P)>area(b.P)?a:b);
   const [x,y]=worldPoint(q,hood?[503,880]:[q.a,q.b]);
   const scale=clamp(Math.sqrt(area(q.P))/283,.31,1)*Math.min(1,age*9);
   g.save();g.translate(x,y);g.scale(scale,scale);
   for(let i=0;i<3;i++){
     const t=(age*.54+i/3)%1,w=190+352*t;
     g.globalAlpha=.43*Math.sin(Math.PI*t)*Math.min(1,age*2);
     g.drawImage(smoke,-w*.5+Math.sin(clock*2+i)*38,-w*.66-t*312,w,w*.667)
   }
   g.globalAlpha=1;g.globalCompositeOperation="screen";
   const glow=g.createRadialGradient(0,-18,0,0,-18,227);
   glow.addColorStop(0,"#ff690089");glow.addColorStop(1,"#ff320000");g.fillStyle=glow;g.fillRect(-227,-245,454,454);
   for(let i=0;i<8;i++){
     const t=(age*1.46+i*.377)%1,d=96+89*Math.sin(Math.PI*t);
     const h=d*(.87+.22*Math.sin(i*71+age*6));
     g.globalAlpha=Math.sin(Math.PI*t)*.88;
     g.drawImage(flame,(i%4-1.5)*56-d/2+Math.sin(age*4+i)*11,-h-79*t,d,h)
   }
   g.restore()
 }
 function releaseShelf(q,pair){
   if(q.i>=6)return;
   const all=q.i<2,dir=q.x>512?1:-1;
   for(const p of pair){p.vx=(p.x-512)*.38;p.spin=(p.x-512)*.004;p.vy=16;if(all&&boxOf(p.P).b<1280){p.spin=-dir*1.8;p.vx=-dir*155}}
   pieces=pieces.map(o=>{
     if(o===q||o.falling||o.gen)return o;
     const shelf=2+Math.floor((o.i-6)/11);
     if(!all&&(o.i<6||shelf!==q.i))return o;
     const offset=(o.x-512)/440;
     const loose={...o,falling:true,slid:0,front:o.i>=6,wait:all?.04+(5-Math.max(2,shelf))*.035:0,
       vx:o.i>=6?offset*28+dir*(all?18+Math.max(0,offset*dir)**3*330:18)+rnd(-23,23):offset*80+dir*42+rnd(-47,47),vy:rnd(0,52),spin:o.i<2?(o.x<512?1.65:-1.65):o.i<6?dir*.63:offset*2.8+rnd(-1.4,1.4)};
     return loose
   });
   nz("lowpass",1030,132,.86,.32,.55);osc("sine",148,58,.24,.49)
 }
 function shatterVase(){
   for(const q of [...pieces]){
     if(!q.breakOnFloor||q.shard)continue;
     physics.remove(q);
     let bits=[q];
     if(pantry){
       const glass=q.stock.voice==="glass",goal=Math.floor(glass?rnd(4,9):rnd(3,7));
       for(let attempt=0;bits.length<goal&&attempt<14;attempt++){
         bits.sort((a,b)=>area(b.P)-area(a.P));
         const b=bits[0],[x,y]=cen(b.P),angle=rnd(0,Math.PI),nx=Math.cos(angle),ny=Math.sin(angle);
         const offset=rnd(-.13,.13)*Math.sqrt(area(b.P)),X=x+nx*offset,Y=y+ny*offset;
         const ps=split(b.P,X,Y,nx,ny);
         if(ps.some(P=>P.length<3||area(P)<36))continue;
         const ends=ps[0].filter(p=>Math.abs((p[0]-X)*nx+(p[1]-Y)*ny)<.01);
         if(ends.length<2)continue;
         bits.splice(0,1,...ps.map((P,j)=>child(b,P,j,{ends:[ends[0],ends.at(-1)],nx,ny})))
       }
     }else for(let round=0;round<4;round++){
       bits=bits.flatMap(b=>{
         if(area(b.P)<(1150))return [b];
         const [x,y]=cen(b.P),a=rnd(0,Math.PI),nx=Math.cos(a),ny=Math.sin(a);
         const ps=split(b.P,x,y,nx,ny);
         if(ps.some(P=>area(P)<138))return [b];
         const ends=ps[0].filter(p=>Math.abs((p[0]-x)*nx+(p[1]-y)*ny)<.02);
         if(ends.length<2)return [b];
         return ps.map((P,j)=>child(b,P,j,{ends:[ends[0],ends.at(-1)],nx,ny}))
       })
     }
     for(const b of bits){b.shard=true;b.breakOnFloor=false;b.vx=clamp((b.x-q.x)*2+rnd(-145,145),-425,425);b.vy=rnd(-360,-40);b.spin=rnd(-6,6);if(pantry){b.vx=clamp((b.x-q.x)*.86+rnd(-37,37),-75,75);b.vy=rnd(-162,-27);b.spin=rnd(-3,3)}}
     pieces.splice(pieces.indexOf(q),1,...bits);tidy();recording("shatter",.79,q.farBreak ? .69 : 1.1)
   }
 }
 function hero(pair){

   if(id==="tv"){
     for(const [j,q] of pair.entries()){
       const sign=q.y===pair[1-j].y?(q.x<512?-1:1):q.y<pair[1-j].y?-1:1;
       q.vx=sign*18;q.vy=0;q.spin=sign*.045;q.screen=true;q.failure=clock;
     }
   }
   if(id==="treasure"){
     for(const p of pair){p.spin*=.55;p.vx*=.8}
     osc("sine",831,515,.106,.12)
   }
   if(id==="staff"){
     sheets(original[0]);
     for(const p of pair){p.spin*=.27;p.vx*=.38}
     for(let j=0;j<5;j++)nz("bandpass",rnd(2200,4300),870,.87,.23,.23,j*.049)
   }
   if(id==="garage")blast=clock+.46;
   return pair
 }
 function sliceSheets(A,Z,preview){
   if(id!=="staff")return false;
   const dx=Z[0]-A[0],dy=Z[1]-A[1],len=hyp(dx,dy)||1;
   let hit=false;
   for(const p of paper.slice()){
     if(p.landed||p.delay>0||p.half||p.w<38)continue;
     const f=clamp(((p.x-A[0])*dx+(p.y-A[1])*dy)/(len*len),0,1);
     if(hyp(p.x-A[0]-dx*f,p.y-A[1]-dy*f)>.44*p.w)continue;
     hit=true;
     if(preview)continue;
     const i=paper.indexOf(p);
     paper.splice(i,1,...[-1,1].map(sign=>({...p,half:sign,vx:p.vx-sign*dy/len*420,vy:p.vy+sign*dx/len*315,turn:sign*5})));
   }
   if(hit&&!preview&&clock-stamp>.06){stamp=clock;nz("highpass",4200,1100,.83,.076,.39)}
   return hit
 }
 function strike(A,Z,only){
   let hit=sliceSheets(A,Z,false);
   const candidates=only?[only]:pieces.slice();
   if(id==="museum")candidates.sort((a,b)=>Number(b.stock.voice==="rope")-Number(a.stock.voice==="rope"));
   for(const q of candidates){
     if(seen.has(q)||!pieces.includes(q)||q.wait>0)continue;
     const h=section(q,A,Z);if(!h)continue;
     if(!q.balloon&&sword==="beam")fx.burn(worldPoint(q,h.ends[0]),worldPoint(q,h.ends.at(-1)));
     const first=!sky&&!done.has(q.i);if(!sky)done.add(q.i);
     const polygons=q.stock.voice==="rope"?h.ps.flatMap(P=>ropePieces(q,P)):h.ps;
     let pair=q.balloon?[]:polygons.map((P,j)=>child(q,P,j,h));
     physics.remove(q);
     if(id==="tv"&&[0,1,3,4].includes(q.i)&&pair.length){
       const size=[17,10,0,6,4][q.i];
       pulse(q,h.ends,first?size:size*.32);
       for(const part of pair.slice(0,first?2:1))charges.push({part,edge:h.ends,age:0,next:.24+Math.random()*.1});
       if(charges.length>10)charges.splice(0,charges.length-10)
     }
     if(q.i===t.whisky)startFlow(q,pair);
     if(first&&id==="wedding"&&q.i===1)pair=cupTower(q,h);
     if(q.stock.voice==="cake")crumbs(q,h);
     if(q.balloon){pop(q,h);if(sky){ledger.pop();popped++;tally()}}
     if(first&&!q.i)pair=hero(pair);
     if(first&&id==="staff"&&q.i===2)sheets(q);
     if(pair.length===2){
       const drive=Math.sign(Z[0]-A[0])||1;
       const [a,b]=pair,span=hyp(a.x-b.x,a.y-b.y)||1;
       const shear=(b.y-a.y)/span;
       for(const p of pair){
         const kg=suiteWeight(p),v=p.stock.voice;
         const seated=boxOf(p.P).b>=physics.ground(p)-8;
         const side=p.x<q.x?-1:1;
         const onBase=!q.gen&&seated;
         const resistance=1/(1+Math.sqrt(kg)*.42);
         const upper=(p===a?shear:-shear)>.18;
         const soft=v==="cake"||v==="cloth"||v==="rug";
         const kick=(28+144*resistance)*(soft?.56:1)*(q.gen?.52:1);
         const across=upper?drive*Math.abs(shear):side*.54;
         p.vx+=kick*across*(onBase?.31:1);
         p.spin+=kick*(onBase?.0009:.0034)*across;
         if(!q.gen){
           p.slide=upper&&!seated;
           if(id==="tv"&&!q.i){
             p.vx=seated?side*8:drive*189;p.vy=seated?0:-44;p.spin=seated?0:drive*.16
           }else if(id==="museum"&&!q.i){
             p.front=upper&&!seated;p.vx=seated?side*23:drive*330;p.vy=0;p.spin=seated?side*.035:drive*.43
           }else if(v==="cake"){
             p.vy=0;p.spin=seated?side*.024:drive*.1;
             p.vx=seated?side*14:drive*138
           }else if((v==="steel"&&p.stock.kg>60)||v==="stone"){
             p.vx=seated?side*19:drive*(v==="stone"?63:146);
             p.vy=0;p.spin=seated?side*.022:drive*.113
           }
         }
       }
     }
     if(first&&pantry)releaseShelf(q,pair);
     if(first&&id==="museum"&&(q.i===4||q.i>=8)){
       if(q.i===4||q.i===11){
         for(const p of pair){p.vx=(p.x<512?-1:1)*104;p.spin=Math.sign(p.vx)*2.6}
       }else{
         for(const p of pair)if(boxOf(p.P).b<1425){p.x+=q.i===8?6:-6;p.vx=q.i===8?260:-260;p.spin=q.i===8?3.7:-3.7}
         pieces=pieces.map(p=>((p.i===4&&q.i!==9)||(p.i===11&&q.i!==8))&&!p.gen&&!p.falling?{...p,falling:true,vy:34,vx:q.i===8?65:-65,spin:q.i===8?-1:1}:p)
       }
     }
     if(first&&((id==="tv"&&q.i===6)||(id==="museum"&&q.i===2)||(id==="wedding"&&q.i>=7))){
       const furniture=id==="tv"||id==="wedding"&&q.i===8;
       if(furniture){
         lean=Math.sign(Z[0]-A[0])||Math.sign(A[0]-512)||1;

         // The two supports splay apart. Let the weight above transfer through contact.
         for(const part of pair){
           const upper=part.y<q.y;
           const side=Math.abs(part.x-512)>60?Math.sign(part.x-512):upper?lean:-lean;
           part.vx=side*(upper?68:40);part.vy=upper?12:0;
           part.spin=(upper?lean:side)*(id==="tv"?.92:.69);
           part.slide=true;
           if(id==="tv"&&!upper){part.baseRail=true;part.vx=-lean*57;part.spin=-lean*.57}
         }

         osc("sine",113,39,.23,.45);nz("lowpass",840,140,.84,.16,.44,.072)
       }
       const above=id==="wedding"&&q.i===8?[0,1,2,4,7]:id==="tv"?[0,3,4,5]:[0];
       pieces=pieces.map(p=>{
         if(p.gen||p.falling||!above.includes(p.i))return p;
         if(id==="wedding"&&p.i===7)physics.remove(p);
         const sign=p.x<512?-1:1;
         const arm=clamp((p.x-512)/400,-1,1),resist=1/Math.sqrt(1+suiteWeight(p));
         // A freshly cut plinth slips under the ceramic base.
         const downhill=Math.sign((Z[1]-A[1])*(Z[0]-A[0]))||Math.sign(Z[0]-A[0])||1;
         const loose=id==="museum"?{...p,falling:true,slide:true,spin:downhill*.95,vx:downhill*340,vy:0}:furniture?{...p,falling:true,spin:arm*resist*.39,vx:arm*resist*24,vy:0}:
           {...p,falling:true,spin:sign*.34,vx:sign*53};
         // Do not let a falling object cross back into the stroke that removed its support.
         seen.add(loose);return loose
       })
     }
     if(only&&odachi.current){
       const delay=Math.min(.105,.021*odachi.current.n++);
       for(const p of pair)p.wait=Math.max(p.wait||0,delay)
     }
     if(shuriken.current)for(const child of pair)child.star=shuriken.current;
     pieces.splice(pieces.indexOf(q),1,...pair);pair.forEach(p=>seen.add(p));
     if(clock-stamp>.056&&!q.balloon){
       stamp=clock;
       if(id==="garage"&&!q.i){
         if(!practiceHit(sword,q.stock.voice))edgeSound(sword);nz("bandpass",1320,128,.85,.29,.54);
         nz("lowpass",430,76,.77,.38,.52,.03);
         recording("speaker",.69,.41)
       }else{if(!practiceHit(sword,q.stock.voice))edgeSound(sword);suiteFoley(q,false,1,sword)}
       if(sword==="beam")blades.sizzle(.25,.22);
     }
     hit=true
   }
   if(hit){
     if(!scored){host.noteSwing(A,Z);tally(++count);scored=true}
     if(!ken)feedback.emit("cut",sword,Z[0]-A[0],Z[1]-A[1]);
     tidy();
   }
 }
 // Clip the entire glow, including its halo, to both source alpha and the remaining fragment.
 const silhouettes=new WeakMap();
 function markCut(q,h,beam){
   let mask=silhouettes.get(q.art);
   if(!mask){
     const {l,top,w,h,solid}=q.art;
     mask=new Path2D();
     for(let y=0;y<160;y++){
       let start=-1;
       for(let x=0;x<=160;x++){
         if(x<160&&solid(l+w*(x+.5)/160,top+h*(y+.5)/160)){
           if(start<0)start=x
         }else if(start>=0){
           mask.rect(l+w*start/160,top+h*y/160,w*(x-start)/160,h/160);
           start=-1
         }
       }
     }
     silhouettes.set(q.art,mask)
   }
   const tx=new DOMMatrix().translate(q.x,q.y).rotate(q.r*180/Math.PI).translate(-q.a,-q.b);
   const art=new Path2D(),piece=new Path2D();
   art.addPath(mask,tx);
   for(const p of q.P)piece.lineTo(...worldPoint(q,p));
   piece.closePath();
   fx.mark(worldPoint(q,h.ends[0]),worldPoint(q,h.ends.at(-1)),beam,[piece,art])
 }
 function sweep(A,Z){
   if(sword==="odachi"){
     const m=odachi.swing(A,Z,1024/390);if(!m)return;
     for(const q of pieces.slice().sort((a,b)=>b.y-a.y)){
       if(seen.has(q)||m.s.seen.has(q))continue;
       const line=odachi.contact(m,p=>{
         const [x,y]=local(q,p);
         return q.art.solid(x,y)&&inP(q.P,x,y)
       },[q.x,q.y],Math.hypot(q.art.w,q.art.h));
       if(!line)continue;
       const h=section(q,...line);if(!h)continue;
       m.s.seen.add(q);
       if(!ken){strike(...line,q);continue}
       markCut(q,h,false);
       if(!stroke.sounded){edgeSound(sword);stroke.sounded=true;tally(count+(++pending))}
       marks.push([...line,stroke,q.i])
     }
     return
   }
   const lines=sword==="claw"?clawLines(A,Z,32):[[A,Z]];
   for(const [lane,[a,b]] of lines.entries()){
     if(sword==="claw")seen.clear();
     if(ken){
       let hit=false;
       const group=(stroke.lanes??=[])[lane]??=new Set();
       for(const q of pieces){
         const h=section(q,a,b);if(!h)continue;
         hit=true;
         if(group.has(q))continue;
         group.add(q);
         markCut(q,h,sword==="beam");
         if(!stroke.sounded){
           if(!q.balloon)if(!practiceHit(sword,q.stock.voice))edgeSound(sword);
           stroke.sounded=true;
           feedback.emit("cut",sword,b[0]-a[0],b[1]-a[1]);
           tally(count+(++pending))
         }
       }
       if(hit||sliceSheets(a,b,true))marks.push([a,b,stroke])
     }else strike(a,b);
     if(!ken)trail.push([a,b,realTime])
   }
 }
 function point(e){return canvasPoint(cv,e,k)}
 function move(e){
   if(pid!==e.pointerId||phase!=="cut"||(ken&&age>=3))return;
   if(tap&&hyp(e.clientX-tap.x,e.clientY-tap.y)<9)return;
   tap=null;
   const z=point(e),dx=z[0]-last[0],dy=z[1]-last[1],len=hyp(dx,dy);
   if(len<5)return;
   if(sword==="beam"){
     const now=performance.now();
     velocity=len/2.55*1000/Math.max(4,now-lastMove);lastMove=now
   }
   if(stroke.dx*dx+stroke.dy*dy<0||stroke.ax*dx+stroke.ay*dy<.45*len){seen.clear();scored=false;stroke={}}
   if(stroke.ax===undefined){stroke.ax=dx/len;stroke.ay=dy/len}
   stroke.dx=dx;stroke.dy=dy;sweep(last,z);last=z
 }
 let tap;
 function lift(e){
   if(pid===null||e&&pid!==e.pointerId)return;
   if(e?.type==="pointerup"&&sky&&tap&&hyp(e.clientX-tap.x,e.clientY-tap.y)<9){
     const q=tap.target;
     if(q&&pieces.includes(q)){
       pieces.splice(pieces.indexOf(q),1);pop(q,{nx:0,ny:1});ledger.pop();popped++;tally(++count);
       host.noteSwing(last,last);feedback.emit("cut",sword,1,0)
     }
     mix.setPhase("");
   }else if(e?.type==="pointerup")move(e);
   tap=null;
   pid=null;blades.beamOff();age=0;
   if(ken&&marks.length){phase="beat";feedback.emit("lift",sword);blades.sheathe()}else phase="idle"
 }
 shuriken.bind(cv,()=>sword==="shuriken"&&phase!=="end",point,(kind,gain)=>{audio();shuriken.fx(osc,nz,kind,gain)},host.signal);
 bind("pointerdown",e=>{
   if(phase!=="idle"||pathA.freeze)return;
   audio();cv.setPointerCapture(e.pointerId);pid=e.pointerId;last=point(e);age=0;phase="cut";
   if(sky){
     const target=pieces.slice().sort((a,b)=>a.art.w-b.art.w).reverse().find(q=>{
       const [x,y]=local(q,last);return y<q.art.top+q.art.h*.945&&q.art.solid(x,y)
     });
     tap={target,x:e.clientX,y:e.clientY}
   }
   if(ken)feedback.emit("touch",sword);
   if(sword==="odachi")odachi.reset();
   host.beginSwing();pending=0;seen=new Set();scored=false;stroke={};marks=[];
   if(sword==="beam"){velocity=0;lastMove=performance.now();blades.beamOn();blades.move(true,0)}else if(ken)blades.ready()
 });
 bind("pointermove",move);for(const e of ["pointerup","pointercancel","lostpointercapture"])bind(e,lift);
 function step(dt){
   if(phase==="end"&&sky)return;
   const realStep=dt;realTime+=dt;age+=dt;
   if(sword==="beam"&&pid!==null&&(!ken||age<3)){
     velocity*=Math.exp(-dt*6);blades.move(true,velocity)
   }
   trail=trail.filter(l=>realTime-l[2]<.135);
   const frozen=ken&&(phase==="cut"||phase==="beat"&&age<mix.beat);
   fx.step(dt,frozen);if(id==="tv"&&!frozen)electricity(dt);
   if(frozen){
     if(sword==="beam"&&phase==="cut"&&age>=3&&age-dt<3)blades.beamOff();
     return
   }
   if(phase==="beat")fallTime=0;
   fallTime+=dt;dt*=practiceFall(fallTime);clock+=dt;
   if(phase==="release"&&age>=.32)phase="idle";
   if(phase==="beat"&&age>=mix.beat){
     const before=new Set(pieces);
     blades.scatter(new Set(marks.map(m=>m[2])).size,"desk");
     feedback.emit("release",sword);let prior;
     for(const [a,b,key,only] of marks){if(sword==="claw")seen.clear();if(prior!==key){seen.clear();scored=false;prior=stroke=key}if(only==null)strike(a,b);else for(const q of pieces.slice())if(q.i===only)strike(a,b,q)}
     const falling=pieces.filter(q=>!before.has(q)&&q.gen);
     falling.forEach((q,i)=>q.wait=i*Math.min(.009,.055/falling.length));
     host.release();tally();phase="release";age=0;marks=[];
     if(ending)finish()
   }



   if(phase!=="end"&&mix.phase!=="beat"&&clock>=air&&!document.hidden&&!mute){
     air=clock+1.5;nz("bandpass",t.air,t.air*.88,1.8,2.1,mix.gain(mix.db.air)*.65,0,false,.51)
   }
   if(phase!=="end"&&sword==="shuriken")shuriken.step(dt,()=>pieces,(q,p)=>{
     const [x,y]=local(q,p);return !(q.wait>0)&&q.art.solid(x,y)&&inP(q.P,x,y)
   },(q,a,b,m)=>{
     seen=new Set();scored=!!m.practiceCounted;strike(a,b,q);return !pieces.includes(q)
   });
   if(phase!=="end"&&sword==="odachi"&&!frozen)odachi.linger(m=>{
     for(const q of pieces.slice()){
       if(q.gen||q.wait>0||(!sky&&!q.falling&&!q.body)||m.s.seen.has(q))continue;
       const line=odachi.contact(m,p=>{
         const [x,y]=local(q,p);
         return q.art.solid(x,y)&&inP(q.P,x,y)
       },[q.x,q.y],Math.hypot(q.art.w,q.art.h));
       if(!line||!section(q,...line))continue;
       m.s.seen.add(q);
       const oldSeen=seen,oldScored=scored;
       seen=m.s.seen;seen.delete(q);scored=!!m.s.practiceCounted||ken;
       try{strike(...line,q)}finally{m.s.seen.add(q);seen=oldSeen;scored=oldScored}
     }
   });
   paperStep(dt);burstStep(dt);
   if(sky)floatStep(dt);else{physics.advance(dt,pieces);if(id==="museum"||pantry)shatterVase();physics.retire(pieces,realStep);pour(dt)}
 }
 function rims(q){
   // Only actual polygon sides on a cut line can expose a section.
   const sides=[];
   for(let i=0;i<q.P.length;i++){
     const [x,y]=q.P[i],[u,v]=q.P[(i+1)%q.P.length],L=hyp(u-x,v-y);
     if(L<3)continue;
     const on=([a,b])=>Math.abs((a-x)*(v-y)-(b-y)*(u-x))<.035*L;
     const edge=q.edges.find(e=>on(e[0])&&on(e[e.length-1]));if(!edge)continue;
     const w=Math.min(id==="museum"&&!q.i?10:q.stock.depth,L*.16,Math.sqrt(area(q.P))*.178);
     const theta=Math.atan2(v-y,u-x),dir=(q.b-y)*(u-x)<(q.a-x)*(v-y)?-1:1;
     const dx=(u-x)/L,dy=(v-y)/L;
     let start=null;
     for(let j=0;j<=Math.ceil(L);j++){
       const visible=j<L&&(q.art.solid(x+j*dx-dy*dir,y+j*dy+dx*dir));
       if(visible&&start===null)start=j;
       if(!visible&&start!==null){
         const length=j-start;
         if(length>2)sides.push({burn:edge.burn,x:x+start*dx,y:y+start*dy,L:length,w:Math.min(w,length*.16),theta,dir});
         start=null
       }
     }
   }
   return sides
 }
 function surface(q){
   const {cell,voice}=q.stock;
   const cw=cores.width/2,ch=cores.height/4;
   const cx=(cell%2+.5)*cw,cy=((cell>>1)+.5)*ch;
   for(const {x,y,L,w,theta,dir,burn} of q.rims??=rims(q)){
     const facing=dir*Math.cos(theta+q.r);
     // Foreshortening hides most of the underside. Show the cut inside the silhouette.
     const depth=w*(voice==="cake"?1.17:1)*((id==="tv"&&q.i<2?.85:.52)+.44*Math.max(0,facing)-.32*Math.max(0,-facing));
     const curved=["cake","bottle","porcelain","rubber","pot","water","hollow","rug"].includes(voice);
     const lip=Math.min(depth*(voice==="cake"?1.12:curved?2.3:1.08),L*(curved?.46:.19));
     g.save();g.translate(x,y);g.rotate(theta);g.scale(1,dir);
     g.beginPath();g.moveTo(0,0);g.lineTo(L,0);
     if(voice==="cake")g.bezierCurveTo(L,depth*1.2,0,depth*1.2,0,0);else{
     g.quadraticCurveTo(L-lip*.61,depth,L-lip,depth);
     g.lineTo(lip,depth);g.quadraticCurveTo(lip*.61,depth,0,0)}g.clip();
     // A single macro crop rather than a repeating tile. Bound stretching on thin cuts.
     const srcW=cw*.91,srcH=voice==="cake"?ch*.89:clamp(srcW*depth*2.55/L,ch*.22,ch*.88);
     if(Math.cos(theta)<0){g.translate(L,0);g.scale(-1,1)}
     if(voice==="bottle"&&q.art.drained)g.globalAlpha=clamp(1-q.age*.42,.32,1);
     if(voice==="cake"){
       g.fillStyle="#fff2cd";g.fillRect(0,0,L,depth);
       g.drawImage(cores,cx-srcW/2,cy-srcH/2,srcW,srcH,0,depth*.08,L,depth*.84)
     }else g.drawImage(cores,cx-srcW/2,cy-srcH/2,srcW,srcH,0,0,L,depth);
     if(id==="tv"&&q.i<2&&L>28){
       const pcb=images["art/desk_monitor_in.webp"];
       const start=q.i===0?.1:.55,span=q.i===0?.56:.33;
       g.drawImage(pcb,0,pcb.height*.32,pcb.width,Math.min(pcb.height*.52,pcb.width*depth/(L*span)),L*start,depth*.18,L*span,depth*.71);
       for(let j=0;j<3;j++){
         g.beginPath();g.moveTo(.57*L,depth*(.46+j*.12));g.bezierCurveTo(.69*L,-depth*.16,.7*L,depth*1.2,.86*L,depth*(.46+j*.08));
         g.strokeStyle=["#c95220","#0d0f18","#d6b975"][j];g.lineWidth=Math.min(1.7,depth*.1);g.stroke()
       }
     }
     if(pantry&&q.i<6){
       const grain=images["art/desk_board_in.webp"];
       g.drawImage(grain,0,0,grain.width,grain.height,0,0,L,depth);
       g.fillStyle="#8c431d60";g.fillRect(0,0,L,depth)
     }
     g.globalAlpha=1;
     const shade=g.createLinearGradient(0,0,0,depth);
     const soft=voice==="cake"||voice==="paper"||voice==="cloth";
     shade.addColorStop(0,soft?"#6b351c70":"#0d0c0cd9");
     shade.addColorStop(.13,soft?"#fff4d922":"#fff8e52b");
     shade.addColorStop(.68,facing>0?"#140a0208":"#0d090745");
     shade.addColorStop(.94,soft?"#8d572322":"#0b0c1363");
     shade.addColorStop(1,soft?"#ffeac733":"#dfedff65");
     g.fillStyle=shade;g.fillRect(0,0,L,depth);
     if(burn!=null){
       const band=Math.min(15,depth);
       g.fillStyle="#281109dc";g.fillRect(0,0,L,band*.68);
       g.globalAlpha=clamp(1-(clock-burn)/2,0,1);
       const heat=g.createLinearGradient(0,0,0,band);
       heat.addColorStop(0,"#fff3bc");heat.addColorStop(.23,"#ff800d");
       heat.addColorStop(.54,"#fa2400");heat.addColorStop(1,"#bf150000");
       g.fillStyle=heat;g.fillRect(0,0,L,band)
     }
     g.restore()
   }
 }
 function path(P){g.beginPath();for(const [x,y] of P)g.lineTo(x,y);g.closePath()}
 function draw(q){
   g.save();g.translate(q.x,q.y);g.rotate(q.r);g.translate(-q.a,-q.b);
   {
     const {image,l,top,w,h}=q.art;
     if(pantry&&q.shard){
       g.save();g.translate(1,2);path(q.P);g.fillStyle="#20140936";g.fill();g.restore();
       if(q.stock.voice==="glass")g.globalAlpha=.68
     }
     if(q.gen){path(q.P);g.clip()}
     if(pantry&&q.i<6&&(q.gen||q.falling)){g.shadowOffsetY=9*k;g.shadowOffsetX=-5*k;g.shadowBlur=12*k;g.shadowColor="#1a0603ae"}
     if(pantry&&q.i>=2&&q.i<6&&!q.gen&&!q.falling){g.shadowOffsetY=13*k;g.shadowBlur=16*k;g.shadowColor="#170300b8"}
     if(!q.gen&&(id==="staff"&&q.i===5||id==="museum"&&q.stock.voice==="wood")){g.shadowOffsetX=2*k;g.shadowOffsetY=5*k;g.shadowBlur=5*k;g.shadowColor="#24150490"}
     if(q.art.drained&&q.gen){
       const level=q.level;
       g.drawImage(q.art.drained,l,top,w,h);
       g.save();g.translate(q.a,q.b);g.rotate(-q.r);g.translate(-q.x,-q.y);
       g.beginPath();g.rect(-2048,level,5120,2600);g.clip();
       g.translate(q.x,q.y);g.rotate(q.r);g.translate(-q.a,-q.b);
       g.drawImage(image,l,top,w,h);g.restore()
     }else g.drawImage(image,l,top,w,h);
     if(q.screen){
       const elapsed=clock-q.failure;
       const shade=g.createLinearGradient(l,top,l+w,top+h);
       shade.addColorStop(0,"#232b34");shade.addColorStop(.46,"#10151c");shade.addColorStop(.5,"#0b0e12");shade.addColorStop(1,"#030609");
       g.globalAlpha=clamp((elapsed-.08)*1.65,0,1);g.fillStyle=shade;g.fillRect(l+w*.018,top+h*.03,w*.964,h*.852);
       g.globalAlpha=clamp(1.29-elapsed*.68,0,1);
       if(elapsed<1.9)g.drawImage(lcd,l+w*.018,top+h*.03,w*.964,h*.852);
       g.globalAlpha=1
     }
   }
   if(pantry&&q.shard){
     g.globalAlpha=1;path(q.P);
     g.strokeStyle=q.stock.voice==="glass"?"#d5faffdf":"#fff5dcaa";g.lineWidth=2.8;g.stroke();
     if(q.stock.voice==="glass"){g.fillStyle="#9cdcff28";g.fill()}
     g.translate(0,2);path(q.P);g.strokeStyle="#1a100c85";g.lineWidth=1.4;g.stroke()
   }else if(q.gen)surface(q);
   g.restore()
 }
 function contact(q){
   const level=q.gen||q.falling?physics.ground(q):q.art.top+q.art.h;
   if(pantry&&!q.gen&&!q.falling){if(q.i>=6){g.save();g.translate(q.x,level);g.scale(q.art.w*.62,10);const shade=g.createRadialGradient(0,0,0,0,0,1);shade.addColorStop(0,"#100300ca");shade.addColorStop(1,"#10030000");g.fillStyle=shade;g.fillRect(-1,-1,2,2);g.restore()}return}
   if(id==="staff"&&q.i===5||q.balloon||q.paper||q.wait>0||!q.gen&&t.floors[q.i]>level+36&&!(id==="wedding"&&q.i!==3))return;
   const width=q.gen?Math.min(275,Math.sqrt(area(q.P))*.6):q.art.w*.57;
   const depth=clamp(1-(level-q.y-Math.sqrt(area(q.P))*.5)/350,0,1);
   g.save();g.translate(q.x,level-1);g.scale(width,Math.min(22,width*.16));
   const fade=g.createRadialGradient(0,0,0,0,0,1);
   fade.addColorStop(0,"rgba(20,8,2,"+depth*.59+")");fade.addColorStop(1,"rgba(18,6,1,0)");
   g.fillStyle=fade;g.fillRect(-1,-1,2,2);g.restore()
 }
 function render(){
   g.setTransform(k,0,0,k,0,0);
   if(id==="wedding"){
     g.drawImage(photo,0,0,1024,925,0,0,1024,1190);
     g.drawImage(photo,0,1435,1024,101,0,1190,1024,346)
   }else g.drawImage(cabinet||photo,0,0,1024,1536);
   if(pantry){
     if(pieces.some(p=>p.i<2&&!p.falling&&!p.gen))g.drawImage(underShelf,128,246);
     for(const p of pieces)if(p.i>=2&&p.i<=5&&!p.gen&&!p.falling){
       const y=p.art.top+p.art.h-8,depth=Math.min(200,1267-y);
       if(depth>0)g.drawImage(underShelf,128,y,768,depth);
     }
   }
   if(id==="garage"){
     g.save();g.shadowBlur=8;g.shadowOffsetY=4;g.shadowColor="#0008";
     for(const x of [751,862]){
       g.fillStyle="#292728";g.fillRect(x-10,303,20,44);
       g.fillStyle="#b3b4b2";g.fillRect(x-5,310,9,4);
       g.strokeStyle="#393636";g.lineWidth=8;g.beginPath();g.moveTo(x,339);g.lineTo(x-6,358);g.lineTo(x-16,358);g.stroke()
     }
     g.restore()
   }
   puddle();
   const order=q=>q.gen||q.falling?physics.ground(q):q.art.top+q.art.h;
   const active=pieces.slice();

   g.save();
   if(pantry)active.sort((a,b)=>Number(a.falling||a.gen>0)-Number(b.falling||b.gen>0)||((a.falling||a.gen)&&(b.falling||b.gen)?physics.ground(a)-physics.ground(b)||a.y-b.y:0)||a.i-b.i);
   else if(sky)active.sort((a,b)=>a.art.w-b.art.w);
   else active.sort((a,b)=>order(a)-order(b));
   if(id==="wedding"){
     for(const i of [8,7]){
       const j=active.findIndex(p=>p.i===i&&!p.gen&&!p.falling);
       if(j>=0){const q=active.splice(j,1)[0];contact(q);draw(q)}
     }
   }
   if(id==="tv")active.sort((a,b)=>Number(b.i===6)-Number(a.i===6)||Number(a.baseRail||0)-Number(b.baseRail||0));
   if(id==="tv"||id==="museum"){
     const support=id==="tv"?6:2;
     for(const p of active)if(p.i===support&&!p.gen){contact(p);draw(p)}
     for(let j=active.length-1;j>=0;j--)if(active[j].i===support&&!active[j].gen)active.splice(j,1)
   }
   for(const p of active){if(p.balloon)balloonThread(p);else contact(p);draw(p)}
   g.restore();splash();
   drawSheets();fire();drawBurst();fx.paint();if(motes.length)circuit.paintCircuit(g,2.6);
   g.lineCap="round";
   if(sword==="shuriken")shuriken.paint(g);else if(sword==="odachi")odachi.paint(g);
   for(const [a,b,start] of trail){
     g.save();g.globalAlpha=1-(realTime-start)/.135;
     g.beginPath();g.moveTo(...a);g.lineTo(...b);
     g.strokeStyle=sword==="beam"?"#ff6612":"#23bdf5";g.lineWidth=12;g.stroke();
     g.strokeStyle="white";g.lineWidth=4;g.stroke();g.restore()
   }
   if(pid!==null&&sword==="beam")blades.tip(g,...last)
 }
 arena.classList.add("suite");arena.style.backgroundImage="linear-gradient(#100c09de,#100c09ed),url(./public/"+t.card+")";
 stamp=-1;resize();reset();
 return {step,render,resize,reset,finish,interrupt:()=>lift(),cancel(){fx.reset();blades.beamOff();arena.classList.remove("suite");arena.style.backgroundImage="";end.hidden=true;cv.style.cssText=""},
   switchBlade(v){sword=v},ken(v){ken=v},get locked(){return phase!=="idle"},
   get state(){return {id:t.id,count,parts:pieces,done:[...done],phase,sword,ken,popped,paper}}}
}

// Separate depth planes for objects thrown out of a container and objects on a shelf.
function suitePhysics(id,t){
 const M=Matter, k=.36, engine=M.Engine.create({enableSleeping:true,positionIterations:9,velocityIterations:7});
 const bodies=new Map(),supports=new Map(),world=engine.world;
 const base=t.floors;
 const floor=1,front=4;
 const raised=id==="tv"||id==="museum";
 const levels=[...new Set(base)],main=8;
 const shelf=q=>id==="tv"&&[3,4,5].includes(q.i);
 const layer=q=>q.i%3;
 const laneOf=q=>id==="pantry"&&q.i>=6?(65536<<layer(q)):q.baseRail?4:shelf(q)?2:q.front?front:main<<levels.indexOf(base[q.i]);
 const plane=q=>id==="pantry"?(q.i>=6?1348+layer(q)*26:base[q.i]):q.baseRail?1110:q.front?
   ({tv:1214,museum:1232,staff:1364,wedding:1310}[id]||base[q.i]):base[q.i];
 function ground(q){
   if(shelf(q)&&supports.has(6))return 1057;
   if(id==="wedding"&&supports.has(8)&&q.i!==8)return q.i===0&&supports.has(7)?896:978;
   if(laneOf(q)===main&&raised){
     if(id==="tv"&&supports.has(6)&&q.i!==6)return q.i===0?962:1057;
     if(id==="museum"&&q.i===0&&supports.has(2))return 960
   }
   return plane(q)
 }

 let rest=0,last=-1,changedLanes=0;
 engine.gravity.y=1.17;
 function reset(){
   M.Composite.clear(world,false);M.Engine.clear(engine);bodies.clear();supports.clear();changedLanes=0;rest=0;last=-1;
   function bar(x,y,w,h,mask=0x7fffffff){
     const b=M.Bodies.rectangle(x*k,y*k,w*k,h*k,{isStatic:true,friction:.72,collisionFilter:{category:floor,mask}});
     M.Composite.add(world,b);return b
   }
   if(id==="pantry")for(let i=0;i<3;i++)bar(512,1348+i*26+56,24576,112,65536<<i);
   levels.forEach((y,j)=>bar(512,y+56,24576,112,main<<j));
   bar(512,(id==="pantry"?1370:id==="tv"?1110:plane({front:true,i:0}))+56,24576,112,front);


   if(id==="wedding"){
     supports.set(8,bar(512,994,998,32,main));
     supports.set(7,bar(510,908,462,24,main))
   }
   if(id==="tv"){
     supports.set(6,bar(512,971,694,18,main));
     supports.set("shelf",bar(512,1066,694,18,2));bar(512,1166,24576,112,2)
   }
   if(id==="museum")supports.set(2,bar(512,1063,232,206,main));
 }
 function remove(q){
   const b=bodies.get(q);
   if(b){changedLanes|=b.collisionFilter.category;M.Composite.remove(world,b);bodies.delete(q)}
   if(!q.gen&&supports.has(q.i)){
     if(id==="tv"&&q.i===6){M.Composite.remove(world,supports.get("shelf"));supports.delete("shelf")}
     if(q.i===8&&id==="wedding"&&supports.has(7)){M.Composite.remove(world,supports.get(7));supports.delete(7)}
     M.Composite.remove(world,supports.get(q.i));supports.delete(q.i);
     for(const body of bodies.values())M.Sleeping.set(body,false)
   }
 }
 // Triangulate concave silhouettes so an empty notch does not act like a solid surface.
 function shape(q,opt){
   const pts=q.P.map(([x,y])=>({x:x*k,y:y*k}));
   const convex=P=>{
     const vertices=M.Vertices.isConvex(P)?P:M.Vertices.hull(P);
     return M.Body.create({...opt,position:M.Vertices.centre(vertices),vertices})
   };
   if(id==="pantry"&&q.shard)return convex(pts);
   if(M.Vertices.isConvex(pts))return convex(pts);
   const turn=(a,b,c)=>(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);
   const P=pts.slice(),parts=[];
   if(M.Vertices.area(P,true)<0)P.reverse();
   while(P.length>3){
     const i=P.findIndex((b,j)=>{
       const a=P[(j+P.length-1)%P.length],c=P[(j+1)%P.length];
       if(turn(a,b,c)<.01)return false;
       return !P.some(p=>p!==a&&p!==b&&p!==c&&turn(a,b,p)>=0&&turn(b,c,p)>=0&&turn(c,a,p)>=0)
     });
     if(i<0)return convex(pts);
     parts.push(convex([P[(i+P.length-1)%P.length],P[i],P[(i+1)%P.length]]));P.splice(i,1)
   }
   if(Math.abs(turn(...P))>.01)parts.push(convex(P));
   return M.Body.create({...opt,parts})
 }
 function add(q){
   const lane=laneOf(q);

   const {grip,bounce,voice}=q.stock;
   const light=suiteWeight(q)<.08;
   const opt={friction:q.slide?(voice==="cake"?.023:.062):grip,
     frictionStatic:q.slide?.045:grip+.26,frictionAir:light?.026:voice==="cloth"?.02:.006,
     restitution:bounce,slop:.038,sleepThreshold:40,
     collisionFilter:{category:lane,mask:(id==="museum"&&(q.i===4||q.i>=8))||(id==="pantry"&&(q.i<2||q.i>=6&&!q.shard))?floor:floor|lane}};
   const b=shape(q,opt);
   // Compress extreme mass ratios between neighbouring props for the solver.
   M.Body.setMass(b,Math.max(.028,Math.pow(q.stock.kg,.67)*area(q.P)/q.stock.whole));
   M.Body.setPosition(b,{x:q.x*k,y:q.y*k});M.Body.setAngle(b,q.r);
   M.Body.setVelocity(b,{x:q.vx*k/60,y:q.vy*k/60});M.Body.setAngularVelocity(b,q.spin/60);
   b.roomPiece=q;bodies.set(q,b);M.Composite.add(world,b)
 }
 M.Events.on(engine,"collisionStart",e=>{
   const now=engine.timing.timestamp;
   if(id==="museum"||id==="pantry")for(const {bodyA,bodyB} of e.pairs){
     const a=bodyA.parent,b=bodyB.parent;
     const floor=a.isStatic?a:b.isStatic?b:null,body=floor===a?b:a,q=body.roomPiece;
     if(floor&&floor.position.y/k>=(id==="pantry"?1348:base[0])&&q&&(id==="pantry"?q.i>=6:q.i===0)&&!q.shard&&body.velocity.y>1.2){q.breakOnFloor=true;q.farBreak=body.bounds.max.x<0||body.bounds.min.x>1024*k}
   }
   if(now-last<115)return;
   for(const {bodyA,bodyB} of e.pairs){
     const a=bodyA.parent,b=bodyB.parent;
     const speed=hyp(a.velocity.x-b.velocity.x,a.velocity.y-b.velocity.y);
     if(speed<3.2)continue;

     const hit=a.isStatic?b:b.isStatic?a:(a.mass>b.mass?a:b);
     const q=hit.roomPiece;
     if(!q||q.paper)continue;
     last=now;
     suiteFoley(q,true,speed,null,edgeGain({bodyA,bodyB},1024*k));
     if(speed>5&&suiteWeight(q)>2)feedback.contact({bodyA:a,bodyB:b},plane(q)*k);
     break
   }
 });
 function advance(dt,pieces){
   for(const q of pieces){
     if(!q.gen&&!q.falling)continue;
     if(q.wait>0){q.wait-=dt;if(q.wait>0)continue}
     q.age+=dt;
     if(!bodies.has(q))add(q)
   }
   // A sleeping stack loses support when any of its lower pieces is cut or shattered.
   // Wake only the affected depth layers, once per batch of cuts.
   if(changedLanes){
     for(const b of bodies.values())if(b.isSleeping&&(b.collisionFilter.mask&changedLanes))M.Sleeping.set(b,false);
     changedLanes=0
   }
   rest+=Math.min(dt,.05);
   while(rest>=1/120){
     for(const [q,b] of bodies){
       if(b.isSleeping)continue;
       if(q.slide&&(q.slid+=1/120)>.28){
         b.friction=q.stock.grip;b.frictionStatic=q.stock.grip+.26;q.slide=false
       }
       if(q.paper&&b.velocity.y>0){
         b.force.y-=.62*b.mass*engine.gravity.y*engine.gravity.scale;
         b.force.x+=Math.sin(q.age*8+q.a)*.00022*b.mass
       }
     }
     M.Engine.update(engine,1000/120);rest-=1/120
   }
   for(const [q,b] of bodies){
     q.x=b.position.x/k;q.y=b.position.y/k;q.r=b.angle;
     q.vx=b.velocity.x*60/k;q.vy=b.velocity.y*60/k;q.spin=b.angularVelocity*60
   }
 }
 function retire(pieces,dt){
   for(const [q,b] of bodies){
     const {min,max}=b.bounds;
     let out=q.gen?pastEdge(q,1024,q.P,q.a,q.b,3):max.x < -5*k||min.x>1029*k;
     if(out&&!q.gen){
       const {l,top,w,h}=q.art,c=Math.cos(q.r),s=Math.sin(q.r);
       const mid=q.x+(l+w/2-q.a)*c-(top+h/2-q.b)*s;
       out=Math.abs(mid-512)>517+(Math.abs(c)*w+Math.abs(s)*h)/2
     }
     if(!outsideForSecond(q,out,dt))continue;
     remove(q);pieces.splice(pieces.indexOf(q),1)
   }
 }
 return {reset,remove,advance,ground,retire}
}
