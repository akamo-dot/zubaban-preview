"use strict";
// Collision geometry follows occupied runs of the cut image. Merge identical
// runs vertically so a straight leg takes one box, while a hole stays open.
function carvePhysics(width,floor,onImpact){
 const {Engine,Bodies,Body,Composite,Events}=Matter;
 const engine=Engine.create({enableSleeping:true,positionIterations:8,velocityIterations:6});
 const bodies=new Map(),hits=new Map();
 let clock=0;
 const wall={isStatic:true,friction:.69};
 Composite.add(engine.world,[Bodies.rectangle(width/2,floor+35,width+160,70,wall),
   Bodies.rectangle(-31,floor/2,60,floor*3,wall),Bodies.rectangle(width+31,floor/2,60,floor*3,wall)]);
 function shapes(o){
   const w=o.c.width,h=o.c.height,k=o.k;
   const cols=Math.max(2,Math.min(38,Math.ceil(w/(4*k))));
   const rows=Math.max(2,Math.min(44,Math.ceil(h/(4*k))));
   const dx=w/cols,dy=h/rows,rects=[];let prev=new Map();
   for(let j=0;j<rows;j++){
     const next=new Map();let start=-1;
     for(let i=0;i<=cols;i++){
       const solid=i<cols&&o.alpha[(Math.floor((j+.5)*dy)*w+Math.floor((i+.5)*dx))*4+3]>95;
       if(solid&&start<0)start=i;
       if(!solid&&start>=0){
         const key=start*64+i;
         let r=prev.get(key);
         if(r)r.b=j+1;
         else{r={l:start,r:i,t:j,b:j+1};rects.push(r)}
         next.set(key,r);start=-1
       }
     }
     prev=next
   }
   if(!rects.length)rects.push({l:0,r:cols,t:0,b:rows});
   return rects.map(r=>Bodies.rectangle(o.x+(r.l+r.r)*dx/(2*k),o.y+(r.t+r.b)*dy/(2*k),
     Math.max(.9,(r.r-r.l)*dx/k-.14),Math.max(.9,(r.b-r.t)*dy/k-.14)))
 }
 function add(p,o,cx,cy,category=2,mask=3,density=.001){
   if(bodies.has(p))return;
   const sub=shapes(o);
   const body=Body.create({parts:sub,friction:p.kind==="roll"?.26:.37,frictionStatic:.58,frictionAir:.006,
     restitution:.14,sleepThreshold:36,collisionFilter:{category,mask}});
   Body.setDensity(body,density||.001);
   const X=body.position.x-cx,Y=body.position.y-cy,c=Math.cos(p.r),s=Math.sin(p.r);
   Body.setAngle(body,p.r);
   Body.setPosition(body,{x:p.x+X*c-Y*s,y:p.y+Y*c+X*s});
   Body.setVelocity(body,{x:(p.vx||0)/60,y:(p.vy||0)/60});
   Body.setAngularVelocity(body,(p.spin||0)/60);
   body.owner=p;p.rest=false;p.fixed=false;
   bodies.set(p,{body,X,Y});Composite.add(engine.world,body)
 }
 function remove(p){
   const e=bodies.get(p);if(!e)return;
   Composite.remove(engine.world,e.body);bodies.delete(p);hits.delete(p);
   for(const q of bodies.values())if(q.body.isSleeping&&!q.off)Matter.Sleeping.set(q.body,false)
 }
 Events.on(engine,"collisionStart",({pairs})=>{
   for(const pair of pairs){
     const {collision:{parentA:a,parentB:b,normal:n,supports}}=pair;
     const contact=supports[0];
     function approach(t){
       const u=Body.getVelocity(t),r=Body.getAngularVelocity(t);
       return u.x*n.x+u.y*n.y+(contact?r*((contact.x-t.position.x)*n.y-(contact.y-t.position.y)*n.x):0)
     }
     const v=60*Math.abs(approach(a)-approach(b));
     if(v<138)continue;
     for(const t of [a,b])if(t.owner&&v>(hits.get(t.owner)?.v||0))
       hits.set(t.owner,{v,x:supports[0]?.x??t.position.x,y:supports[0]?.y??t.position.y})
   }
 });
 function step(dt,visible){
   if(!bodies.size)return;
   let moving=false,dirty=false;
   for(const [p,e] of bodies){
     const off=visible&&!visible(p);
     if(off&&!e.off){Composite.remove(engine.world,e.body);e.off=true}
     if(!off&&e.off){Composite.add(engine.world,e.body);e.off=false}
     if(!off&&!e.body.isSleeping)moving=true
   }
   if(!moving)return;
   clock+=Math.min(.05,dt);
   while(clock>=1/120){Engine.update(engine,1000/120);clock-=1/120}
   for(const [p,{body:b,X,Y,off}] of bodies){
     if(off)continue;
     const c=Math.cos(b.angle),s=Math.sin(b.angle);
     p.x=b.position.x-X*c+Y*s;p.y=b.position.y-X*s-Y*c;p.r=b.angle;
     p.vx=b.velocity.x*60;p.vy=b.velocity.y*60;p.spin=b.angularVelocity*60;
     if(p.rest!==b.isSleeping)dirty=true;
     p.rest=b.isSleeping;if(!p.id)p.fixed=b.isSleeping
   }
   for(const [p,h] of Array.from(hits))if(bodies.has(p))onImpact(p,h);
   hits.clear();return dirty
 }
 return {add,remove,step,has:p=>bodies.has(p)}
}

// Break fragile materials from the contact point inward, using the same
// alpha cutter and rim as a manual cut. Impacts never award extra strokes.
function impactSplit(o,cx,cy,p,h,inner){
 const c=Math.cos(p.r),s=Math.sin(p.r),dx=h.x-p.x,dy=h.y-p.y;
 const x=cx+dx*c+dy*s,y=cy+dy*c-dx*s;
 const w=o.c.width/o.k,H=o.c.height/o.k;
 if(Math.min(w,H)<9)return;
 const X=o.x+w*.5,Y=o.y+H*.5,a=Math.atan2(Y-y,X-x)+rnd(-.26,.26);
 const D=Math.hypot(w,H)*1.6,u=Math.cos(a)*D,v=Math.sin(a)*D;
 const line=[[x-u,y-v],[x,y],[X-v*.074,Y+u*.074],[X+v*.04+u*.11,Y-u*.04+v*.11],[X+u,Y+v]];
 return carving.divide(o,line,inner,true)?.parts
}

