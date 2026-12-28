"use strict";
// All measurements are in the same world coordinates used by each canvas.
const odachi=(()=>{
 const radius=8, duration=175;
 let active=null,marks=[],soundAt=-Infinity;
 function reset(){active=null;marks=[]}
 // Reuse a small atlas of curled translucent fire. The afterglow never
 // enters contact(), so a later target can fly through without being hit.
 let embers=[],atlas;
 const lifetime=2650;
 function clear(){reset();embers=[]}
 function fireAtlas(){
   const c=document.createElement("canvas");c.width=384;c.height=128;
   const ctx=c.getContext("2d"),im=ctx.createImageData(384,128);
   for(let j=0;j<6;j++)for(let y=0;y<128;y++){
     const h=1-y/127;
     const spine=(Math.sin(6*h+j*2)*.43+Math.sin(14*h+j)*.18)*h;
     for(let x=0;x<64;x++){
       const u=x/32-1-spine;
       const ripple=Math.sin(h*16+u*5+j)*.11+Math.cos(h*26-u*7+j)*.045;
       const d=Math.abs(u+ripple*h)/(.045+.54*(1-h)**1.65);
       const f=Math.exp(-d*d*2),core=f**3*(1-h);
       const a=(.14*Math.exp(-d*d*.3)+f*.95)*(1-h**1.65);
       const i=4*(y*384+j*64+x);
       im.data[i]=83+92*h+159*core;im.data[i+1]=24+43*h+210*core;
       im.data[i+2]=255;im.data[i+3]=255*a
     }
   }
   ctx.putImageData(im,0,0);return c
 }
 function burn(g,m,time){
   const {points,r,unit,L,now,ux,uy}=m;
   const age=(time-now)/lifetime,fade=(1-age*age)**2;
   const alpha=fade*(.69+.31*Math.exp(-age*7));
   const t=(time-now)/1000,seed=m.seed;
   g.save();
   g.lineCap="round";g.lineJoin="round";
   g.beginPath();for(const [x,y] of points)g.lineTo(x,y);
   for(const [width,color] of [[3.3,"#4922fb33"],[1.7,"#6b2bff70"],[.68,"#6c3bff"],[.23,"#e6deff"]]){
     g.globalAlpha=alpha;g.lineWidth=r*width*(1-age*.76);g.strokeStyle=color;g.stroke()
   }
   const n=Math.min(38,Math.ceil(L/unit/9));
   atlas??=fireAtlas();
   for(let i=0;i<n;i++){
     const phase=(i*.618+seed+t*(1.31+.35*Math.sin(i)))%1;
     const f=(i+.5)/n,idx=f*16,j=Math.floor(idx),k=idx-j;
     const a=points[j],b=points[j+1],x=a[0]+k*(b[0]-a[0]),y=a[1]+k*(b[1]-a[1]);
     const wave=i*3.71+seed*20,tip=Math.sin(f*Math.PI)**.38;
     const height=r*(2.6+2.8*Math.sin(phase*Math.PI)+1.2*Math.sin(wave+t*5))*tip*(1-.45*age);
     g.save();g.translate(x,y);
     g.rotate(.24*Math.sin(t*4+wave)+(Math.abs(uy)>.75?(i%2?1:-1)*1.06:0));
     g.globalAlpha=alpha*(.6+.4*Math.sin(phase*Math.PI));
     g.drawImage(atlas,i%6*64,0,64,128,-height*.42,-height*.96,height*.84,height);
     g.restore();
     if(i%2===0){
       g.globalAlpha=alpha*Math.sin(Math.PI*phase);
       g.fillStyle=i%4?"#dbafff":"#968aff";
       g.fillRect(x+r*Math.sin(wave+t*3)*phase*1.7,y-phase*r*7,unit*1.35,unit*2.6)
     }
   }
   g.restore()
 }
 function swing(a,b,unit=1){
   const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);
   if(len<unit*.9)return;
   if(!active||active.dx*dx+active.dy*dy<0){
     const turning=!!active;
     active={origin:a,dx,dy,seen:new WeakSet(),n:0};
     if(turning)ledger.next()
   }
   const s=active;
   const x=b[0]-s.origin[0],y=b[1]-s.origin[1],d=Math.hypot(x,y);
   if(d<unit*5)return;
   if(!s.fired){
     s.fired=true;
     if(typeof feedback!=="undefined")feedback.emit("cut","odachiStart",x,y);
     else if(typeof s.kick==="function")s.kick();
   }
   s.dx=dx;s.dy=dy;
   const ux=x/d,uy=y/d,r=radius*unit,L=d*1.3;
   const at=(t,h)=>[s.origin[0]+(L*t-.15*d)*ux-h*uy,s.origin[1]+(L*t-.15*d)*uy+h*ux];
   const points=[];
   for(let i=0;i<=16;i++){
     const t=i/16,h=-Math.min(.036*L,.84*r)*4*t*(1-t);
     points.push(at(t,h))
   }
   const now=performance.now(),m={points,r,s,now,ux,uy,L,unit};
   marks=marks.filter(v=>now-v.now<duration);
   if(marks.length>13)marks.shift();
   marks.push(m);
   if(!s.flame){
     s.flame={seed:Math.random()};embers.push(s.flame);
     if(embers.length>6)embers.shift()
   }
   Object.assign(s.flame,{points,r,unit,L,now,ux,uy});
   return m
 }
 function paint(g){
   const now=performance.now();
   marks=marks.filter(v=>now-v.now<duration);
   embers=embers.filter(m=>now-m.now<lifetime);
   for(const m of embers)burn(g,m,now);
   g.save();g.lineCap="butt";g.lineJoin="round";
   for(const [w,color] of [[1,"#6431fa"],[.68,"#bfaaff"],[.28,"#ffffff"]]){
     for(const {points,r,ux,uy,now:start} of marks){
       g.globalAlpha=Math.min(1,(duration-now+start)/95);
       g.beginPath();
       for(const [x,y] of points)g.lineTo(x-uy*r*w,y+ux*r*w);
       for(let i=points.length-1;i>=0;i--){
         const [x,y]=points[i];g.lineTo(x+uy*r*w,y-ux*r*w)
       }
       g.closePath();g.fillStyle=color;g.fill()
     }
   }
   g.restore()
 }
 // Intersect a finite ribbon with a target. Probe the same centreline and
 // offsets painted above. Only opaque points initiate a cut.
 function contact(m,inside,center,extent=Infinity){
   const {points,r,ux,uy,L,unit}=m;
   let lo=0,hi=L;
   if(center){
     const x=center[0]-points[0][0],y=center[1]-points[0][1],d=x*ux+y*uy;
     if(Math.abs(x*uy-y*ux)>extent+2*r)return;
     lo=Math.max(lo,d-extent);hi=Math.min(hi,d+extent)
   }
   if(hi<=lo)return;
   const step=Math.min(2*unit,(hi-lo)/3);
   for(const off of [0,.5,-.5,.955,-.955]){
     let from=null,last=null;
     for(let u=lo;u<=hi;u+=step){
       const t=u*16/L,i=Math.min(15,Math.floor(t)),a=points[i],b=points[i+1];
       const p=[a[0]+(b[0]-a[0])*(t-i)-uy*r*off,a[1]+(b[1]-a[1])*(t-i)+ux*r*off];
       if(inside(p)){from??=p;last=p}else if(from)break
     }
     if(from){
       const cx=(last[0]+from[0])/2,cy=(last[1]+from[1])/2;
       const h=Math.max(5*unit,Math.hypot(last[0]-from[0],last[1]-from[1])/2);
       return [[cx-h*ux,cy-h*uy],[cx+h*ux,cy+h*uy]]
     }
   }
 }
 function tone(osc){
   const now=performance.now();if(now-soundAt<95)return;soundAt=now;
   mix.play("heavy",.78,.88);mix.play("edge",.81,.61,.018);
   osc("sine",168,64,.22,.39);osc("triangle",264,122,.16,.12,.014)
 }
 return {clear,swing,paint,contact,reset,tone,get current(){return active}}
})();