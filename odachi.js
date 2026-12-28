"use strict";
// All measurements are in the same world coordinates used by each canvas.
const odachi=(()=>{
 const radius=8, duration=75;
 let active=null,marks=[],soundAt=-Infinity;
 function reset(){active=null;marks=[]}
 let embers=[],residual=null,nextCheck=0;
 let pausedAt=null;
 const lifetime=3000,atlas=new Image(),vertical=new Image();
 const prepare=()=>{if(!vertical.src)vertical.src="./public/art/yoto-rise.webp";if(!atlas.src)atlas.src="./public/art/yoto-flame.webp"};
 function clear(){shuriken.clear();reset();embers=[];nextCheck=0;pausedAt=null}
 function pause(){pausedAt??=performance.now()}
 function resume(){
   if(pausedAt===null)return;
   const gap=performance.now()-pausedAt;
   for(const m of embers){m.now+=gap;m.births=m.births.map(t=>t+gap)}
   for(const m of marks)m.now+=gap;
   pausedAt=null
 }
 // Every root ages from the instant the blade crossed that location.
 function burn(g,m,time){
   const {points,unit,L,now,ux,uy}=m,r=unit*8,age=(time-now)/lifetime;
   const alpha=Math.max(0,1-age**3)*(.56+.44*Math.exp(-age*14));
   g.save();g.lineCap="round";g.lineJoin="round";
   g.beginPath();for(const [x,y] of points)g.lineTo(x,y);
   for(const [width,color] of [[3.3,"#4922fb33"],[1.65,"#6b2bff70"],[.64,"#6c3bff"],[.22,"#fff1ff"]]){
     g.globalAlpha=alpha;g.lineWidth=r*width*(1-age*.55);g.strokeStyle=color;g.stroke()
   }
   const frame=(Math.floor(time*.024)+m.seed)%36;
   const fx=frame%6*256,fy=Math.floor(frame/6)*96;
   const tall=Math.abs(uy)>.77;
   if(tall&&vertical.naturalWidth){
     const top=uy>0?points[0]:points[16],base=uy>0?points[16]:points[0];
     const len=base[1]-top[1],lean=(base[0]-top[0])/len;
     const rise=1-Math.exp(-9*(time-m.births[uy>0?0:15])/1000);
     const width=Math.min(12*r,L*.64)*(1-age*.62);
     const head=Math.min(len*.44,11*r)*rise;
     g.save();g.globalAlpha=Math.min(1,alpha*1.5);
     g.transform(1,0,lean,1,top[0],top[1]);
     g.drawImage(vertical,frame%6*80+1,Math.floor(frame/6)*320+2,78,316,
        -width/2,-head,width,len+head+3*unit);
     g.restore()
   }
   for(let i=0;i<16;i++){
     const [x,y]=points[i],[u,v]=points[i+1],dx=u-x,dy=v-y;
     const t=(time-m.births[i])/1000,fade=Math.max(0,1-(t/3)**3);
     const h=Math.min(10*r,L*.48)*(1-Math.exp(-7*t))*(.65+.35*Math.sin((i+.5)*Math.PI/16))*(.42+.58*fade);
     if(h<.1||!fade)continue;
     if(atlas.naturalWidth){
       g.save();g.globalAlpha=fade*(.48+.48*Math.exp(-t*1.4));
       // The local Y axis points up the screen, including on a backhand cut.
       // A vertical slash needs some horizontal volume close to its roots.
       if(!tall){
         g.transform(dx,dy,0,h,x,y);
         g.drawImage(atlas,fx+i*16,fy+3,16,92,0,-1,1+.55*unit/Math.hypot(dx,dy),1)
       }
       g.restore()
     }
     const p=(t*1.42+i*.618)%1;
     g.fillStyle="#ddc3ff";g.globalAlpha=fade*Math.sin(Math.PI*p);
     g.fillRect(x+Math.sin(i*9+t*5)*p*r,y-p*h,unit,2*unit)
   }
   g.restore()
 }
 // Check only the line at the roots. Never turn the tall flame artwork
 // into an invisible hit box. Keep the original swing context for scoring.
 function linger(visit){
   const now=performance.now();
   if(pausedAt!==null||!embers.length||now<nextCheck)return;
   nextCheck=now+30;
   try{
     for(let i=embers.length-1;i>=0;i--){
       const m=embers[i];
       if(now-m.now<35||now-m.now>=lifetime)continue;
       residual=m.s;visit(m)
     }
   }finally{residual=null}
 }
 function swing(a,b,unit=1){
   const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);
   if(len<unit*.9)return;
   const cos=active?(active.dx*dx+active.dy*dy)/(len*Math.hypot(active.dx,active.dy)):1;
   if(!active||cos<-.28){
     const turning=!!active;
     active={origin:a,dx,dy,seen:new WeakSet(),n:0};
     if(turning)ledger.next()
   }
   const s=active;
   // Follow a turning finger in short chords rather than sweeping a fan from one pivot.
   if(s.flame&&s.flame.L>36*unit){
     const {ux,uy}=s.flame;
     if((dx*ux+dy*uy)/len<.945){
       s.origin=a;s.flame=null;s.bent=true
     }
   }
   const x=b[0]-s.origin[0],y=b[1]-s.origin[1],d=Math.hypot(x,y);
   if(d<unit*5)return;
   if(!s.fired){
     s.fired=true;
     if(typeof feedback!=="undefined")feedback.emit("cut","odachiStart",x,y);
     else if(typeof s.kick==="function")s.kick();
   }
   s.dx=dx;s.dy=dy;
   const ux=x/d,uy=y/d,r=radius*unit,L=s.bent?d:d*1.3;
   const at=(t,h)=>[s.origin[0]+(L*t-(s.bent?0:.15*d))*ux-h*uy,s.origin[1]+(L*t-(s.bent?0:.15*d))*uy+h*ux];
   const points=[];
   for(let i=0;i<=16;i++){
     const t=i/16,h=-Math.min(.036*L,.84*r)*4*t*(1-t);
     points.push(at(t,h))
   }
   const now=performance.now(),m={points,r,s,now,ux,uy,L,unit};
   marks=[m];
   if(!s.flame||!embers.includes(s.flame)){
     s.flame={seed:Math.floor(Math.random()*36),births:[]};embers.push(s.flame);
     if(embers.length>9)embers.shift()
   }
   prepare();
   const prev=s.flame;
   const births=Array.from({length:16},(_,i)=>{
     const j=Math.floor(16*(.15+((i+.5)/16-.15/1.3)*1.3*L/(prev.L||1))/1.3);
     return Math.max(prev.births[j]??now,now-550)
   });
   Object.assign(prev,{...m,births,r:unit*2.4});
   return m
 }
 function paint(g){
   const now=pausedAt??performance.now();
   marks=marks.filter(v=>now-v.now<duration);
   embers=embers.filter(m=>now-m.now<lifetime);
   for(const m of embers)burn(g,m,now);
   g.save();g.lineCap="butt";g.lineJoin="round";
   for(const [w,color] of [[1,"#6431fa"],[.68,"#bfaaff"],[.28,"#ffffff"]]){
     for(const {points,r,ux,uy,now:start} of marks){
       g.globalAlpha=Math.min(1,(duration-now+start)/45);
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
 function tally(){
   const s=residual||active;
   if(!s)return ledger.cut();
   if(s.counted)return false;
   s.counted=true;
   return ledger.cut(s)
 }
 return {pause,resume,tally,prepare,linger,get lingering(){return residual},clear,swing,paint,contact,reset,tone,get current(){return residual||active}}
})();