"use strict";
// All measurements are in the same world coordinates used by each canvas.
const odachi=(()=>{
 const radius=8, duration=175;
 let active=null,marks=[],soundAt=-Infinity;
 function reset(){active=null;marks=[]}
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
   return m
 }
 function paint(g){
   const now=performance.now();
   marks=marks.filter(v=>now-v.now<duration);
   g.save();g.lineCap="butt";g.lineJoin="round";
   for(const [w,color] of [[1,"#ffcd60"],[.84,"#fff4c5"],[.67,"#ffffff"]]){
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
 return {swing,paint,contact,reset,tone,get current(){return active}}
})();