"use strict";
const shuriken=(()=>{
 let darts=[],tracking=null,active=null,art;
 function icon(){
   if(art)return art;
   art=document.createElement("canvas");art.width=art.height=512;
   const g=art.getContext("2d");g.translate(256,256);g.scale(2.46,2.46);g.rotate(.33);
   function steel(...colors){const stops=g.createLinearGradient(-36,-76,30,-12);colors.forEach((c,i)=>stops.addColorStop(i/(colors.length-1),c));return stops}
   for(let i=0;i<4;i++){
     g.rotate(Math.PI/2);
     const p=new Path2D("M-32 -18 Q-17 -35 0 -99 Q2 -59 31 -25 L26 3 L-22 10Z");
     g.fillStyle=steel("#101a32","#7490ad","#213556","#070e20","#465876");g.fill(p);g.lineWidth=1.1;g.strokeStyle="#dbf6ff";g.stroke(p);
     g.fillStyle=steel("#7991a8","#f9feff","#65718c","#fcfeff");g.fill(new Path2D("M0 -99Q2 -59 31 -25L19 -18Q0 -48 0 -99"));
     g.fillStyle="#99faff";g.fill(new Path2D("M-21 -25L-3 -71L-13 -31Z"));
     g.fillStyle="#07182a";g.beginPath();g.arc(0,-38,5,0,7);g.fill()
   }
   for(const [r,col] of [[29,"#091423"],[25,"#d6a650"],[22,"#34230d"],[20,"#f5d691"],[17,"#152132"],[12,"#8299ad"]]){
     g.fillStyle=col;g.beginPath();g.arc(0,0,r,0,7);g.fill()
   }
   g.globalCompositeOperation="destination-out";g.beginPath();g.arc(0,0,10,0,7);g.fill();return art
 }
 const maxFlying=10;
 let traces=[];
 function clear(){tracking=null;darts=[];active=null;traces=[]}
 function bind(cv,enabled,point,sound,signal){
   const listen=(n,f)=>cv.addEventListener(n,f,{signal,capture:true});
   listen("pointerdown",e=>{
     if(!enabled())return;
     e.stopImmediatePropagation();if(tracking)return;
     cv.setPointerCapture(e.pointerId);
     const box=cv.getBoundingClientRect(),p=point(e);
     const origin=point({clientX:box.left+box.width*.5,clientY:box.bottom-6});
     const unit=(origin[0]-point({clientX:box.left,clientY:box.top})[0])/195;
     tracking={id:e.pointerId,p,origin,unit,sound,t:e.timeStamp,seq:0,blocked:new WeakMap()};
   });
   function trace(e,end){
     const s=tracking,p=point(e),a=s.p,dx=p[0]-a[0],dy=p[1]-a[1],len=Math.hypot(dx,dy);
     if(len>=s.unit*2||end&&!s.moved){
       const tap=!s.moved&&len<s.unit*7&&end;
       traces.push({s,seq:++s.seq,a:tap?p:a,p,age:0,len:tap?0:len,dir:tap?[.94,-.34]:[dx/len,dy/len],speed:tap?1:Math.max(.85,Math.min(1.22,len/s.unit/Math.max(8,e.timeStamp-s.t)))});
       s.moved=true;s.p=p;s.t=e.timeStamp
     }
   }
   listen("pointermove",e=>{if(tracking?.id===e.pointerId){e.stopImmediatePropagation();if(enabled())trace(e,false)}});
   for(const name of ["pointercancel","lostpointercapture","pointerup"])listen(name,e=>{
     if(tracking?.id!==e.pointerId)return;
     e.stopImmediatePropagation();if(name==="pointerup"&&enabled())trace(e,true);
     tracking=null
   })
 }
 function step(dt,targets,contains,hit,center=q=>[q.x,q.y],flight=null){
   if(!traces.length&&!darts.length)return;
   const list=targets();let thrown=0,impacts=0;
   for(const l of traces){
     const {s,a,len,dir}=l;l.age+=dt;
     if(darts.length>=maxFlying)continue;
     const samples=Math.ceil(len/(3*s.unit));
     for(let j=0;j<=samples&&darts.length<maxFlying;j++){
       const pt=[a[0]+dir[0]*len*j/(samples||1),a[1]+dir[1]*len*j/(samples||1)];
       for(const q of list){
         // A fresh pass after impact may recut a piece without lifting the finger.
         if(l.seq<=(s.blocked.get(q)||0)||(q.star?.gesture===s&&l.seq<=q.star.until)||darts.some(m=>!m.done&&m.q===q)||!contains(q,pt))continue;
         const c=center(q),offset=contains(q,c)?[0,0]:[pt[0]-c[0],pt[1]-c[1]];
         s.blocked.set(q,s.seq);
         darts.push({q,gesture:s,dir,offset,age:0,ttl:(flight?flight(q):.29)/l.speed,unit:s.unit,origin:[s.origin[0]+(c[0]-s.origin[0])*.19,s.origin[1]],end:pt,bank:Math.sign(c[0]-s.origin[0])||1});
         if(!thrown++)s.sound("throw",1);
         if(darts.length===maxFlying)break
       }
     }
   }
   traces=traces.filter(l=>l.age<.19).slice(-36);
   for(const m of darts){
     m.age+=dt;
     if(m.done)continue;
     if(!list.includes(m.q)){m.done=true;continue}
     const c=center(m.q);
     m.end=c.map((v,i)=>v+m.offset[i]);
     if(flight)m.ttl=Math.min(m.ttl,m.age-dt+flight(m.q));
     if(m.age<m.ttl)continue;
     m.ttl=Math.max(.001,m.ttl);m.age=m.ttl;m.until=m.gesture.seq;m.gesture.blocked.set(m.q,m.until);
     m.done=true;
     if(!targets().includes(m.q))continue;
     const at=k=>m.end.map((v,i)=>v+k*m.dir[i]*1200*m.unit);
     active=m;
     try{
       if(hit(m.q,at(-1),at(1),m)!==false&&!impacts++)m.gesture.sound("hit",Math.max(.36,1-Math.hypot(c[0]-m.origin[0],c[1]-m.origin[1])/(1100*m.unit)))
     }finally{active=null}
   }
   darts=darts.filter(m=>m.age<m.ttl+.085)
 }
 function paint(g){
   g.save();g.lineCap="round";
   for(const {s,a,p,age} of traces){
     g.strokeStyle="rgba(160,244,255,"+Math.max(0,.84-age*4.6)+")";g.lineWidth=2*s.unit;
     g.beginPath();g.moveTo(...a);g.lineTo(...p);g.stroke()
   }
   for(const m of darts){
     const t=Math.min(m.age/m.ttl,1)+Math.max(0,m.age-m.ttl)*3,u=t*(1.32-.32*t),r=m.unit*Math.max(4,49-32*t);
     const pos=k=>m.end.map((v,i)=>m.origin[i]+(v-m.origin[i])*k+(i? -58:31*m.bank)*m.unit*k*(1-k)*2);
     const [x,y]=pos(u),[a,b]=pos(Math.max(0,u-.21));
     g.save();g.globalAlpha=Math.min(1,Math.max(0,1-(m.age-m.ttl)/.085));
     const line=g.createLinearGradient(a,b,x,y);
     line.addColorStop(0,"#36ccff00");line.addColorStop(.85,"#85eeffbf");line.addColorStop(1,"white");
     g.strokeStyle=line;g.lineWidth=2*m.unit;g.beginPath();g.moveTo(a,b);g.lineTo(x,y);g.stroke();
     g.translate(x,y);g.rotate(m.bank*(.46-.22*t));g.scale(1,.44+.29*t);
     const spin=m.age*29*m.bank;
     for(let i=2;i>=0;i--){
       g.save();g.translate(0,i*r*.047);g.rotate(spin);
       if(!i){g.shadowColor="#69ecff";g.shadowBlur=4}
       g.drawImage(icon(),-r,-r,r*2,r*2);g.restore()
     }
     g.restore()
   }
   g.restore()
 }
 function fx(osc,nz,kind,gain){
   if(kind==="throw"){
     nz("bandpass",3400,800,1,.13,.35);
     for(let i=0;i<5;i++)nz("bandpass",1600-i*120,630,3,.04,.16-i*.024,.058*i)
   }else{nz("bandpass",2700,440,.9,.09,.48*gain);osc("triangle",285,72,.095,.38*gain)}
 }
 function tally(){if(!active)return ledger.cut();if(active.counted)return false;active.counted=true;return ledger.cut(active)}
 return {icon,bind,step,paint,fx,clear,tally,get current(){return active},get count(){return darts.length}}
})();