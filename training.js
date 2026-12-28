"use strict";
function boxOf(P) {
  let l = Infinity,
    t = Infinity,
    r = -Infinity,
    b = -Infinity;
  for (const [x, y] of P) {
    l = Math.min(l, x);
    r = Math.max(r, x);
    t = Math.min(t, y);
    b = Math.max(b, y);
  }
  return { l, t, r, b, w: r - l, h: b - t };
}
function captureLayer(stage, q) {
  const P = stage.polygon(q),
    b = boxOf(P),
    pad = stage.desk ? 22 : 48,
    k = clamp(stage.scale, 1, stage.mesh ? 1.25 : 1.65);
  const x = Math.floor(b.l) - pad,
    y = Math.floor(b.t) - pad,
    c = mk((b.w + pad * 2) * k, (b.h + pad * 2) * k);
  const g = c.getContext("2d", { willReadFrequently: true });
  g.setTransform(k, 0, 0, k, -x * k, -y * k);
  stage.paintPart(g, q);
  const image = g.getImageData(0, 0, c.width, c.height);
  return {
    c,
    g,
    k,
    x,
    y,
    P,
    b,
    source: stage.mesh ? image.data.slice() : image.data,
    pixels: image,
    alpha: image.data,
    kind: q.o?.n || "roll",
    energy: 0,
    kick: 0,
  };
}
function layerAt(s, x, y) {
  for (let i = s.layers.length - 1; i >= 0; i--) {
    const o = s.layers[i],
      u = Math.floor((x - o.x) * o.k),
      v = Math.floor((y - o.y) * o.k);
    if (
      u >= 0 &&
      v >= 0 &&
      u < o.c.width &&
      v < o.c.height &&
      o.alpha[(v * o.c.width + u) * 4 + 3] > 60
    )
      return o;
  }
}
function paintLayer(g, o) {
  g.drawImage(o.c, o.x, o.y, o.c.width / o.k, o.c.height / o.k);
}
function trainScene(base,host,id){
 const cv=$("mat"),g=cv.getContext("2d");
 let mode=host.effect,ken=host.ken,s,seen=0,lastK=null,since=0,post=null;
 const setup=()=>{
   seen=0;lastK=null;since=0;post=null;s=null;
   if(mode!=="kitchen")return;
   const w=base.surface();w.mesh=true;
   s={...w,layers:w.parts.map(q=>captureLayer(w,q)),age:0,t:0,ph:"idle",hits:[],count:0,done:0,mark:null,scars:[],last:-9};
   $("read").textContent="包丁"
 };
 function hit(h){
     s.mark=h;s.last=s.t;if(!mix.old)nz("bandpass",4440,3170,18,.105,1.1,0,false,.001);
     if(s.desk){
       nz("bandpass",5600,3500,19,.27,.91);s.scars.push(h);
       if(s.scars.length>18)s.scars.shift();$("read").textContent="はじかれた"
     }else{
       s.ph="stuck";s.age=0;
       nz("lowpass",1240,170,2,.122,1,0,false,.001,true);
       $("read").textContent="包丁では斬れない。";
       pathA.record("challenge",1,0)
     }
 }
 function move(e){
   if(s.pid!==e.pointerId||s.ph!=="cut"||ken&&s.age>=3)return;
   const [x,y]=canvasPoint(cv,e,s.scale),a=s.prev||[x,y],dx=x-a[0],dy=y-a[1],l=hyp(dx,dy);
   s.prev=[x,y];if(!l)return;
   const n=Math.ceil(l/5);
   for(let i=1;i<=n;i++){
     const X=a[0]+i*dx/n,Y=a[1]+i*dy/n,o=layerAt(s,X,Y);
     if(!o){s.inside=false;continue}
     if(!s.inside&&s.t-s.last>.06){
       s.inside=true;hit({x:X,y:Y,dx:dx/l,dy:dy/l,o});if(s.ph!=="cut")break
     }
   }
 }
 function end(){
   s.pid=null;if(s.ph!=="cut")return;
   s.ph="idle";
 }
 for(const type of ["pointerdown","pointermove","pointerup","pointercancel","lostpointercapture"]){
   bladeListener(cv,type,e=>{
     if(!s)return;
     e.preventDefault();e.stopImmediatePropagation();
     if(type==="pointerdown"){
       if(s.ph!=="idle")return;
       audio();host.beginSwing();cv.setPointerCapture(e.pointerId);
       s.pid=e.pointerId;s.prev=null;s.inside=false;s.ph="cut";s.age=0;
       move(e)
     }else if(type==="pointermove")move(e);
     else if(s.pid===e.pointerId)end()
   },{capture:true,signal:host.signal})
 }
 function step(dt){
   if(!s){
     base.step(dt);const {count,K}=base.state;
     if(K?.ph==="fall"&&K!==lastK){
       lastK=K;post={n:K.cuts.length,time:0,lines:K.cuts};seen=count
     }
     if(post&&(post.time+=dt)>1.55&&!base.locked){if(!host.loan?.())pathA.complete(id,post.n,true,post.lines);post=null}
     if(!ken&&count>seen){
       if(!host.loan?.())pathA.record(id==="maki"&&mode==="katana"?"katana":"practice",count-seen);seen=count;since=0
     }

     return
   }
   s.age+=dt;s.t+=dt;
   if(s.ph==="stuck"&&s.age>1.55){s.mark=null;s.ph="idle";$("read").textContent="包丁"}
 }
 function render(){
   if(!s)return base.render();
   g.setTransform(s.scale,0,0,s.scale,0,0);
   s.paintBase(g);
   const h=s.mark,elapsed=s.t-s.last;
   const shake=calm?0:Math.sin(29*elapsed)*Math.exp(-8*elapsed);
   for(const o of s.layers){
     g.save();
     const X=o.b.l+o.b.w/2,Y=o.b.b;
     g.translate(X,Y);
     if(h?.o===o)g.transform(1,0,-h.dx*shake*.035,1,0,0);
     g.translate(-X,-Y);paintLayer(g,o);g.restore()
   }
   g.save();
   if(h&&mode==="kitchen"&&!s.desk){
     g.translate(h.x+h.dx*36,h.y+h.dy*36+shake*5);g.rotate(Math.atan2(h.dy,h.dx));
     g.drawImage(gear.icon("kitchen"),-167,-31,184,62)
   }
   for(const a of s.scars){
     g.save();g.translate(a.x,a.y);g.rotate(Math.atan2(a.dy,a.dx));g.fillStyle="#ffeabfa1";g.fillRect(0,0,25,1);
     if(a===h&&elapsed<.13&&!calm){g.fillStyle="#ffb451";g.fillRect(-elapsed*140,0,10,2)}g.restore()
   }
   g.restore()
 }
 setup();
 return {step,render,reset(){base.reset();setup()},resize(){const w=cv.width,h=cv.height;base.resize();if(w!==cv.width||h!==cv.height)setup()},
 cancel(){s=null;base.cancel()},interrupt(){if(s)end();else base.interrupt()},
 get locked(){return s?!["idle","rest","stuck"].includes(s.ph):base.locked},
 switchBlade(v){base.reset();mode=v;base.switchBlade(v);setup()},
 ken(v){ken=v;base.ken(v);if(s){base.reset();setup()}},
 get state(){return s?{...base.state,count:s.count,training:s}:base.state}}
}
