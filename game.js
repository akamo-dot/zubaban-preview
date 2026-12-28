"use strict";
let X = null,
  Z = null,
  resultValue = 0,
  grace = 0;
let mode = "normal",
  combo = 0,
  maxc = 0,
  comboT = 0,
  state = "play",
  st = 0,
  q0 = [],
  fx = [],
  marks = [],
  later = [],
  cnt = 0,
  best = 0,
  life = 3,
  giantWait=0, need = 40,
  got = 0,
  lv = 0,
  t = 0,
  ts = 1,
  nextS = 0.4,
  sent = 0,
  hold = 0,
  holdN = 0,
  moved = 0,
  bump = 0,
  R = null,
  cracks = [],
  first = true,
  lastCut = 0,
  wreck = [],
  felled = [],
  top1 = 0,
  recs = { hard: { n: 0, c: 0, g: 0 }, normal: { n: 0, c: 0, g: 0 } },
  isNew = {};
try {
  const v = JSON.parse(previewLocal.getItem("kirihodai-v1-rec"));
  if (v && Number.isFinite(v.n))
    recs.normal = { n: v.n | 0, c: v.c | 0, g: v.g | 0 };
} catch {}
function keepBit(q) {
  q.glow = null;
  if (state === "over" || q.gen < 1) {
    recycle(q);
    return;
  }
  if (wreck.length < F.pile) wreck.push(q);
  else if (Math.random() < 0.2) {
    const i = (Math.random() * F.pile) | 0;
    recycle(wreck[i]);
    wreck[i] = q;
  } else recycle(q);
}
try {
  best = +previewLocal.getItem("kirihodai-v1-best") || 0;
  recs.normal.n = Math.max(recs.normal.n, best);
} catch {}
try {
  const hard = JSON.parse(previewLocal.getItem("kirihodai-v1-hard"));
  if (Number.isFinite(hard?.n)) recs.hard = hard;
} catch {}
function clean() {document.body.classList.remove("draw102");document.getElementById("hearts102")?.remove();
  arcade.win(false);
  actions.reset();
  feedback.emit("reset");
  brand.reset();
  blades.stop();
  $("playHome").hidden = true;
  $("senActions").hidden = true;
  for (const q of [...(X?.bits || []), ...(Z?.bits || [])]) recycle(q);
  X = Z = null;
  grace = 0;
  pend = null;$("owner89").hidden=true;
  resultValue = 0;
  $("send").hidden = false;
  $("retryGear").hidden=$("retryTarget").hidden=true;
  $("again").textContent="もう一回ズバる";
  $("em").textContent="ホーム";
  $("entry").hidden = true;
  $("rank").hidden = true;
  spark = flash = ring = blade = dark = moved = 0;
  ts = 1;
  for (const q of [...q0, ...wreck, ...(R?.pieces || [])]) recycle(q);
  st = 0;
  q0 = [];
  fx = [];
  marks = [];
  later = [];
  cnt = 0;
  life = 3;
  need = F.first;giantWait=F.giantDelay;
  got = 0;
  lv = 0;
  sent = 0;
  seen.clear();
  nextPhoto = null;
  nextS = 0;
  R = null;
  cracks = [];
  shards = [];
  impact.clear();
  combo = maxc = 0;
  comboT = 0;
  wreck = [];
  felled = [];
  isNew = {};
  stroke = null;
  trail = [];
  inp.on = false;
  inp.id = null;
  for (const k of ["menu", "end"]) $(k).hidden = true;
  $("tune").open = false;
  $("bg").hidden = false;
  say("", "");
}
let safe99=0;
function start(m = "normal") {
  if(ledger.active||state==="over")gear.settle();
  safe99=0;$("continue99").hidden=true;
  ledger.leave();clean();
  $("playHome").hidden = false;
  mode = m;
  if(!gear.fixed(m)&&catalog.item(gear.id)&&!gear.all&&!catalog.activate(gear.id))gear.settle();
  if(m==="normal"||m==="hard"){
    const key=(m==="hard"?arcade.sliceKey:"kirihodai-v1-rec")+(["claw","odachi","shuriken"].includes(gear.id)?"-special":"");
    recs[m]=playStats.read(key,{n:0,c:0,g:0});
    if(key==="kirihodai-v1-rec")recs[m].n=Math.max(recs[m].n,best)
  }
  ledger.begin(m,gear.fixed(m)?(m==="sen"?"包丁":"日本刀"):gear.current?.name,null,()=>m==="spot"?[X?.n||0]:m==="sen"?[X?.total||0]:m==="setsuna"?[Z?.ms||false]:[cnt,maxc]);
  playStats.begin(m,gear.fixed(m)?(m==="sen"?"包丁":"日本刀"):gear.current?.name);
  arcadeMusic.play(m);if(m!=="setsuna")mix.start("kamae");
  pathA.resetRun();
  first = false;
  if (m === "setsuna") {
    state = "setsuna";
    ready();
    return;
  }
  if (["sen", "spot", "point"].includes(m)) {
    state = "trial";
    trial();
    return;
  }
  state = "play";

}
function toMenu() {
  guide129.hide();
  ledger.leave();gear.settle();playStats.menu();
  clean();
  state = "menu";
  arcadeMusic.play("home");
  $("menu").hidden = false;
  pathA.update();ledger.home(true);
}

function say(a, b, ms) {
  const m = $("msg");
  m.className = "";
  if (!a && !b) return;
  m.style.top = a === "ハード" || a==="修羅" || a === "斬りまくれ" ? "51%" : "";
  m.textContent = a;
  if (b) {
    const s = document.createElement("small");
    s.textContent = b;
    m.append(s);
  }
  const current=m.firstChild;
  void m.offsetWidth;
  m.className = "on";
  if (ms)
    later.push([
      t + ms,
      () => {
        if (m.firstChild === current) m.className = "";
      },
      1,
    ]);
}
function make(o, p, x, y, r, vx, vy, w, gen, inn, planes = null) {
  const c = cen(p);
  let rad = 0;
  for (const q of p) rad = Math.max(rad, hyp(q[0] - c[0], q[1] - c[1]));
  const q = {
    o,
    p,
    c,
    x,
    y,
    r,
    vx,
    vy,
    w,
    gen,
    a: area(p),
    rad,
    planes,
    spr: planes ? o.tube.sprite(planes) : sprite(o, p, inn, gen > 0),
    born: t,
    hold: 0,
  };
  if (!q.spr) q.spr = sprite(o, p, inn, false);
  q0.push(q);
  return q;
}
function toss(k, x, y, vx, vy, z = 1) {
  const [w0, h0, , juice] = KIND[k],
    w = w0 * z,
    h = h0 * z,
    p = k === "bldg" ? (Math.random() * 4) | 0 : 0,
    o = {
      photo: photos.get(k),
      deepFace:mode==="normal",
      t: k,
      w,
      h,
      juice,
      hull: HULL[k](w, h),
      tex: texOf(k, w, h, p),
    };
  o.a = area(o.hull);
  let angle = rnd(-0.3, 0.3),
    planes = null;
  if (o.photo.shape === "cylinder") {
    if (o.photo.axis === "x") angle += Math.PI / 2;
    o.tube = fallingTube(o);
    planes = o.tube.initial;
  }
  if(mode==="hard"){const reach=arcade.tier===2?1.5:1.18;x=clamp(W/2+(x-W/2)*reach,36,W-36);vx*=reach}
  return make(o, o.hull, x, y, angle, vx, vy, rnd(-1, 1), 0, false, planes);
}

/* ---------- 降らせ方：一筆でまとめて斬れる並びを混ぜる ---------- */
// Whole objects share gravity, so closest approach is linear in relative space.
function flightGap(a,b){
  const x=a.x-b.x,y=a.y-b.y,vx=a.vx-b.vx,vy=a.vy-b.vy;
  const remaining=q=>(Math.sqrt(q.vy*q.vy+2*F.gravity*Math.max(0,GY-q.y))-q.vy)/F.gravity;
  const dt=clamp(-(x*vx+y*vy)/(vx*vx+vy*vy||1),0,Math.min(remaining(a),remaining(b)));
  return Math.hypot(x+dt*vx,y+dt*vy)-a.rad-b.rad
}
function placeSkull(){
  const others=q0.filter(q=>!q.gen);
  const q=toss("bomb",W/2,-110,0,95+lv*12);
  q.bomb=true;q.rad*=.84;
  const edge=Math.max(38,q.rad+7),first=Math.floor(Math.random()*11);
  for(const lag of [0,75,145,215]){
    q.y=-110-lag;
    for(let i=0;i<11;i++){
      q.x=edge+(W-2*edge)*((first+7*i)%11)/10;
      q.vx=clamp((W/2-q.x)*.11,-18,18);
      if(others.every(other=>flightGap(q,other)>=16))return true
    }
  }
  // No safe lane in this wave. Do not warn for a skull that won't appear.
  q0.pop();recycle(q);return false
}
function wave() {
  const existing=q0.filter(q=>q.bomb),start=q0.length;
  const interval=waveOf();
  sent++;
  if(mode==="hard"){
    const group=q0.slice(start);
    // Keep the formation intact when a previous skull is still passing.
    if(existing.length&&group.length){
      while(group.some(a=>existing.some(b=>flightGap(a,b)<16))){
        for(const a of group)a.y-=36
      }
    }
    if(sent>2&&Math.random()<.5&&placeSkull()){
      if(lv>2&&Math.random()<.35)placeSkull();
      if(!mix.old){nz("bandpass",1840,930,6,.086,.3);nz("bandpass",1300,620,5,.074,.26,.102)}
    }
  }
  return mode === "hard" ? interval * (arcade.tier===2?.64:.84) : interval;
}
function waveOf() {
  const m = W / 2,
    v = (60 + lv * 16)*(arcade.tier===2?1.54:1.18),
    top = -90,
    r = Math.random();
  // 常にリンゴ、タンク、ハードでは爆弾の場所を確保する。
  const onScreen = new Set(q0.map((q) => q.o.t));
  onScreen.add("apple");
  onScreen.add("tank");
  if (mode === "hard") onScreen.add("bomb");
  const pool = sequence
    .slice(0, Math.min(pathA.allowed(9)?Infinity:16,5+lv*3))
    .filter(
      (id) =>
        id !== "tank" &&
        photos.has(id) &&
        (onScreen.size < 6 || onScreen.has(id)),
    );
  const intro = pool.find((id) => !seen.has(id));
  if (intro) {
    seen.add(intro);
    const [w, h] = KIND[intro];
    toss(
      intro,
      m,
      sent === 0 && lv === 0 ? 0 : -Math.max(90, h * 0.54),
      0,
      v * 0.75,
      Math.min(1.12, 315 / w),
    );
    return 1.15;
  }
  const pick = () => {
    const id = any(
      onScreen.size < 6 ? pool : pool.filter((k) => onScreen.has(k)),
    );
    onScreen.add(id);
    return id;
  };
  const scaled = (id, maxW, maxH) =>
    Math.min(maxW / KIND[id][0], maxH / KIND[id][1]);
  if (sent % 6 === 4 || r < 0.2) {
    for (let i = 0; i < 5; i++)
      toss(
        "apple",
        m + (i - 2) * 66,
        top - Math.abs(i - 2) * 14,
        0,
        v + 30,
        0.8,
      );
    return 1.5;
  }
  if (r < 0.34) {
    for (let i = 0; i < 4; i++)
      toss("apple", m + (i - 1.5) * 74, top - i * 56, 0, v + 30, 0.85);
    return 1.5;
  }
  if (r < 0.48 && !q0.some(q=>q.bomb)) {
    for (const s of [-1, 1]) {
      const id = pick();
      toss(
        id,
        m + s * (W / 2 + 60),
        H * 0.42,
        -s * rnd(170, 230),
        -rnd(330, 390),
        Math.min(1, scaled(id, 170, 180)),
      );
    }
    return 1.4;
  }
  if (r < 0.6 && photos.has("tank")) {
    const pair = lv > 0 && Math.random() < 0.35;
    toss("tank", m + (pair ? -46 : rnd(-45, 45)), top, 0, v).o.explosive = true;
    if (pair) toss("tank", m + 46, top - 46, 0, v).o.explosive = true;
    for (const s of [-1, 1]) toss("apple", m + s * 115, top - 10, 0, v);
    return 1.5;
  }
  const id = pick();
  if (r < 0.72) {
    toss(id, m, top - 40, 0, v, Math.min(1.55, scaled(id, 315, 315)));
    return 1.6;
  }
  const offset = Math.min(110, (W - KIND[id][0]) / 2 - 10);
  toss(id, m + rnd(-offset, offset), top, rnd(-20, 20), v);
  return 0.85;
}
const seen = new Set();
/* ---------- 斬る ---------- */
const loc = (q, x, y) => {
  const c = Math.cos(q.r),
    s = Math.sin(q.r),
    X = x - q.x,
    Y = y - q.y;
  return [X * c + Y * s + q.c[0], -X * s + Y * c + q.c[1]];
};
const inP = (p, x, y) => {
  let r = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++)
    if (
      p[i][1] > y !== p[j][1] > y &&
      x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]
    )
      r = !r;
  return r;
};
const inside = (q, x, y) => {
  if (q.giant)
    return opaque(q.o, x - q.x, y - q.y) && inP(q.hull, x - q.x, y - q.y);
  if (hyp(x - q.x, y - q.y) > q.rad) return false;
  const [u, v] = q.air ? loc(q,q.x+(x-q.x)/(1-.27*clamp((t-q.born)/q.fade,0,1)),q.y+(y-q.y)/(1-.37*clamp((t-q.born)/q.fade,0,1))) : q.bomb
    ? loc(q, q.x + (x - q.x) / 0.8, q.y + (y - q.y) / 0.8)
    : loc(q, x, y);
  return opaque(q.o, u, v) && inP(q.p, u, v);
};
function sound(o) {
  if(gear.id==='odachi')odachi.tone(osc);
  if(!mix.old&&gear.id!=="beam"){
    const size=Math.max(o.w,o.h);
    const mat=({camera:"metal",bulb:"glass",beads:"glass",pillow:"cloth",wool:"cloth",cassette:"paper",tape:"metal",fizz:"metal",planter:"ceramic",plate:"ceramic",neko:"ceramic",cards:"paper",tissue:"paper",rock:"stone",ketchup:"wet",apple:"wet",can:"metal",log:"wood"})[o.t]||o.photo?.sound;
    if(o.t==="balloon"&&recording("pop"))return;
    return materialCut(mat,size,combo)
  }
  const n = performance.now();
  if (n - lastCut < 34) return;
  lastCut = n;
  kind =
    o.photo?.sound === "wet" ||
    o.t === "apple" ||
    o.t === "melon" ||
    o.t === "alien"
      ? 0
      : 1;
  slash(Math.min(12, holdN), ["bulb","beads"].includes(o.t)?"glass":o.photo?.sound);
}
function tally(n) {
  cnt += n;if(shuriken.current?shuriken.tally():gear.id==="odachi"?odachi.tally():ledger.cut()){playStats.cut();pathA.record('normal')}
  holdN += n;
  combo += n;
  maxc = Math.max(maxc, combo);
  comboT = F.combo;
  if (Math.floor(combo / F.milestone) > Math.floor((combo - n) / F.milestone)) {
    ring = 0.001;
    rx = W / 2;
    ry = H * 0.42;
    nz("lowpass", 700, 60, 1, 0.3, 0.8, 0, true, 0.002, true);
  }
  bump = 1;
  if (state === "play" && !R) {
    if (!got && mode!=="normal") queueGiant();
    got += n;
  }
}
function pop(q, n = 4) {
  const i = q0.indexOf(q);
  if (i < 0) return;
  q0.splice(i, 1);
  keepBit(q);
  if(q.o.t!=="maki")return;
  for (let j = 0; j < n; j++)
    fx.push({
      x: q.x + rnd(-6, 6),
      y: q.y + rnd(-6, 6),
      vx: q.vx * 0.4 + rnd(-170, 170),
      vy: q.vy * 0.3 + rnd(-230, 40),
      g: 700,
      l: rnd(0.25, 0.7),
      r: rnd(1.5, 4.5),
      c: q.o.juice[j % 2],
    });
}
function cutPiece(q, A, B) {
  if (q.bomb) {
    bombHit(q);
    return true;
  }
  const L = hyp(B[0] - A[0], B[1] - A[1]);
  if (L < 8) return false;
  const dx = (B[0] - A[0]) / L,
    dy = (B[1] - A[1]) / L;
  if(gear.id!=="odachi"&&gear.id!=="shuriken")marks.push({
    x: (A[0] + B[0]) / 2,
    y: (A[1] + B[1]) / 2,
    dx,
    dy,
    l: Math.max(L * 0.5, q.rad) + 26,
    t: 0,
  });
  const after=gear.id==="odachi"&&odachi.lingering;
  if(!after){tally(1);sound(q.o)}

  if (q.o.explosive) {
    if(after){tally(1);sound(q.o)}
    blast(q);
    return true;
  }
  if (q.a < F.dust || (q0.length > F.limit&&!risky(q))) {
    feedback.emit("cut", gear.id, dx, dy);
    if(after){tally(1);sound(q.o)}
    pop(q, 6);
    return true;
  }
  const a = loc(q, ...A), b = loc(q, ...B);
  if(q.air){
    const u=clamp((t-q.born)/q.fade,0,1);
    for(const p of [a,b]){
      p[0]=q.c[0]+(p[0]-q.c[0])/(1-.27*u);
      p[1]=q.c[1]+(p[1]-q.c[1])/(1-.37*u);
    }
  }
  const nx = -(b[1] - a[1]) / L,
    ny = (b[0] - a[0]) / L,
    [P, Q] = split(q.p, a[0], a[1], nx, ny);
  if (P.length < 3 || Q.length < 3 || area(P) < 40 || area(Q) < 40)
    return false;
  if(after){tally(1);sound(q.o)}
  q0.splice(q0.indexOf(q), 1);
  recycle(q);
  const cs = Math.cos(q.r),
    sn = Math.sin(q.r);
  feedback.emit("cut", gear.id, dx, dy);

  const arc=gear.id==="odachi"&&odachi.current;
  const wait=arc?Math.min(.11,arc.n++*.026):0;
  const kids=[];
  const children = q.planes ? q.o.tube.divide(q, a, b) : null;
  for (const [p, s] of [
    [P, 1],
    [Q, -1],
  ]) {
    if (!visiblePart(q.o, p)) continue;
    const c = cen(p),
      lx = c[0] - q.c[0],
      ly = c[1] - q.c[1],
      m = make(
        q.o,
        p,
        q.x + lx * cs - ly * sn,
        q.y + lx * sn + ly * cs,
        q.r,
        0,
        0,
        0,
        q.gen + 1,
        false,
        children?.[s > 0 ? 0 : 1],
      );
    /* 斬るたびに宙へ跳ねる。斬り続ける限り落ちてこない */
    m.vx = q.vx * 0.7 - dy * s * F.side;
    m.vy = Math.min(q.vy * 0.45, 60) - dx * -s * 60 - rnd(F.liftMin, F.liftMax);
    m.w = q.w * 0.4 + s * rnd(F.spinMin, F.spinMax);
    if (q.o.t==="koma") m.w=s*8;
    m.hold = hold;if(shuriken.current)m.star=shuriken.current;
    if(arc){m.arc=arc;m.stagger=wait}
    kids.push(m);
  }
  if(mode==="normal")actions.after(q,kids);
  for (let i = 0; i < (q.o.t==="maki"?7:0); i++) {
    const k = rnd(0, L);
    fx.push({
      straw: q.o.t === "maki" ? (cnt + i) % 12 : null,
      x: A[0] + dx * k,
      y: A[1] + dy * k,
      vx: dx * rnd(30, 260) + rnd(-90, 90),
      vy: dy * rnd(30, 260) - rnd(0, 170),
      g: 700,
      l: rnd(0.25, 0.6),
      r: rnd(1.5, 4),
      c: q.o.juice[i % 2],
    });
  }
  return true;
}
function blast(q) {
  pop(q, 4);
  boomSnd(0.6);
  flash = calm ? 0 : 0.19;
  feedback.emit("explosion");
  fire(q.x, q.y, 0.9);
  for (const o of [...q0]) {
    if (o.bomb) continue;
    const d = hyp(o.x - q.x, o.y - q.y);
    if (d < 230 && q0.includes(o)) {
      if (o.o.explosive) {
        later.push([t + F.chain, () => q0.includes(o) && (tally(1), blast(o))]);
        continue;
      }
      const n = o.a > 5000 ? 3 : o.a > 1200 ? 2 : 1;
      let l = [o];
      for (let i = 0; i < n; i++) {
        const nx = [];
        for (const p of l) {
          if (!q0.includes(p)) continue;
          const a = rnd(0, TAU),
            b = q0.length;
          if (p.a < F.dust) {
            pop(p);
            tally(1);
            continue;
          }
          cutPiece(
            p,
            [p.x - Math.cos(a) * 9, p.y - Math.sin(a) * 9],
            [p.x + Math.cos(a) * 9, p.y + Math.sin(a) * 9],
          );
          if (!q0.includes(p)) nx.push(...q0.slice(b - 1));
        }
        l = nx;
      }
      for (const p of l) {
        const e = hyp(p.x - q.x, p.y - q.y) || 1;
        p.vx += ((p.x - q.x) / e) * 220;
        p.vy += ((p.y - q.y) / e) * 160 - 120;
      }
    }
  }
}
/* ---------- 効果 ---------- */
function fire(x, y, p) {
  impact.fire(x, y, p);
}
function thud(p) {
  if (recording("thud")) return;
  nz("lowpass", 900, 45, 1, 0.5, 1.5 * p, 0, true, 0.002, true);
  osc("sine", 95, 28, 0.4, 0.8 * p);
  nz("bandpass", 900, 300, 1, 0.12, 0.7 * p, 0, false, 0.002, true);
}
let shards = [];
/* 落とすたびに、背景のガラスが大きく割れていく。1=片側、2=画面全体、3=砕け散る */
function crack(x, y0) {
  const n = 3 - life,
    y = n < 3 && y0 ? y0 : GY * [0.84, 0.52, 0.42][n - 1],
    R0 = [H * 0.42, H * 0.8, H * 1.2][n - 1];
  impact.fracture(x, y, n, R0);
  if(life>0)brokenGlassSound();
}
function brokenGlassSound(){
  if(!mix.old){recording("crack",.95);recording("shatter",.85,.86,.035)}
  else if(mode==="normal"&&recording("shatter",.79,.89))nz("lowpass",950,100,1,.25,.86*GLASS_GAIN,0,false,.003,true);
  else {recording("glass",.77,.64);thickGlass(osc,nz,1)}
}
function drawCracks() {if(flair.reduce)return;
  impact.glass();
}
function miss(q) {
  if (life<=0||state==="over"||q.o.hit||safe99>0) return;
  q.o.hit = true;
  life--;
  if(life>0){if(!mix.old)osc("sine",208,78,.15,.55);else thud(1.2)}

  crack(clamp(q.x, W * 0.2, W * 0.8));
  combo = 0;
  for (let i = 0; i < 8; i++) {
    const l = rnd(0.5, 1);
    fx.push({
      puff: 1,
      dust: 1,
      x: q.x + rnd(-40, 40),
      y: GY,
      vx: rnd(-160, 160),
      vy: rnd(-60, 0),
      r: rnd(9, 18),
      gr: 30,
      l,
      m: l,
    });
  }
  if (life <= 0) finish();
  else say("", "光る物を落とすな", 1.1);
}
/* ---------- 終わり：斬った山と記録 ---------- */
function finish() {
  if(state==="over")return;
  if(life<=0)shatterScreen(false);
  if(mode==="normal"||mode==="hard")pathA.finishRun();
  const rec = recs[mode];
  for (const q of q0) keepBit(q);
  q0 = [];
  state = "over";later.length=0;
  blades.stop();
  st = 0;
  stroke = null;
  inp.on = false;
  inp.id = null;
  trail = [];
  isNew = { n: cnt > rec.n, c: maxc > rec.c, g: felled.length > rec.g };
  recs[mode] = {
    n: Math.max(rec.n, cnt),
    c: Math.max(rec.c, maxc),
    g: Math.max(rec.g, felled.length),
  };
  if(!ledger.dev)try {
    previewLocal.setItem(
      (mode === "hard" ? arcade.sliceKey : "kirihodai-v1-rec")+(["claw","odachi","shuriken"].includes(gear.id)?"-special":""),
      JSON.stringify(recs[mode]),
    );
    if (mode === "normal"&&!["claw","odachi","shuriken"].includes(gear.id))
      previewLocal.setItem("kirihodai-v1-best", recs.normal.n);
  } catch {}
  say("", "");
  ending(cnt);
  const button=$("continue99");button.disabled=false;button.hidden=life>0||!ledger.eligible();
  if(!button.hidden)catalog.event("復活表示","slice");
  button.onclick=()=>continue132(button,"slice",()=>{
    if(button.hidden||state!=="over"||!ledger.revive())return;
    retract99();
    button.hidden=true;$("end").hidden=true;$("playHome").hidden=false;
    arcade.win(false);brand.reset();$("resultBrand").hidden=true;
    for(const p of [...wreck,...q0])recycle(p);
    q0=[];wreck=[];fx=[];cracks=[];marks=[];later=[];trail=[];life=3;
    safe99=grace=2;impact.clear();inp.on=false;inp.id=null;flash=0;nextS=.55;combo=0;stroke=null;st=0;state="play";
    mix.enter(mode);arcadeMusic.play(mode);playStats.begin(mode,gear.current.name);
    showLife(0);showLife(3);say("復活！","2秒間 無敵",.7)
  });
  wreck.forEach((q, i) => {
    q.x = rnd(38, W - 38);
    q.outTime=0;
    q.y = -20 - i * 15;
    q.vx = rnd(-30, 30);
    q.vy = 0;
    q.w = rnd(-3, 3);
    q.z = 1;
    q.rr = Math.max(7, Math.sqrt(q.a / Math.PI) * 0.86);
  });
}
function poke(x, y) {
  const px = inp.x ?? x,
    py = inp.y ?? y;
  inp.x = x;
  inp.y = y;
  for (const q of wreck) {
    const dx = q.x - x,
      dy = q.y - y,
      d = hyp(dx, dy) || 1;
    if (d < 46) {
      q.vx += (x - px) * 9 + (dx / d) * 60;
      q.vy += (y - py) * 9 + (dy / d) * 60;
      q.w += rnd(-2, 2);
    }
  }
}

// A viewport is not a collider. Keep crossing pieces in the solver until
// their entire rotated silhouette has stayed outside for a full second.
function outsideForSecond(q,out,dt){
  if(!out){q.outTime=0;return false}
  q.outTime=(q.outTime||0)+dt;
  return q.outTime>=1
}
function pastEdge(q,width,points,cx,cy,pad){
  if(!(q.x<0||q.x>width)||!points.length)return false;
  const c=Math.cos(q.r),s=Math.sin(q.r),left=q.x<0;
  return points.every(([x,y])=>{
    const u=q.x+(x-cx)*c-(y-cy)*s;
    return left?u < -pad:u > width+pad
  })
}
function trimBodies(parts,world,width,dt,pad=6){
  for(let i=parts.length-1;i>=0;i--){
    const q=parts[i],body=q.body;
    if(!body||body.isStatic)continue;
    const bounds=body.bounds;
    const contour=q.cache?.contour;
    const out=contour?pastEdge(q,width,contour,q.cx,q.cy,4):
      bounds.max.x < -pad || bounds.min.x > width+pad;
    if(!outsideForSecond(q,out,dt))continue;
    Matter.Composite.remove(world,body);
    q.body=null;parts.splice(i,1)
  }
}
function edgeGain(pair,width){
  const hit=pair.bodyA.isStatic?pair.bodyB:pair.bodyA;
  return hit.bounds.max.x<0||hit.bounds.min.x>width ? .65 : 1
}
function pile(dt) {
  for (let k = 0; k < 2; k++) {
    const h = dt / 2;
    for (const q of wreck) {
      q.vy += 900 * h;
      q.vx *= 1 - 1.2 * h;
      q.x += q.vx * h;
      q.y += q.vy * h;
      q.r += q.w * h;
      if (q.y > GY - q.rr) {
        // The results pile is silent so the two drum strokes stand alone.
        q.y = GY - q.rr;
        q.vy *= -0.18;
        q.vx *= 0.86;
        q.w *= 0.8;
      }
    }
    for (let i = 0; i < wreck.length; i++)
      for (let j = i + 1; j < wreck.length; j++) {
        const a = wreck[i],
          b = wreck[j],
          dx = b.x - a.x,
          dy = b.y - a.y,
          m = a.rr + b.rr;
        if (Math.abs(dx) > m || Math.abs(dy) > m) continue;
        const d = hyp(dx, dy) || 1;
        if (d < m) {
          const e = (m - d) / 2,
            nx = dx / d,
            ny = dy / d,
            rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
          a.x -= nx * e;
          a.y -= ny * e;
          b.x += nx * e;
          b.y += ny * e;
          if (rv < 0) {
            a.vx += nx * rv * 0.55;
            a.vy += ny * rv * 0.55;
            b.vx -= nx * rv * 0.55;
            b.vy -= ny * rv * 0.55;
          }
          a.w *= 0.96;
          b.w *= 0.96;
        }
      }
  }
  for(let i=wreck.length-1;i>=0;i--){
    const q=wreck[i],s=q.spr;
    let out=q.x+q.rad+6<0||q.x-q.rad-6>W;
    if(s&&(q.x<0||q.x>W)){
      const w=s.w/s.k,h=s.h/s.k,c=Math.cos(q.r),sn=Math.sin(q.r);
      const x=q.x+(s.x0+w/2-q.c[0])*c-(s.y0+h/2-q.c[1])*sn;
      out=Math.abs(x-W/2)>(W+Math.abs(c)*w+Math.abs(sn)*h)/2+1
    }
    if(outsideForSecond(q,out,dt)){recycle(q);wreck.splice(i,1)}
  }
}
function drawEnd() {
  const rec = recs[mode];
  g.save();
  g.translate(0, 46);
  const F = '"Yuji Boku","Hiragino Mincho ProN",serif',
    N = '"Hiragino Sans","Noto Sans JP",sans-serif',
    v = Math.round(cnt * out(clamp(st / 0.7, 0, 1)));
  g.textAlign = "center";
  g.lineJoin = "round";
  const txt = (a, x, y, f, c = "#16121f", w = 0) => {
    g.font = f;
    if (w) {
      c = c === "#16121f" ? "#fff" : c;
      g.strokeStyle = "#0c0b10";
      g.lineWidth = w;
      g.strokeText(a, x, y);
    }
    g.fillStyle = c;
    g.fillText(a, x, y);
  };
  txt(v + "斬", W / 2, 122, "italic 1000 70px "+N, isNew.n ? "#ffd84d" : "#16121f", 8);
  txt(
    isNew.n ? "新記録" : "最高 " + rec.n + "斬",
    W / 2,
    150,
    "800 16px " + N,
    "#16121f",
    5,
  );
  const c = [
    ["最大連斬", maxc + "", isNew.c, rec.c + ""],
    ["斬った大物", felled.length + "体", isNew.g, rec.g + "体"],
  ];
  c.forEach(([a, b, n, m], i) => {
    const x = W / 2 + (i ? 1 : -1) * 82;
    g.fillStyle = "#132539f5";
    g.beginPath();
    g.roundRect(x - 76, 164, 152, 66, 12);
    g.fill();
    txt(a, x, 183, "700 13px " + N,"#b8d5e9");
    txt(b, x, 209, "900 24px " + N, n ? "#ffcc66" : "white");
    txt(
      n ? "新記録" : "最高 " + m,
      x,
      224,
      "700 13px " + N,
      n ? "#ffcf77" : "#c6e4ff",
    );
  });
  const f = felled.slice(-4),
    w = 86;
  f.forEach((q, i) => {
    const x = W / 2 + (i - (f.length - 1) / 2) * w;
    g.drawImage(q.c, x - q.w / 2, 244 + (112 - q.h), q.w, q.h);
    txt(q.n + "太刀", x, 374, "700 13px " + N, "#16121f", 4);
  });
  g.restore();
  for (const q of wreck) draw(q);
}

function step(dt) {
  t += dt;
  st += dt;
  if(mode==="normal"||mode==="point")actions.tick(dt);
  spark = Math.max(0, spark - dt * 3.4);
  flash = Math.max(0, flash - dt * 4.5);
  bump *= Math.exp(-9 * dt);
  if (ring) ring += dt;
  moved = Math.max(0, moved - dt);
  safe99=Math.max(0,safe99-dt);
  grace = Math.max(0, grace - dt);
  if (state!=="over" && inp.on && gear.id === "beam" && !trail.length) blades.move(true, 0);
  if((state==="play"||state==="giant")&&gear.id==="shuriken")shuriken.step(dt,targets,
    (q,p)=>inside(q,...p),(q,a,b,m)=>{
      if(q.giant){giantCut(a,b);return true}
      const hit=cutPiece(q,a,b);
      if(hit&&!q.bomb)brand.hit(q.o.t,m);
      return hit
    },undefined,q=>{
      if(q.giant)return .105;
      const gap=GY-q.rad*.5-q.y,v=Math.max(0,q.vy)+F.gravity*dt;
      return gap<=v*dt+1?0:Math.min(.19,.075+.00024*gap,.8*gap/v)
    });
  if(state==="play"&&gear.id==="odachi")odachi.linger(m=>{
    for(const q of q0.slice()){
      if(q.bomb||q.arc===m.s||q.fade||q.gen>1||t-q.born<.03||m.s.seen.has(q)||!q0.includes(q))continue;
      const line=odachi.contact(m,p=>inside(q,...p),[q.x,q.y],q.rad);
      if(line&&cutPiece(q,...line)){m.s.seen.add(q);brand.hit(q.o.t,m.s)}
    }
  });
  if (state === "setsuna") duelStep(dt);
  if (state === "trial") trialStep(dt);
  if (state === "play" && combo) {
    comboT -= dt;
    if (comboT <= 0) combo = 0;
  }
  blade += ((inp.on || (state==="trial"&&mode==="point"&&X?.tip&&t-X.tip.time<.14) ? 1 : 0) - blade) * (1 - Math.exp(-24 * dt));
  const cutting = inp.on && moved > 0;
  ts +=
    ((state === "giant" ? 0 : state === "over" ? 0.25 : cutting ? F.slow : 1) -
      ts) *
    (1 - Math.exp(-14 * dt));
  dark +=
    ((state === "giant"
      ? R.phase === "boom"
        ? 0
        : 0.84
      : cutting
        ? 0.34
        : 0) -
      dark) *
    (1 - Math.exp(-(state === "giant" && R.phase === "boom" ? 20 : 9) * dt));
  for (const p of trail) p.l -= dt;
  trail = trail.filter((p) => p.l > 0);
  for (const m of marks) m.t += dt;
  marks = marks.filter((m) => m.t < 0.26);
  for (const c of cracks) c.t += dt;
  impact.step(dt);
  for (const q of shards) {
    q.age += dt;
    q.vy += 1500 * dt;
    q.x += q.vx * dt;
    q.y += q.vy * dt;
    q.r += q.w * dt;
  }
  shards = shards.filter((q) => q.y < H * 1.6);
  for (let i = 0; i < later.length; i++)
    if (later[i][0] <= t) later.splice(i--, 1)[0][1]();
  if (state === "giant") giantStep(dt);
  if (state === "over") pile(dt);
  const k = dt * ts;
  if (state === "play") {
    giantWait=Math.max(0,giantWait-dt);nextS -= k;
    if (nextS <= 0) {
      nextS = mode==="normal"?actions.spawn():wave() * Math.max(0.62, 1 - lv * 0.07);
      if (first && cnt === 0) nextS = 2.4;
    }
    if (mode!=="normal" && got >= need && !giantWait && !later.some((l) => !l[2])) giant();
  }
  for (const q of [...q0]) {
    if(q.stagger>0){q.stagger-=dt;continue}
    if(mode==="normal"&&state==="play"&&actions.move(q,k))continue;
    q.vy += F.gravity * k;
    q.x += q.vx * k;
    q.y += q.vy * k;
    if (state === "play" && !q.gen && !q.arrived && q.y + q.rad * 0.6 >= 0) {
      q.arrived = true;
      if (!q.bomb) arrivalSound(q.rad / 76);
    }
    q.r += q.w * k;
    if (q.gen > 0 && (!q.fade||q.bounce||risky(q))) {
      if ((q.x < 14 && q.vx < 0) || (q.x > W - 14 && q.vx > 0)) q.vx *= -0.5;
    }
    if (q.y + q.rad * 0.5 > GY && q.vy > 0) {
      const big = risky(q);
      if (q.a >= 9000 && !["soft","paper","snow"].includes(q.o.photo?.sound)) feedback.emit("land");
      if (big && state === "play" && !first) miss(q);
      if (state === "over") break;
      pop(q, big ? 14 : 3);
      if (!big&&q.rad>25) hit(Math.min(.55,q.rad/160));
    }
  }
  for (const f of fx) {
    f.l -= dt;
    if (f.puff) {
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.r += f.gr * dt;
      f.vx *= 1 - 2 * dt;
      f.vy *= 1 - 2 * dt;
    } else {
      f.vy += f.g * dt;
      f.x += f.vx * dt;
      f.y += f.vy * dt;
    }
  }
  fx = fx.filter((f) => f.l > 0);
  if (fx.length > 320) fx.splice(0, fx.length - 320);
}
