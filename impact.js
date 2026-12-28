"use strict";
const impact = (() => {
  const sheet = new Image();
  sheet.src = "./public/art/plume.webp";
  const bursts = [];
  function fire(x, y, p) {
    if (bursts.length >= 4) bursts.shift();
    const clouds = [],
      debris = [],
      drift = rnd(-32, 32);
    // 重い煙が横へ押し出されてから上昇する。手前の煤で炎の輪郭を隠す。
    for (let i = 0; i < (calm ? 7 : 14); i++) {
      const a = i * 2.4 + rnd(-0.5, 0.5),
        d = i === 0 ? 0 : rnd(36, 111);
      clouds.push({
        dx: Math.cos(a) * d,
        dy: Math.sin(a) * d * 0.78,
        rise: rnd(55, 122),
        spin: rnd(-0.85, 0.85),
        ang: a,
        tile: i % 4,
        delay: i < 4 ? 0 : rnd(0, 0.075),
        life: rnd(1.05, 1.65),
        r: rnd(60, 98),
        heat: rnd(0.22, 0.46),
      });
    }
    for (let i = 0; i < (calm ? 2 : 11); i++) {
      debris.push({
        dx: rnd(-625, 625),
        dy: rnd(-730, 210),
        life: rnd(0.3, 0.73),
        r: rnd(1.3, 3.5),
      });
    }
    bursts.push({ x, y, p, age: 0, clouds, debris, drift });
  }
  function step(dt) {
    for (let i = bursts.length - 1; i >= 0; i--)
      if ((bursts[i].age += dt) > 1.75) bursts.splice(i, 1);
  }
  function paint() {
    for (const { x, y, p, age, clouds, debris, drift } of bursts) {
      g.save();
      g.translate(x, y);
      const scale = p * (calm ? 0.68 : 1);
      g.scale(scale, scale);
      for (const f of debris) {
        const u = age / f.life;
        if (u >= 1) continue;
        const d = (1 - Math.exp(-age * 2.3)) / 2.3;
        g.save();
        g.translate(f.dx * d, f.dy * d + 420 * age * age);
        g.rotate(f.dx * 0.02 * age);
        g.globalAlpha = Math.min(1, (1 - u) * 3);
        g.fillStyle = u < 0.34 ? "#ffaf42" : "#271d1a";
        g.fillRect(-f.r, -f.r * 0.5, f.r * 2, f.r);
        g.restore();
      }
      if (sheet.naturalWidth)
        for (let i = 0; i < clouds.length; i++) {
          const f = clouds[i],
            a = age - f.delay,
            u = a / f.life;
          if (u < 0 || u >= 1) continue;
          const d = 1 - Math.exp(-a * 14),
            s = f.r * (0.16 + 0.74 * d + 0.55 * u),
            heat = Math.max(0, 1 - a / f.heat),
            opacity = Math.min(1, a * 22) * (1 - u * u * (3 - 2 * u));
          g.save();
          g.translate(
            f.dx * d + drift * a,
            f.dy * d - f.rise * a * (0.38 + 0.62 * u),
          );
          g.rotate(f.ang + f.spin * a);
          const draw = (row, size, alpha) => {
            if (alpha < 0.015) return;
            g.globalAlpha = alpha;
            g.drawImage(
              sheet,
              f.tile * 192,
              row * 192,
              192,
              192,
              -size,
              -size,
              2 * size,
              2 * size,
            );
          };
          draw(2, s, opacity);
          if (heat > 0) {
            draw(1, s * (0.55 + 0.44 * heat), heat * 0.93);
            draw(0, s * (0.26 + 0.62 * heat), heat ** 2);
          }
          g.restore();
        }
      if (age < 0.29) {
        const r = 56 + 135 * (1 - Math.exp(-age * 17)),
          l = g.createRadialGradient(0, 0, 0, 0, 0, r);
        l.addColorStop(0, "#fff5cb");
        l.addColorStop(0.38, "#ff892bba");
        l.addColorStop(1, "#ff410000");
        g.fillStyle = l;
        g.globalAlpha = (1 - age / 0.29) ** 2 * (calm ? 0.4 : 1);
        g.globalCompositeOperation = "lighter";
        g.fillRect(-r, -r, 2 * r, 2 * r);
      }
      g.restore();
    }
  }

  function fracture(x, y, n, R0, intro=false,view) {
    const {W,H,S,dpr,rnd,TAU,hyp,mk}=view||impactView();
    const fragments=intro?[]:shards;
    const count = 11 + n * 3,
      rays = [],
      fine = new Path2D(),
      major = new Path2D(),
      chips = new Path2D();
    const start = rnd(0, TAU);
    const radii = [0, 6, 14, 30, 60, 102, 163, 245, 367, 565, 850, 1400, 2350];
    for (let i = 0; i < count; i++) {
      let a = start + ((i + rnd(-0.29, 0.29)) * TAU) / count;
      let ray = [[x, y]],
        L = n === 3 ? hyp(W, H) * 1.25 : R0 * rnd(0.5, 1.16);
      let prev = [x, y];
      for (let j = 1; j < radii.length; j++) {
        const r = Math.min(L, radii[j] * rnd(0.84, 1.15));
        a += rnd(-0.032, 0.032);
        const pos = [x + Math.cos(a) * r, y + Math.sin(a) * r];
        const path = i % 3 ? major : fine;
        path.moveTo(...prev);
        const mid = [
          (pos[0] + prev[0]) / 2 + rnd(-0.01, 0.01) * r,
          (pos[1] + prev[1]) / 2 + rnd(-0.01, 0.01) * r,
        ];
        path.lineTo(...mid);
        path.lineTo(...pos);
        if (Math.random() < 0.6) {
          const b = a + rnd(0.28, 1) * (i % 2 ? 1 : -1);
          fine.moveTo(...mid);
          fine.lineTo(
            mid[0] + Math.cos(b) * r * 0.15,
            mid[1] + Math.sin(b) * r * 0.15,
          );
          fine.lineTo(
            mid[0] + Math.cos(b + 0.14) * r * 0.26,
            mid[1] + Math.sin(b + 0.14) * r * 0.26,
          );
        }
        ray.push(pos);
        prev = pos;
        if (r >= L) break;
      }
      rays.push(ray);
    }
    for (let i = 0; i < count; i++) {
      const A = rays[i],
        B = rays[(i + 1) % count];
      for (let j = 1; j < Math.min(A.length, B.length); j++) {
        if (Math.random() < (j < 4 ? 0.84 : 0.34)) {
          fine.moveTo(...A[j]);
          fine.lineTo(
            (A[j][0] + B[j][0]) * 0.5 + rnd(-2, 2),
            (A[j][1] + B[j][1]) * 0.5 + rnd(-2, 2),
          );
          fine.lineTo(...B[j]);
          if (j < 4 || Math.random() < 0.32) {
            chips.moveTo(...A[j]);
            chips.lineTo(...B[j]);
            chips.lineTo(...A[j - 1]);
            chips.closePath();
          }
        }
        if (n !== 3 || j < 2) continue;
        const p =
          j === 2 ? [[x, y], A[j], B[j]] : [A[j - 1], A[j], B[j], B[j - 1]];
        const c = [0, 1].map(
          (k) => p.reduce((sum, u) => sum + u[k], 0) / p.length,
        );
        if (!intro&&(c[0] < -80 || c[0] > W + 80 || c[1] < -100 || c[1] > GY + 110))
          continue;
        fragments.push({
          c,
          p,
          x: c[0],
          y: c[1],
          vx: (c[0] - x) * rnd(0.25, 1.2) + rnd(-70, 70),
          vy: rnd(-360, 36),
          r: 0,
          w: rnd(-4, 4),
          tilt: rnd(1.3, 6),
          age: 0,
        });
      }
    }
    const k = Math.min(2, dpr * S),
      surf = mk(W * k, H * k),
      b = surf.getContext("2d");
    b.scale(k, k);
    b.fillStyle = "#bbeaff27";
    b.fill(chips);
    b.lineJoin = "round";
    for (const [path, w] of [
      [major, 1.12],
      [fine, 0.56],
    ]) {
      b.translate(0.85, 1);
      b.lineWidth = w * 1.65;
      b.strokeStyle = "#020817c9";
      b.stroke(path);
      b.translate(-0.85, -1);
      const grad = b.createRadialGradient(x, y, 0, x, y, R0);
      grad.addColorStop(0, "#ffffff");
      grad.addColorStop(0.21, "#bfe5f7dc");
      grad.addColorStop(0.44, "#95cde2aa");
      grad.addColorStop(0.85, "#e4faff78");
      grad.addColorStop(1, "#bcdcf11f");
      b.lineWidth = w;
      b.strokeStyle = grad;
      b.stroke(path);
    }
    for (let i = 0; i < 64; i++) {
      const a = rnd(0, TAU),
        d = rnd(0, 1) ** 2 * 26;
      b.fillStyle = i % 3 ? "#e9ffffad" : "#7998ad";
      b.fillRect(
        x + Math.cos(a) * d,
        y + Math.sin(a) * d,
        rnd(0.4, 2.4),
        rnd(0.4, 2),
      );
    }
    if(intro)return {surf,fragments};
    cracks.push({ surf, x, y, n, R0, t: 0 });
  }
  function glass() {
    if (state !== "over")
      for (const c of cracks) {
        g.save();
        if (c.t < 0.17) {
          g.beginPath();
          g.arc(c.x, c.y, c.R0 * 1.3 * out(c.t / 0.17), 0, TAU);
          g.clip();
        }
        g.globalAlpha = 0.78 + 0.22 * Math.max(0, 1 - c.t * 3);
        g.drawImage(c.surf, 0, 0, W, H);
        g.restore();
      }
    for (const q of shards) {
      g.save();
      g.translate(q.x, q.y);
      g.rotate(q.r);
      g.scale(Math.cos(q.age * q.tilt), 1);
      g.translate(-q.c[0], -q.c[1]);
      g.beginPath();
      for (const p of q.p) g.lineTo(...p);
      g.closePath();
      g.clip();
      g.globalAlpha = clamp(1.45 - q.age, 0, 1);
      g.drawImage(bgc, Math.sin(q.r) * 14, Math.cos(q.r) * 8, W, H);
      const l = g.createLinearGradient(
        q.c[0] - 38,
        q.c[1] - 30,
        q.c[0] + 48,
        q.c[1] + 60,
      );
      l.addColorStop(0, "#72bfeb3a");
      l.addColorStop(0.5, "#d1ffff09");
      l.addColorStop(1, "#b7eeff79");
      g.fillStyle = l;
      g.fill();
      g.strokeStyle = "#b6eafe";
      g.lineWidth = 1.65;
      g.stroke();
      if (Math.sin(q.r * 4) > 0.91) {
        g.fillStyle = "#d0f5ff70";
        g.fill();
      }
      g.restore();
    }
  }
  return {
    fire,
    paint,
    step,
    fracture,
    glass,
    clear() {
      bursts.length = 0;
    },
  };
})();

function impactView(){return {W,H,S,dpr,rnd,TAU,hyp,mk}}
