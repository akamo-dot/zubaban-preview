"use strict";
function paintSpecial(id, b, grad) {
  const path = (d, col, edge) => {
    const p = new Path2D(d);
    b.fillStyle = col;
    b.fill(p);
    if (edge) {
      b.strokeStyle = edge;
      b.lineWidth = 1.6;
      b.stroke(p);
    }
  };
  const handle = grad(
    0,
    -11,
    0,
    11,
    "#392038",
    "#ffbd2e",
    "#ffef7a",
    "#f89909",
    "#a4430a",
  );
  if (id==="fire"){
    path("M0 -10H97V10H0Z",grad(0,-10,0,10,"#1c1617","#8f4423","#170e0d"));
    for(let i=2;i<92;i+=12)path("M"+i+" 0l6 -8 6 8 -6 8Z","#f78627");
    path("M94 -32L113 -19 107 0 115 19 94 32 89 0Z",handle);
    path("M106 -12 Q260 -7 342 -26 Q327 7 275 9 L106 13Z",grad(0,-14,0,13,"#ffd086","#46130c","#190f16","#f44605","#ffec7a"));
    path("M110 10L186 3 180 7 247 0 239 5 316 -6Q285 9 110 10","#ffd36b");
    return;
  }
  if (id === "piko") {
    path("M9 -9H258V9H9Q-6 0 9 -9", handle);
    for (let x = 8; x < 86; x += 8) {
      b.fillStyle = "#dc4221";
      b.fillRect(x, -10, 3, 20);
    }
    b.translate(244, 0);
    b.scale(1.27, 1);
    for (let y = -57; y <= 50; y += 14) {
      b.fillStyle = grad(
        -48,
        0,
        48,
        0,
        "#7c1018",
        "#fb352e",
        "#ffb59c",
        "#ff4430",
        "#da0d2d",
        "#770935",
      );
      b.beginPath();
      b.roundRect(-47, y, 94, 15, 6);
      b.fill();
      b.strokeStyle = "#990d23";
      b.stroke();
    }
    b.fillStyle = "#ffc32c";
    b.beginPath();
    b.arc(0, 0, 20, 0, 7);
    b.fill();
    star(b, 0, 0, 17, "#ff321f");
  } else {
    path(
      "M0 -9L100 -11V11L0 9Z",
      grad(0, -12, 0, 12, "#356f99", "#102536", "#5ca7c4", "#0c1428"),
      "#9be7ff",
    );
    for (let i = 4; i < 94; i += 12)
      path("M" + i + " 0l6 -8 6 8 -6 8Z", "#8ee7ff");
    path(
      "M99 -15L163 -24 190 -17 265 -26 342 -4 308 10 98 17Z",
      grad(0, -25, 0, 18, "#ffffff", "#83dfff", "#276a9f", "#b4efff", "#fff"),
      "#cefbff",
    );
    path(
      "M106 15L163 -23 150 13 193 -16 245 11 267 -24 340 -4 219 5Z",
      "#e5ffffaa",
    );
    path("M97 -42L120 -21 111 0 122 22 98 42 85 0Z", "#4389af", "#daffff");
    path("M97 -42L108 -2 98 42 90 -3Z", "white");
  }
}
function star(g, x, y, r, color) {
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5 - 1.57,
      s = i % 2 ? r * 0.48 : r;
    g.lineTo(x + s * Math.cos(a), y + s * Math.sin(a));
  }
  g.closePath();
  g.fillStyle = color;
  g.strokeStyle = "#9f3314";
  g.lineWidth = 1.6;
  g.stroke();
  g.fill();
}
// 試し斬りの追加武器。音・印・解放・跡を一か所で定義する。
function squeak(v = 1) {
  osc("sine", 640, 1430, 0.047, 0.24 * v);
  osc("triangle", 1320, 505, 0.075, 0.14 * v, 0.032);
  nz("bandpass", 2350, 1100, 3, 0.043, 0.21 * v);
}
function dentSound(depth) {
  const f = 340 - 232 * depth;
  osc("sine", f * 1.55, f * 0.42, 0.15 + depth * 0.13, 0.34 + depth * 0.36);
  nz("lowpass", 1300, 85, 1, 0.108, 0.55 + depth * 0.45);
  if (depth > 0.5) osc("triangle", 168, 48, 0.2, 0.22);
}
function crystal() {
  nz("bandpass", 8100, 2650, 5, 0.19, 0.84);
  nz("highpass", 9200, 2100, 1, 0.115, 0.26);
  nz("bandpass", 4480, 3780, 30, 0.24, 0.42);
}
function crackle(power = 1) {
  const f = rnd(1300, 5600);
  nz("bandpass", f, f * 0.42, 3, 0.044, 0.9 * power);
  nz("highpass", 4000, 1100, 0.6, 0.03, 0.26 * power, 0.015);
}
function shatterSound() {
  nz("highpass", 1550, 8100, 0.8, 0.67, 0.69);
  nz("lowpass", 2200, 95, 0.9, 0.26, 1.02);
  for (let i = 0; i < 24; i++) {
    const f = rnd(2050, 9800);
    nz(
      "bandpass",
      f,
      f * rnd(0.58, 0.94),
      rnd(6, 22),
      rnd(0.1, 0.43),
      0.61,
      rnd(0, 0.26),
    );
  }
}
const specialWeapons = {
  piko: {
    touch: () => nz("lowpass", 720, 150, 1, 0.06, 0.26),
    hit: squeak,
    trace: stars,
    release: hammerStep,
    remains: showDents,
    spacing: 16,
    lift: squeak,
    mark: hammerMark,
  },
  fire: {
    touch:()=>nz("lowpass",650,135,.8,.22,.76),
    hit:()=>nz("bandpass",3400,220,1,.21,.85),
    trace:elementalTrace,release:fireStep,remains:showIce,spacing:6,mark:iceMark,
  },
  ice: {
    touch: crystal,
    hit: () => {
      nz("highpass", 7200, 1400, 0.7, 0.18, 0.28);
      nz("bandpass", 9600, 3100, 8, 0.205, 0.79);
    },
    trace: elementalTrace,
    release: iceStep,
    remains: showIce,
    spacing: 6,
    mark: iceMark,
  },
};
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
function attachSpecial(base, host) {
  const cv = $("mat"),
    g = cv.getContext("2d");
  let s,
    mode = host.effect,
    ken = host.ken;
  function setup() {
    s = null;
    const spec = specialWeapons[mode];
    if (!spec) return;
    const world = base.surface();
    world.mesh = mode === "piko";
    s = {
      ...world,
      note: () => host.noteSwing(),
      mode,
      spec,
      ken,
      layers: world.parts.map((q) => captureLayer(world, q)),
      hits: [],
      lines: [],
      time: 0,
      age: 0,
      phase: "idle",
      pointer: null,
      count: 0,
      lastSound: -9,
      done: 0,
      shards: [],

      spark: [],
    };
    $("read").textContent = ken
      ? "なぞって離す"
      : mode === "piko"
        ? "なぞって叩く"
        : mode==="fire"?"なぞって燃やす":"なぞって凍らせる";
  }
  function phase(name) {
    s.phase = name;
    s.age = 0;
  }
  function sample(e) {
    if (s.full) return;
    const [x, y] = canvasPoint(cv, e, s.scale),
      prev = s.last || [x, y],
      dx = x - prev[0],
      dy = y - prev[1],
      d = hyp(dx, dy);
    if (s.last && d < s.spec.spacing) return;
    const n = Math.max(1, Math.floor(d / s.spec.spacing));
    for (let i = 1; i <= n; i++) {
      const X = prev[0] + (dx * i) / n,
        Y = prev[1] + (dy * i) / n,
        o = layerAt(s, X, Y);
      if (o)
        s.spec.mark(s, {
          o,
          x: X,
          y: Y,
          dx: d ? dx / d : 0,
          dy: d ? dy / d : 1,
        });
      else s.pen = null;
    }
    s.last = [x, y];
  }
  function end() {
    if (!s || s.phase !== "charge") return;
    s.pointer = null;
    s.full = false;
    if (s.count)
      $("read").textContent = s.count + (s.mode === "piko" ? " 打" : " 太刀");
    else $("read").textContent = "なぞって離す";
    s.last = null;
    s.pen = null;
    if (!s.hits.length || (!s.ken && s.mode === "piko" && !base.loot)) {
      phase("idle");
      return;
    }
    if (base.loot && !s.ken && s.mode==="piko") s.done=s.hits.length;
    if (s.ken) {
      s.spec.lift?.();
      feedback.emit("lift", s.mode);
      phase("beat");
    } else phase("release");
  }
  function bind(type, fn) {
    cv.addEventListener(
      type,
      (e) => {
        if (!s) return;
        e.stopImmediatePropagation();
        e.preventDefault();
        fn(e);
      },
      { capture: true, signal: host.signal },
    );
  }
  bind("pointerdown", (e) => {
    if(s.phase==="rest" && base.loot && base.state.parts.length) setup();
    if (s.phase !== "idle") return;
    audio();
    s.pointer = e.pointerId;
    cv.setPointerCapture(e.pointerId);
    s.last = null;
    s.hits = [];
    s.done = 0;
    s.lines = [];
    s.pen = null;
    s.lastSound = -1;
    host.beginSwing();
    s.spec.touch();
    if (s.ken) feedback.emit("touch", s.mode);
    phase("charge");
    sample(e);
  });
  bind("pointermove", (e) => {
    if (s.pointer !== e.pointerId) return;
    const list = e.getCoalescedEvents?.();
    if (list?.length) for (const q of list) sample(q);
    else sample(e);
  });
  bind("pointerup", (e) => {
    if (e.pointerId === s.pointer) {
      sample(e);
      end();
    }
  });
  bind("pointercancel", (e) => {
    if (e.pointerId === s.pointer) end();
  });
  bind("lostpointercapture", (e) => {
    if (e.pointerId === s.pointer) end();
  });
  function step(dt) {
    if (!s) return base.step(dt);
    s.time += dt;
    if (s.phase !== "rest") s.age += dt;
    if (s.phase === "charge" && s.ken && s.age >= 3 && !s.full) {
      s.full = true;
      $("read").textContent = "指を離す";
    }
    if (s.phase === "beat" && s.age >= 0.45) {
      s.age -= 0.45;
      s.phase = "release";
      feedback.emit("release", s.mode);
    }
    if (s.phase === "release" || s.phase === "fall") s.spec.release(s, dt);
    if(base.loot && (s.phase==="fall" || s.phase==="rest")){
      if(!s.opened){s.opened=true;base.loot.release(s.hits, s.shards.length || s.layers.length)}
      base.step(dt);
    }
    if (s.mode === "piko")
      for (const o of s.layers) o.kick = Math.max(0, o.kick - dt);
  }
  function render() {
    if (!s) return base.render();
    if (s.restDrawn && !base.loot) return;
    if (s.phase === "rest") s.restDrawn = true;
    g.setTransform(s.scale, 0, 0, s.scale, 0, 0);
    g.save();
    g.save();
    feedback.view(g, s.S);
    s.paintBase(g);
    s.spec.remains(s, g);
    if (s.opened) base.loot.paint(g);
    g.restore();
    if (
      s.ken &&
      (s.phase === "beat" || s.phase === "charge" || s.phase === "release")
    ) {
      const dim =
        s.phase === "charge"
          ? Math.min(1, s.age * 10)
          : s.phase === "beat"
            ? 1
            : Math.max(0, 1 - s.age * 3);
      g.fillStyle = "rgba(0,0,0," + dim * 0.46 + ")";
      g.fillRect(0, 0, s.W, s.H);
    }
    s.spec.trace(s, g);
    if (s.ken && s.phase === "charge") {
      g.fillStyle = "#ffffff40";
      g.fillRect(s.W / 2 - 65, 62, 130, 3);
      g.fillStyle = s.mode === "piko" ? "#ffd446" : "#acffff";
      g.fillRect(s.W / 2 - 65, 62, 130 * Math.max(0, 1 - s.age / 3), 3);
    }
    g.restore();
  }
  setup();
  return {
    step,
    render,
    reset() {
      base.reset();
      setup();
    },
    resize() {
      const w = cv.width,
        h = cv.height;
      base.resize();
      if (w !== cv.width || h !== cv.height) setup();
    },
    interrupt() {
      if (s) end();
      else base.interrupt();
    },
    cancel() {
      s = null;
      base.cancel();
    },
    get locked() {
      return s ? !["idle", "rest"].includes(s.phase) : base.locked;
    },
    switchBlade(v) {
      if (v === mode && s) return;
      if (s && s.count) base.reset();
      mode = v;
      if (specialWeapons[v]) {
        blades.stop();
        setup();
        s.spec.touch();
      } else {
        s = null;
        base.switchBlade(v);
      }
    },
    ken(v) {
      ken = v;
      base.ken(v);
      if (s) {
        s.ken = v;
        $("read").textContent = v
          ? "なぞって離す"
          : s.count + (mode === "piko" ? " 打" : " 太刀");
      }
    },
    get state() {
      return s
        ? { ...base.state, sword: mode, count: s.count, special: s }
        : base.state;
    },
  };
}

// 6単位の格子に逆変位と陰影を蓄積。動いた領域だけ元の絵から再サンプルする。
function pushMesh(o, h) {
  const { k, c, g, b } = o,
    w = c.width,
    height = c.height,
    cell = Math.round(6 * k),
    cols = Math.ceil(w / cell) + 1,
    rows = Math.ceil(height / cell) + 1;
  if (!o.mesh) {
    o.mesh = new Float32Array(cols * rows * 3);
  }
  const roll = o.kind === "roll",
    board = o.kind === "board",
    rad = roll ? 69 : board ? 55 : 42;
  const X = (h.x - o.x) * k,
    Y = (h.y - o.y) * k,
    R = rad * k;
  const x0 = Math.max(0, Math.floor((X - R) / cell)),
    x1 = Math.min(cols - 1, Math.ceil((X + R) / cell)),
    y0 = Math.max(0, Math.floor((Y - R) / cell)),
    y1 = Math.min(rows - 1, Math.ceil((Y + R) / cell));
  const m = o.mesh,
    src = o.source,
    dst = o.alpha;
  const nx = roll
    ? Math.abs(h.dx) < 0.28
      ? h.x < b.l + b.w * 0.5
        ? 0.78
        : -0.78
      : h.dx
    : h.dx * 0.55;
  const ny = board ? 1 : roll ? h.dy * 0.46 : h.dy * 0.6 + 0.5;
  const limit = (roll ? 42 : board ? 18 : 19) * k;
  for (let j = y0; j <= y1; j++)
    for (let i = x0; i <= x1; i++) {
      const a = (i * cell - X) / R,
        v = (j * cell - Y) / R,
        z = a * a + v * v;
      if (z > 1) continue;
      const p = 3 * (j * cols + i),
        weight = (1 - z) ** 2,
        dot = a * nx + v * ny;
      const strength = weight * k * (roll ? 21 : board ? 12 : 16);
      m[p] = clamp(m[p] - strength * (nx + 0.31 * a), -limit, limit);
      m[p + 1] = clamp(
        m[p + 1] - strength * (ny + (roll ? 0.74 : 0.56) * v),
        -limit,
        limit,
      );
      m[p + 2] = clamp(
        m[p + 2] + weight * (1.38 * dot - 0.34 + v * 0.19),
        -0.74,
        0.57,
      );
    }
  const stride = cols * 3;
  for (let y = y0 * cell; y < Math.min(height, y1 * cell); y++) {
    const j = Math.floor(y / cell),
      v = y / cell - j;
    for (let i = x0; i < x1; i++) {
      const p = j * stride + i * 3;
      let dx = m[p] * (1 - v) + m[p + stride] * v,
        dy = m[p + 1] * (1 - v) + m[p + stride + 1] * v,
        l = m[p + 2] * (1 - v) + m[p + stride + 2] * v;
      const du = (m[p + 3] * (1 - v) + m[p + stride + 3] * v - dx) / cell,
        dv = (m[p + 4] * (1 - v) + m[p + stride + 4] * v - dy) / cell,
        dl = (m[p + 5] * (1 - v) + m[p + stride + 5] * v - l) / cell;
      const end = Math.min(w, (i + 1) * cell);
      for (let x = i * cell; x < end; x++, dx += du, dy += dv, l += dl) {
        const xx = Math.round(x + dx),
          yy = Math.round(y + dy),
          a = (y * w + x) * 4,
          f = (yy * w + xx) * 4;
        if (xx < 0 || xx >= w || yy < 0 || yy >= height) {
          dst[a + 3] = 0;
          continue;
        }
        dst[a + 3] = src[f + 3];
        if (!dst[a + 3]) continue;
        dst[a] = src[f] * (1 + l);
        dst[a + 1] = src[f + 1] * (1 + l);
        dst[a + 2] = src[f + 2] * (1 + l);
      }
    }
  }
  g.putImageData(
    o.pixels,
    0,
    0,
    x0 * cell,
    y0 * cell,
    (x1 - x0) * cell,
    (y1 - y0) * cell,
  );
  if (o.kind === "monitor") {
    if (!o.cracks) o.cracks = new Path2D();
    const path = o.cracks;
    if (o.energy < 7)
      for (let j = 0; j < 7; j++) {
        const a = j * 0.897 + rnd(-0.3, 0.3);
        path.moveTo(h.x, h.y);
        for (let d = 4; d < rnd(28, 68); d += 7)
          path.lineTo(
            h.x + Math.cos(a) * d + rnd(-3, 3),
            h.y + Math.sin(a) * d + rnd(-2, 2),
          );
      }
    g.save();
    g.globalCompositeOperation = "source-atop";
    g.strokeStyle = "#152635";
    g.lineWidth = 2;
    g.stroke(path);
    g.strokeStyle = "#e4faff";
    g.lineWidth = 0.78;
    g.stroke(path);
    g.restore();
  }
}
function hammerMark(s, h) {
  if (s.hits.length >= 144 && s.ken) return;
  feedback.emit("cut", s.mode, h.dx, h.dy);
  if (!s.ken) s.hits.length = 0;
  s.hits.push(h);
  s.count++;
  if (s.time - s.lastSound > 0.042) {
    s.spec.hit(0.86);
    s.lastSound = s.time;
  }
  if (!s.ken) {
    dent(s, h);
    s.done++;
  }
  $("read").textContent = s.count + " 打";
}
function dent(s, h) {
  if(s.ken) feedback.emit("dent", s.mode, 0, 0, s.done / Math.max(1,s.hits.length));
  const o = h.o;
  o.energy++;
  o.kick = 0.24;
  o.axis = h.dx || 0.65;
  pushMesh(o, h);
  if (!s.lastBump || s.time - s.lastBump > 0.033) {
    dentSound(
      Math.min(
        1,
        0.065 * o.energy + (0.83 * s.done) / Math.max(4, s.hits.length - 1),
      ),
    );
    s.lastBump = s.time;
  }
  if ((o.kind === "pc" || o.kind === "monitor") && s.spark.length < 6 && !calm)
    for (let i = 0; i < 2; i++)
      s.spark.push({
        x: h.x,
        y: h.y,
        u: rnd(-96, 96),
        v: rnd(-145, -62),
        t: s.time,
      });
  s.note();
}
function stars(s, g) {
  if (!s.ken) return;
  for (let i = s.done; i < s.hits.length; i++) {
    const h = s.hits[i];
    star(g, h.x, h.y, 8.6, "#ffe34b");
    star(g, h.x, h.y, 3.5, "#fffdf4");
  }
}
function hammerStep(s, dt) {
  if (s.phase === "release") {
    const n = s.hits.length,
      span = Math.min(1.12, 0.19 * (n - 1));
    while (
      s.done < n &&
      s.age >= span * (1 - (1 - s.done / Math.max(1, n - 1)) ** 2)
    ) {
      dent(s, s.hits[s.done++]);
    }
    if (s.done === n && s.age >= span + 0.11) {
      s.phase = "fall";
      s.age = 0;
      $("read").textContent = s.count + " 打";
      if (s.desk) {
        const { Bodies, Body, Engine, Composite } = Matter;
        s.engine = Engine.create({ enableSleeping: true });
        const add = (o) => Composite.add(s.engine.world, o);
        add(
          Bodies.rectangle(s.W / 2, s.floor + 30, s.W * 2, 60, {
            isStatic: true,
          }),
        );
        Matter.Events.on(s.engine, "collisionStart", ({pairs}) => {
          for (const pair of pairs) feedback.contact(pair, s.floor);
        });
        for (const x of [-25, s.W + 25])
          add(Bodies.rectangle(x, s.H / 2, 50, s.H * 2, { isStatic: true }));
        for (const o of s.layers) {
          const b = o.b;
          o.cx = b.l + b.w / 2;
          o.cy = b.t + b.h / 2;
          o.body = Bodies.rectangle(
            o.cx,
            o.cy,
            Math.max(3, b.w * 0.92),
            Math.max(4, b.h * (o.kind === "drawer" ? 0.58 : 0.83)),
            { friction: 0.55, restitution: 0.19 },
          );
          o.body.heavy = !["pillow","papers","pudding"].includes(o.kind);
          add(o.body);
          Body.setVelocity(o.body, {
            x:
              o.kind === "leg"
                ? 3.3
                : o.kind === "drawer"
                  ? -3
                  : rnd(-1.55, 1.55),
            y: rnd(-2, 1),
          });
          Body.setAngularVelocity(
            o.body,
            o.kind === "board"
              ? 0.06
              : o.kind === "leg"
                ? 0.19
                : rnd(-0.11, 0.11),
          );
        }
      }
    }
  } else {
    if (s.engine) {
      const n = Math.max(1, Math.ceil(dt * 60));
      for (let i = 0; i < n; i++)
        Matter.Engine.update(s.engine, (1000 * dt) / n);
    }
    if (s.age >= (s.desk ? 0.32 : 0.62) && !s.landed) {
      s.landed = true;
      thud(1);
      if (!s.desk) feedback.emit("land");
    }
    if (s.age > (s.desk ? 2.3 : 1.05)) {
      s.phase = "rest";
      s.engine = null;
    }
  }
}
function showDents(s, g) {
  for (const o of s.layers) {
    g.save();
    if (o.body) {
      const { position: p, angle: a } = o.body;
      g.translate(p.x, p.y);
      g.rotate(a);
      g.scale(1, o.kind === "drawer" ? 0.62 : 1);
      g.translate(-o.cx, -o.cy);
    } else if (!s.desk && ["fall", "rest"].includes(s.phase)) {
      const b = o.b,
        sign = o.axis < 0 ? -1 : 1;
      const t = Math.min(1, s.age / 0.62),
        bounce =
          s.age > 0.62
            ? Math.abs(Math.sin((s.age - 0.62) * 14)) *
              Math.max(0, 1 - (s.age - 0.62) * 3)
            : 0;
      const angle = t * t * Math.PI * 0.5 - bounce * 0.065,
        wide = Math.min(1, (s.W - 60) / b.h);
      g.translate(
        s.W / 2 - sign * Math.sin(angle) * ((b.h * wide) / 2 - 2),
        s.floor - b.w * 0.53 * Math.sin(angle) - bounce * 10,
      );
      g.rotate(sign * angle);
      g.scale(1, 1 - (1 - wide) * Math.sin(angle));
      g.translate(-(b.l + b.w / 2), -b.b);
    }
    if (o.kick > 0 && !calm)
      g.translate(
        o.axis * o.kick * 23 * Math.sin(46 * o.kick),
        o.kick * 8 * Math.cos(o.kick * 55),
      );
    paintLayer(g, o);
    g.restore();
  }
  s.spark = s.spark.filter((f) => s.time - f.t < 0.24);
  g.fillStyle = "#ffd876";
  for (const f of s.spark) {
    const t = s.time - f.t;
    g.fillRect(f.x + f.u * t, f.y + f.v * t + 450 * t * t, 2, 2);
  }
}

function iceMark(s, h) {
  if (!s.pen) {
    if (s.lines.length >= (s.desk ? 70 : 44)) return;
    feedback.emit("cut", s.mode, h.dx, h.dy);
    s.pen = [h];
    s.lines.push(s.pen);
    s.count++;
    if (s.time - s.lastSound > 0.065) {
      s.spec.hit();
      s.lastSound = s.time;
    }
    $("read").textContent = s.count + " 太刀";
  } else {
    const a = s.pen.at(-1),
      b = s.pen.at(-2);
    if (b && (a.x - b.x) * (h.x - a.x) + (a.y - b.y) * (h.y - a.y) < 0) {
      s.pen = null;
      iceMark(s, h);
      return;
    }
    if (s.pen.length < 120) s.pen.push(h);
  }
  if (s.hits.length < 500) s.hits.push(h);
}
const materials = {};
for (const name of ["carbon","glacier","flame","vapor","rime","splinter","front","tongue","freeze","blaze","reedIce","reedFire"]) {
  const im = new Image();
  im.onload = () => {
    if (!["flame","vapor","front","tongue"].includes(name)) { materials[name]=im; return; }
    const c=mk(384,384), b=c.getContext("2d");
    b.drawImage(im,0,0,384,384);
    b.globalCompositeOperation="destination-in";
    for(const grad of [b.createLinearGradient(0,0,384,0),b.createLinearGradient(0,0,0,384)]){
      for(const [t,a] of [[0,0],[.16,1],[name==="flame"?.66:.83,1],[1,0]]) grad.addColorStop(t,"rgba(0,0,0,"+a+")");
      b.fillStyle=grad;b.fillRect(0,0,384,384);
    }
    materials[name]=c;
  };
  im.src="./public/art/"+name+".webp";
}
function elementalTrace(s,g){
  if (s.phase==="idle" || s.phase==="rest") return;
  const hot=s.mode==="fire",fall=s.phase==="fall",t=s.time;
  g.save();
  g.globalCompositeOperation="screen";
  if(!fall){
    g.beginPath();
    for(const line of s.lines){
      g.moveTo(line[0].x,line[0].y);
      for(const p of line)g.lineTo(p.x,p.y);
    }
    for(const [width,color] of [[13,hot?"#ff34002c":"#39bcff2a"],[4,hot?"#ff5400b0":"#30ccffab"],[1.35,hot?"#fff395":"#efffff"]]){
      g.lineWidth=width;g.strokeStyle=color;g.stroke();
    }
    if(!hot){
      const v=g.createLinearGradient(0,0,s.W,0);
      for(const a of [0,.11,.89,1])v.addColorStop(a,a===0||a===1?"#b3e2ff52":"#b3e2ff00");
      g.fillStyle=v;g.fillRect(0,0,s.W,s.H);
    }
  }
  const haze=materials.vapor,fire=materials.flame;
  if(!hot && haze){
    const time=s.phase==="release"&&s.age>=.6?t-s.age+.6:t;
    for(let i=0;i<5;i++){
      g.globalAlpha=fall?.42*clamp((2.5-s.age)*1.8,0,1):.16;
      g.drawImage(haze,s.W*(i/5-.2)+23*Math.sin(i+time),fall?s.floor-96+i*6:s.H*.22+(time*40+i*129)%(s.H*.55),205,fall?125:168)
    }
  }
  if(hot && (fall||s.phase==="release")){
    const fade=fall?Math.max(0,1-s.age*1.2):Math.min(1,s.age*5);
    const b=s.bounds;
    if(!b)return g.restore();
    const radiance=g.createRadialGradient(s.W/2,b.t+b.h*.34,0,s.W/2,b.t+b.h*.34,265);
    radiance.addColorStop(0,"#ff661935");radiance.addColorStop(1,"#ff330000");
    g.globalAlpha=fade*(.86+.13*Math.sin(39*t));g.fillStyle=radiance;g.fillRect(0,b.t-260,s.W,b.h+520);
    if(haze)for(let i=0;i<4;i++){
      g.globalAlpha=.22*clamp(fall?2.5-s.age:fade,0,1);
      g.drawImage(haze,b.l+b.w*(i+.5)/4-110+26*Math.sin(t+i),b.t-215-40*Math.sin(2*t+i)+(fall?s.age*58:0),220,326)
    }
    if(fire && fade>0)for(let i=0;i<13;i++){
      const h=s.sources[i],phase=i*4.62+t*(4+i%4);
      const power=fade*clamp((fall?1:s.age)*4-i*.13,0,1);
      if(!power)continue;
      const height=(134+42*Math.sin(phase)+i%3*41)*power;
      g.save();g.translate(h.x,h.y+(fall?Math.min(s.floor-h.y,660*s.age*s.age):0));
      g.scale(i%2?1:-1,1);
      g.globalAlpha=power*(fall?.64:s.desk?.31:.4);
      const flame=i%3===0?materials.front:i%3===1?materials.tongue:fire;
      const width=75+44*Math.sin(i*17)**2;
      g.transform(1,.19*Math.sin(i*24+t),.15*Math.sin(phase),1,0,0);
      g.drawImage(flame||fire,-width/2,-height*.88,width,height);
      g.restore();
    }
  }
  if((fall && s.age<(hot?1.6:1)) || hot && s.phase==="release"){
    for(let i=0;i<85;i++){
      let age=hot?(t*.85+i*.173)%1:s.age;
      const a=s.hits[i%s.hits.length];
      const x=a.x+Math.sin(i*39)*age*(hot?56:282),y=a.y-age*(hot?245:248)*(.64+.55*Math.sin(i*75))+(hot?0:585*age*age);
      g.globalAlpha=clamp((1-age)*(fall&&hot?1-s.age*.64:1),0,1);
      g.fillStyle=hot?i%3?"#ff6b0d":"#ffe680":"#d8faff";
      if(y>=s.floor)continue;
      if(!hot&&materials.splinter){
        const d=3+i%12;g.drawImage(materials.splinter,x,y,d,d);
      }else g.fillRect(x,y,.75+i%2,1+i%3);
    }
  }
  g.restore();
}
function fireStep(s,dt){
  if(s.phase==="fall"){iceStep(s,dt);return}
  if(!s.frozen){
    frost(s);
    const b=s.bounds;
    s.sources=Array.from({length:13},(_,i)=>{
      if(i<4)return s.hits[Math.floor(s.hits.length*i/4)];
      const x=b.l+b.w*((i*5)%9+.5)/9;
      let y=b.t+b.h*(.12+.85*((i*7)%9)/8);
      const start=y;
      while(y>b.t && !layerAt(s,x,y))y-=4;
      if(y<=b.t){y=start;while(y<b.t+b.h&&!layerAt(s,x,y))y+=4;}
      if(!layerAt(s,x,y))return s.hits[i%s.hits.length];
      return {x,y};
    });
    nz("lowpass",1100,125,.8,1.66,1.28);
    nz("bandpass",440,95,1,1.3,.84);
    s.next=0;
  }
  if(s.age>s.next){nz("bandpass",rnd(1300,4500),500,1,.05,.38);s.next=s.age+rnd(.04,.12)}
  if(s.age>.67&&!s.shards.length)fractureIce(s);
  if(s.age>.94){
    for(const l of s.lines)s.note();
    s.phase="fall";s.age=0;
    nz("lowpass",810,90,1,.51,1.1);
  }
}
function polygon(c, P) {
  c.beginPath();
  for (const p of P) c.lineTo(...p);
  c.closePath();
}
function frost(s) {
  const { l, t, w, h } = boxOf(s.layers.flatMap((o) => o.P)),
    k = clamp(s.scale, 1, 1.65);
  const x = l - 24,
    y = t - 76,
    c = mk((w + 48) * k, (h + 100) * k),
    g = c.getContext("2d");
  g.setTransform(k, 0, 0, k, -x * k, -y * k);
  for (const o of s.layers) paintLayer(g, o);
  g.globalCompositeOperation = "source-atop";
  const hot=s.mode==="fire", texture=materials[hot?"carbon":"glacier"];
  s.bounds={l,t,w,h};
  const plate=materials[s.desk?(hot?"blaze":"freeze"):(hot?"reedFire":"reedIce")];
  if(plate) {
    g.globalCompositeOperation="source-over";
    if(s.desk){
      g.clearRect(x,y,w+48,h+100);
      g.drawImage(plate,l,t-185*w/1254,w,w);
    }else{
      g.globalCompositeOperation="source-atop";
      g.drawImage(plate,l-1,t-22,w+2,h+44);
    }
    g.globalCompositeOperation="source-atop";
  }else{
  g.fillStyle=hot?"#130e09d6":"#85d5f977";
  g.fillRect(x,y,w+48,h+48);
  const d=Math.max(w,h)+48;
  if(texture){
    g.globalAlpha=hot?.92:.65;
    g.drawImage(texture,x,y,d,d);
    g.globalAlpha=1;
  }
  }
  if(!hot){
    if(materials.rime){
      g.globalCompositeOperation="source-atop";
      g.globalAlpha=.12;
      for (const line of s.lines.slice(0,6)){
        const a=line[0],b=line.at(-1);
        g.save();
        g.translate((a.x+b.x)*.5,(a.y+b.y)*.5);
        g.rotate(Math.atan2(b.y-a.y,b.x-a.x)-Math.PI*.25);
        g.drawImage(materials.rime,-58,-58,116,116);g.restore();
      }
      g.globalCompositeOperation="source-atop";
      g.globalAlpha=1;
    }
    // Refract light along short branching fissures seeded on the actual cuts.
    for(let i=0;i<24;i++){
      let {x:X,y:Y}=s.hits[i%s.hits.length],a=i*2.4;
      g.beginPath();g.moveTo(X,Y);
      for(let j=0;j<6;j++){
        a+=rnd(-.7,.7);X+=9*Math.cos(a);Y+=9*Math.sin(a);g.lineTo(X,Y);
      }
      g.lineWidth=.35+i%3*.24;g.strokeStyle="#ebffff70";g.stroke();
    }
  }
  s.frozen = { c, k, x, y };
  s.radius = 0;
  for (const o of s.layers)
    for (const [a, b] of o.P) {
      let dist = Infinity;
      for (const p of s.hits) dist = Math.min(dist, hyp(p.x - a, p.y - b));
      s.radius = Math.max(s.radius, dist + 33);
    }
}
function showIce(s, g) {
  if (["fall", "rest"].includes(s.phase)) {
    if(s.mode==="fire"){
      g.save();
      g.globalAlpha=Math.min(1,s.age*1.5);
      for(let i=0;i<400;i++){
        const x=s.W*(.5+.21*Math.sin(i*69)+.16*Math.cos(i*23));
        g.fillStyle=["#302c29","#79736d","#1b1716","#aaa598"][i%4];
        g.fillRect(x,s.floor-6+Math.sin(i*12)*7-(i%13)*Math.cos(x*.044)**2,2+i%7,1+i%3);
      }
      g.restore();
    }
    for (const q of s.shards) {
      g.save();
      g.translate(q.x, q.y);
      g.rotate(q.a);
      g.scale(0.8 + 0.2 * Math.cos(q.a * 1.7), 1);
      if(s.mode==="fire"){
        const size=clamp(1.27-s.age*(.87+.18*Math.cos(q.spin)),0,1);
        g.scale(size,size);
      }else g.globalAlpha=.76+.19*Math.cos(q.a*2);
      g.drawImage(q.c, q.ox, q.oy, q.c.width / q.k, q.c.height / q.k);
      if(s.mode==="ice"){
        const reflection=Math.max(0,Math.cos(q.a*3+q.spin))**12;
        if(reflection>.08){
          g.globalCompositeOperation="screen";g.globalAlpha=reflection*.73;
          g.drawImage(q.c,q.ox,q.oy,q.c.width/q.k,q.c.height/q.k);
        }
      }
      g.restore();
    }
    return;
  }
  if (s.phase !== "release" || s.age < 0.6)
    for (const o of s.layers) paintLayer(g, o);
  if (s.phase === "release" && s.frozen) {
    g.save();
    if (s.age < 0.6) {
      const r = 4 + s.radius * (s.age / 0.6) ** 1.5;
      g.beginPath();
      for (const l of s.lines) {
        const a = l[0],
          b = l.at(-1);
        g.moveTo(a.x + r, a.y);
        g.arc(a.x, a.y, r, 0, Math.PI * 2);
        for (let i = 3; i < l.length; i += 3) {
          g.moveTo(l[i].x + r, l[i].y);
          g.arc(l[i].x, l[i].y, r, 0, Math.PI * 2);
        }
        g.moveTo(b.x + r, b.y);
        g.arc(b.x, b.y, r, 0, Math.PI * 2);
      }
      g.clip();
    }
    paintLayer(g, s.frozen);
    g.restore();
  }
}
function fractureIce(s) {
  const limit = s.desk ? 94 : s.ken ? 66 : 46,
    polys = s.layers.map((o) => o.P);
  function cut(i, x, y, a) {
    const P = polys[i],
      pieces = split(P, x, y, -Math.sin(a), Math.cos(a));
    if (pieces.some((p) => p.length < 3 || area(p) < 45)) return false;
    polys[i] = pieces[0];
    polys.push(pieces[1]);
    return true;
  }
  for (const line of s.lines) {
    const a = line[0],
      b = line.at(-1);
    if (a === b) continue;
    const angle = Math.atan2(b.y - a.y, b.x - a.x);
    for (let i = polys.length - 1; i >= 0 && polys.length < limit; i--) {
      const box = boxOf(polys[i]);
      if (
        Math.max(a.x, b.x) < box.l - 8 ||
        Math.min(a.x, b.x) > box.r + 8 ||
        Math.max(a.y, b.y) < box.t - 8 ||
        Math.min(a.y, b.y) > box.b + 8
      )
        continue;
      cut(i, a.x, a.y, angle);
    }
  }
  for (let j = 0; polys.length < limit && j < limit * 2; j++) {
    let best = 0,
      largest = 0;
    for (let i = 0; i < polys.length; i++) {
      const w = area(polys[i]);
      if (w > largest) {
        best = i;
        largest = w;
      }
    }
    if (largest < 285) break;
    const P = polys[best],
      b = boxOf(P),
      [x, y] = cen(P);
    cut(
      best,
      x + rnd(-0.18, 0.18) * b.w,
      y + rnd(-0.18, 0.18) * b.h,
      (b.w > b.h ? 1.57 : 0) + rnd(-0.99, 0.99),
    );
  }
  const mid = s.hits[Math.floor(s.hits.length / 2)];
  s.shards = polys.map((P) => {
    const [x, y] = cen(P),
      b = boxOf(P),
      k = Math.min(2,s.scale),
      c = mk((b.w + 8) * k, (b.h + 8) * k),
      g = c.getContext("2d");
    const left = b.l - 4,
      top = b.t - 4;
    g.setTransform(k, 0, 0, k, -left * k, -top * k);
    const hot=s.mode==="fire";
    // Irregular chips along each edge, baked once into the shard.
    const jagged=[];
    for(let i=0;i<P.length;i++){
      const a=P[i],b=P[(i+1)%P.length],dx=b[0]-a[0],dy=b[1]-a[1],d=hyp(dx,dy);
      jagged.push(a);
      for(let u=4;u<d-2;u+=rnd(2,7)){
        const n=rnd(-1.2,1.6);
        jagged.push([a[0]+(u*dx-dy*n)/d,a[1]+(u*dy+dx*n)/d]);
      }
    }
    polygon(g,jagged);
    const rim=g.createLinearGradient(b.l,b.t,b.r,b.b);
    rim.addColorStop(0,hot?"#de4308":"#d3fcff");
    rim.addColorStop(.43,hot?"#200d04":"#3385a0");
    rim.addColorStop(.8,hot?"#0d0c0e":"#0b344b");
    rim.addColorStop(1,hot?"#a8310a":"#96ebff");
    g.strokeStyle=rim;g.lineWidth=hot?.45:1.1;g.stroke();
    g.clip();
    paintLayer(g,s.frozen);
    if(!hot){
      g.fillStyle="#09213760";g.fill();
      if(materials.splinter){
        g.save();g.globalCompositeOperation="screen";
        g.globalAlpha=rnd(.62,1);
        g.translate(x,y);g.rotate(rnd(-.6,.6));g.scale(Math.random()<.5?-1:1,1);
        g.drawImage(materials.splinter,-b.w*.55,-b.h*.55,b.w*1.1,b.h*1.1);
        g.restore();
      }
      const glint=g.createLinearGradient(b.l,b.b,b.r,b.t);
      glint.addColorStop(0,"#00182c70");glint.addColorStop(.63,"#a3ebff14");glint.addColorStop(1,"#efffffaa");
      g.fillStyle=glint;g.fill();
      g.strokeStyle="#d9ffff50";g.lineWidth=.4;g.stroke();
    }
    return {
      x,
      y,
      a: 0,
      c,
      k,
      ox: left - x,
      oy: top - y,
      vx: hot?rnd(-65,65):rnd(-205, 205) + (x - mid.x) * 1.25,
      vy: hot?rnd(-25,55):rnd(-275, -40),
      spin: rnd(-7, 7),
      r: Math.sqrt(area(P)) * 0.45,
      p: P.map(([a, b]) => [a - x, b - y]),
      floor:
        s.floor -
        rnd(0, 12) -
        rnd(0, 36) * Math.max(0, 1 - Math.abs(x - s.W / 2) / 150),
    };
  });
}
function iceStep(s, dt) {
  if (s.phase === "release") {
    if (!s.frozen) {
      frost(s);
      s.next = 0;
    }
    if (s.age < 0.53 && s.age >= s.next) {
      crackle();
      s.next = s.age + rnd(0.033, 0.093);
    }
    if (s.age >= 0.9) {
      s.phase = "fall";
      s.age = 0;
      for (const line of s.lines) s.note();
      shatterSound();

    } else if (s.age >= 0.6 && !s.shards.length) fractureIce(s);
    if (s.phase === "fall" && !s.shards.length) fractureIce(s);
    return;
  }
  for (const q of s.shards) {
    q.vy += 1540 * dt;
    q.x += q.vx * dt;
    q.y += q.vy * dt;
    q.a += q.spin * dt;
    if (q.x < q.r || q.x > s.W - q.r) {
      q.x = clamp(q.x, q.r, s.W - q.r);
      q.vx *= -0.52;
    }
    const ca = Math.cos(q.a),
      sa = Math.sin(q.a);
    let bottom = 0;
    for (const p of q.p) bottom = Math.max(bottom, p[0] * sa + p[1] * ca);
    if (q.y + bottom >= q.floor) {
      q.y = q.floor - bottom;
      if (s.mode!=="fire" && q.vy > 200 && s.age > (s.tinkle || 0)) {
        crackle(0.28);
        s.tinkle = s.age + 0.056;
      }
      q.vy = q.vy > 135 ? -q.vy * 0.225 : 0;
      q.vx *= Math.exp(-3.6 * dt);
      q.spin *= Math.exp(-9 * dt);
    }
  }
  if (s.age > 2.5) s.phase = "rest";
}
