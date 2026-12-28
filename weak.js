"use strict";
const weakness = (() => {
  // Each coordinate is relative to the trimmed front photograph.
  const keys = [
    [0.5, 0.315, 0.48, 0],
    [0.62, 0.86, 0, 0],
    [0.5, 0.107, 0, 0.11],
    [0.51, 0.5, 0, 0.6],
    [0.5, 0.115, 0, 0],
    [0.083, 0.72, 0, 0],
    [0.103, 0.582, -0.09, 0.12],
    [0.73, 0.623, 0, 0],
    [0.1, 0.49, 0, 0.22],
    [0.268, 0.29, 0.1, 0.075],
    [0.316, 0.704, 0, 0],
    [0.5, 0.082, 0, 0.086],
  ];
  const falseKeys = [
    [0.38, 0.72],
    [0.38, 0.84],
    [0.65, 0.36],
    [0.28, 0.4],
    [0.72, 0.185],
    [0.93, 0.72],
    [0.91, 0.59],
    [0.245, 0.629],
    [0.7, 0.6],
    [0.76, 0.29],
    [0.68, 0.69],
    [0.31, 0.45],
  ];
  function plan(q) {
    const i = q.n % 12,
      k = actions.puzzles[i],
      a = KIND[k],
      z = Math.min(
        (W * 0.82) / a[0],
        ((H - 228) * 0.82) / a[1],
        (W * 0.94) / a[1],
      );
    const w = a[0] * z,
      h = a[1] * z;
    q.o = tobj(k, w, h, ["#fff3d0", "#dea266"]);
    q.i = i;
    q.x = (W - w) / 2;
    q.y = (H - h) * 0.5 + 31;
    q.lim = Math.max(1.25, 3 - Math.max(0, q.n - 2) * 0.095);
    q.radius = Math.max(8, 24 - q.n * 1.12);
    const [x, y, dx, dy] = keys[i];
    q.weak = [q.x + x * w, q.y + y * h, dx * w * 0.5, dy * h * 0.5];
    q.fake = [q.x + falseKeys[i][0] * w, q.y + falseKeys[i][1] * h, 0, 0];
    q.creak = 0.45;
    q.pieces = [];
    q.scar = null;
    q.tip = null;
  }
  function trace(q, s, x, y) {
    const [a, b] = s.last || s.l;
    const d = hyp(x - a, y - b);
    if (d < 0.01) return;
    s.travel = (s.travel || 0) + d;
    s.last = [x, y];
    q.tip = { x, y, angle: Math.atan2(y - b, x - a), time: t };
    const [u, v, dx, dy] = q.weak;
    const f = clamp(
      ((x - u) * dx + (y - v) * dy) / (dx * dx + dy * dy || 1),
      -1,
      1,
    );
    let err = hyp(x - u - f * dx, y - v - f * dy);
    if (err < (s.error ?? Infinity)) {
      s.error = err;
      s.contact = [x, y];
    }
    if (opaque(q.o, x - q.x, y - q.y)) s.mark = [x, y];
    if (!s.axis && s.travel > 18) s.axis = [x - s.l[0], y - s.l[1]];
    if (
      s.axis &&
      s.travel > 36 &&
      (x - a) * s.axis[0] + (y - b) * s.axis[1] < -0.45 * d * hyp(...s.axis)
    ) {
      finish(q, s);
      return;
    }
    if (
      s.travel > 20 &&
      (err < 2 || (s.error < q.radius && err > q.radius + 5))
    )
      finish(q, s);
  }
  function finish(q, s) {
    if (!s || s.finished || q.phase !== "go") return;
    s.finished = true;
    q.swings++;
    const precision = clamp(1 - (s.error ?? Infinity) / q.radius, 0, 1);
    if (!precision || !(s.travel >= 14)) {
      if (s.mark) q.scar = [...s.mark, q.tip.angle];
      q.n++;
      missTrial("ここが弱点");
      return;
    }
    let speed = Math.round(300 * (1 - q.t / q.lim)),
      score = Math.round(700 * precision) + speed;
    q.total += score;
    q.bonus += speed;
    q.precision += precision;
    q.hits++;
    q.n++;
    q.note = "+" + score + "点";
    q.phase = "cut";
    q.t = 0;
    q.bits = [];
    brand.hit(q.o.t);
    pathA.record("practice");
    feedback.emit("cut", gear.id, Math.cos(q.tip.angle), Math.sin(q.tip.angle));
    sound(q.o);
    actions.noise([9, 5, 0, 4, 9, 9, 4, 9, 9, 4, 9, 0][q.i]);
    if (q.i === 2)
      actions.sprayBits({ x: W * 0.5, y: q.y + q.o.h * 0.51 }, "confetti", 85);
    fracture(q);
  }
  function timer(q) {
    if (q.t >= q.lim) {
      if (stroke?.travel >= 14) {
        q.t = q.lim;
        finish(q, stroke);
        return;
      }
      q.n++;
      missTrial("時間切れ");
      return;
    }
    if (q.t >= q.creak) {
      q.creak += 0.85;
      nz("bandpass", 860, 310, 5, 0.16, 0.18);
      osc("triangle", 210, 168, 0.14, 0.057);
    }
  }
  function fracture(q) {
    let i = q.i;
    const add = (x, y, w, h, delay = 0, spin = 0, poly = null) => {
      let cx = x + w * 0.5,
        cy = y + h * 0.5;
      q.pieces.push({
        x,
        y,
        w,
        h,
        cx,
        cy,
        delay,
        spin: spin || rnd(-3, 3),
        vx: (cx - 0.5) * (i === 0 ? 540 : 325) + rnd(-26, 26),
        vy: rnd(-190, -80),
        poly,
      });
    };
    const grid = (nx, ny) => {
      for (let y = 0; y < ny; y++)
        for (let x = 0; x < nx; x++)
          add(x / nx, y / ny, 1 / nx, 1 / ny, 0.04 * (ny - 1 - y));
    };
    switch (i) {
      case 0:
        for (let x = 0; x < 10; x++)
          add(x / 10, 0, 0.1, 1, 0.015 * Math.abs(x - 4.5), (x - 4.5) * 0.67);
        break;
      case 1:
        for (let row = 0; row < 4; row++)
          for (let x = 0; x <= row; x++)
            add((3 - row) / 8 + x / 4, row / 4, 0.25, 0.25, (3 - row) * 0.065);
        break;
      case 2:
        add(0, 0, 1, 0.2);
        add(0, 0.2, 0.5, 0.8, 0, -3);
        add(0.5, 0.2, 0.5, 0.8, 0, 3);
        break;
      case 3: {
        const ys = [0, 0.4, 0.69, 1];
        for (let j = 0; j < 3; j++)
          add(0, ys[j], 1, ys[j + 1] - ys[j], 0.05 * j, j % 2 ? -2 : 2);
        break;
      }
      case 4:
        for (let j = 0; j < 9; j++) {
          const l = (Math.PI * j) / 9,
            r = (Math.PI * (j + 1)) / 9;
          const arc = (a) => [
            0.5 - 0.78 * Math.cos(a),
            0.59 - 0.78 * Math.sin(a),
          ];
          add(j / 9, 0, 1 / 9, 0.59, 0.035 * Math.abs(j - 4), j - 3.9, [
            [0.5, 0.59],
            arc(l),
            arc(r),
          ]);
        }
        add(0, 0.59, 0.5, 0.41, 0.21, -1);
        add(0.5, 0.59, 0.5, 0.41, 0.21, 1);
        break;
      case 5: {
        const rows = [0, 0.302, 0.515, 0.724, 1];
        for (let y = 0; y < 4; y++)
          for (let j = 0; j < 9; j++)
            add(
              j / 9,
              rows[y],
              1 / 9,
              rows[y + 1] - rows[y],
              0.034 * (3 - y) + 0.012 * j,
              1.8 + rnd(-1, 1),
            );
        break;
      }
      case 6:
        for (let j = 0; j < 6; j++)
          add(j / 6, 0, 1 / 6, 1, 0.036 * j, -0.55, [
            [0.5, 0],
            [j / 6, 1],
            [(j + 1) / 6, 1],
          ]);
        add(0, 0, 0.5, 1, 0, -0.8, [
          [0, 0],
          [0.5, 0],
          [0, 1],
        ]);
        add(0.5, 0, 0.5, 1, 0.12, -0.6, [
          [0.5, 0],
          [1, 0],
          [1, 1],
        ]);
        break;
      case 7:
        for (let j = 0; j < 5; j++)
          add(j / 5, 0, 0.2, 1, 0.02 * (4 - j), (j - 2) * 1.25, [
            [0.16 + j * 0.136, 0],
            [0.16 + (j + 1) * 0.136, 0],
            [(j + 1) / 5, 1],
            [j / 5, 1],
          ]);
        break;
      case 8:
        for (let j = 0; j < 5; j++) add(j * 0.2, 0, 0.2, 1, j * 0.109, 3.5);
        break;
      case 9:
        add(0, 0, 0.22, 1, 0.28, -0.75);
        add(0.78, 0, 0.22, 1, 0.32, 0.64);
        for (let j = 0; j < 7; j++)
          add(0.22 + j * 0.08, 0, 0.08, 1, 0.034 * j, j < 4 ? 2 : -2);
        break;
      case 10:
        grid(5, 5);
        break;
      case 11:
        add(0, 0, 1, 0.18, 0, 0.75);
        for (let j = 0; j < 13; j++)
          add(
            j / 13,
            0.18,
            1 / 13,
            0.82,
            0.1 + 0.013 * Math.abs(j - 6),
            rnd(-4, 4),
          );
        break;
    }
  }
  function falling(q) {
    const { w, h, tex } = q.o;
    for (const p of q.pieces) {
      const a = Math.max(0, q.t - p.delay),
        hinge = q.i === 0 || q.i === 8,
        px = p.cx * w,
        py = (hinge ? 1 : p.cy) * h;
      const turn = hinge ? clamp(a * p.spin, -1.56, 1.56) : a * p.spin;
      const progress = hinge ? Math.max(0, a - 0.39) : a;
      g.save();
      g.translate(
        q.x + px + p.vx * progress,
        q.y + py + progress * (progress * 840 + p.vy),
      );
      g.rotate(turn);
      if (q.i === 6) g.scale(1, Math.max(0.12, 1 - 1.95 * a));
      g.translate(-px, -py);
      g.globalAlpha = clamp((1.03 - q.t) * 3, 0, 1);
      g.beginPath();
      if (p.poly) {
        for (const [x, y] of p.poly) g.lineTo(x * w, y * h);
        g.closePath();
      } else g.rect(p.x * w, p.y * h, p.w * w, p.h * h);
      g.clip();
      g.drawImage(tex[1], 0, 0, w, h);
      const f = Math.min(1, a * 9);
      g.drawImage(tex[0], f * 4, f * 3, w, h);
      g.restore();
    }
  }
  function line(pts, color, width) {
    g.beginPath();
    for (const p of pts) g.lineTo(...p);
    g.strokeStyle = color;
    g.lineWidth = width;
    g.stroke();
  }
  function clue(q, [x, y, dx, dy], lit, real) {
    g.save();
    g.translate(x, y);
    const shake =
      real && !calm
        ? 1.6 *
          Math.sin(56 * q.t) *
          Math.exp(-5 * Math.abs(q.t - q.creak + 0.85))
        : 0;
    if (q.i === 5) {
      g.fillStyle = "#82715f";
      g.fillRect(-6, -6, 12, 12);
      g.fillStyle = "#eee0c2";
      g.fillRect(-4, -3, 8, 2);
    }
    const crack = [
      [-10, -10],
      [-3, -5],
      [-6, -2],
      [0, 1],
      [-3, 5],
      [6, 10],
      [4, 13],
    ];
    g.translate(shake, 0);
    line(crack, "#fff6cf", 3.5);
    line(crack, "#281612", 1.9);
    line(
      [
        [0, 1],
        [7, -3],
        [11, -2],
      ],
      "#251510",
      1.6,
    );
    if (lit) {
      g.shadowBlur = 14;
      g.shadowColor = "#ff2b08";
      g.lineCap = "round";
      const pts = [
        [-dx, -dy],
        [dx, dy],
      ];
      line(pts, "#ff30148a", q.radius * 1.8);
      line(pts, "#fff1a6", 3);
      g.beginPath();
      g.arc(0, 0, q.radius + 2 * Math.sin(q.t * 7), 0, TAU);
      g.strokeStyle = "#ffe690";
      g.lineWidth = 2.2;
      g.stroke();
    }
    g.restore();
  }
  function draw(q) {
    lab(q.total + "点", W / 2, 85, "800 32px " + F2, "#ffe1a6", 5);
    if (q.phase === "next") return;
    const head =
      q.phase === "cut"
        ? q.note
        : actions.questions[q.i] +
          "　" +
          Math.max(0, q.lim - q.t).toFixed(1) +
          "秒";
    lab(
      q.phase === "miss"
        ? q.note === "時間切れ"
          ? "時間切れ"
          : "光った所が弱点"
        : head,
      W / 2,
      114,
      "800 17px " + F2,
      "#fff",
      4,
    );
    if (q.phase === "go") bar(1 - q.t / q.lim);
    g.save();
    feedback.view(g, S);
    if (q.phase === "cut") falling(q);
    else {
      const { w, h, tex } = q.o;
      g.save();
      g.shadowBlur = 15;
      g.shadowColor = "#0009";
      g.shadowOffsetY = 9;
      g.drawImage(tex[0], q.x, q.y, w, h);
      g.restore();
      if (q.scar) {
        const [x, y, r] = q.scar;
        g.save();
        g.translate(x, y);
        g.rotate(r);
        line(
          [
            [-31, 0],
            [-12, 1],
            [1, 0],
          ],
          "#2b1711",
          5,
        );
        line(
          [
            [-29, -1],
            [0, 0],
          ],
          "#ffe9b3",
          1.6,
        );
        g.restore();
      }
      if (q.n >= 6 && q.phase === "go") clue(q, q.fake, false, false);
      clue(q, q.weak, q.n < 3 || q.phase === "miss", true);
    }
    g.restore();
    if (q.phase === "go")
      lab(
        q.n < 3 ? "光る弱点を一太刀で" : "ひびと揺れを見抜け",
        W / 2,
        Math.min(H - 45, q.y + q.o.h + 49),
        "800 16px " + F2,
        "#fff1cf",
        4,
      );
  }
  return { plan, trace, finish, timer, draw };
})();
