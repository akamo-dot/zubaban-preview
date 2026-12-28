"use strict";

// ハの字の両端と判定に同じ一次式を使う。進入方向は問わない。
function guideWidth(q, along) {
  return q.hw * (1 + (q.flare * along) / q.reach);
}
function inGuide(q, x, y) {
  const ax = x - q.cx,
    ay = y - q.cy;
  const along = ax * q.dx + ay * q.dy;
  return Math.abs(ay * q.dx - ax * q.dy) / guideWidth(q, along);
}
function drawGuide(q) {
  const L = q.reach,
    left = guideWidth(q, -L),
    right = guideWidth(q, L);
  g.save();
  g.translate(q.x + q.cx, q.y + q.cy);
  g.rotate(Math.atan2(q.dy, q.dx));
  g.beginPath();
  g.moveTo(-L, -left);
  g.lineTo(L, -right);
  g.lineTo(L, right);
  g.lineTo(-L, left);
  g.closePath();
  const tint = g.createLinearGradient(-L, 0, L, 0);
  tint.addColorStop(0, "#67edff52");
  tint.addColorStop(0.5, "#d6fbff40");
  tint.addColorStop(1, "#67edff52");
  g.fillStyle = tint;
  g.fill();
  g.beginPath();
  for (const v of [-1, 1]) {
    g.moveTo(-L, v * left);
    g.lineTo(L, v * right);
  }
  g.lineCap = "round";
  g.strokeStyle = "#021721bf";
  g.lineWidth = 4.5;
  g.stroke();
  g.strokeStyle = "#c6fbff";
  g.lineWidth = 2;
  g.stroke();
  g.beginPath();
  g.moveTo(-L, 0);
  g.lineTo(L, 0);
  g.strokeStyle = "#342203c0";
  g.lineWidth = 3.5;
  g.stroke();
  g.strokeStyle = "#ffe177";
  g.lineWidth = 1.7;
  g.stroke();
  for (const side of [-1, 1]) {
    g.fillStyle = "#ffdc5a";
    g.strokeStyle = "#362414";
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(side * (L - 13), 0);
    g.lineTo(side * (L + 2), -6);
    g.lineTo(side * (L + 2), 6);
    g.closePath();
    g.fill();
    g.stroke();
  }
  g.restore();
}
function ready() {
  mix.setPhase("wait");
  const [w, base] = KIND.maki,h=Math.min(base*1.4,GY-34-180),
    o = {
      photo: photos.get("maki"),
      t: "maki",
      w,
      h,
      juice: KIND.maki[3],
      hull: HULL.maki(w, h),
      tex: texOf("maki", w, h, 0),
    };
  Z = {
    o,
    x: (W - w) / 2,
    y: GY - h - 34,
    phase: "wait",
    t: 0,
    wait: rnd(1.9, 4.8),
    shown: 0,
    ms: 0,
    in: null,
    bits: null,
    beat: 0.4,
  };
  duelMat.setupDuel(W, H, S, dpr, Z.x, Z.y, w, h,base);
  document.body.classList.add("draw102");say("構え","",1.1);
}
function foul() {
  pathA.record("trials",1,0);guide129.result("setsuna",true);mix.end(false,true);ledger.end(false);playStats.finish(true);
  Z.phase = "foul";
  Z.t = 0;
  nz("lowpass", 500, 80, 1, 0.3, 0.9, 0, false, 0.003, true);

  say("早い！", "合図の前に触れた");
  brand.show();
  $("end").hidden = false;
  $("send").hidden = true;arcade.win(true,"早い！");
}
/* 斬る動き。合図の前に巻藁へ入ったら、お手つき */
function duel(x, y, ts0) {
  const q = Z,
    X = x - q.x,
    Y = y - q.y,
    now = X > 0 && X < q.o.w && Y > 0 && Y < q.o.h;
  if(q.phase==="wait"||(q.phase==="go"&&!q.shown)){foul();return}
  if(q.phase!=="go") {
    q.last = [x, y];
    return;
  }
  if (gear.id === "knife" && now) {
    q.ms = Math.max(1, Math.round(ts0 - q.shown));
    q.phase = "cut";ledger.next();ledger.cut();playStats.cut();
    q.t = 0;
    prick(q, x, y, x - (q.last?.[0] ?? x), y - (q.last?.[1] ?? y));
    say("", "");
    return;
  }
  const l = q.last || [x, y];
  if (now && !q.in) q.in = l;
  const c = crossed(q.in || l, [x, y]);
  q.last = [x, y];
  if (!now && c) {
    q.ms = Math.max(1, Math.round(ts0 - q.shown));
    slice(q.in || l, [x, y]);
  }
}
function crossed(a, b) {
  const q = Z,
    L = hyp(b[0] - a[0], b[1] - a[1]);
  if (L < 10) return false;
  const n = Math.ceil(L / 6);
  let k = 0;
  for (let i = 0; i <= n; i++) {
    const X = a[0] + ((b[0] - a[0]) * i) / n - q.x,
      Y = a[1] + ((b[1] - a[1]) * i) / n - q.y;
    if (X > 0 && X < q.o.w && Y > 0 && Y < q.o.h) k++;
  }
  return (k * L) / n > 24;
}
function slice(a, b) {
  if (!duelMat.cutDuel(a, b)) {
    Z.in = null;
    return;
  }
  Z.phase = "cut";ledger.next();ledger.cut();playStats.cut();
  Z.t = 0;
  stroke = null;
  say("", "");
}
function duelStep(dt) {
  const q = Z;
  q.t += dt;
  if (q.phase === "wait") {
    q.beat -= dt;
    if (mix.old&&q.beat <= 0) {
      q.beat = 0.92;
      osc("sine", 62, 40, 0.16, 0.5);
      osc("sine", 56, 38, 0.15, 0.35, 0.2);
    }
    if (q.t >= q.wait) {
      q.phase = "go";mix.setPhase("");
      q.t = 0;
      say("", "");
    }
  } else if (q.phase === "go" && q.t > 4) {
    q.phase = "foul";pathA.record("trials",1,0);guide129.result("setsuna",true);mix.end(false,true);ledger.end(false);playStats.finish(true);
    nz("lowpass",500,80,1,.3,.9,0,false,.003,true);say("遅い！", "もう一度");
    brand.show();
    $("end").hidden = false;
    $("send").hidden = true;arcade.win(true,"時間切れ");
  } else if (q.phase === "cut") {
    duelMat.duelStep(dt);
    if (q.t > 1.5 && !q.done) {
      q.done = true;
      q.best = !ranks.setsuna.length || q.ms < ranks.setsuna[0].v;
      brand.hit("maki");pathA.record("practice");
      pathA.record("trials",1,0);ending(q.ms);
    }
  }
}
function drawDuel() {
  const q = Z,
    F = 'px "Yuji Boku","Hiragino Mincho ProN",serif';
  duelMat.drawDuel(g);
  holes(g, q);
  g.textAlign = "center";
  g.lineJoin = "round";
  if (q.phase === "go") {
    if (!calm && q.t < 0.1) {
      g.fillStyle = "rgba(232,38,42," + (1 - q.t * 10) * 0.75 + ")";
      g.fillRect(-60, -60, W + 120, H + 120);
    }
    g.font = Math.min(78,W*.19,q.y*.39) + F;
    g.strokeStyle = "#0c0b10";
    g.lineWidth = 20;
    g.strokeText(
      gear.id === "knife" ? "突け！" : "斬れ！",
      W / 2 + W * 0.05,
      Math.min(q.y-25,180),
    );
    g.fillStyle = "#fff";
    g.fillText(
      gear.id === "knife" ? "突け！" : "斬れ！",
      W / 2 + W * 0.05,
      Math.min(q.y-25,180),
    );
    if (!q.shown) {
      q.shown = performance.now();
      if (!recording("cue")) {
        nz("bandpass", 2100, 1900, 9, 0.07, 2.4, 0, true, 0.001);
        nz("bandpass", 3900, 3600, 7, 0.04, 1.4, 0, false, 0.001);
        nz("lowpass", 900, 120, 1, 0.09, 1, 0, false, 0.001, true);
      }

    }
  }
  if (q.phase === "cut" && q.t > 0.05) {
    g.font = "54" + F;
    g.strokeStyle = "#0c0b10";
    g.lineWidth = 14;
    const a = (q.ms / 1000).toFixed(3) + "秒";
    g.strokeText(a, W / 2, Math.min(q.y-50,156));
    g.fillStyle = q.done && q.best ? "#ffd84d" : "#fff";
    g.fillText(a, W / 2, Math.min(q.y-50,156));
    if (q.done) {
      g.font = '700 16px "Hiragino Sans","Noto Sans JP",sans-serif';
      g.lineWidth = 5;
      const b = ranks.setsuna[0],
        m = q.best ? "最速" : "最速 " + fmt("setsuna", b.v);
      g.strokeText(m, W / 2, Math.min(q.y-20,184));
      g.fillText(m, W / 2, Math.min(q.y-20,184));
    }
  }
}
/* ---------- 技の三番勝負：千枚斬り・指定斬り・急所斬り ---------- */
const F1 = 'px "Yuji Boku","Hiragino Mincho ProN",serif',
  F2 = '"Hiragino Sans","Noto Sans JP",sans-serif';
const lab = (a, x, y, f, c = "#fff", w = 6) => {
  g.font = f;
  g.textAlign = "center";
  g.lineJoin = "round";
  if (w) {
    g.strokeStyle = "#0c0b10";
    g.lineWidth = w;
    g.strokeText(a, x, y);
  }
  g.fillStyle = c;
  g.fillText(a, x, y);
};
function tobj(k, w, h, juice, p = 0) {
  return {
    photo: photos.get(k),
    t: k,
    w,
    h,
    juice,
    hull: HULL[k](w, h),
    tex: texOf(k, w, h, p),
    a: 1,
  };
}
/* 直線と輪郭の交点 */
function ends(h, x, y, dx, dy) {
  let lo = 1e9,
    hi = -1e9;
  for (let i = 0; i < h.length; i++) {
    const p = h[i],
      q = h[(i + 1) % h.length],
      a = (p[0] - x) * -dy + (p[1] - y) * dx,
      b = (q[0] - x) * -dy + (q[1] - y) * dx;
    if (a * b <= 0 && a !== b) {
      const k = a / (a - b),
        u =
          (p[0] + (q[0] - p[0]) * k - x) * dx +
          (p[1] + (q[1] - p[1]) * k - y) * dy;
      lo = Math.min(lo, u);
      hi = Math.max(hi, u);
    }
  }
  return hi > lo ? [lo, hi] : null;
}
function chop(o, x, y, lines, inn) {
  let l = [o.hull];
  for (const c of lines) {
    const n = [];
    for (const p of l) {
      const [A, B] = split(p, c.x, c.y, -c.dy, c.dx);
      if (A.length > 2 && area(A) > 3) n.push(A);
      if (B.length > 2 && area(B) > 3) n.push(B);
    }
    l = n;
  }
  return l
    .filter((p) => visiblePart(o, p))
    .map((p) => {
      const c = cen(p);
      return {
        o,
        p,
        c,
        x: x + c[0],
        y: y + c[1],
        r: 0,
        z: 1,
        vx: 0,
        vy: 0,
        w: 0,
        spr: sprite(o, p, inn, true),
      };
    });
}
// Shared catalogue, loaded only when entering a trial.
const trialExtras=[
  ["kasa","から傘おばけ","hoops","paper"],["oniLamp","化けちょうちん","hoops","paper"],
  ["tubspirit","化け桶","oakIn","wood"],["soulmirror","化け鏡","hoops","glass"],
  ["ronin","落ち武者","coil","metal"],["ricepot","炊飯器","cooked","metal"],
  ["redbag","ランドセル","pagesIn","cloth"],["bell","ベル","coil","metal"],
  ["copier","コピー機","rollers","metal"],["meteor","隕石","geode","stone"],
  ["spacehat","宇宙ヘルメット","engine","metal"],["saucer","円盤","engine","metal"]
];
const trialPool=["cabbage","apple","melon","pumpkin","clock","earth","neko","daruma","cake","onion","camera","burger","tv","alien","rock","bread","dragon","pine","futomaki",...trialExtras.map(x=>"dash_"+x[0])];
let trialChoice="",lastTarget="";
function pickTrial(exclude,loaded=false){
  const options=trialPool.filter(k=>k!==exclude&&(!loaded||photos.has(k)));
  return options[Math.floor(Math.random()*options.length)]||(exclude==="cabbage"?"apple":"cabbage");
}
function registerTrials(){
  for(const [key,name,cut,sound] of trialExtras){
    const id="dash_"+key;
    photoCatalog.set(id,{id,name,out:"../city/"+key+".webp",in:"../city/"+cut+".webp",w:320,h:320,sound,juice:["#ffce80","#fff6cf"]});
  }
}
function switchTrial(){
  const box=$("targetList");
  box.replaceChildren();
  for(const k of ["",...trialPool]){
    const b=document.createElement("button"),item=photoCatalog.get(k);
    if(k){
      const img=new Image();img.src="./public/"+item.out;img.alt="";img.loading="lazy";
      b.append(img);b.classList.toggle("selected",k===lastTarget);
    }
    b.append(item?.name||"おまかせ");
    b.onclick=()=>{$("targetDialog").close();launch(mode,k||pickTrial(lastTarget))};
    box.append(b);
  }
  $("targetDialog").showModal();
  box.scrollTop=0;
}
function showCritical(q){
  if(!q.bolt||q.t>.27)return;
  const u=q.t/.27;
  g.save();g.translate(q.x+q.cx,q.y+q.cy);g.rotate(Math.atan2(q.dy,q.dx));
  g.globalAlpha=(1-u)**1.6;
  g.shadowColor="#36baff";g.shadowBlur=16;
  g.lineJoin="round";
  for(const [width,color] of [[12,"#309aff60"],[5,"#78ecff"],[2.2,"#ffffff"]]){
    g.strokeStyle=color;g.lineWidth=width;
    g.stroke(q.bolt);
  }
  g.restore();
}
function criticalPath(){
  const path=new Path2D();
  path.moveTo(-W,0);
  for(let x=-W;x<W;x+=18){
    const y=rnd(-13,13);
    path.lineTo(x,y);
    if(Math.random()<.22){
      const h=rnd(-86,86);
      path.lineTo(x+17,y+h*.53);path.lineTo(x+11,y+h*.48);
      path.lineTo(x+39,y+h);path.moveTo(x,y);
    }
  }
  return path;
}
const SEN_SECONDS = 7.5;
function trial() {
  life = 1;
  if (mode === "sen") {
    arrivalSound();
    const id=lastTarget="cabbage", a=KIND[id][0]/KIND[id][1];
    const d=Math.min(W*.80,H*.46*a);
    const o=tobj(id,d,d/a,photos.get(id).juice);
    X = {
      o,
      x: (W - d) / 2,
      y: H * 0.5 - o.h / 2,
      lines: [],
      left: SEN_SECONDS,
      fouls: 0,
      phase: "cut",
      t: 0,
      go: false,
      bad: null,
    };
    $("senActions").hidden = false;
  } else {
    X = {firstTarget:trialChoice, n: 0, phase: "next", t: 0.3, good: 0 };
    if(mode==="point"){life=3;Object.assign(X,{total:0,bonus:0,hits:0,swings:0,precision:0})}
  }
}
function nextTarget() {
  arrivalSound();
  if(mode==="point")say("","");
  const q = X;
  for (const b of q.bits || []) recycle(b);
  q.t = 0;
  if(mode==="point")q.note="";
  q.phase = "go";
  q.holes = null;
  q.bits = null;
  q.hit = null;
  stroke = null;
  if (mode === "spot") {
    const k=lastTarget=q.firstTarget||pickTrial(lastTarget,true),
      j=photos.get(k).juice,
      a = KIND[k][0] / KIND[k][1],
      s = Math.min(W * 0.66, H * 0.38),
      w = a > 1 ? s : s * a,
      h = a > 1 ? s / a : s;
    q.o = tobj(k, w, h, j, q.n % 4);q.firstTarget=null;q.bolt=null;
    q.x = (W - w) / 2;
    q.y = H * 0.5 - h / 2;
    q.hw = 5.5 + 51.5 * 0.89 ** q.n;
    q.flare = (q.n % 2 ? -1 : 1) * (0.06 + 0.2 * 0.84 ** q.n);
    const m = Math.min(1.15, 0.37 + q.n * 0.085),
      b = (Math.random() < 0.5 ? -1 : 1) * rnd(0.12, m);
    q.dx = Math.cos(b);
    q.dy = Math.sin(b);
    const e = rnd(-0.13, 0.13) * Math.min(w, h);
    q.cx = w / 2 - q.dy * e;
    q.cy = h / 2 + q.dx * e;
    q.reach =
      14 +
      Math.max(
        ...q.o.hull.map(([x, y]) =>
          Math.abs((x - q.cx) * q.dx + (y - q.cy) * q.dy),
        ),
      );
    q.lim = Math.max(1.7, 4.2 - q.n * 0.12);
  } else {
    weakness.plan(q);
  }
}
function missTrial(m) {
  const q = X;
  q.phase = "miss";
  q.t = 0;
  life--;
  clangT();

  stroke = null;
  q.over = life <= 0;
  if(mode==="point")q.note=m;
  else say(m, "", 0.8);
}
function clangT() {
  if (recording("miss")) return;
  nz("lowpass", 620, 70, 1, 0.32, 1, 0, false, 0.002, true);
  nz("bandpass", 2400, 1500, 3, 0.09, 0.6, 0, false, 0.001);
}
function hitTrial(best) {
  const q = X;
  brand.hit(q.o.t);
  q.n++;pathA.record("practice");
  q.phase = "cut";
  q.t = 0;
  stroke = null;
  flash = calm ? 0 : best ? 0.6 : 0.3;

  if (best) {
    if(!calm&&!flair.reduce&&mode==="spot")q.bolt=criticalPath();
    q.good++;
    life = Math.min(3, life + 1);
    say("会心", "失敗を1回ゆるす", 0.75);
    ring = 0.001;
    rx = W / 2;
    ry = H * 0.5;
    if(mix.old)boomSnd(.35);else osc("sine",216,79,.18,.52);
  }
  spark = 1;
  if(mix.old)click();
}
/* 千枚斬り：一度でも交わる、または重なる線は「二度切り」 */
function senCut(a,b){if(gear.id==="claw")for(const [x,y] of clawLines(a,b,8))singleSenCut(x,y);else singleSenCut(a,b)}
function singleSenCut(a, b) {
  const q = X,
    L = hyp(b[0] - a[0], b[1] - a[1]);
  if (L < 20) return;
  let dx = (b[0] - a[0]) / L,
    dy = (b[1] - a[1]) / L;
  if (dy < 0) {
    dx = -dx;
    dy = -dy;
  }
  const x = a[0] - q.x,
    y = a[1] - q.y,
    e = ends(q.o.hull, x, y, dx, dy);
  if (!e || L < (e[1] - e[0]) * 0.6) return;
  q.go = true;
  const n = { x, y, dx, dy, lo: e[0], hi: e[1], t: 0 },
    P = [
      [x + dx * e[0], y + dy * e[0]],
      [x + dx * e[1], y + dy * e[1]],
    ];
  for (const o of q.lines) {
    const s = P.map((p) => (p[0] - o.x) * -o.dy + (p[1] - o.y) * o.dx);
    if (s[0] * s[1] <= 0 || Math.min(Math.abs(s[0]), Math.abs(s[1])) < 0.7) {
      q.fouls++;
      q.bad = n;
      clangT();

      say("二度切り", "10点引き", 0.6);
      return;
    }
  }
  brand.hit(q.o.t);
  q.lines.push(n);ledger.next();ledger.cut();playStats.cut();pathA.record("practice");
  if(mix.old)edgeSound(gear.id);
  else{
    const even=mix.chop();
    recording("edge",1.19,.31);
    osc("triangle",even?491:397,162,.069,even?.48:.36,.002);
    nz("bandpass",1150,410,2.4,.056,.94,.006,false,.001)
  }
  kind = 0;
  if (mix.old&&!recording("chop")) {
    nz(
      "bandpass",
      rnd(2600, 4200),
      1300,
      0.9,
      0.075,
      0.55,
      0,
      false,
      0.003,
      true,
    );
    nz(
      "bandpass",
      rnd(900, 1500),
      500,
      1.2,
      0.05,
      0.5,
      0.02,
      false,
      0.002,
      true,
    );
    nz(
      "lowpass",
      rnd(420, 560),
      110,
      1.4,
      0.075,
      1.1,
      0.045,
      false,
      0.002,
      true,
    );
  }
  feedback.emit("cut", gear.id, b[0]-a[0], b[1]-a[1]);
  for (let i = 0; i < 5; i++) {
    const k = rnd(e[0], e[1]);
    fx.push({
      x: q.x + x + dx * k,
      y: q.y + y + dy * k,
      vx: rnd(-120, 120),
      vy: rnd(-160, 20),
      g: 700,
      l: rnd(0.2, 0.5),
      r: rnd(1, 3),
      c: q.o.juice[i % 2],
    });
  }
}
function senEnd() {
  $("senActions").hidden = true;
  const q = X,
    l = q.lines,
    n = l.length,
    D = q.o.w;
  q.phase = "beat";
  q.t = 0;
  stroke = null;
  spark = 1;

  const m = n
      ? Math.atan2(
          l.reduce((a, c) => a + c.dy, 0),
          l.reduce((a, c) => a + c.dx, 0),
        )
      : Math.PI / 2,
    nx = Math.sin(m),
    ny = -Math.cos(m),
    R0 = ends(q.o.hull, D / 2, q.o.h / 2, nx, ny) || [-D / 2, D / 2];
  const at = l
      .map((c) => {
        const k =
          ((c.x - D / 2) * -c.dy + (c.y - q.o.h / 2) * c.dx) /
          (nx * -c.dy + ny * c.dx);
        return k;
      })
      .sort((a, b) => a - b),
    e = [R0[0], ...at, R0[1]],
    th = e.slice(1).map((v, i) => v - e[i]),
    avg = (R0[1] - R0[0]) / (n + 1),
    sd = Math.sqrt(th.reduce((a, v) => a + (v - avg) ** 2, 0) / th.length),
    as = n
      ? Math.sqrt(
          l.reduce((a, c) => a + (Math.atan2(c.dy, c.dx) - m) ** 2, 0) / n,
        ) * 57.3
      : 99;
  q.mm = 200 / (n + 1);
  q.s =
    n < 3
      ? [0, 0, 0]
      : ((k) => [
          40 * k,
          40 * clamp(1.15 - sd / avg, 0, 1) * (0.3 + 0.7 * k),
          20 * clamp(1.1 - as / 9, 0, 1) * (0.3 + 0.7 * k),
        ])(clamp((20 - q.mm) / 16.5, 0, 1)).map(Math.round);
  q.total = Math.max(0, q.s[0] + q.s[1] + q.s[2] - q.fouls * 10);
  q.previous = bestCuts;
  q.newBest = n > bestCuts;
  if (q.newBest) {
    bestCuts = n;
    try {
      previewLocal.setItem(senRecordKey, n);
    } catch {}
  }
}
function trialMove(x, y) {
  const q = X;
  if (!q) return;
  if(mode==="point"&&q.phase==="cut"&&q.tip&&stroke?.finished){
    const dx=x-q.tip.x,dy=y-q.tip.y;
    if(hyp(dx,dy)>1)q.tip={x,y,angle:Math.atan2(dy,dx),time:t};
    return
  }
  if (!stroke) {
    stroke = { l: [x, y], in: null };

  }
  const L = stroke.l,
    d = hyp(x - L[0], y - L[1]),
    n = Math.max(1, Math.ceil(d / 4));
  for (let i = 1; i <= n && stroke; i++)
    trialPt(L[0] + ((x - L[0]) * i) / n, L[1] + ((y - L[1]) * i) / n);
  if(mode==="point"&&stroke?.finished&&q.tip){q.tip.x=x;q.tip.y=y}
  if (stroke) stroke.l = [x, y];
}
function trialPt(x, y) {
  const q = X,
    s = stroke;
  if (mode === "sen") {
    if (q.phase !== "cut") return;
    const now = inP(q.o.hull, x - q.x, y - q.y);
    if (now && !s.in) s.in = [x, y];
    else if (!now && s.in) {
      const a = s.in;
      s.in = null;
      senCut(a, [x, y]);
    }
    return;
  }
  if (q.phase !== "go") return;
  if (mode === "spot") {
    const now = inP(q.o.hull, x - q.x, y - q.y);
    if (now && !s.in) s.in = [x, y];
    else if (!now && s.in) {
      const a = s.in,
        L = hyp(x - a[0], y - a[1]);
      s.in = null;
      if (L < 26) return;
      const dx = (x - a[0]) / L,
        dy = (y - a[1]) / L,
        ax = a[0] - q.x,
        ay = a[1] - q.y,
        e = ends(q.o.hull, ax, ay, dx, dy);
      if (!e) return;
      const f = e.map((k) => inGuide(q, ax + dx * k, ay + dy * k)),
        w = Math.max(...f);
      marks.push({
        x: (a[0] + x) / 2,
        y: (a[1] + y) / 2,
        dx,
        dy,
        l: L * 0.5 + 60,
        t: 0,
      });
      kind = soft(q.o) ? 0 : 1;
      if (w <= 1) {
        practiceHit("katana",q.o.photo?.sound);targetImpact(q.o);ledger.next();ledger.cut();playStats.cut();
        if(!mix.old)nz("bandpass",3900-2990*w,2370-1940*w,2+8*(1-w),.19,.76,.023);
        const c = { x: ax, y: ay, dx, dy };
        q.bits = chop(q.o, q.x, q.y, [c], false);
        for (const b of q.bits) {
          const v = (b.c[0] - ax) * -dy + (b.c[1] - ay) * dx > 0 ? 1 : -1;
          b.vx = -dy * v * 170;
          b.vy = dx * v * 170 - 60;
          b.w = v * 0.9;
        }
        feedback.emit("cut", gear.id, dx, dy);
        spray(a, [x, y]);
        hitTrial(w <= 0.24);
      } else missTrial("はずれ");
    }
    return;
  }
  weakness.trace(q,s,x,y);
}
function spray(a, b) {
  for (let i = 0; i < 26; i++) {
    const k = Math.random();
    fx.push({
      x: a[0] + (b[0] - a[0]) * k,
      y: a[1] + (b[1] - a[1]) * k,
      vx: rnd(-260, 260),
      vy: rnd(-320, 40),
      g: 800,
      l: rnd(0.3, 0.8),
      r: rnd(1.5, 4.5),
      c: X.o.juice[i % 2],
    });
  }
}
const soft = (o) => ["apple", "melon", "alien"].includes(o.t);
function trialUp(){if(mode==="point"&&X?.phase==="go")weakness.finish(X,stroke)}
function closeTrial(v) {
  if(["sen","spot","setsuna"].includes(mode))pathA.record("trials",1,0);
  say("", "");
  X.done = true;
  X.score = v;
  X.place = v > 0 ? placeOf(mode, v) : 0;
  ending(v);
  if(mode==="sen"||mode==="spot"){
    $("retryGear").hidden=true;
    $("retryTarget").hidden=true;
    $("again").textContent="もう一回ズバる";
    $("em").textContent="ホーム";
  }
}
function trialStep(dt) {
  const q = X;
  q.t += dt;
  if (mode === "sen") {
    for (const c of q.lines) c.t += dt;
    if (q.phase === "cut") {
      if (q.go || q.t > 5) q.left -= dt;
      if (q.left < 1e-8) senEnd();
    } else if (q.phase === "beat" && q.t > 0.5) {
      q.phase = "spread";
      q.t = 0;
      scrape(0.5);
    } else if (q.phase === "spread" && q.t >= 2 && !q.done)
      closeTrial(q.total);
    return;
  }
  if (q.phase === "next") {
    q.t -= dt * 2;
    if (q.t <= 0) nextTarget();
  } else if (q.phase === "go") {
    if(mode==="point")weakness.timer(q);
    if (mode==="spot"&&q.t >= q.lim) missTrial("時間切れ");
  } else if (q.phase === "cut") {
    for (const b of q.bits) {
      b.vy += 900 * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.r += b.w * dt;
    }
    if (q.t > (mode==="point"?1.05:.62) && (mode!=="point"||!inp.on)) nextTarget();
  } else if (q.phase === "miss" && q.t > (mode==="point"?1.18:.7) && !q.done) {
    if (q.over) closeTrial(mode==="point"?q.total:q.n);
    else nextTarget();
  }
}
function bar(k) {
  const w = W - 56;
  g.fillStyle = "#ffffff40";
  g.fillRect(28, 124, w, 8);
  g.fillStyle = k < 0.25 ? "#ff3b3b" : "#ffd84d";
  g.fillRect(28, 124, w * clamp(k, 0, 1), 8);
}
// 盛りつけの量には、二度切りを除いた有効な線だけを使う。
const senBoard=new Image(),senPlate = new Image(),
  senRecordKey = "kirihodai-v1-sen-cuts";
let bestCuts = 0;
try {
  bestCuts = Number(previewLocal.getItem(senRecordKey)) || 0;
} catch {}
function preparePlate() {if(!senBoard.src)senBoard.src="./public/art/board.webp";
  if (!senPlate.src) senPlate.src = "./public/art/sen_plate.webp";
}
function serveCabbage(q,context,finished=false) {
  const g=context;
  const n = q.lines.length,
    u = finished?1:clamp(q.t / 2, 0, 1),
    progress = 1 - (1 - u) ** 2;
  const cx = finished?200:W / 2,
    top = 205,
    bottom = H - (vh < 510 ? 163 : 230) / S;
  const radius = finished?194:Math.min(W * 0.46, 204, Math.max(97, (bottom - top) / 1.59));
  const portion = n
    ? Math.min(1,0.14 + (0.86 * Math.log1p(n / 4)) / Math.log1p(140 / 4))
    : 0;
  const width = radius * 2,
    pile = width * 0.89 * portion * Math.sqrt(progress);
  const base = finished?245:top + Math.max(0, bottom - top) * 0.54 + pile * 0.21;
  const ready = senPlate.naturalWidth > 0;
  const sprite = (start, h, x, y, w) =>
    g.drawImage(
      senPlate,
      0,
      (start / 1254) * senPlate.height,
      senPlate.width,
      (h / 1254) * senPlate.height,
      x,
      y,
      w,
      (w * h) / 1254,
    );
  g.save();
  // 皿の縁と影
  g.translate(cx, base + 16 * (1 - progress));
  g.fillStyle = "#0008";
  g.beginPath();
  g.ellipse(0, width * 0.11, radius * 0.88, width * 0.056, 0, 0, Math.PI * 2);
  g.fill();
  if (ready) sprite(924, 330, -radius, -width * 0.114, width);
  else {
    g.beginPath();
    g.ellipse(0, 0, radius, radius * 0.23, 0, 0, Math.PI * 2);
    g.fillStyle = "#fff";
    g.fill();
  }
  if(pile>0){
    const shadow = g.createRadialGradient(0, 0, 0, 0, 0, pile * 0.61);
    shadow.addColorStop(0, "#323500ad");
    shadow.addColorStop(1, "#47401200");
    g.save();
    g.scale(1, 0.21);
    g.fillStyle = shadow;
    g.fillRect(-pile, -pile, 2 * pile, 2 * pile);
    g.restore();
    if (ready) {
      // 小さな山も白い皿の上に広がるよう同じ素材を重ねる。
      const offset = width * 0.105 * Math.sqrt(progress) * (1 - portion);
      for (const sign of [-1, 1]) {
        const w = pile * 0.72;
        g.save();
        g.scale(sign, 1);
        sprite(0, 915, offset - w * 0.35, -w * 0.665, w);
        g.restore();
      }
      sprite(0, 915, -pile / 2, -pile * 0.675, pile);
    }
    if (!calm && u < 1) {
      g.lineCap = "round";
      for (let i = 0; i < Math.min(110, n * 5); i++) {
        const z = (u - ((i * 0.618) % 1) * 0.63) / 0.37;
        if (z < 0 || z >= 1) continue;
        const x = Math.sin(i * 13.73) * pile * 0.42;
        const y = -pile * 0.54 + Math.abs(x) * 0.9 - 132 * (1 - z * z);
        g.save();
        g.translate(x, y);
        g.rotate(i * 1.3 + z * 5);
        g.strokeStyle = ["#ccdf79", "#f9ffd1", "#a4cb57", "#f7f4ad"][i % 4];
        g.lineWidth = 1.3 + (i % 3) * 0.38;
        g.beginPath();
        g.moveTo(-11, 0);
        g.bezierCurveTo(-4, -7, 2, 6, 11, 1);
        g.stroke();
        g.restore();
      }
    }
  }
  g.restore();
  if(finished)return;
  const count = Math.round(n * progress);
  lab(count + "回", cx - 83, 109, "800 45px " + F2, "#fff5df", 6);
  lab("盛り付け中", cx + 83, 109, "800 24px " + F2, "#ffd55d", 6);
  lab(
    (q.newBest ? "自己新記録　" : "自己ベスト ") +
      Math.max(count, q.previous) +
      "回",
    cx,
    143,
    "700 17px " + F2,
    q.newBest ? "#ffe094" : "#fff",
    5,
  );
  lab(
    "薄さ " +
      q.s[0] +
      "/40　均一 " +
      q.s[1] +
      "/40　まっすぐ " +
      q.s[2] +
      "/20",
    cx,
    170,
    "700 13px " + F2,
    "#fff",
    4,
  );
  lab(
    "平均 " +
      q.mm.toFixed(1) +
      "ミリ" +
      (q.fouls ? "　重複 " + q.fouls + "回 −" + q.fouls * 10 + "点" : ""),
    cx,
    192,
    "700 13px " + F2,
    q.fouls ? "#ffb399" : "#f8efce",
    4,
  );
}
function drawTrial() {
  const q = X;
  if (mode === "sen") {
    if (q.phase === "cut" || q.phase === "beat") {
      g.save();
      feedback.view(g, S);
      if(senBoard.naturalWidth){
      const tw=Math.min(W-18,q.o.w*1.42),th=tw*.704;
      g.save();g.shadowBlur=14;g.shadowColor="#090708a6";g.shadowOffsetY=10;
      g.drawImage(senBoard,0,senBoard.height*.299,senBoard.width,senBoard.height*.401,(W-tw)/2,q.y+q.o.h*.57-th/2,tw,th);
      g.restore();
      }else{
      g.fillStyle = "#8a5c30";
      g.beginPath();
      g.roundRect(14, q.y + q.o.h * 0.16, W - 28, q.o.h * 0.92, 16);
      g.fill();
      g.fillStyle = "#b07c44";
      g.beginPath();
      g.roundRect(14, q.y + q.o.h * 0.13, W - 28, q.o.h * 0.92, 16);
      g.fill();
      }g.save();g.shadowBlur=12;g.shadowOffsetY=8;g.shadowColor="#30100999";g.drawImage(q.o.tex[0], q.x, q.y, q.o.w, q.o.h);g.restore();
      if (q.holes) {
        g.save();
        g.translate(q.x, q.y);
        holes(g, q, q.o.hull);
        g.restore();
      }
      for (const c of q.lines) {
        const x = q.x + c.x,
          y = q.y + c.y,
          k = 1 - clamp(c.t / 0.25, 0, 1);
        beam(
          x + c.dx * c.lo,
          y + c.dy * c.lo,
          x + c.dx * c.hi,
          y + c.dy * c.hi,
          0.8 + 3 * k,
          "#fff",
        );
      }
      if (q.bad && q.phase === "cut") {
        const c = q.bad;
        q.bad.t += 1 / 60;
        if (c.t < 0.6)
          beam(
            q.x + c.x + c.dx * c.lo,
            q.y + c.y + c.dy * c.lo,
            q.x + c.x + c.dx * c.hi,
            q.y + c.y + c.dy * c.hi,
            3,
            "#ff3b3b",
          );
      }
      g.restore();
      if (q.phase === "cut") {
        bar(q.left / SEN_SECONDS);
        lab(
          (Math.ceil(q.left * 10) / 10).toFixed(1) + "秒",
          66,
          102,
          "20" + F1,
        );
        lab(q.lines.length + "回", W / 2, 104, "44" + F1);
      }
    } else {
      if(!q.done)serveCabbage(q,g);
    }
    return;
  }
  if (q.done) {
    if(mode==="point"){
      lab(q.total+"点",W/2,H*.29,"900 "+Math.min(69,W/(String(q.total).length+1))+"px "+F2,"#ffdc81",8);
      lab("正確さ "+(q.total-q.bonus)+"点　速さボーナス +"+q.bonus+"点",W/2,H*.29+76,"700 15px "+F2,"#f3d8ab");
      lab(q.swings+"太刀　"+q.hits+"個　命中時の精度 "+Math.round(100*q.precision/(q.hits||1))+"%",W/2,H*.29+38,"700 17px "+F2);
      return
    }
    lab(
      q.n + UNIT[mode],
      W / 2,
      H * 0.3,
      "84" + F1,
      q.place === 1 && q.n ? "#ffd84d" : "#fff",
      12,
    );
    lab("会心 " + q.good + "回", W / 2, H * 0.3 + 36, "700 17px " + F2);
    return;
  }
  if(state==="trial"&&!document.body.classList.contains("triumph"))showLife(life);
  if(mode==="point")return weakness.draw(q);
  else if (q.phase !== "next") lab(q.n + UNIT[mode], W / 2, 104, "800 37px " + F2);
  if (q.phase === "go" || q.phase === "miss") {
    g.save();
    feedback.view(g, S);
    g.drawImage(q.o.tex[0], q.x, q.y, q.o.w, q.o.h);
    if (q.holes) {
      g.save();
      g.translate(q.x, q.y);
      holes(g, q, q.o.hull);
      g.restore();
    }
    if (mode === "spot") drawGuide(q);
    g.restore();
    if (mode==="spot"&&q.phase === "go") bar(1 - q.t / q.lim);
  } else if (q.phase === "cut") {
    g.save();
    feedback.view(g, S);
    for (const b of q.bits) draw(b);
    showCritical(q);
    g.restore();
  }
}
function bombHit(q) {
  if (grace > 0||safe99>0) return;
  grace = 0.7;
  q0.splice(q0.indexOf(q), 1);
  recycle(q);
  life--;
  crack(clamp(q.x, W * 0.2, W * 0.8), q.y);
  combo = 0;
  if(life>0)boomSnd(0.8);
  flash = calm ? 0 : 0.18;
  feedback.emit("explosion");
  fire(q.x, q.y, 1);
  for (const o of q0)
    if (!o.bomb && !risky(o)) {
      const e = hyp(o.x - q.x, o.y - q.y) || 1;
      o.vx += ((o.x - q.x) / e) * 260;
      o.vy += ((o.y - q.y) / e) * 220;
    }
  stroke = null;
  if (life <= 0) finish();
  else say("", "ドクロは斬るな", 1.1);
}
