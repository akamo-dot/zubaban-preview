"use strict";
/* ---------- 斬り放題：時間が止まり、巨大な物が現れる ---------- */
function giant() {
  const k = mode==="normal"?actions.giant:giantId(),
    [w0, h0] = KIND[k],
    z = Math.min((W * F.width) / w0, (H - 250) / h0),
    w = w0 * z,
    h = h0 * z,
    p = lv % 4;
  for (const q of [...q0]) pop(q, 3);
  later = later.filter((l) => l[2]);
  const o = {
    t: k,
    w,
    h,
    juice: KIND[k][3],
    hull: HULL[k](w, h),
    photo: photos.get(k),
    tex: (nextPhoto?.id === k && nextPhoto.tex) || texOf(k, w, h, p),
  };
  R = {
    giant: true,
    o,
    hull: o.hull,
    x: (W - w) / 2,
    y: Math.min(GY - h - 18, (GY + 126 - h) / 2),
    w,
    h,
    cuts: [],
    pieces: [{ p: o.hull }],
    phase: "in",
    t: 0,
    left: F.duration,
    go: false,
    glide: [],
  };
  state = "giant";
  st = 0;
  stroke = null;
  hold++;
  holdN = 0;
  if(mode==="normal"){
    say("大物出現", "時間停止　好きなだけ斬れ", .8);
    osc("sine",178,52,.52,.58);
    nz("bandpass",210,2600,1.8,.35,.35,0,true,.12);
  }else say("斬り放題", "時は止まっている", 0.75);
  boomSnd(0.5);
  flash = calm ? 0 : 0.6;

}
function giantCut(a, b) {
  const L = hyp(b[0] - a[0], b[1] - a[1]);
  if (L < 20) return;
  const dx = (b[0] - a[0]) / L,
    dy = (b[1] - a[1]) / L,
    x = a[0] - R.x,
    y = a[1] - R.y;
  let lo = 1e9,
    hi = -1e9;
  const h = R.hull;
  for (let i = 0; i < h.length; i++) {
    const p = h[i],
      q = h[(i + 1) % h.length],
      da = (p[0] - x) * -dy + (p[1] - y) * dx,
      db = (q[0] - x) * -dy + (q[1] - y) * dx;
    if (da * db <= 0 && da !== db) {
      const k = da / (da - db),
        u =
          (p[0] + (q[0] - p[0]) * k - x) * dx +
          (p[1] + (q[1] - p[1]) * k - y) * dy;
      lo = Math.min(lo, u);
      hi = Math.max(hi, u);
    }
  }
  while (lo < hi && !opaque(R.o, x + dx * lo, y + dy * lo)) lo += 1;
  while (hi > lo && !opaque(R.o, x + dx * hi, y + dy * hi)) hi -= 1;
  if (hi - lo < 30) return;
  const mn = (R.w * R.h) / 560,
    np = [];
  let c = 0;
  for (const q of R.pieces) {
    if (area(q.p) < mn * 2) {
      np.push(q);
      continue;
    }
    const [A, B] = split(q.p, x, y, -dy, dx);
    if (
      A.length > 2 &&
      B.length > 2 &&
      area(A) > mn * 0.35 &&
      area(B) > mn * 0.35
    ) {
      recycle(q);
      const left = visiblePart(R.o, A),
        right = visiblePart(R.o, B);
      if (left) np.push({ p: A });
      if (right) np.push({ p: B });
      if (left && right) c++;
    } else np.push(q);
  }
  R.pieces = np;
  R.go = true;
  R.cuts.push({ x, y, dx, dy, lo, hi, t: 0 });
  brand.hit(R.o.t, stroke);
  tally(Math.max(1,c));
  if(mix.old)sound(R.o);else materialCut(R.o.photo?.sound,380);

  feedback.emit("cut", gear.id, dx, dy);
  for (let i = 0; i < 8; i++) {
    const q = rnd(lo, hi);
    fx.push({
      x: a[0] + dx * q,
      y: a[1] + dy * q,
      vx: dx * rnd(60, 320) + rnd(-70, 70),
      vy: dy * rnd(60, 320) + rnd(-70, 70),
      g: 500,
      l: rnd(0.2, 0.45),
      r: rnd(1.5, 3.5),
      c: "#fff",
    });
  }
}
// 入力処理では描かない。各フレームで表を優先し、次に裏を準備する。
function warmPieces() {
  const until = performance.now() + 1.6;
  let count = 0;
  for (const key of ["spr", "inn"])
    for (const q of R.pieces) {
      if (q[key]) continue;
      q[key] = sprite(R.o, q.p, key === "inn", 2);
      if (++count >= 18 || performance.now() >= until) return;
    }
}
function giantStep(dt) {
  if (R.phase === "cut" || R.phase === "beat" || R.phase === "slide")
    warmPieces();
  R.t += dt;
  for (const c of R.cuts) c.t += dt;
  if (R.phase === "in" && R.t > 0.38) {
    R.phase = "cut";
    R.t = 0;
    stroke = null;
    thud(1);
  } else if (R.phase === "cut") {
    if (R.go) R.left -= dt;
    else if (R.t > 5) R.left -= dt;
    if (R.left <= 0) {
      if (stroke) flush(stroke.pts[stroke.pts.length - 1]);
      stroke = null;
      R.phase = "beat";
      R.t = 0;
      spark = 1;
      blade = 0;
      // No sheath sound between waves.

      prep();
    }
  } else if (R.phase === "beat" && R.t > F.beat) {
    R.phase = "slide";
    R.t = 0;
    scrape(0.7);

  } else if (R.phase === "slide") {
    const A = Math.min(R.w * 0.6, R.h * 0.4),
      u0 = R.t / F.slide;
    for (const q of R.bits) {
      let x = 0,
        y = 0;
      R.glide.forEach((c, i) => {
        if (!q.g[i]) return;
        const m = A * (1 - i * 0.17) * Math.max(0, u0 - i * 0.12) ** 2.3;
        x += c.dx * m;
        y += c.dy * m;
      });
      q.x = q.x0 + x + q.ox * Math.min(1, R.t * 5);
      q.y = q.y0 + y + q.oy * Math.min(1, R.t * 5);
    }
    if (u0 >= 1) {
      const n = R.pierced || R.cuts.length;
      R.phase = "boom";
      R.t = 0;
      const X = W / 2,
        Y = R.y + R.h * 0.62,
        p = clamp(0.7 + n * 0.02, 0.7, 1.3);
      boomSnd(1.15);
      flash = calm ? 0 : 0.28;
      feedback.emit("explosion");
      for (const x of [X - 90, X, X + 90]) fire(x, Y + rnd(-40, 40), 1);
      for (const q of R.bits) {
        const dx = q.x - X + rnd(-30, 30),
          dy = q.y - Y - 60,
          d = hyp(dx, dy) || 1,
          v = rnd(500, 1500) * p;
        q.vx = (dx / d) * v;
        q.vy = (dy / d) * v - rnd(150, 500);
        q.w = rnd(-7, 7);
        q.f = 0;
        q.vf = rnd(-4.5, 4.5);
        q.gz = Math.random() < 0.18 ? rnd(1.5, 4) : rnd(0, 0.6);
        q.z = 1;
      }
    }
  } else if (R.phase === "boom") {
    for (const q of R.bits) {
      q.vy += 1300 * dt;
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      q.r += q.w * dt;
      q.f = (q.f || 0) + q.vf * dt;
      q.z += q.gz * dt;
    }
    if (R.t > 1) {
      for (const q of R.pieces) recycle(q);
      R = null;
      state = "play";
      st = 0;
      lv++;
      nextPhoto = null;

      got = 0;giantWait=F.giantInterval;
      need = Math.min(F.ceiling, F.first + lv * F.increment);
      if (life < 3) {
        life++;
        cracks.pop();
      }
      nextS = mode==="normal"?.85:.1;
      hold++;
    }
  }
}
function thumb() {
  const z = Math.min(76 / R.w, 104 / R.h),
    k = S * dpr,
    c = mk((R.w * z + 8) * k, (R.h * z + 8) * k),
    b = c.getContext("2d");
  b.scale(k, k);
  b.translate(4, 4);
  b.drawImage(R.o.tex[0], 0, 0, R.w * z, R.h * z);
  if (R.holes) {
    b.save();
    b.scale(z, z);
    holes(b, R);
    b.restore();
  }
  b.strokeStyle = "#fff";
  b.lineWidth = 1;
  b.lineCap = "round";
  for (const c of R.cuts) {
    b.beginPath();
    b.moveTo((c.x + c.dx * c.lo) * z, (c.y + c.dy * c.lo) * z);
    b.lineTo((c.x + c.dx * c.hi) * z, (c.y + c.dy * c.hi) * z);
    b.stroke();
  }
  felled.push({
    c,
    w: R.w * z + 8,
    h: R.h * z + 8,
    n: R.pierced || R.cuts.length,
  });
}
function prep() {
  thumb();
  const mx = R.w / 2,
    my = R.h / 2;
  R.bits = R.pieces.map((piece) => {
    const { p } = piece;
    const c = cen(p);
    let ox = 0,
      oy = 0;
    for (const k of R.cuts) {
      const s = Math.sign((c[0] - k.x) * -k.dy + (c[1] - k.y) * k.dx);
      ox -= k.dy * s * 2;
      oy += k.dx * s * 2;
    }
    const m = hyp(ox, oy),
      f = m > 7 ? 7 / m : 1;
    if (R.holes) piece.holes = R.holes;
    return Object.assign(piece, {
      p,
      c,
      x0: R.x + c[0],
      y0: R.y + c[1],
      x: R.x + c[0],
      y: R.y + c[1],
      ox: ox * f,
      oy: oy * f,
      r: 0,
      z: 1,
    });
  });
  const C = R.cuts
    .map((c) => {
      const v = c.dy < 0 ? -1 : 1,
        dx = c.dx * v,
        dy = c.dy * v;
      return {
        x: c.x,
        y: c.y,
        dx,
        dy,
        sc:
          c.hi -
          c.lo -
          Math.abs((mx - c.x) * -dy + (my - c.y) * dx) * 1.4 -
          Math.abs(dy - 0.62) * R.w * 0.7,
      };
    })
    .sort((a, b) => b.sc - a.sc);
  for (const c of C)
    if (
      R.glide.length < F.glides &&
      R.glide.every(
        (o) =>
          Math.abs(o.dx * c.dy - o.dy * c.dx) > 0.3 ||
          Math.abs((c.x - o.x) * -o.dy + (c.y - o.y) * o.dx) > R.h * 0.16,
      )
    )
      R.glide.push(c);
  for (const q of R.bits)
    q.g = R.glide.map(
      (c) =>
        ((q.c[0] - c.x) * -c.dy + (q.c[1] - c.y) * c.dx) *
          (c.dx >= 0 ? 1 : -1) <
        0,
    );
}
