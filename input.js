"use strict";
let stroke = null,
  trail = [];
const inp = { id: null, on: false };
const toW = (e) => canvasPoint(cv, e, S * dpr),
  targets = () => (state === "giant" ? (R.phase === "cut" ? [R] : []) : q0);
const newS = (x, y) => ({ pts: [[x, y]], dir: null, a: [x, y], on: new Map() });
function hitSeg(q, a, b) {
  if(q.giant){
    if(gear.id==="claw"){for(const [u,v] of clawLines(a,b))giantCut(u,v)}
    else giantCut(a,b);
  }else if(gear.id==="claw"&&!q.bomb&&!q.o.explosive&&q0.includes(q)&&t-q.born>.03){
    let group=[q];
    for(const [u,v] of clawLines(a,b,12)){
      const next=[];
      for(const p of group){
        if(!q0.includes(p))continue;
        const x=loc(p,...u),y=loc(p,...v);
        const [lo,hi]=split(p.p,...x,x[1]-y[1],y[0]-x[0]);
        if(lo.length<3||hi.length<3||area(lo)<40||area(hi)<40){next.push(p);continue}
        const offset=q0.length-1;
        if(cutPiece(p,u,v)){
          brand.hit(p.o.t,stroke);
          if(!q0.includes(p))next.push(...q0.slice(offset))
        }
      }
      group=next
    }
  }
  else if (q0.includes(q) && t - q.born > 0.03 && cutPiece(q, a, b) && !q.bomb)
    brand.hit(q.o.t, stroke);
}
function pt(x, y) {
  const s = stroke;
  if(mode==="normal"&&state==="play")actions.sever(s.pts.at(-1),[x,y]);
  s.pts.push([x, y]);
  if (s.pts.length > 60) s.pts.splice(0, 30);
  if (!s.dir && hyp(x - s.a[0], y - s.a[1]) > 14)
    s.dir = [x - s.a[0], y - s.a[1]];
  for (const q of [...targets()]) {
    const now = inside(q, x, y),
      was = s.on.get(q);
    if (now && !was) s.on.set(q, [x, y]);
    else if (!now && was) {
      s.on.delete(q);
      hitSeg(q, was, [x, y]);
    }
  }
  if (stroke !== s) return;
  for (const q of s.on.keys()) if (!q.giant && !q0.includes(q)) s.on.delete(q);
  if (s.dir && s.pts.length > 4) {
    let i = s.pts.length - 1,
      q = s.pts[i];
    while (i > 0 && hyp(x - q[0], y - q[1]) < 14) q = s.pts[--i];
    const d = [x - q[0], y - q[1]],
      dot =
        (d[0] * s.dir[0] + d[1] * s.dir[1]) / (hyp(...d) * hyp(...s.dir) || 1);
    if (dot < F.turnCos && hyp(...d) >= 12) {
      flush(q);
      if (!stroke) return;
      ledger.next();stroke = newS(...q);
      stroke.pts.push([x, y]);
      stroke.dir = d;
      for (const o of targets()) if (inside(o, ...q)) stroke.on.set(o, q);
    }
  }
}
function flush(e) {
  const s = stroke;
  if (!s) return;
  for (const [q, a] of s.on) {
    if (stroke !== s) return;
    if (hyp(e[0] - a[0], e[1] - a[1]) > 18) hitSeg(q, a, e);
  }
  s.on.clear();
}
function move(e) {
  const [x, y] = toW(e);
  if (state === "over") {
    poke(x, y);
    return;
  }
  if (state === "menu") return;
  if (gear.id === "beam") {
    const prev = trail.at(-1);
    blades.move(true, prev ? hyp(prev.x - x, prev.y - y) * 70 : 0);
  }
  if (gear.id === "knife" && (state === "play" || state === "giant")) {
    stampLine(inp, x, y, stabPlay);
    return;
  }
  if (
    gear.id === "knife" &&
    state === "trial" &&
    X?.o &&
    ((X.phase === "cut" && mode === "sen") || X.phase === "go")
  ) {
    stampLine(inp, x, y, (u, v, dx, dy) => {
      u -= X.x;
      v -= X.y;
      if (inP(X.o.hull, u, v) && opaque(X.o, u, v)) prick(X, u, v, dx, dy);
    });
  }
  if (gear.id !== "knife") trail.push({ x, y, l: 0.22 });
  if (trail.length > 44) trail.shift();
  if (state === "setsuna") {
    duel(x, y, e.timeStamp);
    return;
  }
  if (state === "trial") {
    trialMove(x, y);
    return;
  }
  if(gear.id==="odachi"&&(state==="play"||state==="giant")){
    if(!stroke){stroke=newS(x,y);odachi.reset();return}
    const a=stroke.pts[0],b=[x,y],m=odachi.swing(a,b);
    if(!m)return;
    stroke.pts[0]=b;moved=.16;
    if(mode==="normal")actions.sever(a,b);
    for(const q of [...targets()].sort((u,v)=>v.y-u.y)){
      if(m.s.seen.has(q)||q.arc===m.s)continue;
      if(q.bomb||q.o.explosive){
        const n=Math.ceil(hyp(x-a[0],y-a[1])/2);
        for(let i=0;i<=n;i++)if(inside(q,a[0]+(x-a[0])*i/n,a[1]+(y-a[1])*i/n)){
          m.s.seen.add(q);hitSeg(q,a,b);break
        }
        continue
      }
      const line=odachi.contact(m,p=>inside(q,...p),q.giant?null:[q.x,q.y],q.rad);
      if(line){
        m.s.seen.add(q);hitSeg(q,...line);
        if(!stroke)return
      }
    }
    return
  }
  if (!stroke) {
    stroke = newS(x, y);
    for (const o of targets()) if (inside(o, x, y)) stroke.on.set(o, [x, y]);
    return;
  }
  const l = stroke.pts[stroke.pts.length - 1],
    d = hyp(x - l[0], y - l[1]);
  if (d < 3) return;
  moved = 0.16;
  const n = Math.min(80, Math.ceil(d / 5));
  for (let i = 1; i <= n && stroke; i++)
    pt(l[0] + ((x - l[0]) * i) / n, l[1] + ((y - l[1]) * i) / n);
}
shuriken.bind(cv,()=>gear.id==="shuriken"&&(state==="play"||state==="giant"),toW,
 (kind,gain)=>{audio();shuriken.fx(osc,nz,kind,gain)});
cv.addEventListener("pointerdown", (e) => {
  if(state==="trial"&&mode==="sen"&&!X.done&&["beat","spread"].includes(X.phase)){X.phase="spread";X.t=2;closeTrial(X.total);return}
  if (inp.on) return;
  audio();
  inp.on = true;
  inp.stab = null;
  [inp.x, inp.y] = toW(e);
  inp.id = e.pointerId;
  try {
    cv.setPointerCapture(e.pointerId);
  } catch {}
  trail = [];
  stroke = null;
  if(state==="trial"&&mode==="point"&&X)X.tip=null;
  ledger.next();hold++;
  holdN = 0;
  if (Z) Z.last = Z.in = null;
  if (
    state !== "menu" &&
    state !== "over" &&
    gear.id !== "knife" &&
    gear.id !== "beam"
  )
    if(mix.old||!(state==="trial"||state==="setsuna"))drawSnd();
  move(e);
});
bladeListener(cv,"pointermove", (e) => {
  if (!inp.on || e.pointerId !== inp.id) return;
  const l = e.getCoalescedEvents?.() || [];
  for (const q of l.length ? l : [e]) move(q);
});
const up = (e) => {
  if (e.pointerId !== inp.id) return;
  inp.on = false;
  blades.stop();
  inp.id = null;
  if (state === "over") return;
  if (state === "trial") {
    if(mode==="point"&&stroke&&e.type==="pointerup")move(e);
    trialUp();
    stroke = null;
    return;
  }
  if (stroke) flush(stroke.pts[stroke.pts.length - 1]);
  stroke = null;
  if (state === "play" && holdN > 0 && gear.id !== "knife")
    sheathe(hold, holdN);
};
cv.addEventListener("pointerup", up);
function resetPointer() {
  inp.on = false;
  inp.id = null;
  stroke = null;
  trail = [];
  moved = 0;
  blades.stop();
}
cv.addEventListener("pointercancel", resetPointer);
cv.addEventListener("lostpointercapture", (e) => {
  if (e.pointerId === inp.id) resetPointer();
});
addEventListener("blur", resetPointer);
addEventListener("pagehide", resetPointer);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) resetPointer();
});
cv.addEventListener("contextmenu", (e) => e.preventDefault());
/* 離すと納刀。その間に斬った破片がまとめてはじける。ゲームは止めない */
function sheathe(h, n) {
  later.push(
    [
      t + F.clickDelay,
      () => {
        spark = 1;
        blade = 0;
        if(mode!=="normal"&&mode!=="hard")recording("saya");

      },
    ],
    [
      t + F.burstDelay,
      () => {
        const l = q0.filter((q) => q.hold === h && !q.fade);
        if (!l.length) return;
        let k = 0;
        for (const q of l)
          if (q.a < F.burstArea) {
            pop(q, l.length > 40 ? 2 : 4);
            k++;
          } else {
            q.vy -= 170;
            q.vx *= 1.4;
          }
        const p = clamp(n / 24, 0.12, 0.9);
        if (n >= F.blastCount) {
          feedback.emit("explosion");
          boomSnd(p * 0.7);
          flash = calm ? 0 : p * 0.5;
          const x = l.reduce((a, q) => a + q.x, 0) / l.length,
            y = l.reduce((a, q) => a + q.y, 0) / l.length;
          fire(x, y, p * 0.6);
        } else rubble(0.22, 0.5);
      },
    ],
  );
}
