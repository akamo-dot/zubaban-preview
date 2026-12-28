"use strict";
const musou=(()=>{
 const root=$("musou"),canvas=$("roomCanvas"),g=canvas.getContext("2d"),map=$("roomMap").firstElementChild;
 const view=390,cache=new Map(),cash=n=>n.toLocaleString("ja-JP")+"円";
 let room,bg,sheets,assets,world,H,cam,scale,ox,oy,base,baked,dirty,items,fx,streak,hand,clock,last,phase="off",total,combo,previous,steps,refill,elapsed,weapon,serial=0,pan=0,glide=0;
 const active=()=>!root.hidden;
 async function load(key){
   if(cache.has(key))return cache.get(key);
   const config=(await (await fetch("./rooms.json")).json())[key];
   const textures={};
   const background=await readPhoto("art/"+config.background);
   await Promise.all(Object.keys(config.items).map(async id=>{
     const img=await readPhoto("art/room_"+id+".webp");
     const m=mk(96,96).getContext("2d");m.drawImage(img,0,0,96,96);
     textures[id]={img,alpha:m.getImageData(0,0,96,96).data};
   }));
   const interiors=await Promise.all(config.interiors.map(f=>readPhoto("art/"+f)));
   const data={config,background,textures,interiors};cache.set(key,data);return data
 }
 function place(id,x,bottom,w,support=null){
   const h=w*assets[id].img.height/assets[id].img.width;
   const p={id,x,y:bottom-h/2,w,h,r:0,vx:0,vy:0,spin:0,depth:0,center:[0,0],fixed:true,support,seams:[],
     hull:[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]],rad:hyp(w,h)/2};
   items.push(p);return p
 }
 const seen=p=>p.x+p.rad>=cam&&p.x-p.rad<=cam+view;
 // Render only the occupied patch of each fragment. Its alpha masks the rim,
 // including empty space between table legs and around the faucet.
 function fragment(p){
   const xs=p.hull.map(a=>a[0]),ys=p.hull.map(a=>a[1]);
   const l=Math.min(...xs),top=Math.min(...ys),w=Math.max(...xs)-l,h=Math.max(...ys)-top;
   const tile=mk(Math.ceil(w*2),Math.ceil(h*2)),c=tile.getContext("2d");
   c.setTransform(2,0,0,2,-2*l,-2*top);
   c.beginPath();for(const v of p.hull)c.lineTo(...v);
   c.closePath();c.clip();
   c.drawImage(assets[p.id].img,-p.w/2,-p.h/2,p.w,p.h);
   c.globalCompositeOperation="source-atop";
   roomSections(c,p,assets,sheets,room.materials);
   return {tile,l,top}
 }
 function paint(c,p){
   c.save();c.translate(p.x,p.y);c.rotate(p.r);c.translate(-p.center[0],-p.center[1]);
   if(p.front){c.shadowBlur=9;c.shadowColor='#15090480';c.shadowOffsetY=6}
   if(p.plug&&!p.rest){const f=1+.23*Math.sin(Math.PI*Math.min(1,p.life/.55));c.translate(...p.center);c.scale(f,f);c.translate(-p.center[0],-p.center[1]);c.shadowBlur=8;c.shadowColor="#15090187";c.shadowOffsetY=7}
   if(p.depth){
     const {tile,l,top}=p.patch;
     c.drawImage(tile,l,top,tile.width/2,tile.height/2)
   }else c.drawImage(assets[p.id].img,-p.w/2,-p.h/2,p.w,p.h);
   c.restore()
 }
 function prepare(){
   base=mk(world*2,H*2);baked=mk(world*2,H*2);
   const c=base.getContext("2d");c.scale(2,2);c.drawImage(bg,0,0,world,H);
   dirty=true
 }
 function floorLayer(){
   if(!dirty)return;
   const c=baked.getContext("2d");c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,world,H);
   for(const p of items)if(p.rest)paint(c,p);
   dirty=false
 }
 function burst(x,y,kind,n){
   for(let i=0;i<n&&fx.length<116;i++){
     const grain=kind==="grain",paper=kind==="paper";
     fx.push({x,y,kind,vx:rnd(-185,185),vy:rnd(-450,-110),r:rnd(0,TAU),ttl:paper?2.2:grain?1.7:.24,
       color:paper?any(["#fff5cd","#e9b775","#bd7249","#fcf0d7"]):grain?"#fff9e5":"#ffd086"})
   }
 }
 function launchItem(id,x,y,index=0){
   const w=({paper:58,grain:19,egg:23,milk:33,pudding:42,cabbage:61,plate:58,tomato:36,rice:41,kettle:56,bag:72})[id];
   const p=place(id,x,y,w);
   p.fixed=false;p.vx=rnd(-185,185);p.vy=rnd(-475,-258)-index*8;p.spin=rnd(-5,5);
   p.floor=H-rnd(60,120);
   if(id==="plate")p.spin=(index%2?1:-1)*rnd(8,14);
   return p
 }
 function spill(p,x,y){
   const id=p.id;
   for(const [i,k] of room.items[id][1].slice(p.opened||0).entries()){
     const u=launchItem(k,clamp(x+rnd(-30,30),26,world-26),y+rnd(-16,26),i);
     hand?.ignore.add(u);
     if(id==="cupboard"){u.vy=rnd(-170,25);u.y=p.y-p.h*.32+i*12;u.vx=rnd(-175,145)}
   }
   if(id==="paper"||id==="bag"||id==="milk")burst(x,y,"paper",id==="paper"?49:id==="bag"?36:11);
   if(id==="cooker"||id==="rice"||id==="grain")burst(x,y,"grain",id==="cooker"?65:18);
   if(id==="oven"){burst(x,y,"spark",5);nz("highpass",5000,1300,1,.1,.18)}
   for(const a of items)if(a.support===id&&a.fixed){
     a.fixed=false;a.vy=-92;a.vx=rnd(-75,75);a.spin=rnd(-1.8,1.8);a.floor=H-93
   }
 }
 function charge(p){
   combo=elapsed-previous<1.1?combo+1:1;previous=elapsed;
   const multiplier=Math.min(4,1+.15*(combo-1));
   const add=Math.max(1,Math.round(room.items[p.id][0]*multiplier/(p.depth?6*p.depth:1)));
   total+=add;$("bill").textContent=cash(total);
   $("chain").textContent=(combo>1?combo+"連斬　×"+multiplier.toFixed(2)+"　":"")+"+"+cash(add);
   if(!calm){
     const b=$("bill");b.getAnimations().forEach(a=>a.cancel());b.animate([{transform:"scale(1.21)"},{transform:"scale(.97)",offset:.72},{transform:"scale(1)"}],{duration:180})
   }
 }
 function local(p,x,y){
   const dx=x-p.x,dy=y-p.y,c=Math.cos(p.r),s=Math.sin(p.r);
   return [p.center[0]+dx*c+dy*s,p.center[1]-dx*s+dy*c]
 }
 function solid(p,x,y){
   if(p.mask)return carving.hit(p.mask,x,y);
   const i=Math.floor((x/p.w+.5)*96),j=Math.floor((y/p.h+.5)*96);
   if(i<0||i>=96||j<0||j>=96||assets[p.id].alpha[4*(i+96*j)+3]<60)return false;
   for(let k=0;k<p.hull.length;k++){
     const a=p.hull[k],b=p.hull[(k+1)%p.hull.length];
     if((b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0])<0)return false
   }
   return true
 }
 let physics,clatter=-1;
 function maskOf(p){
   if(p.mask)return p.mask;
   const orig=p.patch||{tile:assets[p.id].img,l:-p.w/2,top:-p.h/2};
   const w=p.patch?orig.tile.width:Math.ceil(p.w*2),h=p.patch?orig.tile.height:Math.ceil(p.h*2);
   const c=mk(w,h);c.getContext("2d").drawImage(orig.tile,0,0,w,h);
   return carving.tile(c,orig.l,orig.top,2)
 }
 function falling(p){
   const layer=p.plug?16:p.id==="plate"?8:p.front?32:2;
   physics.add(p,maskOf(p),...p.center,layer,1|layer)
 }
 function impact(p,h){
   if(p.id==="plate"&&!p.cracked&&h.v>265&&items.length<104){
     const shards=impactSplit(maskOf(p),...p.center,p,h,g=>{g.fillStyle="#f1ede4";g.fillRect(0,0,220,220)});
     if(shards){
       physics.remove(p);items.splice(items.indexOf(p),1);dirty=true;
       for(const [i,m] of shards.entries()){
         const l=m.x,t=m.y,w=m.c.width/m.k,H=m.c.height/m.k,center=[l+w/2,t+H/2];
         const u=center[0]-p.center[0],v=center[1]-p.center[1],c=Math.cos(p.r),s=Math.sin(p.r);
         const child={...p,mask:m,center,rad:hyp(w,H)/2,depth:p.depth+1,x:p.x+u*c-v*s,y:p.y+u*s+v*c,
           hull:[[l,t],[l+w,t],[l+w,t+H],[l,t+H]],patch:{tile:m.c,l,top:t},cracked:true,spilled:true,
           vx:c*u-s*v>=0?118:-118,vy:-110,spin:i?3:-3};
         items.push(child);falling(child)
       }
       if(elapsed-clatter>.09){nz("highpass",4850,1550,1,.18,.29);osc("sine",2650,1640,.096,.12);clatter=elapsed}
       return
     }
   }
   if(elapsed-clatter<.11)return;
   clatter=elapsed;nz("lowpass",p.rad>65?520:1350,96,1,.15,Math.min(.53,h.v/880));
   if(p.rad>70&&h.v>250)feedback.emit("land",weapon.id)
 }
 function sculpt(p,a,x,y,dx,dy){
   const i=items.indexOf(p);if(i<0||items.length>=109)return;
   const o=maskOf(p);
   const index=room.materials[p.id][1];
   function interior(g,X,Y,k,w,h){
     if(typeof index==="string"){g.fillStyle=index;g.fillRect(0,0,w,h);return}
     const im=sheets[Math.floor(index/6)],u=im.width/3,v=im.height/2;
     g.drawImage(im,(index%3+.025)*u,(Math.floor(index%6/3)+.025)*v,u*.95,v*.95,(-p.w/2-X)*k,(-p.h/2-Y)*k,p.w*k,p.h*k)
   }
   const out=carving.divide(o,a,interior,["paper","plate","bag"].includes(p.id),weapon.id==="beam",p.id);
   if(!out)return;
   dirty=true;physics.remove(p);items.splice(i,1);charge(p);
   const before=items.length;
   if((!p.depth||p.opened)&&!p.spilled&&!out.loop)spill(p,x,y);
   edgeSound(weapon.id);
   feedback.emit("cut",weapon.id,dx,dy);
   for(const a of items.slice(before))if(a.id==="plate")falling(a);
   for(const a of items)if(!a.fixed&&a.support===p.id&&!physics.has(a)){a.support=null;falling(a)}
   const kids=[],co=Math.cos(p.r),si=Math.sin(p.r);
   for(const [j,m] of out.parts.entries()){
     if(items.length>=110||p.depth>7)break;
     const l=m.x,t=m.y,w=m.c.width/m.k,h=m.c.height/m.k;
     const center=[l+w/2,t+h/2],u=center[0]-p.center[0],v=center[1]-p.center[1];
     const high=v<0&&Math.abs(v)>Math.abs(u),side=p.x>world/2?-1:1;
     const sign=j?1:-1,plug=p.plug||j>0&&out.loop,fixed=!plug&&p.fixed&&!j&&out.loop;
     const child={...p,mask:m,center,rad:hyp(w,h)/2,depth:p.depth+1,x:p.x+u*co-v*si,y:p.y+v*co+u*si,
       hull:[[l,t],[l+w,t],[l+w,t+h],[l,t+h]],patch:{tile:m.c,l,top:t},plug,life:0,front:p.front||high&&p.fixed&&p.rad>98&&!out.loop,
       fixed,support:fixed?p.support:null,rest:false,vx:fixed?0:p.vx*.42+(plug?36:high?side*Math.min(212,145+p.rad):Math.abs(u)>18?Math.sign(u)*94:-side*24),vy:fixed?0:p.vy*.38+(plug?-110:high?-Math.min(185,121+p.rad):0),
       spin:fixed?0:p.spin*.45+(plug?.87:high?-side*1.22:sign*.48),floor:H-rnd(52,112),bounces:0,opened:out.loop?2:0,spilled:p.spilled||!out.loop||plug};
     if(fixed)items.splice(i,0,child);else{items.push(child);falling(child)}
     kids.push(child);hand?.ignore.add(child)
   }
   if(out.loop&&!p.depth)for(const [j,id] of room.items[p.id][1].slice(0,2).entries())launchItem(id,x,y,j);
   return kids
 }
 function slice(p,x,y,dx,dy){
   const ix=items.indexOf(p);if(ix<0)return;
   const [a,b]=local(p,x,y),co=Math.cos(p.r),si=Math.sin(p.r);
   if(p.mask)return sculpt(p,[local(p,x-dx*1000,y-dy*1000),local(p,x+dx*1000,y+dy*1000)],x,y,dx,dy);
   const halves=split(p.hull,a,b,dx*si-dy*co,dx*co+dy*si);
   if(halves.some(h=>h.length<3||area(h)<6))return;
   if(!p.depth&&p.rad>82&&halves.some(h=>area(h)<p.w*p.h*.027))return;
   if(p.rest)dirty=true;
   physics.remove(p);items.splice(ix,1);
   if(!p.depth)spill(p,x+(p.x-x)*.62,y+(p.y-y)*.33);
   charge(p);
   edgeSound(weapon.id);
   feedback.emit("cut",weapon.id,dx,dy);
   const kids=[];
   for(const [i,h] of halves.entries()){
     const center=cen(h),u=center[0]-p.center[0],v=center[1]-p.center[1],sign=i?-1:1;
     const rad=Math.max(...h.map(z=>hyp(z[0]-center[0],z[1]-center[1])));
     if(area(h)<90||p.depth>=5||p.id==="bag"||p.id==="paper"||items.length>=110){
       if(["bag","milk","rice"].includes(p.id))burst(x,y,p.id==="rice"?"grain":"paper",3);continue
     }
     const child={...p,hull:h,center,rad,depth:p.depth+1,x:p.x+u*co-v*si,y:p.y+v*co+u*si,
       fixed:false,support:null,rest:false,vx:p.vx*.3-dy*sign*104+dx*33,vy:Math.min(0,p.vy*.28)+dx*sign*85-rnd(155,210),
       spin:sign*(p.rad>54?rnd(.44,.84):rnd(1,3)),floor:H-rnd(48,120),bounces:0};
     const tx=dx*co+dy*si,ty=dy*co-dx*si;
     child.seams=[...p.seams,{x:a,y:b,tx,ty,nx:-ty*sign,ny:tx*sign,beam:weapon.id==="beam"}];
     child.patch=fragment(child);kids.push(child);items.push(child);hand?.ignore.add(child)
   }
   return kids
 }
 function scan(x,y,dx,dy){
   for(const shield of hand.cover){
     if(Math.abs(x-shield.x)<shield.rad&&Math.abs(y-shield.y)<shield.rad&&solid(shield,...local(shield,x,y)))return
   }
   for(let i=items.length-1;i>=0;i--){
     const p=items[i];
     if(hand.ignore.has(p)||!seen(p)||Math.abs(x-p.x)>p.rad||Math.abs(y-p.y)>p.rad)continue;
     if(!solid(p,...local(p,x,y)))continue;
     const kids=slice(p,x,y,dx,dy);
     if(!kids)continue;
     if(p.fixed)hand.cover.push(p);
     if(weapon.id==="claw")for(const off of [-14,14]){
       const u=x-dy*off,v=y+dx*off;
       for(const k of kids.slice())if(items.includes(k)&&solid(k,...local(k,u,v)))kids.push(...(slice(k,u,v,dx,dy)||[]))
     }
     break
   }
 }
 function move(e){
   if(!hand||hand.id!==e.pointerId)return;
   const rect=canvas.getBoundingClientRect(),x=(e.clientX-rect.left-ox)/scale,y=(e.clientY-rect.top-oy)/scale;
   if(hand.x==null){hand.x=x;hand.y=y;return}
   const l=hyp(x-hand.x,y-hand.y);if(l<2)return;
   const dx=(x-hand.x)/l,dy=(y-hand.y)/l;
   if(hand.dir&&hand.dir[0]*dx+hand.dir[1]*dy<-.35){hand.ignore.clear();hand.cover=[]}
   hand.dir=[dx,dy];
   if(phase==="ready"){phase="playing";clock=performance.now();last=clock;$("roomMessage").textContent=""}
   if(weapon.id==="beam")blades.move(true,l*60);
   const edge=x<46&&dx<0?-1:x>view-46&&dx>0?1:0;
   if(edge){pan=edge;glide=edge*.4}else if(x>55&&x<view-55){pan=0;glide=0}

   const n=Math.ceil(l/5);
   for(let i=1;i<=n;i++)scan(cam+hand.x+dx*l*i/n,hand.y+dy*l*i/n,dx,dy);
   if(!streak.length)streak.push({x:cam+hand.x,y:hand.y,l:.21});
   streak.push({x:cam+x,y,l:.21});if(streak.length>36)streak.shift();
   hand.x=x;hand.y=y
 }
 function release(){hand=null;pan=0;blades.stop()}
 canvas.onpointerdown=e=>{
   if(!["ready","playing"].includes(phase)||hand)return;
   audio();hand={id:e.pointerId,ignore:new Set(),cover:[]};streak=[];
   canvas.setPointerCapture(e.pointerId);if(weapon.id==="beam")blades.beamOn();move(e)
 };
 canvas.onpointermove=move;
 canvas.onpointerup=e=>{if(hand?.id===e.pointerId){move(e);release()}};
 canvas.onpointercancel=canvas.onlostpointercapture=release;
 function update(dt,overview=false){
   if(!hand&&glide){cam=clamp(cam+glide*460*dt,0,world-view);glide=Math.sign(glide)*Math.max(0,Math.abs(glide)-dt)}
   if(hand&&pan){
     const prev=cam;cam=clamp(cam+pan*222*dt,0,world-view);
     if(prev!==cam){scan(cam+hand.x,hand.y,pan,0);streak.push({x:cam+hand.x,y:hand.y,l:.2})}
   }
   if(physics.step(dt,overview?null:seen))dirty=true;
   for(const p of items){
     if(p.fixed||p.rest||(!overview&&!seen(p)))continue;
     if(p.plug)p.life+=dt;
     if(physics.has(p))continue;
     p.vy+=820*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.spin*dt;
     if(p.x<12||p.x>world-12){p.x=clamp(p.x,12,world-12);p.vx*=-.57}
     const sn=Math.sin(p.r),cs=Math.cos(p.r);
     let foot=0;
     for(const a of p.hull)foot=Math.max(foot,(a[0]-p.center[0])*sn+(a[1]-p.center[1])*cs);
     const floor=p.floor-foot*.81;
     if(p.y>=floor&&p.vy>0){
       p.y=floor;p.bounces=(p.bounces||0)+1;
       if(p.bounces===1&&p.rad>23){
         nz("lowpass",430,90,1,.13,.23);
         if(p.id==="plate")osc("sine",1580,1270,.14,.09);
         if(p.rad>90)feedback.emit("land",weapon.id)
       }
       if(p.bounces>=3||p.vy<85){p.rest=true;p.vx=p.vy=p.spin=0;dirty=true}
       else{p.vy*=-.31;p.vx*=.6;p.spin*=.44}
     }
   }
   for(const f of fx){
     if(!overview&&(f.x<cam||f.x>cam+view))continue;
     f.ttl-=dt;f.vy+=(f.kind==="paper"?300:780)*dt;
     f.x+=f.vx*dt;f.y+=f.vy*dt;f.r+=dt*6;
     if(f.y>H-58)f.ttl=0
   }
   fx=fx.filter(f=>f.ttl>0);
   for(const a of streak)a.l-=dt;
   streak=streak.filter(a=>a.l>0);
   if(elapsed-previous>1.1)$("chain").textContent="";
   if(!overview&&elapsed>=refill){
     refill=elapsed+2.35;
     if(items.filter(p=>seen(p)&&!p.rest&&!p.depth).length<5){
       const p=launchItem(any(room.refill),cam+rnd(65,325),H-24);
       p.vy=-rnd(745,930);p.vx=rnd(-85,85);p.spin*=.42
     }
   }
   while(items.length>100){
     const i=items.findIndex(p=>p.rest&&p.depth);
     if(i<0)break;
     physics.remove(items[i]);items.splice(i,1);dirty=true
   }
 }
 function footsteps(left){
   if(left>10||left>steps)return;
   const k=1-left/10;steps=left-(.69-.27*k);
   osc("sine",118,48,.2,.12+.55*k);
   nz("lowpass",640,114,.85,.18,.12+.37*k);
   nz("bandpass",1700,440,.8,.12,.04+.16*k,.068)
 }
 function doorNoise(){
   nz("bandpass",1860,835,3,.12,.45);
   osc("triangle",395,260,.12,.1,.04);
   nz("lowpass",560,98,.9,.54,.46,.12);
   osc("triangle",525,285,.46,.048,.16);
   nz("lowpass",410,76,1,.3,.84,.57)
 }
 function door(c,f){
   const [x,y,w,h]=room.door;
   c.save();c.translate(x,y);c.fillStyle="#35241a";c.fillRect(0,0,w,h);
   const light=c.createLinearGradient(0,0,0,h);
   light.addColorStop(0,"#a78254");light.addColorStop(.72,"#fff5c9");light.addColorStop(.725,"#b78757");light.addColorStop(1,"#f5be78");
   c.fillStyle=light;c.fillRect(4,3,w-8,h-4);
   c.fillStyle="#543727";c.fillRect(w*.61,3,5,h*.72);
   c.fillStyle="#fff4b444";c.beginPath();c.moveTo(0,h);c.lineTo(w*f,h);c.lineTo(w*.32,h+116);c.lineTo(-156*f,h+116);c.fill();
   c.translate(w,0);c.transform(1-f*.93,f*.34,0,1,0,0);
   c.drawImage(bg,x/world*bg.width,y/H*bg.height,w/world*bg.width,h/H*bg.height,-w,0,w,h);
   c.restore()
 }
 function paintWorld(c,ending,f){
   c.drawImage(base,0,0,world,H);
   if(ending)door(c,f);
   for(const p of items)if(p.fixed&&(ending||seen(p))){
     c.save();c.fillStyle="#160c0740";c.beginPath();c.ellipse(p.x+4,p.y+p.h*.48,p.w*.56,7,0,0,TAU);c.fill();c.restore();
     paint(c,p)
   }
   floorLayer();c.drawImage(baked,0,0,world,H);
   for(const p of items)if(!p.fixed&&!p.rest&&(ending||seen(p)))paint(c,p);
   for(const a of fx)if(ending||a.x>=cam&&a.x<=cam+view){
     c.save();c.translate(a.x,a.y);c.rotate(a.r);c.fillStyle=a.color;
     if(a.kind==="grain"){c.beginPath();c.ellipse(0,0,3,1.45,0,0,TAU);c.fill()}
     else if(a.kind==="paper")c.fillRect(-4,-5,8*Math.cos(a.r),11);
     else c.fillRect(-.9,-6,1.8,12);
     c.restore()
   }

   if(!ending&&streak.length){
     if(weapon.id==="claw")clawTrail(c,streak,14);
     else{
       c.save();c.lineCap="round";
       for(let i=1;i<streak.length;i++){
         const a=streak[i-1],b=streak[i];c.globalAlpha=clamp(b.l*6,0,1);
         c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);
         c.strokeStyle=weapon.id==="beam"?"#bf69ff88":pathA.light+"99";c.lineWidth=10;c.stroke();
         c.strokeStyle="#fff";c.lineWidth=2.5;c.stroke()
       }
       c.restore()
     }
   }
 }
 function render(n){
   const end=phase==="end",w=canvas.clientWidth,h=canvas.clientHeight;
   if(!w||!h)return;
   const k=Math.min(2,devicePixelRatio||1);
   if(canvas.width!==Math.round(w*k)||canvas.height!==Math.round(h*k)){canvas.width=Math.round(w*k);canvas.height=Math.round(h*k)}
   const f=end?calm?1:out(clamp((n-last)/820,0,1)):0;
   const zoom=Math.min(w/view,h/H),wide=Math.min(w/world,h*.68/H);
   scale=zoom+(wide-zoom)*f;ox=(w-(view+(world-view)*f)*scale)/2;oy=(h-H*scale)/2;
   g.setTransform(k,0,0,k,0,0);g.fillStyle="#1b120f";g.fillRect(0,0,w,h);
   g.save();g.beginPath();g.rect(ox,oy,w-2*ox,h-2*oy);g.clip();
   g.translate(ox-cam*(1-f)*scale,oy);g.scale(scale,scale);
   if(!end)feedback.view(g,scale);
   paintWorld(g,end,f);
   g.restore();map.style.transform="translateX("+100*cam/view+"%)"
 }
 function equip(o){
   weapon=o;if(phase==="ready")$("roomMessage").textContent="なぞって開始　端まで斬ると横移動";$("roomWeapon").textContent=o.name+"　▾";gear.preview(o.id)
 }
 function reset(){
   physics=carvePhysics(world,H-61,impact);clatter=-1;release();phase="ready";cam=glide=0;items=[];fx=[];streak=[];elapsed=0;refill=4;steps=10;total=combo=0;previous=-10;
   root.classList.remove("finished");$("roomEnd").hidden=true;$("roomTools").hidden=false;
   $("roomTime").textContent="60";$("roomTime").className="";$("chain").textContent="";$("bill").textContent=cash(0);
   $("roomMessage").textContent="なぞって開始　端まで斬ると横移動";
   $("roomSound").textContent=mute?"音 なし":"音 あり";
   $("roomWeapon").textContent=weapon.name+"　▾";
   for(const a of room.layout)place(...a);
   dirty=true;last=performance.now();render(last)
 }
 function finish(n){
   release();glide=0;phase="end";last=n;clock=n;root.classList.add("finished");$("roomTools").hidden=true;
   $("roomMessage").textContent="ただいまー";$("roomEnd").hidden=false;$("chain").textContent="";
   if(gear.modal)$("armory").close();
   doorNoise()
 }
 function frame(n){
   if(phase==="loading")return;
   if(phase==="end"&&n-last<3000){update(clamp((n-clock)/1000,0,.045),true);clock=n}
   if(phase==="end"&&n-last>3000&&canvas.width===Math.round(canvas.clientWidth*Math.min(2,devicePixelRatio||1))&&canvas.height===Math.round(canvas.clientHeight*Math.min(2,devicePixelRatio||1)))return;
   if(phase==="playing"){
     const dt=clamp((n-last)/1000,0,.045);last=n;elapsed=Math.max(0,(n-clock)/1000);
     const left=Math.max(0,60-elapsed);
     $("roomTime").textContent=Math.ceil(left);$("roomTime").classList.toggle("warn",left<=10);
     if(!left)finish(n);else{update(dt);footsteps(left)}
   }
   render(n)
 }
 async function enter(key){
   audio();blades.loadSnd();const id=++serial;
   root.hidden=false;phase="loading";$("roomEnd").hidden=$("roomTools").hidden=true;
   $("roomMessage").textContent="キッチンを準備中…";
   try{
     const d=await load(key);if(id!==serial)return;
     room=d.config;sheets=d.interiors;bg=d.background;assets=d.textures;world=room.width;H=room.height;
     weapon=gear.practiceItem;prepare();reset()
   }catch(e){if(id===serial)$("roomMessage").textContent="読み込めません。ホームからもう一度お試しください";console.error(e)}
 }
 $("musouStart").onclick=()=>enter("kitchen");
 $("roomHome").onclick=()=>{
   ++serial;release();phase="off";physics=null;root.hidden=true;items=fx=streak=[];base=baked=null;
   canvas.width=canvas.height=1;pathA.update()
 };
 $("roomSound").onclick=()=>{$("snd").click();$("roomSound").textContent=$("snd").textContent};
 $("roomWeapon").onclick=()=>{audio();release();gear.choose(equip)};
 $("armory").addEventListener("close",()=>{
   if(active()&&phase!=="end"&&weapon&&!gear.available(weapon))equip(gear.practiceItem)
 });
 $("roomAgain").onclick=()=>{audio();reset()};
 $("roomShare").onclick=async()=>{
   const url=new URL("./",location.href).href,text="無双・"+room.name+"　被害総額 "+cash(total)+"。もう、ズバるしかない。";
   const data={title:brand.name,text,url};
   if(navigator.share)try{await navigator.share(data);return}catch(e){if(e.name==="AbortError")return}
   try{await navigator.clipboard.writeText(text+" "+url);$("roomShare").textContent="コピー済み";
     setTimeout(()=>$("roomShare").textContent="共有",1500)
   }catch{prompt("共有文をコピー",text+" "+url)}
 };
 document.addEventListener("visibilitychange",()=>{if(!active())return;release();if(!document.hidden)frame(performance.now())});
 return {get active(){return active()},frame}
})();
