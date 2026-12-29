"use strict";
(() => {
  const $ = (i) => document.getElementById(i),
    cv = $("c"),
    g = cv.getContext("2d"),
    TAU = Math.PI * 2,
    calm = motionOff() || matchMedia("(prefers-reduced-motion:reduce)").matches;
  let world = streetScene($("street"));
  const hyp = Math.hypot,
    clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
    rnd = (a, b) => a + Math.random() * (b - a),
    pick = (a) => a[(Math.random() * a.length) | 0];
  let wp = { cv: 0, hl: 0, tw: 0, roll: 0 },
    dist = 0;
  let kind = 0,
    mute = false,
    vw,
    vh,
    dpr,
    S,
    W,
    H,
    CX,
    HY,
    F,
    K = null,
    show = 0;
  let ac,
    drive,
    master,
    verb,
    noise,
    lastHit = 0;
  let tone;

  const impacts = [],
    tracks = () => [0, 1, 2, 3, 4].map((i) =>
      assets99.bytes(i===4?"./public/audio/glass-76.wav":"./city/impact" + i + ".wav")
        
        .catch(() => null),
    );
  function impactLayer(index, rate, volume, delay = 0) {
    const buffer = impacts[index];
    if (!buffer) return false;
    const node = ac.createBufferSource(),
      g = ac.createGain();
    node.buffer = buffer;
    node.playbackRate.value = rate;
    g.gain.value = volume;
    node.connect(g).connect(master);
    mix.track(node,volume);node.start(ac.currentTime + delay);
    return true;
  }
  function audio() {
    if (ac && ac.state!=="closed") {
      if (ac.state !== "running" && !document.hidden) ac.resume().catch(()=>{});
      return;
    }
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)({latencyHint:.005});
      const context=ac;
      context.onstatechange=()=>{if(context===ac && context.state==="interrupted" && !document.hidden && phase==="run")audio()};
      if(context.state!=="running")context.resume().catch(()=>{});
      const c = ac.createGain(); // zero-lookahead, followed by the shared soft ceiling
      tone = ac.createBiquadFilter();
      tone.type = "lowpass";
      tone.frequency.value = 21000;
      c.connect(tone);
      flair.ceil(ac, tone);
      master = ac.createGain();
      master.gain.value = mute ? 0 : 0.9;
      master.connect(c);
      arcadeMusic.attach(ac,master);mix.attach(ac,master);mix.enter("dash");

      tracks().forEach(async (track, i) => {
        try {
          const data = await track;
          if (data) impacts[i] = await ac.decodeAudioData(data);
        } catch {
          /* use procedural fallback */
        }
      });
      noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
      const d = noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const ir = ac.createBuffer(2, ac.sampleRate * 1.5, ac.sampleRate);
      for (let k = 0; k < 2; k++) {
        const q = ir.getChannelData(k);
        for (let i = 0; i < q.length; i++)
          q[i] = (Math.random() * 2 - 1) * (1 - i / q.length) ** 3.5;
      }
      verb = ac.createConvolver();
      verb.buffer = ir;
      const v = ac.createGain();
      v.gain.value = 0.5;
      verb.connect(v).connect(master);mix.reverb(v);
      const w = ac.createWaveShaper(),
        cv2 = new Float32Array(1025);
      for (let i = 0; i < 1025; i++) cv2[i] = Math.tanh((i / 512 - 1) * 5);
      w.curve = cv2;
      const dg = ac.createGain();
      dg.gain.value = 0.55;
      drive = w;
      w.connect(dg).connect(master);
    } catch {
      ac = null;
    }
  }
  function osc(type, f0, f1, d, v, at = 0, wet = false) {
    if(!mix.old&&(mix.phase==="beat"||mix.phase==="wait"))return;v*=mix.synth;
    if (!ac) return;
    const n = ac.currentTime + at,
      o = ac.createOscillator(),
      q = ac.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, n);
    o.frequency.exponentialRampToValueAtTime(f1, n + d);
    q.gain.setValueAtTime(0.0001, n);
    q.gain.linearRampToValueAtTime(v, n + 0.003);
    q.gain.exponentialRampToValueAtTime(0.0001, n + d);
    o.connect(q);
    q.connect(master);
    if (wet) q.connect(verb);
    mix.track(o,v);o.start(n);
    o.stop(n + d + 0.02);
  }
  function nz(
    type,
    f0,
    f1,
    Q,
    d,
    v,
    at = 0,
    wet = false,
    a = 0.004,
    hard = false,
  ) {
    if(!mix.old&&(mix.phase==="beat"||mix.phase==="wait"))return;v*=mix.synth;
    if (!ac) return;
    const n = ac.currentTime + at,
      s = ac.createBufferSource(),
      f = ac.createBiquadFilter(),
      q = ac.createGain();
    s.buffer = noise;
    s.loop = true;
    f.type = type;
    f.Q.value = Q;
    f.frequency.setValueAtTime(f0, n);
    f.frequency.exponentialRampToValueAtTime(f1, n + d);
    q.gain.setValueAtTime(0.0001, n);
    q.gain.linearRampToValueAtTime(v, n + a);
    q.gain.exponentialRampToValueAtTime(0.0001, n + d);
    s.connect(f).connect(q);
    q.connect(hard ? drive : master);
    if (wet) q.connect(verb);
    mix.track(s,v);s.start(n, Math.random());
    s.stop(n + d + 0.02);
  }
  /* 音程のある音は使わない。ノイズの粒と、こすれと、重い胴鳴りで作る */
  function drawSnd() {
    if(mix.play("draw"))return;
    nz("bandpass", 1800, 5200, 1.1, 0.2, 0.3, 0, false, 0.05);
    nz("highpass", 4200, 7600, 0.8, 0.13, 0.14, 0.05, false, 0.03);
  }
  function click() {
    /* チャッ、カチン。響かせず、硬く短く */
    nz("bandpass", 2600, 2100, 2, 0.035, 0.4, 0, false, 0.001);
    nz("lowpass", 900, 180, 1, 0.05, 0.6, 0.0, false, 0.001, true);
    for (const [f, v, d] of [
      [2750, 1.5, 0.075],
      [4350, 1.2, 0.055],
      [6900, 0.8, 0.04],
    ])
      nz("bandpass", f, f * 0.985, 22, d, v, 0.055, true, 0.001);
    nz("highpass", 4000, 7000, 0.8, 0.018, 0.5, 0.055, false, 0.001);
    nz("lowpass", 420, 90, 1, 0.09, 0.9, 0.055, false, 0.001, true);
  }
  function scrape(d) {
    /* ズズズズ、スルスル */
    nz("bandpass", 260, 900, 0.8, d * 1.1, 0.34, 0, false, d * 0.55, true);
    nz("bandpass", 2300, 4600, 1.2, d, 0.16, 0, false, d * 0.6);
    for (let t = 0.03; t < d; t += rnd(0.022, 0.05))
      nz(
        "bandpass",
        rnd(500, 1900),
        rnd(300, 700),
        1.4,
        rnd(0.02, 0.05),
        0.1 + (0.24 * t) / d,
        t,
        false,
        0.002,
        true,
      );
  }
  function rubble(d, v) {
    /* ガラガラガラ */
    for (let t = 0; t < d; t += rnd(0.018, 0.06)) {
      const k = Math.sin(Math.PI * clamp(t / d, 0.12, 0.9));
      nz(
        "bandpass",
        rnd(kind ? 220 : 380, kind ? 1300 : 1900),
        rnd(150, 420),
        rnd(0.8, 2.4),
        rnd(0.04, 0.12),
        v * k * rnd(0.35, 1),
        t,
        Math.random() < 0.25,
        0.002,
        true,
      );
    }
    nz("lowpass", 300, 130, 0.8, d, 0.5 * v, 0, false, d * 0.4, true);
  }
  function boomSnd(p) {
    if(mix.play("boom")){osc("sine",220,117,.19,.4);return}
    /* ガーン */
    nz("highpass", 2600, 900, 0.6, 0.09, 0.8 * p, 0, false, 0.001, true);
    nz("lowpass", 4200, 70, 0.7, 1.1, 1.5 * p, 0, true, 0.002, true);
    nz("lowpass", 520, 40, 1, kind ? 3.1 : 2, 1.5 * p, 0.02, true, 0.02, true);
    osc("sine", kind ? 92 : 120, 24, kind ? 1.3 : 0.8, 1.1 * p);
    for (let i = 0; i < 34 * p; i++)
      nz(
        "bandpass",
        rnd(500, 3800),
        rnd(250, 900),
        rnd(1, 3),
        rnd(0.03, 0.1),
        rnd(0.08, 0.26),
        0.35 + Math.random() ** 1.6 * 1.5,
        false,
        0.002,
        true,
      );
  }
  function hit(m) {
    if (!ac) return;
    const n = ac.currentTime;
    if (n - lastHit < 0.03) return;
    lastHit = n;
    const v = clamp(m * 1.6, 0.06, 0.55);
    nz(
      "lowpass",
      kind ? rnd(260, 700) : rnd(500, 1200),
      90,
      1,
      rnd(0.05, 0.11),
      v,
      0,
      false,
      0.002,
      true,
    );
  }
  /* チャキッ：鯉口を切って、構える */
  function ready() {
    nz("bandpass", 2300, 1900, 2, 0.03, 0.55, 0, false, 0.001);
    nz("lowpass", 700, 160, 1, 0.05, 0.6, 0, false, 0.001, true);
    for (const [q, v, d] of [
      [3300, 1.3, 0.09],
      [5200, 1.1, 0.13],
      [7600, 0.6, 0.07],
    ])
      nz("bandpass", q * 0.96, q, 18, d, v, 0.07, true, 0.001);
    nz("highpass", 3600, 8200, 0.8, 0.16, 0.2, 0.09, false, 0.05);
  }
  /* チン：鍔が鞘に当たる。少しだけ余韻を残す */
  function chin() {
    click();
    for (const [q, v, d] of [
      [3150, 0.9, 0.34],
      [5050, 0.6, 0.26],
    ])
      nz("bandpass", q, q * 0.996, 60, d, v, 0.056, true, 0.001);
  }
  // The blade stays audible under the impact. Limit roadside layers separately
  // so a flowerbed in the same swipe never silences the central object.
  let lastCurb = -1,
    lastCentre = -1;
  function itemVoice(d){
    const brittle=d.out==="glass"||d.mat==="ceramic";
    const voice=brittle?"shatter":d.mat==="stone"?"crack":d.mat==="metal"?"hit":d.mat==="wood"?"crack":"edge";
    const pitch=clamp((1.2-.15*d.h)*({paper:1.18,cloth:.86,metal:.93,stone:.82,soft:1.08}[d.mat]||1),.66,1.4);
    return {voice,pitch}
  }
  function cutSnd(q) {
    if (!ac || mute) return;
    const n = ac.currentTime;
    const side = q.side;
    if (
      side
        ? n - lastCurb < 0.068 || n - lastCentre < 0.045
        : n - lastCentre < 0.032
    )
      return;
    if (side) lastCurb = n;
    else lastCentre = n;
    const id = q.n,
      m = DEF[id]?.mat,
      j = rnd(0.965, 1.035);


    if(mix.old&&(DEF[id]?.out==="glass"||id==="car"||id==="micro"))impactLayer(4,j,q.cut ? .19 : .44)||thickGlass(osc,nz,q.cut ? .32 : .79);
    const v = side
      ? 0.61
      : m === "ceramic"
        ? 1.13
        : m === "metal"
          ? 0.68
          : 0.85;
    const type =
      id === "wire"
        ? 3
        : m === "metal"
          ? 0
          : m === "ceramic"
            ? 2
            : m === "paper" || m === "cloth"
              ? 3
              : 1;
    const rate =
      {
        car: 0.84,
        truck: 0.72,
        bike: 1.13,
        soda: 1.58,
        pot: 1.28,
        pants: 0.7,
        vase: 1.1,
        bucket: 1.38,
        desk: 0.9,
        fridge: 0.81,
        bath: 0.69,
        piano: 0.68,
        dispenser: 0.79,
        wire: 1.4,
      }[id] || (m === "stone" ? 0.73 : m === "paper" ? 1.19 : 1);
    const item=DEF[id]||{mat:"metal",h:.1},voice=item.voice||itemVoice(item);
    const heavy=!side&&item.h>1.65;
    const gain=side?.38:heavy?.74:.58;
    if(visualSword==="beam"){osc("sine",182,75,.23,.4);osc("triangle",274,119,.19,.14)}
    else if(visualSword==="odachi")odachi.tone(osc);
    else if(visualSword==="claw")for(const i of [0,1,2])mix.play("edge",1.22-.14*i,gain*.6,.033*i);
    else mix.play(heavy?"heavy":"edge",clamp(rate*voice.pitch*(visualSword==="kitchen"?1.25:1),.74,1.35),gain);
    if(item.out==="glass"||m==="ceramic"||["car","micro","vase","fridge","dispenser"].includes(id)){
      mix.play("crack",rate,.61);mix.play("shatter",rate,.6,.033)
    }
    if(voice.voice==="hit"||voice.voice==="crack")mix.play(voice.voice,voice.pitch,side?.16:.28,.022);
    if (impactLayer(type, rate * j, (type===3?v*1.38:v)*.48)) {
      if (m === "ceramic") {
        for (const [i, f] of [3710, 2510, 5090, 3150].entries()) {
          const at = 0.012 + i * 0.033;
          osc(
            "sine",
            f * j,
            f * j * 0.974,
            0.19,
            (v * 0.069) / (1 + i * 0.4),
            at,
          );
          if (i < 3) impactLayer(2, 0.86 + i * 0.27, (v * 0.38) / (1 + i), at);
        }
      }
      if (id === "pot" || id === "soda" || id === "bucket") {
        const f = id === "pot" ? 729 : id === "bucket" ? 331 : 1280;
        for (const r of [1, 1.57, 2.82])
          osc(
            "sine",
            r * j * f,
            r * j * f * 0.97,
            0.44,
            (v * 0.105) / r,
            0.008,
          );
      }
      if (type !== 3) impactLayer(3, rnd(1.12, 1.34), v * 0.36);
      if (m === "metal" || m === "stone")
        impactLayer(
          2,
          m === "stone" ? 0.62 : 0.89,
          v * (id === "car" ? 0.58 : 0.27),
          0.024,
        );
      if (m === "wood" || m === "soft")
        impactLayer(1, rate * 0.66, v * 0.37, 0.035);
      if (id === "dispenser" || side?.id === 53)
        for (let i = 0; i < 3; i++)
          impactLayer(0, 1.3 + i * 0.17, v * 0.25, 0.07 + i * 0.07);
      return;
    }
    const body = (f, end, d, gain, at = 0) =>
      osc("sine", f * j, end * j, d, gain, at);
    const grit = (f, end, d, v, at = 0, bw = 1) =>
      nz("bandpass", f * j, end * j, bw, d, v, at, false, 0.0015);
    const hit = (f, d, v) =>
      nz("lowpass", f, 85, 1, d, v, 0, false, 0.001, true);
    // Material fallback when the short contact sample is unavailable.
    if (id === "soda") {
      nz("highpass", 5200, 2750, 0.9, 0.28, 0.64);
      body(1170, 332, 0.09, 0.3);
    } else if (id === "dispenser" || side?.id === 53) {
      hit(870, 0.24, 1.05);
      for (let i = 0; i < 4; i++)
        body(580 + 310 * i, 493 + 310 * i, 0.15, 0.19, i * 0.046);
    } else if (m === "paper") {
      nz("highpass", 4700, 2200, 0.7, 0.098, 0.82, 0, false, 0.001);
      for (let i = 0; i < 3; i++)
        grit(6200 - i * 990, 1800, 0.045, 0.54, i * 0.019, 1.6);
    } else if (m === "cloth") {
      grit(820, 235, 0.31, 1.35);
      body(212, 84, 0.19, 0.24);
      for (let i = 0; i < 5; i++)
        grit(1600 + i * 390, 670, 0.09, 0.67, 0.032 * i, 1.4);
    } else if (id === "car" || id === "truck" || id === "bike") {
      const f = id === "truck" ? 132 : id === "bike" ? 252 : 177;
      hit(1050, 0.225, 1.16);
      body(f, f * 0.46, 0.38, 0.58);
      grit(2850, 590, 0.22, 0.94, 0.013, 1.65);
      for (let i = 0; i < 3; i++)
        grit(4650 - i * 870, 1750, 0.105, 0.71, 0.045 + i * 0.041, 4);
    } else if (m === "ceramic") {
      body(1645, 1520, 0.094, 0.22);
      for (const [i, f] of [3910, 2630, 5340, 3280].entries())
        grit(f, f * 0.97, 0.146, 0.94, 0.009 + i * 0.024, 12);
      grit(5500, 2100, 0.11, 0.46);
    } else if (m === "soft") {
      body(492, 141, 0.137, 0.45);
      body(275, 160, 0.16, 0.26, 0.044);
      grit(1150, 500, 0.08, 0.52);
    } else if (m === "wood" || m === "bamboo") {
      hit(1300, 0.074, 0.95);
      body(375, 147, 0.115, 0.32);
      for (let i = 0; i < 3; i++)
        grit(2400 - i * 470, 660, 0.042, 0.75, i * 0.015, 2);
    } else if (m === "stone") {
      hit(850, 0.24, 1.15);
      grit(1350, 215, 0.28, 1.05);
      body(148, 62, 0.17, 0.35);
    } else if (id === "wire") {
      body(2200, 460, 0.097, 0.13);
      grit(5900, 3100, 0.07, 0.65);
    } else {
      const f = id === "pot" || id === "lid" ? 886 : id === "soda" ? 1450 : 490;
      grit(4200, 1380, 0.125, 0.82);
      body(f, f * 0.967, 0.37, 0.26, 0.003);
      body(f * 1.53, f * 1.51, 0.24, 0.11, 0.058);
      body(f * 2.76, f * 2.68, 0.166, 0.12, 0.009);
      hit(740, 0.088, 0.75);
    }
  }
  const el = (b, x, y, rx, ry, f) => {
    b.beginPath();
    b.ellipse(x, y, rx, ry, 0, 0, TAU);
    b.fillStyle = f;
    b.fill();
  };
  const box = (w, h, y = 0) => [
    [-w / 2, y - h],
    [w / 2, y - h],
    [w / 2, y],
    [-w / 2, y],
  ];
  function half(P, a, b, c) {
    const O = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i],
        q = P[(i + 1) % P.length],
        u = a * p[0] + b * p[1] + c,
        v = a * q[0] + b * q[1] + c;
      if (u >= 0) O.push(p);
      if (u >= 0 !== v >= 0) {
        const s = u / (u - v);
        O.push([
          p[0] + (q[0] - p[0]) * s,
          p[1] + (q[1] - p[1]) * s,
          u >= 0 ? 1 : p[2],
        ]);
      }
    }
    return O;
  }
  const area = (P) => {
    let s = 0;
    for (let i = 0; i < P.length; i++) {
      const p = P[i],
        q = P[(i + 1) % P.length];
      s += p[0] * q[1] - q[0] * p[1];
    }
    return Math.abs(s) / 2;
  };
  const cen = (P) => {
    let A = 0,
      x = 0,
      y = 0;
    for (let i = 0; i < P.length; i++) {
      const p = P[i],
        q = P[(i + 1) % P.length],
        k = p[0] * q[1] - q[0] * p[1];
      A += k;
      x += (p[0] + q[0]) * k;
      y += (p[1] + q[1]) * k;
    }
    return [x / 3 / A, y / 3 / A];
  };
  /* 奥行きのある置き方。画面の位置 = 中心 + 横の位置 × (F ÷ 奥行き)。目の高さは1.5m */
  const EYE = 1.5,
    sc = (z) =>
      F /
      z /* 道のうねり。手前は動かさず、奥ほど横と縦に曲がり、ねじれる。roll は世界ごと回る角度 */,
    bend = (a, b) => Math.sin(a + b) - Math.sin(a) - b * Math.cos(a),
    off = (z) =>
      wp.cv || wp.hl
        ? [
            wp.cv * 6 * bend(dist * 0.05, z * 0.05),
            wp.hl * 5 * bend(dist * 0.037 + 1, z * 0.045),
          ]
        : [0, 0],
    rot = (z) => wp.roll + wp.tw * z * 0.035 * Math.sin(dist * 0.018),
    toS = (X, Y, z) => {
      const k = sc(z),
        f = off(z),
        x = (X - cam.x + f[0]) * k,
        y = (Y + EYE + cam.y + f[1]) * k,
        a = rot(z);
      if (!a) return [CX + x, HY + y];
      const c = Math.cos(a),
        s = Math.sin(a);
      return [CX + x * c - y * s, HY + x * s + y * c];
    };
  const toG = (q, p) => {
    const c = Math.cos(q.r),
      s = Math.sin(q.r),
      X = p[0] - q.c[0],
      Y = p[1] - q.c[1];
    return toS(
      q.X + q.c[0] + q.x + X * c - Y * s,
      q.c[1] + q.y + X * s + Y * c,
      q.z,
    );
  };
  const toL = (q, p) => {
    const k = sc(q.z),
      f = off(q.z),
      A = -rot(q.z),
      px = p[0] - CX,
      py = p[1] - HY,
      X =
        (px * Math.cos(A) - py * Math.sin(A)) / k -
        f[0] +
        cam.x -
        q.X -
        q.c[0] -
        q.x,
      Y =
        (px * Math.sin(A) + py * Math.cos(A)) / k -
        f[1] -
        EYE -
        cam.y -
        q.c[1] -
        q.y,
      c = Math.cos(q.r),
      s = Math.sin(q.r);
    return [q.c[0] + X * c + Y * s, q.c[1] - X * s + Y * c];
  };
  let cam = { x: 0, y: 0 },
    items = [],
    fx = [],
    trail = [],
    mark = null,
    shake = 0,
    flash = 0,
    t = 0;
  function make(n, X, z, o = {}) {
    const P = DEF[n].P.map((p) => [p[0], p[1], 0]);
    return {
      n,
      P,
      c: cen(P),
      X,
      z,
      x: 0,
      y: -(DEF[n].fly || 0),
      r: 0,
      vx: 0,
      vy: 0,
      w: 0,
      vz: 0,
      free: false,
      cut: false,
      root: Math.random(),
      tex: pick(TEX[n]),
      id: Math.random(),
      ...o,
    };
  }
  const DEF = {},
    TEX = {},
    chips = [];
  let loaded = 0,
    phase = "load",
    limit = 260,
    shock = false,
    stagePool = [];
  // Keep a small, immediately playable tier. Only decode the largest sprites
  // near their wave. Use current artwork at every distance, even offline mid-run.
  const nearArt = new Map();
  let queue = [],
    running = 0;
  function prefetch(index) {
    // Bound peak decoded memory during the last four dense waves. Always
    // favour large foreground silhouettes; small things never exceed 480px.
    const names = new Set();
    let pixels = 0;
    const active = items
      .filter((q) => !q.cut && !q.side && !q.bullet && q.z > 0)
      .map((q) => q.n);
    for (const wave of [[null, active], ...waves.slice(index, index + 2)]) {
      const order = wave[1].filter(n=>DEF[n]).sort((a, b) => DEF[b].h - DEF[a].h);
      for (const name of order) {
        const d = DEF[name];
        if (!d.pixels || names.has(name)) continue;
        const [w, h] = d.pixels;
        if (
          (Math.max(d.w, d.h) * F * S * dpr) / 1.12 < 410 ||
          pixels + w * h > 12000000
        )
          continue;
        names.add(name);
        pixels += w * h;
      }
    }
    for (const [name] of nearArt) if (!names.has(name)) nearArt.delete(name);
    queue = [];
    for (const n of names) {
      if (nearArt.has(n) || !DEF[n].pixels) continue;
      const entry = {};
      nearArt.set(n, entry);
      queue.push({ n, entry });
    }
    // Carry pending requests for a wave that has become current.
    for (const n of names) {
      const entry = nearArt.get(n);
      if (entry && !entry.started && !queue.some((r) => r.n === n))
        queue.push({ n, entry });
    }
    pump();
  }
  function pump() {
    while (queue.length && running < 2) {
      const { n, entry } = queue.shift();
      entry.started = true;
      running++;
      assets99.image("./city/"+DEF[n].id+"_out.webp?run=2")
        .then(async im=>{
          entry.tex=im;
          if(nearArt.get(n)!==entry||!DEF[n])return;
          entry.cut=await assets99.image("./city/"+DEF[n].id+"_in.webp?run=2");
        })
        .catch(() => {})
        .finally(() => {
          running--;
          pump();
        });
    }
  }
  function detail(q) {
    const d = DEF[q.n],
      px = Math.max(d.h, d.w) * sc(q.z) * dpr * S;
    if (px < 138) return d.far;
    return (px > 408 && nearArt.get(q.n)?.tex) || q.tex;
  }

  function motionOff() {
    try {
      return previewLocal.getItem("kirihodai-feedback-motion") === "off";
    } catch {
      return false;
    }
  }
  const jsonAsset=assets99.json;

  function noteLoad(failed){
    if(ledger.dev||!playStats.enabled())return;
    try{
      const key="zubaban.dash.load."+playStats.day();
      const summary=playStats.read(key,{starts:0,ms:0,failures:0});
      if(failed)summary.failures++;else{summary.starts++;summary.ms+=Math.round(performance.now())}
      previewLocal.setItem(key,JSON.stringify(summary))
    }catch{}
  }
  function alphaMask(ctx,canvas){
    const w=canvas.width,h=canvas.height,rgba=ctx.getImageData(0,0,w,h).data;
    const d=new Uint8Array(w*h);
    for(let i=0;i<d.length;i++)d[i]=rgba[i*4+3];
    return {w,h,d}
  }
  const startup=new Map(),decoded=new Map(),jobs=new Map(),sets=new Map();
  const streetIDs=[[0,1,2,3,4,5,6,7,32,33,36,37,40,44,48,51,52,53,54,55,56,57,58],[8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,34,35,38,39,41,42,43,45,46,47,49,50],
    [85,86,87,91,92],[59,60,61,62,63,64,65,66,67,68],[75,76,77,78,79,80,83,84],
    [69,70,71,72,73,74,81,82],[88,89,90,93,94],[95,96,97,104,105],[98,99,100,106,107],[101,102,103,108,109]];
  // The first city block streams separately so a slow link need not fetch the piano before the first bike.
  const early=[8,9,10,11,12,13,14,15,45,49,41];
  streetIDs[1]=streetIDs[1].filter(j=>!early.includes(j));streetIDs[10]=early;
  const layerNames=["view0","view1","view2","view3","view4","view5","view6","view7","view8","view9","view10","view11","view12","view13","view14","view15","view16","view17","view18","view19","view20","view21","view22","view23","view24","view25","view26","view27","view28","view29","view30","view31","view32","view33","view34","view35","view36","view37","view38","view39","view40","view41","view42","view43","side0","side1","side2","side3","view44","view45","view46","view47","r001_out","drinks_mid","overhead_mid","r005_mid","r002_mid","r006_mid","drinks_side","inn0","inn1","inn2","inn3","inn4","inn5","inn6","inn7","paperLamp","cask","hall0","hall1","hall2","hall3","hall4","hall5","hall6","hall7","hall8","hall9","hall10","hall11","kettle","ricepot","speaker","schooldesk","hall12","hall13","hall14","hall15","hall16","hall17","swivel","brief","meteor","solar","hall18","hall19","hall20","hall21","hall22","hall23","hall24","hall25","hall26","basket","milkBox","sugarStar","cocoa","cabinet","prize"];
  const dialog=$("stream155"),[again,quitStream]=dialog.querySelectorAll("button");
  const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  let sectionArt=[],loadObject,source,blocking=null;
  async function readPack(){
    let bytes;
    try{
      const r=await fetch("./city/start155.bin",{signal:typeof AbortSignal.timeout==="function"?AbortSignal.timeout(90000):undefined});
      if(!r.ok||!r.body)throw Error("start155.bin");
      const stream=r.body.getReader(),chunks=[];let total=0;
      for(;;){
        const {value,done}=await stream.read();if(done)break;
        chunks.push(value);total+=value.length;loaded=Math.floor(35*Math.min(1,total/4226244))
      }
      bytes=new Uint8Array(await new Blob(chunks).arrayBuffer())
    }catch{bytes=new Uint8Array(await assets99.bytes("./city/start155.bin"))}
    const header=bytes.indexOf(10);
    let offset=header+1;
    for(const [name,size] of JSON.parse(new TextDecoder().decode(bytes.subarray(0,header)))){
      startup.set(name,new Blob([bytes.subarray(offset,offset+size)],{type:"image/webp"}));offset+=size
    }
    if(offset!==bytes.length)throw Error("start155.bin");
  }
  async function image(name){
    if(!decoded.has(name)){
      const pending=(async()=>{
        const blob=startup.get(name);
        if(!blob)return assets99.image((name==="root-face"?"./public/art/":"./city/")+name+".webp?run=2");
        const im=new Image(),url=URL.createObjectURL(blob);
        try{im.src=url;await im.decode();loaded+=.26;return im}finally{URL.revokeObjectURL(url)}
      })();
      decoded.set(name,pending);pending.catch(()=>decoded.delete(name))
    }
    return decoded.get(name)
  }
  const progress=setInterval(()=>{if(performance.now()>=1000&&phase==="load")$("go").textContent="準備中　"+Math.min(99,Math.floor(loaded*100/48))+"%"},100);
  async function art() {
    function soundRing(){
      const c=document.createElement("canvas");c.width=c.height=256;const b=c.getContext("2d");
      b.shadowBlur=13;b.shadowColor="#13bfff";
      for(let i=0;i<3;i++){b.beginPath();b.arc(128,128,70+20*i,0,TAU);b.strokeStyle=["#38bfff","#defaff","#fef6d4"][i];b.lineWidth=5+i;b.stroke()}
      return c
    }
    const list = await jsonAsset("./city/objects.json?run=4");
    async function splash(){
      const im=await image("stew"),c=document.createElement("canvas");
      c.width=300;c.height=204;
      const b=c.getContext("2d");
      b.beginPath();
      for(let j=0;j<80;j++){const a=TAU*j/80,k=.81+.075*Math.sin(7*a)+.085*Math.cos(13*a);b.lineTo(150+149*k*Math.cos(a),102+99*k*Math.sin(a))}
      b.clip();b.drawImage(im,im.width*.22,im.height*.065,im.width*.53,im.height*.24,0,0,300,204);return c
    }
    const nightProps=[
      ["geta",.89,"timber","wood"],["lacquer",1.16,"silkIn","wood"],["kimono",1.78,"silkIn","cloth"],
      ["soulmirror",1.52,"hoops","ceramic"],["kasa",1.87,"hoops","paper"],["tubspirit",1.29,"oakIn","wood"],
      ["saya",1.65,"timber","metal"],["dishes",1.08,"chinaIn","ceramic"],["fork",1.34,"microIn","metal"],
      ["spoon",1.25,"microIn","metal"],["butterknife",1.44,"microIn","metal"],["bowls",1.04,"chinaIn","ceramic"],
      ["teapot",1.07,"chinaIn","ceramic"],["eraser",.76,"pagesIn","cloth"],["protractor",.79,"pagesIn","soft"],
      ["ballpen",1.5,"pencilIn","metal"],["pencil",1.48,"pencilIn","wood"],["notebook",1.24,"pagesIn","paper"],
      ["satchel",1.26,"pagesIn","cloth"],["pencilbox",1.17,"pencilIn","wood"],["chalk",1.02,"pagesIn","stone"],
      ["wallclock",1.34,"coil","ceramic"],
      ["redbag",1.19,"pagesIn","cloth"],["greenDesk",1.29,"timber","wood"],["bell",1.06,"coil","metal"],
      ["copier",1.84,"rollers","metal"],["laptop",1.06,"circuit","metal"],["binders",1.04,"pagesIn","paper"],
      ["swivel",1.63,"coil","metal"],["landline",.94,"circuit","metal"],["brief",1.04,"pagesIn","cloth"],["files",.74,"pagesIn","paper"],
      ["saucer",1.04,"engine","metal"],["solar",1.36,"circuit","metal"],["meteor",1.26,"geode","stone"],["spacehat",1.17,"engine","metal"],
      ["scope",1.09,"engine","metal"],["comet",1.02,"geode","stone"],["capsule",1.44,"deckIn","metal"],
      ["fruitCart",1.41,"fruitIn","metal"],["basket",.87,"fruitIn","soft"],["tagRock",1.58,"geode","stone"],
      ["watermelon",.83,"redIn","soft"],["banana",.78,"bananaIn","soft"],["milkBox",1.15,"milkIn","paper"],
      ["berryRing",1.22,"crumbIn","soft"],["sugarStar",1.08,"starIn","ceramic"],["floss",.84,"flossIn","cloth"],
      ["cocoa",.92,"crumbIn","soft"],["grayDesk",1.16,"timber","wood"],["sugarShot",.48,"starIn","ceramic"],
      ["grabber",1.62,"engine","metal"],["cabinet",1.84,"deckIn","metal"],["prize",.95,"prizeIn","soft"],["radish",1.39,"root-face","soft"],
      ["ronin",3.46,"coil","metal"],["kettle",.84,"microIn","metal"],["curry",1.4,"stew","metal"],
      ["ricepot",1.14,"cooked","metal"],["speaker",1.43,"coil","wood"],["schooldesk",1.39,"timber","wood"],
      ["stew",.47,"stew","soft"],["echo",.88,"wisp","paper"],
      ["cask",1.28,"timber","wood"],["haycart",1.62,"timber","wood"],
      ["parasol",1.34,"hoops","paper"],["paperLamp",1.26,"hoops","paper"],
      ["micro",.94,"microIn","metal"],["oniLamp",1.74,"hoops","paper"],["wisp",.68,"wisp","paper"]
    ];

    for(const [key,height_m,inside,mat] of nightProps)
      list.push({key,height_m,inside,mat,out:mat==="wood"?"saw":"paper",big:key==="haycart"?1:0,night:true});
    source=Object.fromEntries(list.map(d=>[d.key,d]));
    const texture=image;
    loadObject=async d=>{
        const n = d.key,
          icon = n === "aid" ? "heart" : n === "lid" ? "guard" : null,
          [tex, it, far] = d.night ? await Promise.all([n==="echo"?Promise.resolve(soundRing()):n==="stew"?splash():texture(n==="sugarShot"?"sugarStar":n),texture(d.inside)]).then(([a,b])=>[a,b,a]) : icon
            ? await (async () => {
                const img=await assets99.image("./city/"+icon+".svg");
                return [img, img, img];
              })()
            : await Promise.all(
                (d.pixels
                  ? ["mid", "section", "far"]
                  : ["out", "in", "far"]
                ).map((f) => image(d.id + "_" + f)),
              );
        const h = icon ? 0.91 : n==="test" ? .54 : d.height_m,
          w =
            h *
            (!icon && d.pixels
              ? d.pixels[0] / d.pixels[1]
              : tex.width / tex.height);
        const c = document.createElement("canvas"),
          b = c.getContext("2d");
        c.width = Math.ceil(w * 140);
        c.height = Math.ceil(h * 140);
        b.drawImage(tex, 0, 0, c.width, c.height);
        DEF[n] = {
          ...d,
          w,
          h,
          it,
          far,
          P: box(w, h),
          b: [-w / 2, -h, w / 2, 0],
          al: alphaMask(b,c),
        };

        b.globalCompositeOperation = "source-in";
        b.fillStyle = "#13111e";
        b.fillRect(0, 0, c.width, c.height);
        DEF[n].shadow = c;DEF[n].voice=itemVoice(DEF[n]);
        TEX[n] = [tex];
    };
    await starter;
    await Promise.all([Promise.all(Array.from({length:9},async(_,i)=>chips[i]=await image("chip"+i))),
      Promise.all([0,1,2,3].map(i=>image("section"+i))).then(a=>sectionArt=a),loadGroup(0)]);
    await prepareSides(0);
  }
  const extras=["bike car aid lid","pole post soda letters dispenser","swivel brief files","paperLamp cask wisp","speaker schooldesk echo","kettle ricepot stew","meteor solar wisp","basket milkBox","sugarStar cocoa sugarShot","cabinet prize","flyer test pants vase bucket pot"];
  async function loadGroup(i,entry){
    const route=dashRoute[Math.max(0,i-1)],names=new Set(extras[i].split(" "));
    if(i&&i!==10)for(const row of waves)if(row[3]>=route.start&&row[3]<route.end)
      for(const n of row[1])names.add(n==="fallpole"?"pole":n);
    sets.set(i,names);
    const todo=[...names].filter(n=>!DEF[n]);let done=0;const total=todo.length+2;
    await Promise.all([world.load(image,streetIDs[i],i===0).then(()=>{if(entry)entry.fraction=++done/total}),
      ...Array.from({length:i?2:4},async()=>{
        while(todo.length){
          const n=todo.shift();
          if(i)await delay(12);
          await loadObject(source[n]);if(entry)entry.fraction=++done/total;
        }
      })]);
    if(i===1){DEF.fallpole=DEF.pole;TEX.fallpole=TEX.pole}
    if(i)await prepareSides(i);
  }
  function requestGroup(i){
    if(i>10||jobs.has(i))return;
    const entry={ready:false};jobs.set(i,entry);
    loadGroup(i,entry).then(()=>{
      entry.ready=true;
      if(i===10&&course.era===0)requestGroup(1);
      else if(i>1&&i!==10&&course.era===0&&dist<100)retireGroup(i)
    }).catch(e=>{entry.error=e;noteLoad(true);console.warn("区間の読み込み失敗",i,e)})
  }
  function retireGroup(i){
    // Keep the launch set resident for immediate replays.
    if(!i)return;
    jobs.delete(i);sets.delete(i);
    for(const n of Object.keys(DEF)){
      if(n.startsWith("curb")||[...sets.values()].some(group=>group.has(n)))continue;
      delete DEF[n];delete TEX[n]
    }
    for(const j of streetIDs[i])if(j>=44){
      for(const n of Object.keys(DEF))if(n.startsWith("curb"+j+"_")){delete DEF[n];delete TEX[n]}
    }
    world.forget(streetIDs[i]);
    const keep=new Set(startup.keys());
    for(const [g,names] of sets){
      for(const j of streetIDs[g])keep.add(layerNames[j]);
      for(const n of names){
        const d=source[n];
        if(d.night){keep.add(n);keep.add(d.inside)}
        else for(const f of ["out","mid","far","in","section"])keep.add(d.id+"_"+f)
      }
    }
    for(const n of decoded.keys())if(!keep.has(n))decoded.delete(n);
  }
  function gateReady(i,dt,wait=3){
    requestGroup(i);
    const job=jobs.get(i);
    if(job.ready){
      if(blocking){dialog.close();blocking=null;ledger.clock(false);playStats.pause(false);last=performance.now()}
      return true
    }
    if(!blocking){blocking={i,elapsed:0};clearInput();ledger.clock(true);playStats.pause(true)}
    blocking.elapsed+=dt;
    if(job.error||blocking.elapsed>=wait){
      dialog.querySelector("p").textContent=job.error?"読み込めませんでした":"もう少し";
      again.hidden=quitStream.hidden=!job.error;
      if(!dialog.open)dialog.showModal()
    }
    return false
  }
  dialog.oncancel=e=>e.preventDefault();
  again.onclick=()=>{if(!blocking)return;const i=blocking.i;jobs.delete(i);requestGroup(i);blocking.elapsed=3};
  quitStream.onclick=()=>{dialog.close();blocking=null;course.warp=null;hp=1;finish(false)};
  const tea=$("tea156"),teaStops=new Set([2200,4100]);
  let sceneLoading=false,teaTimer=0;
  function loadTea(){
    if(sceneLoading)return;
    sceneLoading=true;
    const photo=new Image();photo.onload=()=>tea.style.setProperty("--scene",'url("./city/tea156.webp")');photo.onerror=()=>{setTimeout(()=>{sceneLoading=false;if(phase==="tea")loadTea()},3500)};photo.src="./city/tea156.webp";
  }
  function teaLabel(){
    const j=jobs.get(course.era+2),b=$("teaNext");
    b.disabled=!j?.error&&!j?.ready;
    b.textContent=j?.error?"もう一度読み込む":j?.ready?"先へ進む":"準備中　"+Math.floor(100*(j?.fraction||0))+"%";
  }
  function teaBreak(){
    if(dist===4100)infinite157.prepare(true).catch(()=>{});
    loadTea();clearInput();guide129.hide();phase="tea";ledger.clock(true);playStats.pause(true);mix.flush();arcadeMusic.pause();
    $("hud").hidden=true;$("quit").hidden=true;
    const prev=hp;if(hp===rules.lives)course.lid=true;hp=Math.min(rules.lives,hp+1);
    $("teaM").textContent=dist.toLocaleString("ja-JP")+"m";
    $("teaC").textContent=String(combo);
    $("teaB").textContent=(+previewLocal.getItem(arcade.dashKey)||0).toLocaleString("ja-JP")+"m";
    $("teaLife").textContent="♥ ".repeat(hp)+(prev===hp?"　盾 × 1":" ライフを1回復");
    teaLabel();tea.showModal();
    teaRemaining=0;$("teaCount").hidden=true;$("teaEnd").disabled=false;windAndWater();
    teaTimer=setInterval(teaLabel,200)
  }
  tea.oncancel=e=>e.preventDefault();
  function teaChoice(action){
    hushTea();
    clearInterval(teaTimer);
    if(!ledger.dev)catalog.event(action,"峠の茶屋"+dist);
    audio()
  }
  $("teaEnd").onclick=()=>{
    if(phase!=="tea"||teaRemaining)return;
    teaChoice("ここで終わる");tea.close();playStats.finish();mine=cuts;result()
  };
  $("teaNext").onclick=()=>{
    if(phase!=="tea")return;
    const i=course.era+2,j=jobs.get(i);
    if(j?.error){jobs.delete(i);requestGroup(i);teaLabel();return}
    if(!j?.ready||teaRemaining)return;
    clearInterval(teaTimer);audio();
    $("teaNext").disabled=$("teaEnd").disabled=true;
    teaRemaining=3;$("teaCount").textContent="3";$("teaCount").hidden=false;last=performance.now();
  };
  let teaRemaining=0,hushTea=()=>{};
  function windAndWater(){
    if(!ac||mute)return;
    const out=ac.createGain(),wind=ac.createBufferSource(),filter=ac.createBiquadFilter();
    wind.buffer=noise;wind.loop=true;filter.type="bandpass";filter.frequency.value=470;filter.Q.value=.65;
    wind.connect(filter).connect(out).connect(master);
    out.gain.value=.001;out.gain.linearRampToValueAtTime(.13,ac.currentTime+.38);wind.start();
    const bubble=setInterval(()=>{
      if(ac.state!=="running")return;
      const s=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;
      const f=rnd(260,660);s.frequency.setValueAtTime(f,t);s.frequency.exponentialRampToValueAtTime(f*1.55,t+.045);
      g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(rnd(.04,.14),t+.008);g.gain.exponentialRampToValueAtTime(.001,t+.07);
      s.connect(g).connect(out);s.start();s.stop(t+.08)
    },119);
    hushTea=()=>{clearInterval(bubble);out.gain.cancelScheduledValues(ac.currentTime);out.gain.setTargetAtTime(0,ac.currentTime,.012);wind.stop(ac.currentTime+.07);hushTea=()=>{}}
  }
  function teaFrame(dt){
    if(document.hidden||!teaRemaining)return;
    teaRemaining=Math.max(0,teaRemaining-dt);
    if(teaRemaining>0){$("teaCount").textContent=String(Math.ceil(teaRemaining));return}
    $("teaCount").hidden=true;
    teaChoice("先へ進む");tea.close();
    course.warp={next:course.era+1,age:.79};course.quietTime=2;
    if(combo)comboT=rules.comboTime;
    $("quit").hidden=false;resume();drawSnd()
  }

  let sideCursor = 0,focusRow = -1;
  const cleared = new Set();
  async function prepareSides(group) {
    const templates = [
      "vase",
      "signal",
      "barrier",
      "vase",
      "vase",
      "wood",
      "barrier",
      "pole",
      "pole",
      "vend",
      "signal",
      "sign",
      "post",
      "mirror",
    ];
    const textures = [0, 2, 3, 0, 0, null, 3, 1];
    for (const p of world.props) {
      if(!streetIDs[group].includes(p.id))continue;
      const tex = world.pictures[p.id],
        index = p.id - 44,
        key = "curb" + p.id + "_" + p.h;
      p.key = key;
      if (DEF[key]) continue;
      const name = p.id>=104?["basket","milkBox","sugarStar","cocoa","cabinet","prize"][p.id-104]:p.id>=91?["swivel","brief","meteor","solar"][p.id-91]:p.id>=81?["kettle","ricepot","speaker","schooldesk"][p.id-81]:p.id===67?"paperLamp":p.id===68?"cask":templates[index];
      const d=source[name], base=DEF[name]||{...d,it:sectionArt[textures[index]]||await image(d.id+'_section')},
        w = p.w,
        h = p.h,
        c = document.createElement("canvas");
      c.width = Math.ceil(w * PM);
      c.height = Math.ceil(h * PM);
      const b = c.getContext("2d");
      b.drawImage(tex, 0, 0, c.width, c.height);
      if(group)await delay(1);
      DEF[key] = {
        ...base,
        w,
        h,
        it: sectionArt[textures[index]] || base.it,
        far: tex,
        al: alphaMask(b,c),
        b: [-w / 2, -h, w / 2, 0],
        P: box(w, h),
      };
      if (index === 7)
        Object.assign(DEF[key], { mat: "metal", out: "spark2", elec: true });
      DEF[key].voice=itemVoice(DEF[key]);TEX[key] = [tex];
    }
  }

  function addSides(prev) {
    while (
      sideCursor < world.props.length &&
      world.props[sideCursor].z <= dist + 26
    ) {
      const p = world.props[sideCursor];
      if(p.z>=Math.floor(rules.gates[course.era]/8)*8)break;
      sideCursor++;
      if (p.z - prev < 1 || cleared.has(p)) continue;
      items.push(make(p.key, p.x, p.z - prev, { side: p, y: -p.y }));
    }
  }
  const PM = 140;

  // Project the three vertical edges onto the same plane used by toL.
  // Keep both the hit polygon and the two torn faces in that plane.
  function projectClassroom(q){
    const p=q.side;
    let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
    q.panels=p.faces.map(({corners,uv,light})=>{
      const points=corners.map(([x,y,z])=>{
        const xy=toL(q,toS(x,-y,q.z+z-p.z));
        left=Math.min(left,xy[0]);right=Math.max(right,xy[0]);
        top=Math.min(top,xy[1]);bottom=Math.max(bottom,xy[1]);return xy
      });
      return {points,uv,light}
    });
    q.P=[[left,top,0],[right,top,0],[right,bottom,0],[left,bottom,0]];
    q.c=cen(q.P)
  }
  function panelHit(q,x,y){
    return q.panels.some(({points:P})=>{
      let sign=0;
      for(let i=0;i<4;i++){
        const [a,b]=P[i],[u,v]=P[(i+1)%4],cross=(u-a)*(y-b)-(v-b)*(x-a);
        if(!cross)continue;
        if(sign&&sign!==Math.sign(cross))return false;
        sign=Math.sign(cross)
      }
      return !!sign
    })
  }
  function panelTexture(q,b){
    const tex=world.pictures[q.side.id];
    for(const {points:P,uv:[u,v,U,V],light} of q.panels){
      // Two triangles, same diagonal as the street mesh.
      for(const j of [0,2]){
        const [x,y]=P[j],[a,c]=P[j?3:1],[d,e]=P[j?1:3];
        b.save();b.beginPath();b.moveTo(x,y);b.lineTo(a,c);b.lineTo(d,e);b.closePath();b.clip();
        b.transform(a-x,c-y,d-x,e-y,x,y);
        if(j){b.translate(1,1);b.scale(-1,-1)}
        b.drawImage(tex,u*tex.width,v*tex.height,(U-u)*tex.width,(V-v)*tex.height,0,0,1,1);
        if(light<1){b.fillStyle="rgba(12,9,6,"+(1-light)+")";b.fillRect(0,0,1,1)}
        b.restore()
      }
    }
  }
  function projectMachine(q) {
    const p = q.side || {
        y: 0,
        h: DEF.dispenser.h,
        z: 0,
        edges: [
          [-0.7, 0.48],
          [0.44, 0],
          [0.7, 0.63],
        ],
      },
      top = [],
      bottom = [];
    for (const [x, z] of p.edges) {
      const d = q.z + z - p.z,
        k = q.z / d;
      const u = (x - cam.x) * k + cam.x - q.X;
      top.push([u, (EYE - p.y - p.h) * k - EYE + p.y, 0]);
      bottom.push([u, (EYE - p.y) * k - EYE + p.y, 0]);
    }
    q.P = [...top, ...bottom.reverse()];
    q.c = cen(q.P);
  }
  function machineFace(q, b, inside) {
    const P = q.cabinet,
      flip = q.X < 0;
    for (let j = 0; j < 2; j++) {
      const tex = inside
        ? DEF.dispenser.it
        : j
          ? world.pictures[58]
          : q.side
            ? world.pictures[53]
            : detail(q);
      const [a, y] = P[j],
        [z, v] = P[j + 1],
        lo = P[5 - j][1],
        hi = P[4 - j][1];
      const n = 28;
      for (let i = 0; i < n; i++) {
        const f = i / n,
          k = (i + 0.5) / n;
        b.drawImage(
          tex,
          (flip ? 1 - f - 1 / n : f) * tex.width,
          0,
          tex.width / n,
          tex.height,
          a + (z - a) * (flip ? f + 1 / n : f),
          y + (v - y) * k,
          Math.abs(z - a) / n + 0.004,
          lo - y + (hi - v - lo + y) * k,
        );
      }
    }
  }
  function bake(q) {
    const d = DEF[q.n],
      xs = q.P.map((p) => p[0]),
      ys = q.P.map((p) => p[1]);
    const x = Math.min(...xs),
      y = Math.min(...ys),
      w = Math.max(...xs) - x,
      h = Math.max(...ys) - y;
    const c = document.createElement("canvas"),
      b = c.getContext("2d"),
      px = Math.min(
        2048 / Math.max(w, h),
        clamp(sc(q.z) * dpr * S * 1.35, 110, 710),
      );
    c.width = Math.ceil(w * px);
    c.height = Math.ceil(h * px);
    b.setTransform(
      c.width / w,
      0,
      0,
      c.height / h,
      (-x * c.width) / w,
      (-y * c.height) / h,
    );
    b.beginPath();
    for (const p of q.P) b.lineTo(p[0], p[1]);
    b.closePath();
    b.clip();
    if(q.panels)panelTexture(q,b);
    else if (q.cabinet) machineFace(q, b, false);
    else b.drawImage(detail(q), d.b[0], d.b[1], d.w, d.h);
    b.globalCompositeOperation = "source-atop";
    for (let i = 0; i < q.P.length; i++) {
      const p = q.P[i],
        e = q.P[(i + 1) % q.P.length];
      if (!p[2]) continue;
      const dx = e[0] - p[0],
        dy = e[1] - p[1],
        len = hyp(dx, dy) || 1;
      const depth = Math.min(
        d.big === 2 ? 0.38 : d.stick ? 0.025 : d.big ? 0.255 : 0.154,
        len * 0.25,
        d.h * 0.27,
      );
      const dir = (q.c[0] - p[0]) * -dy + (q.c[1] - p[1]) * dx > 0 ? 1 : -1,
        nx = (-dy * depth * dir) / len,
        ny = (dx * depth * dir) / len;
      b.save();
      b.beginPath();
      b.moveTo(p[0], p[1]);
      b.lineTo(e[0], e[1]);
      b.lineTo(e[0] + nx - dx * 0.04, e[1] + ny - dy * 0.04);
      b.lineTo(p[0] + nx + dx * 0.04, p[1] + ny + dy * 0.04);
      b.clip();
      if(q.panels)b.drawImage(d.it,x,y,w,h);
      else if (q.cabinet) machineFace(q, b, true);
      else b.drawImage(nearArt.get(q.n)?.cut || d.it, d.b[0], d.b[1], d.w, d.h);
      const grad = b.createLinearGradient(p[0], p[1], p[0] + nx, p[1] + ny);
      grad.addColorStop(0, "#ffeedec7");
      grad.addColorStop(0.05, "#ffeedc29");
      grad.addColorStop(0.68, "#24130e0d");
      grad.addColorStop(1, "#100804bc");
      b.fillStyle = grad;
      b.fillRect(x, y, w, h);
      b.restore();
    }
    q.sp = { c, x, y, w, h };
  }

  function split(q, A, Z, delay = 0) {
    const a = A,
      b = Z,
      dx = b[0] - a[0],
      dy = b[1] - a[1],
      d = hyp(dx, dy);
    if (d < 0.03) return false;
    let l = [-dy / d, dx / d, (dy * a[0] - dx * a[1]) / d];
    if (l[1] < 0) l = l.map((v) => -v); /* l の正の側が下 */
    const lo = half(q.P, ...l),
      up = half(q.P, -l[0], -l[1], -l[2]);
    if (
      lo.length < 3 ||
      up.length < 3 ||
      area(lo) < 0.0045 ||
      area(up) < 0.0045
    )
      return false;
    const first = !q.cut,
      i = items.indexOf(q),
      dir = dx >= 0 ? 1 : -1;
    // Debounce only the fresh seam. Siblings can be struck independently.
    const nextHit = t + .055;
    if (first && q.side?.edges) q.cabinet = q.P;
    const mk = (P, isUp, strength=1) => {
      const c = cen(P),
        cs = Math.cos(q.r),
        sn = Math.sin(q.r),
        X = c[0] - q.c[0],
        Y = c[1] - q.c[1],
        k = {
          ...q,
          P,
          c,
          cut: true,
          in: null,
          id: Math.random(),
          x: q.c[0] + q.x + X * cs - Y * sn - c[0],
          y: q.c[1] + q.y + X * sn + Y * cs - c[1],
        };

      const normal = (isUp ? -1 : 1)*strength,
        nx = l[0] * cs - l[1] * sn,
        ny = l[1] * cs + l[0] * sn,
        heavy = !!DEF[q.n].big,
        force = (heavy ? 0.82 : 1.44) * rnd(0.82, 1.16);
      Object.assign(k, {
        free: true,
        nextHit,
        grounded: false,
        life: first ? (heavy ? 1.02 : 0.79) : 0.56,
        age: 0,
        vx:
          nx * normal * force +
          ((dx * cs - dy * sn) / d) * force * 0.36 +
          normal * 0.18,
        vy: ny * normal * force - (heavy ? 0.44 : 0.79),
        w: normal * dir * rnd(0.85, heavy ? 2.1 : 4),
        gravity: q.air && DEF[q.n].stick ? 4.5 : 9.8,
      });
      bake(k);
      return k;
    };

    // A single centre-line hit admits the cut. Outer blades only subdivide that hit.
    const pieces=[];
    for(const [poly,side] of [[lo,1],[up,-1]]){
      const [x,y,c]=l.map(v=>v*side), gap=10/sc(q.z);
      if(visualSword==="claw"){
        const outer=half(poly,x,y,c-gap),strip=half(poly,-x,-y,gap-c);
        if(outer.length>=3&&strip.length>=3&&area(outer)>.00004&&area(strip)>.00004){
          pieces.push(mk(outer,side<0,1.2),mk(strip,side<0,.32));continue;
        }
      }
      pieces.push(mk(poly,side<0))
    }
    if(visualSword==="odachi"&&odachi.current){
      const arc=odachi.current,wait=Math.min(.11,arc.n++*.026);
      for(const p of pieces){p.arc=arc;p.stagger=wait}
    }
    if(shuriken.current)for(const p of pieces)p.star=shuriken.current;
    items.splice(i,1,...pieces);
    if (first && q.side) {
      world.cut(q.side);
      cleared.add(q.side);
    }
    const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    burst(q, m, first, dir);

    if (q.grp && first)
      for (const o of items)
        if (o.grp === q.grp && !o.cut && o.n === "beam") {
          o.free = true;
          o.w = (q.X > o.X ? 1 : -1) * 0.5;
          o.vy = 0.4;
          o.cut = true;
        }
    if (first) onCut(q);
    else {
      combo++;
      comboT = rules.comboTime;
      best1 = Math.max(best1, combo);
      cuts++;if(shuriken.current?shuriken.tally():visualSword==="odachi"?odachi.tally():ledger.cut()){playStats.cut();dashSwing()}
      strokeN++;
      hud();
    }
    return true;
  }
  const at3 = (q, m) => {
    const c = Math.cos(q.r),
      s = Math.sin(q.r),
      X = m[0] - q.c[0],
      Y = m[1] - q.c[1];
    return [q.X + q.c[0] + q.x + X * c - Y * s, q.c[1] + q.y + X * s + Y * c];
  };
  function burst(q, m, first, dir) {
    const d = DEF[q.n],
      [X, Y] = at3(q, m),
      z = q.z,
      add = (k, n, o) => {
        const count = Math.ceil(n * (limit <= 32 ? 0.32 : 0.63));
        for (let i = 0; i < count; i++)
          fx.push({
            material: k === "chip" ? q.tex : null,
            u: clamp(m[0] / d.w + 0.5 + rnd(-0.07, 0.07), 0.06, 0.94),
            v: clamp(m[1] / d.h + 1 + rnd(-0.07, 0.07), 0.06, 0.94),
            k,
            X: X + rnd(-0.2, 0.2),
            Y: Y + rnd(-0.2, 0.2),
            z,
            vx: dir * rnd(0, 3) + rnd(-1.6, 1.6),
            vy: -rnd(0.5, 4),
            l: rnd(0.5, 1.2),
            r: rnd(0, 6),
            w: rnd(-9, 9),
            ...o(i),
          });
      };
    const C = {
      bamboo: ["#e6f0bd", "#7db64c"],
      stone: ["#c3c5c4", "#7e8183"],
      metal: ["#dfe7ee", "#8d969c"],
      wood: ["#f0cf98", "#a86c34"],
      paper: ["#fff3d2", "#d8b67c"],
      ceramic: ["#f6efe2", "#a08a6c"],
      soft: ["#ff7a3a", "#ffd9c4"],
      cloth: ["#fff", "#ff9ab8"],
    }[d.mat];
    add("chip", q.n === "take0" ? 4 : 10, () => ({
      c: pick(C),
      s: rnd(0.02, 0.06),
    }));
    if (d.out === "letter" && d.stick) {
      // One printed page tears into scraps. Only the mailbox contains envelopes.
      add("sheet", first ? 10 : 4, (i) => ({
        print: q.tex,
        reverse: d.it,
        u: rnd(0.08, 0.92),
        v: rnd(0.14, 0.86),
        l: rnd(0.26, 0.42),
        s: rnd(0.045, 0.092),
        p: rnd(0, 6),
        X: X + rnd(-0.11, 0.11),
        Y: Y + rnd(-0.065, 0.065),
        vx: (i % 2 ? -1 : 1) * rnd(0.9, 2.7) + dir * 0.38,
        vy: -rnd(0.55, 2.65),
      }));
    } else if (d.out === "letter")
      add("sheet", first ? 18 : 7, () => ({
        l: rnd(1.4, 2.6),
        s: rnd(0.12, 0.2),
        p: rnd(0, 6),
      }));
    if (d.out === "confetti")
      add("conf", first ? 26 : 10, () => ({
        l: rnd(1, 2.2),
        s: rnd(0.05, 0.09),
        c: pick([
          "#ff4a7a",
          "#ffd83d",
          "#4ad0ff",
          "#6affa0",
          "#c98aff",
          "#fff",
        ]),
        p: rnd(0, 6),
        vx: rnd(-3.4, 3.4),
        vy: -rnd(1, 5),
      }));
    if (d.out === "spark2")
      add("spark", 14, () => ({
        l: rnd(0.3, 0.8),
        c: pick(["#ffd24a", "#ff8a3a"]),
      }));
    if (d.out === "tire")
      add("tire", first ? 2 : 1, () => ({
        l: 3,
        s: 0.24,
        vy: -rnd(3, 6),
        vx: rnd(-4, 4),
      }));
    if (d.out === "flower") {
      add("flower", first ? 12 : 5, () => ({
        l: rnd(1.2, 2.4),
        s: rnd(0.06, 0.1),
        c: pick(["#ff7aa2", "#ffd34d", "#fff"]),
      }));
      add("wet", 14, () => ({
        l: rnd(0.4, 0.9),
        s: rnd(0.02, 0.05),
        c: "#bfe4ff",
      }));
    }
    if (d.out === "trash")
      add("trash", first ? 18 : 7, (i) => ({
        l: rnd(1.6, 3),
        s: rnd(0.07, 0.12),
        v: i % 4,
        vx: rnd(-3, 3),
        vy: -rnd(1, 5),
      }));
    if (d.out === "stew") {
      add("wet", 18, () => ({
        l: rnd(0.5, 1.1),
        s: rnd(0.03, 0.07),
        c: "#d98a34",
      }));
      add("chip", 12, () => ({
        l: rnd(1, 2),
        s: rnd(0.05, 0.08),
        c: pick(["#f07a24", "#f4e2a6", "#7ba23f", "#8a4a26"]),
      }));
    }
    if (d.out === "box")
      add("box", first ? 26 : 9, () => ({
        l: 3,
        s: rnd(0.13, 0.24),
        vx: rnd(-3.4, 3.4),
        vy: -rnd(1, 6),
        w: rnd(-5, 5),
      }));
    if (d.out === "foam")
      add("foam", first ? 34 : 12, () => ({
        l: rnd(1.6, 3),
        s: rnd(0.05, 0.09),
        p: rnd(0, 6),
        vy: -rnd(1, 4.4),
        vx: rnd(-2.6, 2.6),
      }));
    if (d.out === "chip2")
      add("chip", 14, () => ({
        l: rnd(0.6, 1.4),
        c: pick(["#8d969c", "#c9d0d5"]),
        s: rnd(0.05, 0.1),
      }));
    if (d.out === "can")
      add("can", first ? 14 : 5, () => ({
        l: 3,
        s: 0.09,
        c: pick(["#e2452f", "#f2b81d", "#3aa15c", "#7a4fc0"]),
      }));
    if (d.elec) add("spark", 7, () => ({ l: rnd(0.2, 0.5), c: "#ffe08a" }));
    if (mode === 2 && first)
      fx.push({
        k: "fire",
        X,
        Y,
        z: z - 0.02,
        vx: rnd(-0.3, 0.3),
        vy: -1.5,
        l: 1.5,
        s: 0.55,
        p: rnd(0, 6),
        r: 0,
        w: 0,
      });

    if (d.out === "glass" || q.n === "car")
      add("glass", first ? 10 : 3, () => ({ s: rnd(0.07, 0.19) }));
    if (d.out === "oil" || q.n === "bike")
      add("wet", 21, () => ({ s: rnd(0.02, 0.076), c: "#21180be9" }));
    if (d.out === "dust" || d.out === "can")
      add("mist", 9, () => ({
        s: rnd(0.12, 0.34),
        c: d.out === "can" ? "#d2faffac" : "#d1c4afbf",
      }));
    if (d.out === "fiber" || d.out === "saw" || q.n === "vase")
      add("fiber", 22, () => ({
        s: rnd(0.025, 0.115),
        c:
          q.n === "vase"
            ? "#683614"
            : d.out === "fiber"
              ? "#c2cee3"
              : "#d3945d",
      }));
    if (q.n === "boxes") add("box", 5, () => ({ s: rnd(0.1, 0.18) }));

    cutSnd(q);
  }
  let mode = -1,
    left = 0,
    num = 0,
    cuts = 0,
    combo = 0,
    comboT = 0,
    speed = 0,
    next = 0,
    rows = 0,
    move0 = 0,
    over = 0,
    hitT = 9,
    big = null,
    strokeN = 0;
  let hp = 3,
    safe = 0,
    mask = null,
    stickT = 0;
  let stopT = 0,
    zone = -1,
    stepN = 0,
    passT = 0,
    near = 0,
    best1 = 0;
  const ZONE = ["住宅街", "商店街", "工事中", "駅前", "妖怪街・宵の辻","妖怪街・傘小路","妖怪街・百鬼通り","妖怪街・鬼火横丁","台所","学校","オフィス","宇宙","スーパー","虹の国","ゲームセンター"];
  function onCut(q) {
    num++;
    if (mode === 1 && !over) {
      const b = DEF[q.n].big || 0;
      if (b) {
        if (!q.side) stopT = b === 2 ? 0.09 : 0.04;
      }
      if (b === 2) {
        say("大物、一刀両断！");
        if(visualSword!=="odachi")shake = 14;
        flash = 0.25;
        rubble(0.9, 0.5);
      }
      best1 = Math.max(best1, combo + 1);
      /* ぶつかる寸前で斬ると、一気に加速する */ if (
        q.z < contactDepth()+.82 &&
        Math.abs(q.X) < (DEF[q.n].cw || DEF[q.n].w) / 2 + 0.35 &&
        !q.hit &&
        !q.side
      ) {
        near++;

        say("間一髪！");
      }
    }
    cuts++;if(shuriken.current?shuriken.tally():visualSword==="odachi"?odachi.tally():ledger.cut()){playStats.cut();dashSwing()}
    combo++;
    comboT = rules.comboTime;
    strokeN++;
    shake = Math.max(shake, q.side ? 2 : mode ? 6 : 3);
    if (mode > 0) {
      if (q.n !== "cone") flash = Math.max(flash, calm ? 0 : 0.1);
    }
    if (mode === 0 && strokeN >= 6) say("一閃 " + strokeN + "本！");

    hud();
  }
  const say = (s) => {
    big = { s, l: 1 };
  };
  let cur = { w: 0 };
  let visualSword="katana";
  function start() {
    playStats.pause(false);
    visualSword=catalog.dashWeapon();if(visualSword==="odachi")odachi.prepare();

    $("dashShare").textContent = "共有";
      $("dashName").hidden =
      $("dashShare").hidden =
        true;
    if(phase==="pause")playStats.finish(false);guide129.start(["odachi","shuriken"].includes(visualSword)?visualSword:"dash");newRun();lastWarning=-1;ledger.begin("dash",visualSword==="shuriken"?"手裏剣":visualSword==="odachi"?"妖刀":null,null,()=>[Math.floor(dist),best1]);playStats.begin("dash",visualSword==="shuriken"?"手裏剣":visualSword==="odachi"?"妖刀":undefined);
    $("revive").hidden=true;
    $("bar").value = 0;

    strokeN = 0;
    unlockSound();mix.enter("dash");mix.start("kamae");
    arcade.win(false);
    document.body.classList.remove("paused96");phase = "run";
    arcadeMusic.play("dash");
    mode = 1;
    dist =
      combo =
      comboT =
      best1 =
      over =
      cuts =
      num =
      stopT =
      shake =
      flash =
      safe =
      stickT =
        0;
    mask = big = null;
    next = 0;
    sideCursor = 0;
    focusRow = -1;
    cleared.clear();
    for(const [i,j] of jobs)if(i>1&&j.ready)retireGroup(i);
    requestGroup(10);if(jobs.get(10).ready)requestGroup(1);
    world.reset();
    prefetch(0);
    $("quit").hidden = false;

    stepN = 0;
    speed = rules.speeds[0];
    glassHit=null;hp = rules.lives;
    zone = 0;
    hitT = 9;

    fx = [];
    trail = [];
    items = [];
    stagePool = [];
    cam = { x: 0, y: 0 };
    $("menu").hidden = true;
    $("hud").hidden = false;
    hud();
    ready();
    nz("lowpass",840,170,1,.23,.68,.016,false,.002);
  }
  function placeLabel(){
    const node=$("place"),cap=rules.gates[course.era],remaining=Math.ceil(cap-dist);
    const near=teaStops.has(cap)&&remaining>0&&remaining<=150;
    const text=near?"茶屋まであと "+remaining+"m":course.boss?"落ち武者":ZONE[zone];
    if(node.textContent!==text)node.textContent=text;
    node.classList.toggle("approach162",near)
  }
  function hud() {
    showLife(hp,$("hp"),course.lid);
    $("hud").classList.toggle("danger", hp === 1);arcadeMusic.danger(hp===1);
    if (tone)
      tone.frequency.setTargetAtTime(
        hp === 1 ? 8700 : 21000,
        ac.currentTime,
        0.06,
      );
    $("hp").setAttribute("aria-label", "残り " + hp + " 回");
    $("num").textContent = Math.floor(dist) + " m";
    placeLabel();
  }
  const zoneAt=d=>{
    const block=dashRoute.find(r=>d<r.end)||dashRoute.at(-1);
    return block.key==="lantern"?4+Math.floor((d-block.start)/125):
      block.key==="city"?Math.floor(d/125):ZONE.indexOf(block.name)
  };
  function relocate(station){
    const r=dashRoute.find(r=>station>=r.source&&station<r.source+r.length);
    return r.start+station-r.source
  }

  // Course balance. Distances in metres, times in seconds. Each schedule
  // entry is [activation, encounter station, targets with x and depth offsets].
  const rules = {
    gates:dashRoute.map(r=>r.end), end:dashRoute.at(-1).end, quiet:50, bossLife:9, bossCycle:3.28, counterWindow:1.45, hitsPerOpening:3, hitLine:.89,
    speeds: [7, 7, 10, 12, 14, 14, 14, 14.5, 15, 15, 14,14.5,15,15,15.5,15.5,16,16,16.5,17,17,17,17,17.5,17.5,17.5,18,18,18,18,18,18,18,18,18,18.2,18.4,18.6,18.8,19,19,19.2,19.3,19.4,19.5,19.6,19.7,19.8,19.9,20].map(v=>v*.91),
    ramp: 24,

    airArc: 0.42,
    airDrift: 0.48,
    airTurn: 0.28,
    section: 100,
    lives: 3,
    immunity: 1.6,
    reach: 20,
    weaponReach:{shuriken:26},
    comboTime: 1.55,
    change: 400,
    signal: 1.2,
    vendingHealth: 3,
    repeatHit: 0.095,
    canSpeed: 5,
    canCount: 16,
    poleTime: 0.86,
    loot: [
      [249,"lid",-1.12],[441,"aid",1.18],[716,"lid",1.12],[946,"aid",-1.12],
      [1257,"lid",-1.14],[1512,"aid",1.17],[1788,"lid",1.1],[1912,"aid",-1.17],[2178,"lid",1.14],[2498,"aid",-1.16],[2785,"lid",1.15],
      [3175,"aid",-1.1],[3388,"lid",1.08],[3784,"aid",1.1],[3969,"lid",-1.1],
      [4358,"aid",-1.12],[4558,"lid",1.14],[4897,"aid",1.12]
    ],
    schedule: [
      [60, 91, "bike"],
      [77, 105, "car"],
      [111, 126, "flyer"],
      [126, 141, "test"],
      [141, 156, "pants"],
      [156, 171, "vase"],
      [171, 186, "bucket"],
      [186, 200, "pot"],
      [200, 229, "car:.94"],
      [200, 215, "kotatsu"],
      [270, 285, "fridge"],
      [271, 299, "truck:-.72"],
      [285, 299, "drum:1.22:1"],
      [300, 315, "bath"],
      [301, 328, "car:-.76 bike:.77:2"],
      [321, 349, "car:-.55"],
      [329, 345, "desk:-.27 chair:1.04:1"],
      [345, 363, "bike:.62 drum:-1.3:1"],
      [349, 366, "cone:-1.68"],
      [360, 380, "piano"],
      [370, 395, "bike:-.68 car:.86:3"],
      [415, 427, "fallpole"],
      [430, 444, "mailbeast"],
      [450, 464, "mailbeast:-1.04 mailbeast:1.04"],
      [470, 498, "dispenser"],
      [519,558,"geta"],[542,581,"lacquer"],[561,600,"kimono"],[588,627,"kasa"],
      [611,650,"parasol:-.72 geta:.69:3"],[628,667,"saya"],[650,689,"tubspirit"],
      [677,716,"cask:-.78 paperLamp:.78:3"],[695,734,"kimono"],[711,750,"lacquer"],
      [741,780,"soulmirror"],[761,800,"geta:-.83 saya:.7:2"],[781,820,"haycart"],
      [806,845,"kasa:-.84 tubspirit:.8:4"],[831,870,"kimono:-.82 paperLamp:.83:2"],
      [853,892,"oniLamp"],[875,914,"saya:-.86 geta:.86:2"],[899,938,"soulmirror"],
      [927,966,"oniLamp:-.84 kasa:.82:3"],
      [1018,1057,"dishes"],[1037,1076,"ricepot"],[1052,1091,"fork:-.7 spoon:.74:2"],
      [1077,1116,"pot"],[1092,1131,"teapot"],[1114,1153,"bowls:-.85 dishes:.77:2"],
      [1130,1169,"kettle"],[1154,1193,"micro"],[1171,1210,"butterknife:-.72 fork:.7:4"],
      [1186,1225,"fridge"],[1215,1254,"ricepot:-.8 kettle:.8:2"],[1233,1272,"spoon"],
      [1248,1287,"teapot:-.7 bowls:.72:3"],[1270,1309,"pot"],[1289,1328,"dishes"],
      [1304,1343,"fork:-.85 spoon:0:2 butterknife:.85:4"],[1334,1373,"micro"],
      [1354,1393,"ricepot:-.74 dishes:.7:2"],[1371,1410,"kettle"],[1399,1438,"curry"],
      [1424,1463,"teapot:-.75 spoon:.78:3"],[1441,1480,"fridge"],[1463,1502,"bowls"],
      [1487,1526,"curry:-.76 dishes:.74:3"],[1506,1545,"fork"],[1523,1562,"spoon:-.72 kettle:.8:2"],
      [1545,1584,"butterknife"],[1560,1599,"bowls:-.85 teapot:.82:2"],[1591,1630,"curry:-.88 curry:.88:2"],
      [1613,1652,"dishes:-.82 spoon:.83:2"],[1637,1676,"pot"],
      [1710,1749,"eraser"],[1730,1769,"ballpen:-.72 pencil:.75:2"],[1747,1786,"protractor"],
      [1768,1807,"schooldesk"],[1786,1825,"notebook:-.72 chalk:.8:4"],[1801,1840,"pencilbox"],
      [1822,1861,"satchel"],[1839,1878,"test:-.79 eraser:.77:2"],[1860,1899,"wallclock"],
      [1882,1921,"speaker"],[1901,1940,"protractor:-.83 ballpen:.82:2"],
      [1918,1957,"pencil:-.9 notebook:0:2 chalk:.92:4"],[1935,1974,"bell"],[1956,1995,"speaker:-.78 pencilbox:.76:2"],
      ...[
        [248,"bike:-.55"],[266,"drum:.65"],[407,"bike"],[538,"paperLamp"],
        [570,"saya:.73"],[613,"geta:-.6"],[765,"parasol"],[952,"paperLamp:.58"],
        [1041,"fork"],[1104,"bowls"],[1360,"spoon"],[1492,"dishes:.6"],[1614,"fork:-.6"],
        [1739,"bell"],[1800,"redbag:.7"],[1911,"pencil"],
        [2013,"redbag"],[2029,"bell:-.7 eraser:.75:3"],[2046,"greenDesk"],[2063,"test:.5"],
        [2078,"protractor:.72 chalk:-.72:2"],[2097,"speaker"],[2114,"ballpen"],[2132,"greenDesk:-.7 redbag:.81:3"],
        [2149,"notebook"],[2165,"wallclock"],[2182,"bell:.6 pencilbox:-.68:2"],[2198,"satchel"],
        [2214,"pencil:-.8 eraser:.78"],[2233,"speaker:.76 bell:-.73:3"],[2254,"test"],[2274,"redbag:-.7 greenDesk:.75:2"],
        [2340,"swivel"],[2356,"files"],[2372,"laptop:-.82 landline:.81:2"],[2390,"binders"],
        [2406,"brief"],[2422,"wallclock:.74 files:-.7:3"],[2441,"copier"],[2461,"laptop"],
        [2477,"landline:-.7 brief:.72:3"],[2493,"swivel"],[2509,"files"],[2525,"binders:-.78 ballpen:.76:2"],
        [2544,"copier"],[2562,"laptop:.77 landline:-.72:3"],[2578,"brief"],[2595,"wallclock"],
        [2611,"files:-.9 ballpen:0:2 landline:.88:4"],[2631,"swivel"],[2647,"copier:.56"],
        [2667,"brief:-.73 binders:.7:2"],[2683,"laptop"],[2699,"files"],[2716,"landline:.74 swivel:-.78:3"],
        [2733,"ballpen"],[2749,"wallclock"],[2766,"copier:-.81 brief:.78:3"],[2787,"binders"],
        [2803,"swivel:.7 laptop:-.73:2"],[2819,"landline"],[2836,"files:-.82 ballpen:.75:2"],
        [2854,"copier"],[2875,"laptop:-.76 brief:.77:2"],
        [2940,"meteor"],[2956,"solar:-.84 spacehat:.84:2"],[2976,"saucer"],[2993,"meteor:.65"],
        [3015,"scope"],[3034,"comet:-.67 solar:.78:3"],[3053,"capsule"],[3074,"spacehat:.58 meteor:-.78:3"],
        [3095,"saucer"],[3121,"comet"],[3139,"scope:-.74 capsule:.78:3"],[3161,"solar"],
        [3181,"meteor:-.94 spacehat:0:3 comet:.93:5"],[3203,"capsule"],[3226,"saucer:.45"],
        [3252,"solar:-.78 comet:.78:3"],[3271,"scope"],[3291,"meteor:.62 capsule:-.7:3"],
        [3314,"capsule"],[3338,"comet:.8 spacehat:-.82:2"],[3360,"scope:-.72 meteor:.8:4"],
        [3380,"solar"],[3402,"saucer:-.7 comet:.82:5"],[3432,"capsule:.67 solar:-.77:3"],
        [3454,"comet"],[3476,"saucer"],
        [3552,"basket"],[3574,"milkBox"],[3594,"banana"],[3613,"watermelon"],
        [3631,"milkBox:-.8 banana:.78:3"],[3650,"basket"],[3672,"watermelon:.65 milkBox:-.68:3"],
        [3691,"banana"],[3710,"milkBox:-.96 basket:0:3 watermelon:.98:6"],[3733,"fruitCart"],
        [3761,"basket:-.65 milkBox:.71:2"],[3780,"banana:.55 watermelon:-.71:3"],
        [3804,"watermelon"],[3829,"fruitCart:.42"],[3855,"milkBox:-.91 watermelon:0:2 banana:.94:4"],
        [3878,"basket"],[3897,"basket:.71 banana:-.88:4"],[3916,"watermelon"],
        [3936,"fruitCart:-.72 milkBox:.82:3"],[3962,"banana:.74 basket:-.75:3"],
        [3983,"milkBox"],[4003,"fruitCart:-.94 fruitCart:.94:6"],[4032,"milkBox"],
        [4051,"basket:-.66 watermelon:.76:4"],[4075,"fruitCart:.52 banana:-.89:3"],
        [4152,"sugarStar"],[4172,"floss"],[4192,"cocoa"],[4211,"sugarStar:.75 floss:-.84:3"],
        [4230,"berryRing"],[4258,"cocoa:.62 sugarStar:-.82:3"],[4278,"floss"],
        [4299,"sugarStar:-.98 cocoa:0:3 floss:.98:6"],[4323,"berryRing:.48"],
        [4351,"floss:.73 cocoa:-.79:2"],[4371,"sugarStar"],[4391,"berryRing"],
        [4416,"cocoa:-.76 sugarStar:.76:3"],[4438,"berryRing:-.66 floss:.88:4"],
        [4466,"floss:.91 sugarStar:0:2 cocoa:-.92:5"],[4487,"floss"],[4507,"cocoa:.61 sugarStar:-.78:3"],
        [4527,"berryRing"],[4554,"floss:-.8 cocoa:.81:4"],[4576,"sugarStar"],
        [4598,"berryRing:-.99 berryRing:.99:6"],[4627,"floss"],[4646,"cocoa:-.81 sugarStar:.8:3"],
        [4673,"berryRing:.76 floss:-.78:4"],
        [4752,"cabinet"],[4771,"prize"],[4791,"prize:-.81 cabinet:.83:3"],[4814,"grabber"],
        [4840,"cabinet:.76 prize:-.73:3"],[4861,"prize:-.95 grabber:0:2 prize:.94:5"],
        [4884,"grabber:.52"],[4909,"prize:-.94 cabinet:0:2 prize:.94:5"],
        [4930,"cabinet:-.8 prize:.81:4"],[4951,"grabber:-.68 prize:.77:4"],[4979,"prize:.79 cabinet:-.76:3"]
      ].map(([at,n])=>[at-39,at,n])
    ],
  };
  rules.loot=rules.loot.map(([at,n,x])=>[relocate(at),n,x]).sort((a,b)=>a[0]-b[0]);
  // Keep one single encounter in the first 50 m after each jump.
  const introductions=new Set();
  const waves = rules.schedule
    .map(([start, at, names]) => {
      at=relocate(at);
      const entries = names.split(" ").map((s) => {
        const [n, x = 0, z = 0] = s.split(":");
        return { n, x: +x, z: +z };
      });
      return [
        at - 39,
        entries.map((e) => e.n),
        entries,
        at,
      ];
    })
    .sort((a, b) => a[0] - b[0])
    .filter(row=>{
      const r=dashRoute.find(r=>row[3]<r.end);
      if(!r.start||row[0]>=r.start+rules.quiet)return true;
      if(row[3]<r.start+rules.quiet||introductions.has(r))return false;
      introductions.add(r);row[1].length=row[2].length=1;
      return true
    });
  const airborne = new Set(["scope","comet","capsule","banana","watermelon","milkBox","sugarStar","cocoa","floss","berryRing","prize","radish","pants", "test", "flyer", "pot", "vase", "bucket","parasol","paperLamp","kettle","saya","kimono","geta","fork","spoon","butterknife","dishes","bowls","eraser","protractor","ballpen","pencil","notebook","chalk","wallclock","bell","files","landline","solar","meteor","spacehat","saucer"]);
  const enemies = new Set(["fruitCart","berryRing","grabber","fallpole", "mailbeast", "dispenser","oniLamp","kasa","soulmirror","tubspirit","curry","speaker","copier","saucer"]);
  const course = {};
  function newRun() {
    odachi.clear();
    Object.assign(course, {
      quietTime:0,era:0,warp:null,boss:null, clearedBoss:false, recovery:0,
      lid: false,
      lootIndex: 0,
      revived:false,token:Symbol(),
      wires: new Set(),
      pulse: 0,
      lastX: null,
    });
  }
  const easeIn = (x) => {
    const u = clamp(x, 0, 1);
    return u * u * (3 - 2 * u);
  };
  function releaseRow([start, , entries, at], prev) {
    const row=entries.slice(),first=row[0];
    if((!course.era||start>=dashRoute[course.era].start+rules.quiet)&&arcade.tier&&first&&!enemies.has(first.n)&&!["fallpole","piano","fridge","bath"].includes(first.n)&&row.length<3&&next%(arcade.tier===2?2:3)===0){
      row.push({...first,x:first.x>0?-1:1,z:first.z+3.8})
    }
    for(const {n,x:lane,z} of row){
      const x=lane*(1+arcade.tier*.13);
      const depth = at + z - prev;
      const q = make(n, x, depth, {
        start,
        station: at + z,
        origin: x,
        enemy: enemies.has(n),
        air: airborne.has(n),
        age0: 0,
        health: ["fruitCart","berryRing","grabber"].includes(n)?(at>=4900?3:2):n === "dispenser" ? rules.vendingHealth : ["oniLamp","kasa","soulmirror","tubspirit","curry","speaker","copier","saucer"].includes(n)?(at===relocate(1995)?3:2):1,
        lastStrike: -10,
      });

      if(at===3733&&n==="fruitCart")say("カートを２回斬れ");
      if(at===4230&&n==="berryRing")say("砂糖の弾を斬れ");
      if(at===4814&&n==="grabber")say("降りてくる爪を斬れ");
      if(n==="dispenser")say("自販機を３回斬れ");
      if (q.air) q.direction = next % 2 ? 1 : -1;
      if (n === "fallpole") {
        const p = world.props.find((p) => p.id === 52 && p.z === at);
        if (p && cleared.has(p)) continue;
        if (p) {
          world.cut(p);
          cleared.add(p);
          items = items.filter((o) => o.side !== p || o.cut);
        }
      }
      items.push(q);
    }
  }
  function spawnLoot(n, at, x, prev) {
    items.push(
      make(n, x, at - prev, {
        bonus: true,
        y: -0.66,
        start: dist,
        station: at,
      }),
    );
  }
  function pickup(q) {
    const full = hp === rules.lives;
    if (q.n === "aid") {
      glassHit=null;hp = Math.min(rules.lives, hp + 1);
      say(full ? "ライフ満タン" : "ライフ ＋1");
    } else {
      course.lid = true;
      say("盾を獲得！");
    }
    if (q.n === "aid") {
      osc("sine", 510, 820, 0.19, 0.27);
      osc("sine", 820, 1080, 0.28, 0.16, 0.068);
    } else {
      impactLayer(0, 1.58, 0.45);
      osc("sine", 1260, 1240, 0.39, 0.14, 0.025);
    }
    hud();
  }
  function clearInput() {
    inp.on = false;
    inp.id = null;
    inp.l = null;
    trail = [];
    for (const q of items) q.in = null;
  }
  function panel(state, title, tag, sub, button) {
    clearInput();ledger.clock(true);
    arcade.win(state==="result");$("runOwner").hidden=state!=="result";
    document.body.classList.toggle("paused96",state==="pause");phase = state;playStats.pause(state!=="run");
    if(state==="pause"){odachi.pause();mix.flush();arcadeMusic.pause()}
    $("menu").hidden = false;
    $("hud").hidden = true;
    $("ttl").textContent = title;
    $("tag").textContent = tag;
    $("sub").textContent = sub;
    $("go").classList.toggle("strike168",button==="ズバる");$("go").textContent = button;
    $("guide").hidden = state === "result";
    $("go").hidden = !button;
    $("quit2").hidden = state !== "pause";
    if(state!=="result")$("revive").hidden=true;
  }
  function result() {

      $("dashName").hidden =
      $("dashShare").hidden =
        false;
    const wasBoss=!!course.boss;
    const canContinue=hp===0&&over>0&&!course.revived&&dist<rules.end&&ledger.eligible();
    if(canContinue)catalog.event("復活表示","dash");
    $("revive").hidden=!canContinue;
    $("revive").disabled=false;
    $("revive").textContent="無料で続きから（1回だけ）";
    if (tone) tone.frequency.setTargetAtTime(21000, ac.currentTime, 0.06);
    let best = 0;
    const m = Math.floor(dist);
    guide129.result("dash",m<60);ledger.end(m,best1);friendTest.finish(true);
    try {
      const key = arcade.dashKey+(["odachi","shuriken"].includes(visualSword)?"-special":"");
      const prev=Number(previewLocal.getItem(key))||0;best=Math.max(m,prev);mix.end(m>prev);
      if(!teaPreview)previewLocal.setItem(key, best);
    } catch {}
    panel(
      "result",
      m + " m",
      arcade.name+"　"+(m === rules.end ? "走破" : ZONE[zone]),
      mine + "個を斬った　最大" + best1 + "連斬　最高" + best + "m",
      "もう一回ズバる",
    );
    $("sub").textContent=ledger.difference()+"\n"+catalog.reward("dash",m);
    const owner=$("runOwner"),key=arcade.dashKey+(["odachi","shuriken"].includes(visualSword)?"-special":"")+"-owner";
    let who=arcade.profile||"プレイヤー";
    function show(){
      owner.textContent=(ledger.last?.place?"この端末で"+ledger.last.place+"位　":"復活あり　")+who+"　✎ 名前変更";
      if(m===best)try{previewLocal.setItem(key,who)}catch{}
    }
    owner.onclick=()=>arcade.rename(who,n=>{who=n;show()});
    show();mode = -1;
  }
  $("revive").onclick=()=>{
    if($("revive").hidden||phase!=="result"||hp!==0||course.revived||$("revive").disabled)return;
    const button=$("revive"),token=course.token;
    const valid=()=>phase==="result"&&course.token===token&&!course.revived;
    const restore=()=>{
      if(!valid())return;
      course.revived=true;button.hidden=true;$("quit").hidden=false;
      $("dashShare").hidden=$("dashName").hidden=true;
      ledger.revive();$("runOwner").hidden=true;mode=1;over=stopT=flash=shake=combo=comboT=0;
      glassHit=null;hp=rules.lives;safe=2;hitT=9;mask=big=null;
      if(course.boss){
        const b=course.boss;
        b.attack=b.age0+2.2;b.open=0;b.live=b.sound=b.shot=false;
      }
      resume();ready();say("復活！");
    };
    continue132(button,"dash",restore);
  };
  function resume() {
    odachi.resume();
    document.body.classList.remove("paused96");ledger.clock(false);
    playStats.pause(false);
    audio();mix.enter("dash");
    arcade.win(false);
    phase = "run";
    arcadeMusic.play("dash");
    $("menu").hidden = true;
    $("hud").hidden = false;
    hud();
    last = performance.now();
  }
  function pause() {
    if(blocking)return;
    if (phase === "run" && !over){guide129.hide();clearInput()}
    if (phase === "run" && !over)
      panel("pause", "一時停止", Math.floor(dist) + " m", ZONE[zone], "再開");
  }

  $("dashShare").onclick = async () => {
    let title = "ズバババーン",
      text =
        title + "　疾走斬り・"+arcade.name+" " + Math.floor(dist) + "m　" + mine + "個を斬った！",
      url = new URL("./dash.html", location.href).href;
    try {
      if (navigator.share) await navigator.share({ title, text, url });
      else {
        await navigator.clipboard.writeText(text + " " + url);
        $("dashShare").textContent = "コピーしました";
      }
    } catch (e) {
      if (e.name !== "AbortError") prompt("共有", text + " " + url);
    }
  };
  const back125=document.querySelector('a[href="./?home=1"]');
  back125.addEventListener("click",()=>{playStats.finish(phase==="result");back125.href=friendTest.url("./?home=1")});
  friendTest.paint();
  if(ledger.dev)document.querySelector("nav a").href+="&dev=1";
  const teaPreview=ledger.dev&&new URLSearchParams(location.search).get("tea")==="1";
  if(infinite157.demo){
    previewSession.removeItem("dashGo");
    $("guide").hidden=true;$("tag").textContent="確認用　・　保存なし";
    $("ttl").textContent="無限の間";$("sub").textContent="武器を選んで開始";
    const sel=document.createElement("select");sel.id="testBlade";sel.style.cssText="font-size:17px;color:white;background:#192738;padding:10px;border-radius:10px";
    for(const [k,v] of Object.entries({katana:"日本刀",kitchen:"包丁",beam:"ビームサーベル",claw:"三本かぎ爪"}))sel.add(new Option(v,k));
    $("go").before(sel);
    for(const [title,run,through] of [["疾走斬り　走破から",true,true],["疾走斬り　無限の間から",true,false],["斬り放題　無限の間",false,false]]){
      const b=document.createElement("button");b.textContent=title;b.style.cssText="display:block;margin:6px auto;min-height:44px;font-size:16px;width:96%";
      $("go").before(b);b.onclick=async()=>{
        if(phase!=="title")return;
        audio();$("menu").hidden=true;
        if(through){
          phase="prepare";infinite157.prepare(true).catch(()=>{});
          b.textContent="準備中…";$("menu").hidden=false;
          const era=dashRoute.length-1;
          try{await loadGroup(era+1)}catch{phase="title";b.textContent="再試行";return}
          start();guide129.hide();visualSword=sel.value;course.era=era;dist=4960;stepN=dist;zone=zoneAt(dist);
          next=waves.length;focusRow=next-1;course.lootIndex=rules.loot.length;
          sideCursor=world.props.length;hud();last=performance.now();return
        }
        phase="infinite";infinite157.start({run,weapon:sel.value,audio})
      }
    }
    $("go").hidden=true;
  }
  if(teaPreview){
    previewSession.removeItem("dashGo");
    for(const m of teaStops){
      const b=document.createElement("button");b.textContent=m+"m 茶屋の直前から";b.id="test"+m;
      b.style.cssText="display:block;margin:6px auto;min-height:44px;font-size:16px;width:90%";
      $("go").before(b);
      b.onclick=async()=>{
        if(phase!=="title")return;
        $("go").disabled=true;unlockSound();phase="prepare";loadTea();
        const era=rules.gates.indexOf(m);
        b.textContent="準備中…";
        try{await loadGroup(era+1)}catch{$("go").disabled=false;phase="title";b.textContent="再試行 "+m+"m";return}
        $("go").disabled=false;document.querySelectorAll('[id^="test"]').forEach(x=>x.remove());
        start();guide129.hide();course.era=era;dist=m-33;stepN=dist;
        zone=zoneAt(dist);hp=m===2200?2:3;combo=17;comboT=8;
        next=waves.findIndex(w=>w[0]>=m);focusRow=next-1;
        course.lootIndex=rules.loot.findIndex(row=>row[0]>m);
        sideCursor=world.props.findIndex(o=>o.z>=m);hud();last=performance.now();
      }
    }
  }
  $("pause").onclick = pause;
  $("quit").onclick = $("quit2").onclick = () => {
    playStats.finish();
    mine = cuts;
    result();
  };
  $("go").onclick = () => (phase === "pause" ? resume() : start());
  window.restartDash96=start;reviewUI();
  try {
    mute=previewSession.getItem("dashMuted")==="yes"||previewLocal.getItem("mute102")==="true";
    previewSession.removeItem("dashMuted");
    $("snd").textContent=mute?"音 なし":"音 あり"
  } catch {}
  $("snd").onclick = () => {
    audio();
    mute = !mute;try{previewLocal.setItem("mute102",String(mute))}catch{}
    if(!mute&&phase==="run")arcadeMusic.play("dash");
    $("snd").textContent = mute ? "音 なし" : "音 あり";
    if (master) master.gain.value = mute ? 0 : 0.9;
  };
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      pause();
      ac?.suspend().catch(()=>{});
    }else if(ac&&!mute){audio();
    }
  });
  addEventListener("blur", pause);
  let retryAudio=0;
  function unlockSound(){
    if(mute||document.hidden)return;
    audio();
    if(!ac)return;
    if(ac.state!=="running"){
      ac.resume().catch(()=>{});
      const warm=ac.createBufferSource();warm.buffer=ac.createBuffer(1,1,ac.sampleRate);
      warm.connect(master);warm.start();
      clearTimeout(retryAudio);
      retryAudio=setTimeout(()=>{if(!document.hidden&&!mute&&phase==="run"&&ac?.state!=="running")audio()},260);
    }
  }
  for(const evt of ["pointerdown","pointerup","touchend","keydown"])addEventListener(evt,unlockSound,{passive:true,capture:true});
  addEventListener("pageshow",()=>{if(ac&&!mute)audio()});

  let mine = 0;
  function finish(ko) {
    ledger.clock(true);
    mine = cuts;
    clearInput();
    inp.on = false;
    for (const q of items) q.in = null;
    $("quit").hidden = true;
    over = 0.001;
    $("hud").hidden = true;
    chin();
  }
  /* 時間切れ：チン。一拍おいて、残りが全部いっせいに割れる */
  function finale() {
    mask = null;
    flash = calm ? 0 : 0.4;
    shake = calm ? 0 : 14;
    rubble(1.3, 0.8);
    const L = items.filter((q) => !q.cut && q.z < 14);
    for (const q of L) {
      const y = -rnd(0.4, Math.min(2.4, -DEF[q.n].b[1] * 0.8)),
        a = rnd(-0.5, 0.5);
      split(q, [-3, y - 3 * a], [3, y + 3 * a]);
    }
    big = { s: "ズバババーン", l: 1.5 };
  }
  let glassHit;
  function collisionGlass(stage){
    const mk=(w,h)=>{const c=document.createElement("canvas");c.width=w;c.height=h;return c};
    glassHit={...impact.fracture(W*.5,H*.55,stage,W*(stage===1?.34:stage===2?.74:1.7),true,{W,H,S,dpr,rnd,TAU,hyp,mk}),stage,age:0};
    mix.play("crack",.95);mix.play("shatter",.85,.86,.035)
  }
  function drawHit(){
    if(!glassHit)return;
    const {age,surf,fragments,stage}=glassHit;
    if(age>1.04){glassHit=null;return}
    g.save();
    if(stage<3||age<.16){
      g.globalAlpha=Math.min(1,(1.04-age)*1.55);g.drawImage(surf,0,0,W,H)
    }else{
      const t=age-.16;
      g.globalAlpha=Math.min(1,(1.04-age)*2);
      for(const f of fragments){
        g.save();g.translate(f.x+t*f.vx,f.y+t*(f.vy+H*2*t));g.rotate(f.w*t);g.translate(-f.x,-f.y);
        g.beginPath();for(const p of f.p)g.lineTo(...p);g.closePath();
        g.fillStyle="#cceaff44";g.strokeStyle="#ecf8ffab";g.fill();g.stroke();g.restore()
      }
    }
    g.restore()
  }
  function safeHit(q) {
    if (course.warp || safe > 0) return;
    safe = rules.immunity;
    if (course.lid) {
      course.lid = false;
      say("盾で防いだ！");
      chin();
    } else {
      hp--;collisionGlass(3-hp);mix.play("hit");
      combo = 0;
      hitT = 0;
      shake = calm ? 0 : 8;
      nz("lowpass", 420, 50, 1.4, 0.28, 1.15, 0, true, 0.001, true);
      if (DEF[q.n].stick) {
        mask = { tex: q.tex, l: 0.32, r: 0.26 };
        say("ペタッ");
      } else say("ゴンッ！");
      if (!hp) finish(true);
    }
    hud();
  }
  function shot(q, n, dir) {
    const can = n === "soda";
    const round = make(n, q.X, q.z - 0.14, {
      bullet: true,
      owner: q.id,
      source: q.X,
      aim: dir,
      y: can ? -1.23 : -1.16,
      range: q.z,
      flySpeed: n==="letters"?2.25:can ? rules.canSpeed : 2,
      spin2: n==="letters"?0:dir < 0 ? -4 : 4,
    });
    items.push(round);
    nz("bandpass", can ? 1030 : 590, 132, 0.9, 0.23, 0.56);
  }
  let lastWarning=-1;
  function tickObject(q, dt) {
    const d = DEF[q.n];
    if(!mix.old&&!q.side&&!q.cut&&!q.cued&&q.z>1.3&&q.z<5&&!q.life&&!q.boss){
      q.cued=true;
      if(t-lastWarning>.48){lastWarning=t;nz("bandpass",1600,920,4,.085,.47,0,false,.001)}
    }
    if(q.boss){
      q.age0+=dt;
      const delta=q.attack-q.age0, open=q.open>q.age0;
      q.wind=!q.shot?easeIn(1-delta/1.08):0;
      q.swing=clamp(-delta/.54,0,1);
      q.live=!q.shot&&delta<=.055&&delta>=-.54;
      if(delta<=0&&!q.sound&&!q.shot){
        q.sound=true;nz("bandpass",3600,310,.9,.44,.84);
      }
      const lunge=open?0:Math.sin(Math.PI*q.swing);
      q.z=bossDistance()*(1+.09*q.wind-.12*lunge-.06*Number(open))+4*(1-easeIn(q.age0/.72));
      q.X=q.sign*(.24*q.wind-.18*lunge);
      q.y=.08*q.wind-.09*lunge;
      q.r=q.sign*(.09*q.wind-.18*lunge);
      if(delta<-.54&&!q.shot){q.shot=true;safeHit(q)}
      if(delta < -rules.bossCycle+1.16){
        q.turn=(q.turn+1)%3;q.sign=q.turn===1?-1:1;
        q.attack+=rules.bossCycle;q.shot=q.sound=false;
      }
      return;
    }
    if (q.side) {
      if (q.side.id === 54) return;
      q.X = q.side.x;
      if(q.side.faces&&q.z>1)projectClassroom(q);
      if (q.side.edges && q.z > 1) projectMachine(q);
      return;
    }
    if (q.bonus) {
      q.y = -0.7 - 0.055 * Math.sin(t * 4);
      return;
    }
    if (q.bullet) {
      q.z -= dt * q.flySpeed * [1,1.27,1.58][arcade.tier];
      const u = clamp(1 - q.z / q.range, 0, 1);
      q.X = q.source * (1 - u) + q.aim * u;
      q.y = -1.14 - 0.32 * Math.sin(Math.PI * u) + 0.085 * u;
      if(q.n==="letters"){
        const a=easeIn(u/.36);
        q.X=q.source*(1-a)+q.aim*a;
        q.y=-1.13-.94*Math.sin(Math.PI*u)-.32*u;
        q.r=.13*Math.sin(7*u);
      }
      return;
    }
    const u = clamp((dist - q.start) / (q.station - q.start), 0, 1);
    q.age0 += dt;
    if(q.n!=="fallpole")q.z=q.station-dist;
    if((q.n==="copier"||q.n==="saucer")&&q.age0>rules.signal&&!q.fired){
      q.fired=true;shot(q,q.n==="copier"?"files":"wisp",-.6);
    }
    const tier=arcade.tier;
    const swing=Math.sin(Math.PI*u),wiggle=Math.sin(TAU*u)*swing;
    if(tier&&!q.air&&!q.enemy&&!["fridge","bath","piano","fallpole","kotatsu","car","bike"].includes(q.n)&&d.h<2){
      const dir=q.origin>0?-1:1;
      q.X=q.origin+dir*wiggle*(tier===1?.36:.72);
      q.y=-Math.abs(Math.sin(Math.PI*u*tier))*swing*(tier===1?.49:.93);
      q.r=dir*wiggle*tier*.17;
      q.z+=tier*1.25*swing*swing
    }
    if (q.air) {
      // Ease into the centre before the close approach so perspective
      // magnification does not send the target sideways at the last moment.
      const drift = 1 - easeIn(u / 0.83);
      q.X = q.origin + q.direction * rules.airDrift * drift*(1+.18*tier)+q.direction*wiggle*tier*.32;
      q.z+=tier*1.65*swing*swing;
      q.y = -1.38 + d.h * 0.5 - rules.airArc * swing**2*(1+tier*.23)+tier*.18*wiggle;
      q.r =
        q.direction *
        (d.stick
          ? 0.26 * Math.sin(u * TAU)
          : rules.airTurn * (1+tier*.35)* TAU * (easeIn(u) - 0.5));
    }
    if(q.n==="kotatsu"&&q.station>=2900){q.y=-.6-.29*Math.sin(5*u);q.r=.21*Math.cos(4*u)}
    if(q.n==="fruitCart"){
      const rush=easeIn((u-.36)/.54);
      // Approach along the runner's axis, keeping the encounter station fixed.
      q.z+=1.85*Math.sin(Math.PI*u)*easeIn(u/.4);
      q.X=q.origin+(q.origin>0?-1:1)*.72*(1-rush);
      q.r=(q.origin>0?1:-1)*.08*Math.sin(rush*Math.PI*2);
      if(!q.fired&&q.age0>=rules.signal){q.fired=true;nz("bandpass",840,131,.83,.46,.36)}
    }
    if(q.n==="berryRing"){
      q.r=.22*Math.sin(7*u);
      if(!q.fired&&q.age0>=rules.signal){q.fired=true;shot(q,"sugarShot",q.origin>0?-.68:.68)}
    }
    if(q.n==="grabber"){
      const drop=easeIn((u-.39)/.32);
      q.y=-1.94+drop*1.68;q.r=.15*Math.sin(9*u)*(1-drop);
      if(!q.fired&&q.age0>=rules.signal){q.fired=true;nz("bandpass",1605,212,.86,.25,.48)}
    }
    if (q.n === "fridge") q.X = 1.43 * (1 - easeIn((dist - q.station+19) / 16)) - 0.12;
    if(q.n==="fridge"||q.n==="bath"){const jump=clamp(1-(q.station-dist)/20,0,1);q.y=-.82*Math.sin(jump*Math.PI*2)**2;q.r=.11*Math.sin(jump*4*Math.PI)}
    if(q.n==="piano"&&dist>=353&&!q.warned){q.warned=true;say("ピアノが落ちる！")}
    if (q.n === "piano") q.y = -7.8 * (1 - clamp((dist - 352) / 13, 0, 1) ** 2);
    if (q.n === "piano" && !q.landed && q.y === 0) {
      q.landed = true;
      rubble(0.31, 0.36);
    }
    if (q.n === "fallpole") {
      const a = easeIn(q.age0 / rules.poleTime) * 1.25;
      q.r = -a;
      q.X = 2.83 - 4 * Math.sin(a);
      q.y = 4 * (1 - Math.cos(a));
    }
    if(q.n==="tubspirit"){
      const leap=Math.abs(Math.sin(u*Math.PI*3));q.y=-.88*leap;q.r=.14*Math.sin(u*TAU*3)
    }
    if(q.n==="kasa"){
      q.y=-.46-.48*Math.sin(u*Math.PI*2)**2;q.X=q.origin+.56*Math.sin(u*TAU)*Math.sin(u*Math.PI);q.r=.28*Math.sin(u*TAU)
    }
    if(q.n==="soulmirror"){
      q.X=.57*Math.sin(u*TAU);q.y=-.58;q.r=.26*Math.cos(u*TAU);
      if(!q.fired&&q.age0>=rules.signal){q.fired=true;shot(q,"wisp",0)}
    }
    if(q.n==="oniLamp"){
      q.X=q.origin*(1-.28*u);
      q.y=-.46-.14*Math.sin(t*4+q.origin);
      if(!q.fired && q.age0>=rules.signal){
        shot(q,"wisp",q.origin*.18);q.fired=true;
        nz("lowpass",780,110,1,.38,.56);
      }
    }
    if(q.n==="speaker"||q.n==="curry"){
      if(!q.fired&&q.age0>=rules.signal){q.fired=true;shot(q,q.n==="speaker"?"echo":"stew",q.origin*.16)}
    }
    if (q.n === "mailbeast") {
      q.X = q.origin * (1 - 0.82 * easeIn(u));
      if (!q.fired && q.z <= 25) {
        q.fired = true;
        shot(q,"letters",q.origin<0?-.82:.82);
      }
    }
    if (q.n === "dispenser") {
      if(q.age0>.83&&!q.warned){q.warned=true;say("あと"+q.health+"太刀")}
      q.r = 0;
      q.X = 0;
      q.y = 0;
      projectMachine(q);
      q.cabinet = q.P;
      if (!q.fired && q.age0 >= rules.signal) {
        q.fired = true;
        shot(q, "soda", 0);
      }
    }
  }
  function strike(q, a, b) {
    if (q.bonus) {
      if (q.cut) return false;
      q.cut = true;
      pickup(q);
      return true;
    }
    if(q.boss){
      if(q.cut||t-q.lastStrike<.17)return false;
      // Project the strike on the brass chest mirror in armor-local coordinates.
      const dx=b[0]-a[0],dy=b[1]-a[1],u=clamp(-(a[0]*dx+(a[1]+DEF.ronin.h*.665)*dy)/(dx*dx+dy*dy||1),0,1);
      if(t-q.returnAt<.12||q.age0>=q.open||q.hits>=rules.hitsPerOpening||hyp(a[0]+dx*u,a[1]+dy*u+DEF.ronin.h*.665)>.44){
        if(t-(q.blocked??-1)>.29){q.blocked=t;impactLayer(0,1.32,.28)}
        return false;
      }
      q.hits++;
      if(q.health>1){onCut(q);shake=3;stopT=.025}
    }
    if (q.health > 1) {
      if (t - q.lastStrike < rules.repeatHit) return false;
      q.lastStrike = t;
      q.health--;

      q.scars ??= [];
      const d=Math.hypot(b[0]-a[0],b[1]-a[1])||1;
      for(const lane of visualSword==="claw"?[-10,0,10]:[0]){
        const v=lane/sc(q.z)/d;
        q.scars.push([a,b].map(([x,y])=>[x+(b[1]-a[1])*v,y+(a[0]-b[0])*v]))
      }
      cutSnd(q);
      nz("bandpass", 720, 120, 0.6, 0.18, 0.61);
      return false;
    }
    if (q.enemy && t - q.lastStrike < rules.repeatHit) return false;
    if (q.n === "dispenser") {
      for (let i = 0; i < rules.canCount; i++)
        fx.push({
          k: "spill",
          X: q.X + rnd(-0.5, 0.5),
          Y: -rnd(0.25, 1.54),
          z: q.z,
          vx: rnd(-4, 4),
          vy: -rnd(0.4, 3.2),
          w: rnd(-11, 11),
          r: rnd(0, 6),
          l: 0.72,
          s: 0.32,
        });
    }
    const ok=split(q,a,b);
    if(ok && q.n==="mailbeast"){
      for(const letter of items)if(letter.owner===q.id&&!letter.cut)letter.cut=true;
    }
    if(ok && q.boss){
      course.clearedBoss=true;course.boss=null;course.recovery=1.1;
      for(const other of items)if(other.owner===q.id)other.cut=true;
      say("落ち武者　撃破");chin();hud();
    }
    return ok;
  }
  const recut = (q) =>
    q.life &&
    t >= q.nextHit &&
    q.age < q.life * 0.76 &&
    items.length < 100;
  function sweep(q, a, b) {
    if (q.cut) return recut(q) && split(q, a, b);
    if (q.life || (q.n === "piano" && q.y < -4)) return;
    strike(q, a, b);
  }
  // The blade light and collision test use the same path in local metres.
  function edgePoint(q,u){
    return [q.sign*(2*u-1)*(q.turn===2?1.48:1.05),q.turn===2?-1.97:-3.15+2.34*u];
  }
  function parry(q,a,b){
    if(!q.live||q.shot)return;
    const [x,y]=toG(q,edgePoint(q,q.swing));
    const dx=b[0]-a[0],dy=b[1]-a[1],f=clamp(((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy),0,1);
    if(hyp(x-a[0]-f*dx,y-a[1]-f*dy)>sc(q.z)*.47)return;
    q.live=false;q.shot=true;q.open=q.age0+rules.counterWindow;q.hits=0;
    q.returnAt=t;q.from=[x,y];q.in=null;chin();stopT=.052;
    impactLayer(0,1.48,.85);
  }
  function wireHit(a, b) {
    if (!a || !b) return;
    const cross = (u, v, w) =>
      (v[0] - u[0]) * (w[1] - u[1]) - (v[1] - u[1]) * (w[0] - u[0]);
    for (const p of world.props) {
      if (
        !p.wire ||
        p.z + 16 < dist + 1 ||
        p.z > dist + reach() ||
        cleared.has(p) ||
        cleared.has(p.nextPole) ||
        course.wires.has(p)
      )
        continue;
      for (const [dx, h] of [
        [-0.83, 7.76],
        [0.83, 7.76],
        [0.27, 7.13],
      ]) {
        let l = null;
        for (let k = 0; k <= 8; k++) {
          const z = p.z + k * 2 - dist;
          if (z < 0.5) continue;
          const r = toS(p.x + dx, -h + 0.39 * Math.sin((Math.PI * k) / 8), z);
          if (
            l &&
            cross(a, b, l) * cross(a, b, r) < 0 &&
            cross(l, r, a) * cross(l, r, b) < 0
          ) {
            world.snip(p);

            course.wires.add(p);
            onCut({ n: "sign", side: p, X: p.x, z });
            cutSnd({ n: "wire", side: p });
            return;
          }
          l = r;
        }
      }
    }
  }

  const contactDepth=()=>EYE*F/(rules.hitLine*H-HY);
  const bossDistance=()=>Math.max(contactDepth()+1,F*3.46/(H*.56),F*2.45/(W*.83));
  function advance(dt) {
    course.recovery=Math.max(0,course.recovery-dt);
    const cap=rules.gates[course.era];
    if(!over&&teaStops.has(cap)&&cap-dist<480&&!sceneLoading)loadTea();
    if(!over&&course.era===0&&dist>=48&&!gateReady(10,dt,0))return null;
    if(!over&&course.era===0&&dist>=165&&!gateReady(1,dt,0))return null;
    if(!over&&course.era<dashRoute.length-1&&cap-dist<=305)requestGroup(course.era+2);
    if(!over&&!course.warp&&dist>=cap&&course.era+1<dashRoute.length){
      if(teaStops.has(cap)){teaBreak();return null}
      const next=course.era+1;
      course.warp={next,age:0};clearInput();big=mask=null;
      nz("lowpass",2600,95,.8,.64,dashRoute[next].key==="school"?.24:.64);
    }
    if(course.warp){
      const w=course.warp,target=dashRoute[w.next];w.age+=dt;
      if(w.age>=.32&&course.era!==w.next){
        if(!gateReady(w.next+1,dt)){w.age=.32;return null}
        const previous=course.era+1;
        course.era=w.next;odachi.clear();items=[];fx=[];trail=[];stagePool=[];
        if(previous===1)retireGroup(10);retireGroup(previous);nearArt.clear();queue=[];
        course.boss=null;course.lastX=null;course.pulse=0;course.wires.clear();
        shake=flash=stickT=0;glassHit=null;cam.x=cam.y=0;
        zone=zoneAt(dist);hud();
        if(target.key==="school")schoolChime();
      }
      if(w.age>.78){course.warp=null;say(target.name)}
      return null;
    }
    const adv = over||course.recovery>0 ? 0 : Math.min(speed * dt,cap-dist);
    const prev = dist;
    dist += adv;
    if(teaStops.has(cap))placeLabel();


    if(course.quietTime>0){course.quietTime=Math.max(0,course.quietTime-dt);$("num").textContent=Math.floor(dist)+" m";$("bar").value=dist;return adv}
    while (!over && course.lootIndex < rules.loot.length) {
      const [at, n, x] = rules.loot[course.lootIndex];
      if (dist < at - 31) break;
      course.lootIndex++;
      if(n==="aid"?hp<rules.lives:!course.lid)spawnLoot(n, at, x, prev);
    }
    if (!over&&!course.boss) {
      addSides(prev);
      while (next < waves.length && waves[next][0] <= dist + 1e-7)
        releaseRow(waves[next++], prev);
      if (focusRow < 0 || dist > waves[focusRow][0] + 5) {
        focusRow = Math.min(waves.length - 1, focusRow + 1);
        if (focusRow < waves.length - 1) prefetch(focusRow);
      }
    }
    if (
      Math.floor((prev + 13) / 16) !== Math.floor((dist + 13) / 16) ||
      Math.floor((prev + 6) / 16) !== Math.floor((dist + 6) / 16)
    )
      nz("bandpass", 740, 166, 0.86, 0.26, 0.14, 0, false, 0.075);
    if (zoneAt(dist) !== zone && dist<cap) {
      zone = zoneAt(dist);
      say(ZONE[zone]);
      hud();
    }
    if (dist - stepN >= 2.72) {
      stepN = dist;
      nz("lowpass", 190, 70, 1, 0.05, 0.28, 0, false, 0.002, true);
    }
    cam.y = 0;
    cam.x = calm ? 0 : Math.sin(dist * 0.14) * 0.035;
    $("num").textContent = Math.floor(dist) + " m";
    $("bar").value = dist;
    return adv;
  }

  const inp = { id: null, on: false, l: null, at: 0, len: 0 },
    toW = (e) => [e.clientX / S, e.clientY / S];
  const inside = (q, p) => {
    const [x, y] = toL(q, p),
      P = q.P;
    let s = 0;
    for (let i = 0; i < P.length; i++) {
      const a = P[i],
        b = P[(i + 1) % P.length],
        k = (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]);
      if (k === 0) continue;
      if (s && Math.sign(k) !== s) return false;
      s = Math.sign(k);
    }
    const D = DEF[q.n],
      A = D.al;
    if(q.panels)return panelHit(q,x,y);
    if (q.n==="echo" || q.bonus || !A || q.cabinet || q.side?.edges) return true;
    /* 絵の透明な所は素通りする。支柱の横の空中を斬っても当たらない */ const u =
        Math.round((x - D.b[0]) * PM),
      v = Math.round((y - D.b[1]) * PM),
      R = Math.min(9, Math.round((2.2 / sc(q.z)) * PM));
    for (let i = -R; i <= R; i += Math.max(1, R))
      if (
        u + i >= 0 &&
        u + i < A.w &&
        v >= 0 &&
        v < A.h &&
        A.d[v * A.w + u + i] > 40
      )
        return true;
    return false;
  };
  function roadLine(x,y,width,scale){
    const haze=g.createLinearGradient(0,y-9*scale,0,y+13*scale);
    haze.addColorStop(0,"#ffd27600");haze.addColorStop(.45,"#ffb44969");haze.addColorStop(1,"#ff7e2300");
    g.fillStyle=haze;g.fillRect(x,y-9*scale,width,22*scale);
    g.fillStyle="#fff4c69c";g.fillRect(x,y-scale,width,2*scale)
  }
  function drawReach(){
    const range=reach(),[cx,y]=toS(0,0,range);
    const half=Math.min(W*.47,sc(range)*(course.era===3?3.13:3.75));
    g.save();g.globalAlpha*=.55;roadLine(cx-half,y,half*2,.72);g.restore()
  }
  const reach = () => rules.weaponReach[visualSword] ?? rules.reach;
  function pt(p) {
    const R = reach();
    for (const q of items.slice()) {
      if ((q.cut && !recut(q)) || (q.n === "piano" && q.y < -4)) continue;
      if (q.z > R || q.z < 0.8) {
        q.in = null;
        continue;
      }
      const h = inside(q, p);
      if (h && !q.in) q.in = toL(q, inp.l || p);
      else if (!h && q.in) {
        const a = q.in;
        q.in = null;
        sweep(q, a, toL(q, p));
      }
    }
    inp.l = p;
  }
  function dashSwing(){
    const key="kirihodai-path-v1",p=playStats.read(key,null);
    if(p){p.total=(p.total||0)+1;try{previewLocal.setItem(key,JSON.stringify(p))}catch{}}
  }
  function move(e) {
    const p = toW(e);
    if(visualSword==="odachi"){
      if(!inp.l){inp.l=p;odachi.reset();return}
      const m=odachi.swing(inp.l,p);
      if(!m)return;
      if(!m.s.kicked){m.s.kicked=true;if(!calm&&!flair.reduce)shake=6}
      inp.l=p;inp.at=t;
      wireHit(m.points[0],m.points.at(-1));
      for(const q of items.slice().sort((a,b)=>a.z-b.z)){
        if(q.z<.8||q.z>reach()||q.arc===m.s||m.s.seen.has(q)||(q.cut&&!recut(q)))continue;
        const mid=toG(q,q.c),d=DEF[q.n];
        const l=odachi.contact(m,v=>inside(q,v),mid,Math.hypot(d.w,d.h)*sc(q.z));
        if(l){m.s.seen.add(q);sweep(q,toL(q,l[0]),toL(q,l[1]))}
      }
      return
    }
    trail.push({ x: p[0], y: p[1], l: 0.075 });
    if (!inp.l) {
      pt(p);
      return;
    }
    const l = inp.l,
      d = hyp(p[0] - l[0], p[1] - l[1]),
      n = Math.max(1, Math.ceil(d / 2.5)),
      sx = Math.sign(p[0] - l[0]);
    if(d>2){
      const dir=[p[0]-l[0],p[1]-l[1]];
      if(inp.dir&&dir[0]*inp.dir[0]+dir[1]*inp.dir[1]<0)ledger.next();
      inp.dir=dir
    }
    if (sx && d > 2 && sx !== inp.sx) {
      trail = trail.slice(-2);
      inp.sx = sx;
      strokeN = 0;
    }

    if (d > 2) {
      if(course.boss)parry(course.boss,l,p);
      wireHit(l, p);
    }
    inp.len += d;
    inp.at = t;
    for (let i = 1; i <= n; i++)
      pt([l[0] + ((p[0] - l[0]) * i) / n, l[1] + ((p[1] - l[1]) * i) / n]);
  }
  shuriken.bind(cv,()=>visualSword==="shuriken"&&phase==="run"&&!course.warp&&!over&&mode>=0,
    toW,(kind,gain)=>{audio();shuriken.fx(osc,nz,kind,gain)});
  cv.addEventListener("pointerdown", (e) => {
    if (blocking || course.warp || phase !== "run" || inp.on || mode < 0 || over) return;
    audio();
    ledger.next();inp.dir=null;inp.on = true;
    inp.id = e.pointerId;
    inp.l = null;
    inp.len = 0;
    strokeN = 0;
    for (const q of items) q.in = null;
    trail = [];
    try {
      cv.setPointerCapture(e.pointerId);
    } catch {}
    move(e);
  });
  bladeListener(cv,"pointermove", (e) => {
    if (!inp.on || e.pointerId !== inp.id || over) return;
    const l = e.getCoalescedEvents?.() || [];
    for (const q of l.length ? l : [e]) move(q);
  });
  const up = (e) => {
    if (e.pointerId === inp.id) {
      inp.on = false;
      /* 指が物の中で止まっても、半分より深く入っていれば斬り抜ける */ if (
        !over &&
        inp.l
      )
        for (const q of items.slice())
          if (q.in) {
            const a = q.in,
              e = toL(q, inp.l);
            q.in = null;
            if (hyp(e[0] - a[0], e[1] - a[1]) > 0.1) sweep(q, a, e);
          }
      for (const q of items) q.in = null;
    }
  };
  cv.addEventListener("pointerup", up);
  cv.addEventListener("pointercancel", up);
  function step(dt0) {
    if(phase==="tea")return;
    if(blocking&&!gateReady(blocking.i,dt0))return;
    t += dt0;
    if(glassHit)glassHit.age+=dt0;shake *= Math.exp(-8 * dt0);
    flash = Math.max(0, flash - dt0 * 3.5);
    for (const p of trail) p.l -= dt0;
    trail = trail.filter((p) => p.l > 0);
    if (big && (big.l -= dt0 * 1.2) <= 0) big = null;
    if (t - inp.at > 0.25) {
      inp.len *= Math.exp(-6 * dt0);
      strokeN = 0;
    }
    let dt = dt0;
    if (stopT > 0 && !over) {
      stopT -= dt0;
      dt = 0;
    }
    if (mode < 0) {
      dt = dt0 * 0.5;
    }
    if (over) {
      // Keep the current enemies, station and boss HP intact while offering a retry.
      if(!hp&&!course.revived){
        over+=dt0;
        if(over>=1.05)result();
        return;
      }
      const o = over;
      over += dt0;
      if (o < 0.5) {
        dt = 0;
        if (over >= 0.5) finale();
      } else {
        dt = dt0 * (over < 1.05 ? 0.22 : 1);
        if (over > 3) return result();
      }
    } else if (mode >= 0) {
      if (mode === 0) {
        left -= dt0;
        const s = Math.ceil(left);
        if ($("time").textContent != s) hud();
        if (left <= 0) return finish();
      }
      safe = Math.max(0, safe - dt0);
      if (mask && (mask.l -= dt0) <= 0) mask = null;
      if(!course.quietTime)comboT -= dt0;
      if (comboT <= 0) combo = 0;
    }
    hitT += dt0;
    const section = Math.min(
      rules.speeds.length - 1,
      Math.floor(dist / rules.section),
    );
    const from = rules.speeds[Math.max(0, section - 1)];
    speed =
      from +
      (rules.speeds[section] - from) *
        easeIn((dist - section * rules.section) / rules.ramp);
    speed*=[1,1.12,1.26][arcade.tier];
    if(!course.boss && ((dist>=357&&dist<380)||(dist>=472&&dist<498)))speed*=.69;
    const adv = advance(dt);
    if(adv===null||(!over&&course.era+1<dashRoute.length&&dist>=rules.gates[course.era]))return;
    if(visualSword==="shuriken"&&!over)shuriken.step(dt0,()=>items,
      (q,p)=>q.z>=.8&&q.z<=reach()&&(!q.cut||recut(q))&&inside(q,p),
      (q,a,b)=>{const hp=q.health,was=q.cut;
        sweep(q,toL(q,a),toL(q,b));
        if(q.health<hp&&shuriken.tally()){playStats.cut();dashSwing()}
        return hp!==q.health||was!==q.cut||!items.includes(q)
      },q=>toG(q,q.c),q=>{
        const gap=q.z-contactDepth(),closing=speed+(q.flySpeed||0)*[1,1.27,1.58][arcade.tier];
        return gap<=adv+(q.flySpeed||0)*dt*1.58+.04?0:Math.min(.21,.078+.006*gap,.78*gap/closing)
      });
    if(visualSword==="odachi"&&!over&&!course.warp)odachi.linger(m=>{
      for(const q of items.slice()){
        if(q.z<.8||q.z>reach()||q.cut||q.life||m.s.seen.has(q)||!items.includes(q))continue;
        const d=DEF[q.n];
        const line=odachi.contact(m,v=>inside(q,v),toG(q,q.c),Math.hypot(d.w,d.h)*sc(q.z));
        if(line){m.s.seen.add(q);sweep(q,toL(q,line[0]),toL(q,line[1]))}
      }
    });
    for (const q of items) {
      if(q.stagger>0){q.stagger-=dt0;continue}
      if (q.life) {
        q.age += dt0;
        const dt = dt0 * (0.24 + 0.76 * easeIn(q.age / 0.15));
        q.z = Math.max(0.85, q.z - adv * 0.56 * clamp((q.z - 1) / 4, 0, 1));
        q.x += q.vx * dt;
        q.vy += q.gravity * dt;
        q.y += q.vy * dt;
        q.r += q.w * dt;
        const c = Math.cos(q.r),
          sn = Math.sin(q.r);
        let bottom = -Infinity;
        for (const [x, y] of q.P)
          bottom = Math.max(
            bottom,
            q.y + q.c[1] + (x - q.c[0]) * sn + (y - q.c[1]) * c,
          );
        if (bottom > 0 && q.vy > 0) {
          q.y -= bottom;
          q.grounded = true;
          q.vy *= -0.19;
          q.vx *= 0.74;
          q.w *= 0.65;
        }
        continue;
      }
      q.z -= adv;
      if (!q.cut && !over) tickObject(q, dt);
      if (q.spin2 && !q.cut) q.r += q.spin2 * dt;
      if (
        phase === "run" &&
        mode > 0 &&
        !over &&
        !q.cut &&
        q.z <= contactDepth() &&
        !q.side && !q.boss &&
        !q.bonus
      ) {
        safeHit(q);
        q.cut = true;
      }
    }
    for (const q of items)
      if (mode === 1 && !q.cut && !q.whoosh && q.z < 1.3) {
        q.whoosh = 1;
        if (t - passT > 0.1) {
          passT = t;
          nz("bandpass", 900, 300, 1.1, 0.16, 0.28, 0, false, 0.05);
        }
      }
    items = items.filter((q) =>
      q.life ? q.age < q.life : !q.cut && q.z > 0.45,
    );
    while (items.length > 150) {
      const i = items.findIndex((q) => q.free);
      if (i < 0) break;
      items.splice(i, 1);
    }
    items.sort((a, b) => b.z - a.z);
    for (const f of fx) {
      f.l -= dt;
      f.z -= Math.min(adv * 0.14, dt * f.z * 0.53);
      f.l = Math.min(f.l, 0.43);
      const G =
        f.k === "leaf"
          ? 0
          : f.k === "sheet"
            ? 1.6
            : f.k === "foam"
              ? 2.4
              : f.k === "conf"
                ? 3
                : f.k === "fire"
                  ? -1
                  : 9;
      f.vy += G * dt;
      if (f.k === "leaf") {
        f.vy = Math.min(1.1, f.vy + dt);
        f.X += Math.sin(t * 2.6 + f.p) * 0.8 * dt;
      }
      if (f.k === "sheet") {
        f.vy = Math.min(1.1, f.vy);
        f.vx *= 1 - 1.4 * dt;
        f.X += Math.sin(t * 3 + f.p) * 0.7 * dt;
      }
      f.X += f.vx * dt;
      f.Y += f.vy * dt;
      f.r += f.w * dt;
      if (f.Y > -0.03 && f.k !== "fire") {
        f.Y = -0.03;
        f.vy *= -0.35;
        f.vx *= 0.6;
        f.w *= 0.5;
      }
    }
    fx = fx.filter((f) => f.l > 0 && f.z > 0.5);
    if (fx.length > limit) fx.splice(0, fx.length - limit);
    if (!over && dist >= rules.end) {
      hud();$("bar").value=rules.end;
      mine=cuts;phase="infinite";clearInput();guide129.hide();$("hud").hidden=true;
      ledger.clock(true);ledger.end(5000,best1);playStats.finish(true);friendTest.finish(true);
      if(!ledger.dev)previewLocal.setItem(arcade.dashKey,5000);
      render(); // Capture WebGL scenery before the drawing buffer is discarded.
      infinite157.start({run:true,through:true,tier:arcade.tier,used:course.revived,seconds:300,combo,weapon:visualSword,audio});
    }
  }
  function debris(f, p, k) {
    g.save();
    g.translate(...p);
    g.rotate(f.r);
    g.globalAlpha = clamp(f.l * 3, 0, 1);
    const size = Math.min(48, f.s * k);
    const id = {
      sheet: 0,
      box: 1,
      can: 2,
      tire: 3,
      glass: 6,
      flower: 7,
      trash: [4, 5, 8, 5][f.v],
    }[f.k];
    if (f.print) {
      const turn = Math.cos(t * 13 + f.p),
        a = turn > 0 ? f.print : f.reverse;
      g.scale(size, size * turn);
      g.beginPath();
      g.moveTo(-0.56, -0.39);
      g.lineTo(0.57, -0.24);
      g.lineTo(0.36, 0.12);
      g.lineTo(0.42, 0.15);
      g.lineTo(0.29, 0.28);
      g.lineTo(-0.32, 0.34);
      g.lineTo(-0.42, 0.22);
      g.lineTo(-0.39, 0.14);
      g.closePath();
      g.clip();
      g.drawImage(
        a,
        (f.u - 0.075) * a.width,
        (f.v - 0.13) * a.height,
        0.15 * a.width,
        0.26 * a.height,
        -0.58,
        -0.4,
        1.16,
        0.8,
      );
      g.fillStyle = turn < 0 ? "#39304633" : "#fffce419";
      g.fillRect(-0.6, -0.4, 1.2, 0.8);
    } else if (id != null) {
      const a = chips[id],
        w = size * (f.k === "sheet" ? 1 : 2);
      if (f.k === "sheet")
        g.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(t * 2.4 + f.p)));
      g.drawImage(a, -w / 2, -w / 2, w, w);
    } else if (f.material || f.k === "conf" || f.k === "fiber") {
      const a = f.material,
        h = size * (f.k === "fiber" ? 0.09 : 0.76) * Math.cos(t * 8 + f.w);
      g.beginPath();
      g.moveTo(-size, -h * 0.54);
      g.lineTo(size * 0.7, -h);
      g.lineTo(size, 0.35 * h);
      g.lineTo(-0.43 * size, h);
      g.closePath();
      g.fillStyle = f.c || "#cbbaa7";
      g.fill();
      if (a) {
        g.clip();
        g.drawImage(
          a,
          (f.u - 0.05) * a.width,
          (f.v - 0.05) * a.height,
          0.1 * a.width,
          0.1 * a.height,
          -size,
          -size,
          2 * size,
          2 * size,
        );
        g.fillStyle = Math.sin(f.r) > 0.2 ? "#fff9eb38" : "#140d0744";
        g.fillRect(-size, -size, size * 2, size * 2);
      }
    } else if (f.k === "mist") {
      const m = g.createRadialGradient(0, 0, 0, 0, 0, size);
      m.addColorStop(0, f.c);
      m.addColorStop(1, "#ffffff00");
      g.fillStyle = m;
      g.fillRect(-size, -size, size * 2, size * 2);
    } else {
      g.fillStyle = f.c || "#fff8eb";
      g.beginPath();
      g.ellipse(0, 0, size, size * (f.k === "fiber" ? 0.04 : 0.52), 0, 0, TAU);
      g.fill();
    }
    g.restore();
  }

  function details(q, d, k) {
    if (q.cut) return;
    const w = d.w,
      h = d.h;
    if(q.boss){
      const open=q.age0<q.open&&q.hits<rules.hitsPerOpening;
      const warm=q.shot?0:clamp(1-(q.attack-q.age0)/1.15,0,1);
      g.save();
      g.translate(0,-h*.665);
      if(open){
        g.shadowColor="#ffb324";g.shadowBlur=18;
        g.fillStyle="#ffa92a77";g.strokeStyle="#fff5aa";g.lineWidth=.027;
        g.beginPath();g.arc(0,0,.43,0,TAU);g.fill();g.stroke();
        g.beginPath();g.arc(0,0,.51,-Math.PI/2,TAU*(q.open-q.age0)/rules.counterWindow-Math.PI/2);g.stroke();
      }else{
        g.strokeStyle=t-q.blocked<.12?"#fff":"#72d7ff88";g.lineWidth=.013;
        for(let i=0;i<2;i++){g.beginPath();g.arc(0,0,.53+i*.07,t*2+i*Math.PI,t*2+i*Math.PI+4.2);g.stroke()}
      }
      g.restore();
      if(!q.shot&&warm>0){
        g.save();g.lineCap="round";g.globalAlpha=.4+.6*warm;
        const a=edgePoint(q,0),b=edgePoint(q,1),p=edgePoint(q,q.swing);
        g.beginPath();g.moveTo(...a);g.lineTo(...b);
        g.strokeStyle="#150e12ac";g.lineWidth=.08;g.stroke();
        g.strokeStyle=q.live?"#97efff":"#ffb366";g.lineWidth=.025;g.stroke();
        g.shadowColor="#4bdfff";g.shadowBlur=14;
        if(q.live){
          g.beginPath();g.moveTo(...edgePoint(q,Math.max(0,q.swing-.45)));g.lineTo(...p);
          g.strokeStyle="white";g.lineWidth=.085;g.stroke();
        }
        g.beginPath();g.arc(...p,q.live?.33:.14,0,TAU);g.stroke();g.restore()
      }
      const hit=t-q.lastStrike;
      if(hit<.18){g.save();g.globalAlpha=1-hit/.18;g.strokeStyle="#eafeff";g.lineWidth=.026;g.beginPath();g.moveTo(-.75,-h*.55);g.lineTo(.82,-h*.76);g.stroke();g.restore()}
    }
    if((q.n==="speaker"||q.n==="curry"||q.n==="copier"||q.n==="saucer"||q.n==="berryRing"||q.n==="grabber"||q.n==="fruitCart")&&!q.fired){
      g.save();g.strokeStyle=q.n==="speaker"?"#92eaff":"#ffb245";g.lineWidth=3/k;g.beginPath();g.arc(0,-h*.5,w*.39,-Math.PI/2,-Math.PI/2+TAU*q.age0/rules.signal);g.stroke();g.restore();
    }
    if(["oniLamp","kasa","tubspirit","soulmirror","speaker","curry","berryRing","fruitCart","grabber","saucer"].includes(q.n) && q.health>0){
      g.save();g.fillStyle="#131722";for(let i=0;i<q.health;i++){let x=(i-(q.health-1)/2)*.27;g.fillRect(x-.14,-h-.18,.28,.12);g.fillStyle="#ffbe4a";g.fillRect(x-.11,-h-.16,.22,.08);g.fillStyle="#131722"}g.restore()
    }
    if((q.n==="oniLamp"||q.n==="soulmirror")&&!q.fired){
      const r=.1+.44*clamp(q.age0/rules.signal,0,1);
      g.drawImage(TEX.wisp[0],-r,-h*.32-r,2*r,2*r);
    }
    if(q.bullet&&q.n==="sugarShot"){
      g.save();g.lineWidth=2/k;g.strokeStyle="#fff5b9";g.shadowColor="#c93197";g.shadowBlur=6;
      g.beginPath();g.arc(0,-h*.5,w*.59,0,TAU);g.stroke();g.restore()
    }
    if(q.bullet&&q.n==="letters"){g.save();g.translate(0,-h*.5);g.shadowColor="#ff9b30";g.shadowBlur=10;g.strokeStyle="#fff3af";g.lineWidth=.024;g.beginPath();g.ellipse(0,0,w*.6,h*.68,0,0,TAU);g.stroke();g.restore()}

    if(q.n==="wisp"){
      g.save();g.globalCompositeOperation="lighter";
      for(let i=1;i<7;i++){
        g.globalAlpha=.5-i*.065;
        g.drawImage(q.tex,-w*.5+Math.sin(t*21+i)*.055,-h-i*.09,w,h);
      }
      g.restore();
    }
    if (q.bonus) {
      g.save();
      g.lineWidth = 1.5 / k;
      g.shadowColor = "#d5f4ff";
      g.shadowBlur = 9;
      g.strokeStyle = "#fff";
      g.beginPath();
      g.arc(0, -h / 2, Math.max(w, h) * 0.72 + 4 / k, 0, TAU);
      g.stroke();
      g.restore();
    }
    if (q.n === "bath") {
      for (let i = 0; i < 10; i++) {
        const u = (t * 0.68 + i * 0.37) % 1,
          r = 0.17 + 0.34 * u,
          x = w * 0.34 * Math.sin(i * 3.83) + 0.09 * Math.sin(u * 4 + i),
          y = -h * 0.89 - u * 0.91;
        const v = g.createRadialGradient(x, y, 0, x, y, r);
        v.addColorStop(0, "rgba(246,251,255," + 0.24 * (1 - u) + ")");
        v.addColorStop(1, "#e8fcff00");
        g.fillStyle = v;
        g.fillRect(x - r, y - r, 2 * r, 2 * r);
      }
    }
    if (q.n === "mailbeast") {
      g.save();
      g.globalCompositeOperation = "lighter";
      g.fillStyle = "#e972352d";
      g.fillRect(-0.28 * w, -0.78 * h, 0.56 * w, 0.105 * h);
      g.restore();
    }
    if (q.n === "dispenser") {
      if (!q.fired) {
        g.save();
        g.globalCompositeOperation = "lighter";
        const alpha = 0.5 + 0.22 * Math.sin(q.age0 * 10);
        const v = g.createRadialGradient(
          0,
          -h * 0.48,
          0,
          0,
          -h * 0.48,
          w * 0.71,
        );
        v.addColorStop(0, "rgba(255,110,35," + alpha + ")");
        v.addColorStop(1, "#ff480000");
        g.fillStyle = v;
        g.fillRect(-w, -h, w * 2, h);
        g.strokeStyle = "#ffdf86";
        g.lineWidth = 3 / k;
        g.beginPath();
        g.arc(
          0,
          -h * 0.49,
          w * 0.28,
          -Math.PI / 2,
          (q.age0 / rules.signal) * TAU - Math.PI / 2,
        );
        g.stroke();
        g.restore();
      }
      for (let i = 0; i < rules.vendingHealth; i++) {
        g.fillStyle = i < q.health ? "#ffeeaa" : "#361e34";
        g.fillRect((i - 1.5) * 0.37, -h - 0.2, 0.31, 0.095);
      }
    }
    if(q.scars?.length){
      g.save();g.beginPath();for(const p of q.P)g.lineTo(...p);g.closePath();g.clip();
      for (const [a, b] of q.scars || []) {
        g.beginPath();
        g.moveTo(...a);
        g.lineTo(...b);
        g.lineWidth = 0.059;
        g.strokeStyle = "#21171a";
        g.stroke();
        g.lineWidth = 0.014;
        g.strokeStyle = "#fff2ae";
        g.stroke();
      }
      g.restore();
    }
  }
  function overlay() {
    g.save();
    if(course.boss&&!over){
      const w=Math.min(W*.70,354),x=(W-w)/2,y=H*.161;
      g.save();g.font="bold 14px sans-serif";g.textAlign="center";g.fillStyle="#fff2d4";g.fillText("落ち武者　あと"+course.boss.health+"太刀",W/2,y-6);g.restore();
      const b=course.boss;
      const open=b.open>b.age0&&b.hits<rules.hitsPerOpening;
      const label=open?"胸のコアを連斬！":b.live?"光る刃を弾け！":b.shot?(b.hits===3?"防御が戻った":"次に備えろ"):["右斬り","左斬り","横斬り"][b.turn]+"　振ったら刃を斬れ";
      g.save();g.font="bold 17px sans-serif";g.textAlign="center";g.fillStyle="#071323d9";g.beginPath();g.roundRect(W/2-115,H*.75-22,230,34,14);g.fill();
      g.fillStyle=open?"#ffe288":"#cbf4ff";g.fillText(label,W/2,H*.75);g.restore();
      if(t-b.returnAt<.18){
        const dest=toG(b,[0,-DEF.ronin.h*.665]),r=easeIn((t-b.returnAt)/.18);
        g.drawImage(TEX.wisp[0],b.from[0]*(1-r)+dest[0]*r-30,b.from[1]*(1-r)+dest[1]*r-30,60,60)
      }
      for(let i=0;i<rules.bossLife;i++){
        g.fillStyle=i<course.boss.health?"#ffb654":"#2f2733";g.fillRect(x+i*w/rules.bossLife,y,w/rules.bossLife-2,7);
      }
    }
    if (hp === 1) {
      g.strokeStyle = "#ef3428";
      g.lineWidth = 2;
      g.strokeRect(1, 1, W - 2, H - 2);
    }
    g.restore();
  }
  function schoolChime(){
    if(mute||!ac)return;
    for(const [hz,at] of [[784,0],[587,.42]]){
      osc("sine",hz*1.003,hz,1.85,.42,at,true);
      osc("sine",hz*2.013,hz*2.01,.65,.11,at,true);
      osc("sine",hz*3.16,hz*3.15,.28,.043,at)
    }
  }
  function torii(z){
    const scale=F/Math.max(.4,z);
    g.save();g.translate(...toS(0,0,Math.max(.4,z)));g.scale(scale*.89,scale*.75);
    g.globalAlpha=easeIn((20-z)/6);
    for(const s of [-1,1]){
      const shadow=g.createRadialGradient(s*2.15,0,0,s*2.15,0,.63);
      shadow.addColorStop(0,"#090317cf");shadow.addColorStop(1,"#09031700");
      g.fillStyle=shadow;g.save();g.scale(1,.26);g.fillRect(s*2.15-.65,-.64,1.3,1.28);g.restore()
    }
    const red="#cb2914",shade="#4c0e08",iron="#19151c",gold="#eca755";
    for(const s of [-1,1]){
      g.save();g.scale(s,1);g.transform(1,0,.059,1,0,0);
      const coat=g.createLinearGradient(1.98,0,2.32,0);
      [shade,red,"#ff7742","#a2180c",shade].forEach((color,i)=>coat.addColorStop(i/4,color));
      g.fillStyle=coat;g.fillRect(1.98,-4.36,.34,4.36);
      for(const [y,w,h,color] of [[-.64,.38,.64,iron],[-.68,.38,.04,gold],[-4.32,.48,.16,iron],[-3.51,.37,.06,shade]]){
        g.fillStyle=color;g.fillRect(2.15-w/2,y,w,h)
      }
      g.restore()
    }
    g.fillStyle=shade;g.fillRect(-2.67,-3.78,5.34,.27);
    g.fillStyle=red;g.fillRect(-2.67,-3.78,5.34,.2);
    for(const [y,h,color] of [[-4.47,.26,shade],[-4.53,.22,red],[-4.65,.15,iron],[-4.67,.025,gold]]){
      g.fillStyle=color;g.beginPath();g.moveTo(-3,y-.28);g.quadraticCurveTo(0,y+.28,3,y-.28);
      g.lineTo(2.87,y+h-.23);g.quadraticCurveTo(0,y+h+.23,-2.87,y+h-.23);g.fill()
    }
    g.fillStyle=gold;g.fillRect(-.24,-4.36,.48,.84);g.fillStyle=iron;g.fillRect(-.213,-4.33,.426,.78);
    g.strokeStyle="#ca985e";g.lineWidth=.055;g.beginPath();g.moveTo(-2,-3.48);g.quadraticCurveTo(0,-2.69,2,-3.48);g.stroke();
    for(const x of [-1.44,-.51,.51,1.44]){
      g.save();g.translate(x,-3.085-.099*x*x);g.rotate(x*.08);
      g.fillStyle="#ffefd0";g.beginPath();g.moveTo(0,0);
      for(const [a,b] of [[.09,0],[.03,.14],[.12,.14],[0,.37],[.025,.21],[-.08,.21]])g.lineTo(a,b);
      g.fill();g.restore()
    }
    g.restore()
  }
  function gate() {
    const gateAt=rules.gates[course.era];
    if(dashRoute[course.era+1]?.key==="lantern"){
      const z=gateAt-dist;
      if(z<20){
        g.save();
        g.fillStyle="rgba(16,8,16,"+(.87*easeIn((9-z)/8))+")";
        g.fillRect(-12,0,W+24,H);g.restore();
        torii(z)
      }
      return
    }
    if(dist<gateAt-11)return;
    const z = Math.max(0.46, gateAt - dist),
      k = sc(z),
      p = toS(0, -1.5, z),
      r = 2.49 * k;
    g.save();
    g.translate(...p);
    const school=dashRoute[course.era+1]?.key==="school";
    g.globalAlpha = easeIn((dist - gateAt+11) / 8);
    const color = g.createRadialGradient(0, 0, r * 0.24, 0, 0, r);
    color.addColorStop(0, "#1c113e22");
    color.addColorStop(0.82, school?"#fae6bc82":"#6730b298");
    color.addColorStop(1, school?"#fff4ccbb":"#e1ceffbb");
    g.fillStyle = color;
    g.beginPath();
    g.arc(0, 0, r, 0, TAU);
    g.fill();
    g.shadowBlur = 18;
    g.shadowColor = school?"#ffd881":"#b482ff";
    g.strokeStyle = "#f1ebff";
    g.lineWidth = 3;
    g.stroke();
    g.rotate(t * 0.4);
    for (let i = 0; i < 12; i++) {
      g.rotate(TAU / 12);
      g.beginPath();
      g.arc(0, 0, r * 1.06, 0.05, 0.405);
      g.lineWidth = 1.5;
      g.strokeStyle = school?"#fff5cc":i % 2 ? "#d7acff" : "#96ecff";
      g.stroke();
    }
    g.restore();
  }
  // Bake the luminous silhouette once. No live blur in the render loop.
  function targetGlow(d){
    const c=document.createElement("canvas"),ctx=c.getContext("2d");
    const unit=152/Math.max(d.w,d.h),w=Math.ceil(d.w*unit),h=Math.ceil(d.h*unit);
    const pad=32;
    c.width=w+pad*2;c.height=h+pad*2;
    const paper=d.stick||d.key==="test";
    ctx.shadowColor=paper?"#0088ff":"#00cfff";
    ctx.shadowBlur=paper?30:22;
    for(let i=0;i<(paper?7:4);i++)ctx.drawImage(d.shadow,pad,pad,w,h);
    ctx.shadowColor="#a8faff";ctx.shadowBlur=7;
    ctx.drawImage(d.shadow,pad,pad,w,h);
    ctx.shadowColor="#051631";ctx.shadowBlur=paper?4:2;
    for(let i=0;i<4;i++)ctx.drawImage(d.shadow,pad,pad,w,h);
    return {c,p:pad/unit};
  }
  function drawWarrior(q,d){
    const h=d.h, elapsed=q.age0-q.attack, side=q.turn===2;
    const open=q.open>q.age0&&q.hits<rules.hitsPerOpening;
    const stagger=open?easeIn((t-q.returnAt)/.09):0;
    const atlas=TEX[side?"bladeMove1":"bladeMove0"][0];
    const frame=elapsed<0?2*easeIn((elapsed+1.08)/1.08):2+6*q.swing;
    const fall=1-easeIn((elapsed-.67)/.16);
    const wind=easeIn((elapsed+1.1)/.14)*fall;
    const base=g.globalAlpha;
    const draw=(i,alpha)=>{
      if(alpha<=0)return;
      const cell=atlas.width/3;
      g.globalAlpha=base*alpha;
      g.drawImage(atlas,(i%3)*cell,Math.floor(i/3)*cell,cell,cell,-h/2,-h,h,h);
    };
    if(wind<1&&stagger<1){
      g.globalAlpha=base*(1-wind)*(1-stagger);
      g.drawImage(q.tex,-d.w/2,-h,d.w,h);
    }
    if(wind>0&&stagger<1){
      g.save();g.scale(q.sign,1);
      // A single exposure keeps the helmet and hands sharp at peak velocity.
      draw(Math.round(frame),wind*(1-stagger));
      g.restore();
    }
    if(stagger>0){
      g.globalAlpha=base*stagger;
      g.drawImage(TEX.coreBlade[0],-h/2,-h,h,h);
    }
    g.globalAlpha=base;
  }
  function drawQ(q) {
    const k = sc(q.z),
      al = q.life
        ? 1 - easeIn((q.age - 0.1) / (q.life - 0.1))
        : clamp((q.z - 0.5) / 0.7, 0, 1) *
          (q.bonus ? easeIn((31 - q.z) / 9) : easeIn((39 - q.z) / 14)) * (q.station===91?easeIn((dist-60)/7):1);
    if (al <= 0) return;
    const p = toS(q.X + q.c[0] + q.x, q.c[1] + q.y, q.z),
      d = DEF[q.n];
    g.save();
    g.globalAlpha = al;
    g.translate(p[0], p[1]);
    let r = q.r;
    if (q.n === "take0" && !q.cut) r += Math.sin(t * 1.3 + q.sway) * 0.004;
    g.rotate(r + rot(q.z));
    g.scale(k, k);
    if (q.n === "dispenser" && !q.cut) {
      const rise = 0.18 + 0.82 * easeIn(q.age0 / 0.5);
      g.translate(0, d.h * 0.5 * (1 - rise));
      g.scale(1, rise);
    }
    g.translate(-q.c[0], -q.c[1]);
    if(q.n==="grabber"&&!q.cut){
      g.save();g.strokeStyle="#161323";g.lineWidth=.047;
      g.beginPath();g.moveTo(0,-d.h+.08);g.lineTo(-.09,-4.14-q.y);g.stroke();
      g.strokeStyle="#9293ab";g.lineWidth=.012;g.stroke();g.restore()
    }
    if (q.sp) g.drawImage(q.sp.c, q.sp.x, q.sp.y, q.sp.w, q.sp.h);
    else {
      if (q.n === "mailbeast" && q.age0 < 0.27) {
        const open = easeIn((q.age0 - 0.06) / 0.21);
        g.globalAlpha = al * (1 - open);
        g.drawImage(TEX.post[0], d.b[0], d.b[1], d.w, d.h);
        g.globalAlpha = al * open;
      }
      if(!q.cut&&!q.side&&!q.boss&&!q.bonus&&d.shadow){
        const {c,p}=d.aura??=targetGlow(d);
        g.globalAlpha=al*(d.stick?1:.78);
        g.drawImage(c,-d.w/2-p,-d.h-p,d.w+2*p,d.h+2*p);
        g.globalAlpha=al;
      }
      if(q.cabinet)machineFace(q,g,false);
      else if(q.boss)drawWarrior(q,d);
      else g.drawImage(detail(q), d.b[0], d.b[1], d.w, d.h);
      details(q, d, k);
    }
    g.restore();
  }
  function render() {
    g.setTransform(dpr * S, 0, 0, dpr * S, 0, 0);

    g.clearRect(0, 0, W, H);
    const sh = calm||flair.reduce ? 0 : shake * 0.42,
      sx = rnd(-sh, sh),
      sy = 0;
    const { tint, haze } = world.draw(
      dist,
      W,
      H,
      F,
      CX,
      HY,
      cam,
      sx,
      sy,
      speed,
      calm,
      0,
      dist >= rules.change && course.era===0,
      t,course.era,
    );
    g.save();
    g.translate(sx, sy);
    const m = mode < 0 ? lastM : mode;
    lastM = m;
    gate();
    if(phase==="run"&&!over){
      drawReach();
      const y=H*rules.hitLine;
      g.save();g.translate(-sx,0);
      roadLine(0,y,W,1);
      if(dist<40){g.font="bold 13px sans-serif";g.textAlign="center";g.fillStyle="#fff6d4";g.shadowBlur=5;g.shadowColor="#000";g.fillText("ここまでに斬る",W/2,y-10)}
      g.restore()
    }
    for (const q of items) {
      if (q.side && !q.cut || q.station===91&&dist<60) continue;
      if (!q.cut) {
        const [x, y] = toS(q.X, 0, q.z),
          k = sc(q.z),
          w = DEF[q.n].w;
        g.save();

        if(!q.bonus&&!q.boss && q.z<reach()+2){
          g.save();g.translate(x,y);g.lineWidth=2;
          g.strokeStyle=q.z<contactDepth()+3?"#ff8353ed":q.z<=reach()?"#a5faffdd":"#ffffe674";
          g.beginPath();g.ellipse(0,0,Math.max(8,Math.min(W*.43,k*w*.57)),Math.min(15,k*.09),0,0,Math.PI);g.stroke();g.restore()
        }
        if (!q.fl) {
          const d = DEF[q.n];
          g.save();
          g.translate(x, y);
          g.transform(k, 0, -k * 0.51, k * Math.min(0.25, 1.45 / q.z), 0, 0);
          g.globalAlpha =
            0.32 *
            clamp(q.z - 0.5, 0, 1) *
            (q.bonus ? easeIn((31 - q.z) / 9) : easeIn((39 - q.z) / 14));
          g.drawImage(d.shadow, -d.w * 0.5, -d.h, d.w, d.h);
          g.restore();
        }
        g.translate(x + k * 0.03, y);
        g.scale((w * 0.75 + 0.14) * k, Math.min(0.3, w * 0.2) * k);
        g.globalAlpha = q.bonus
          ? easeIn((31 - q.z) / 9)
          : easeIn((39 - q.z) / 14);
        const v = g.createRadialGradient(0, 0, 0, 0, 0, 1);
        v.addColorStop(0, q.fl ? "#11101857" : "#0e0e18c7");
        v.addColorStop(1, "#15131d00");
        g.fillStyle = v;
        g.fillRect(-1, -1, 2, 2);
        g.restore();
      }
      if (q.life && q.grounded) {
        const [x, y] = toS(q.X + q.x + q.c[0], 0, q.z);
        const width = sc(q.z) * q.sp.w * 0.45;
        g.save();
        g.fillStyle = "#0a0910";
        g.globalAlpha = 0.23 * (1 - easeIn(q.age / q.life));
        g.beginPath();
        g.ellipse(x, y, width, width * 0.14, 0, 0, TAU);
        g.fill();
        g.restore();
      }
      drawQ(q);
    }
    g.save();
    g.globalCompositeOperation = "source-atop";
    g.fillStyle =
      "rgba(" +
      haze.map((x) => Math.round(255 * x)).join(",") +
      "," +
      (0.024 + Math.abs(tint[0] - 1) * 0.8) +
      ")";
    g.fillRect(-30, -30, W + 60, H + 60);
    g.restore();
    for (const f of fx) {
      const p = toS(f.X, f.Y, f.z),
        k = sc(f.z);
      if (f.k === "spill") {
        g.save();
        g.translate(...p);
        g.rotate(f.r);
        g.globalAlpha = clamp(f.l * 4, 0, 1);
        g.drawImage(DEF.soda.far, -k * 0.1, -k * 0.2, k * 0.2, k * 0.4);
        g.restore();
        continue;
      }
      if (f.k === "fire") {
        g.save();
        g.globalCompositeOperation = "lighter";
        g.globalAlpha = clamp(f.l, 0, 1);
        const z = f.s * k * (1 + 0.12 * Math.sin(t * 14 + f.p));
        g.drawImage(
          puff,
          p[0] - z / 2 + Math.sin(t * 4 + f.p) * 8,
          p[1] - z * 0.6,
          z,
          z * 1.2,
        );
        g.restore();
        continue;
      }
      if (f.k === "spark") {
        g.strokeStyle = f.c;
        g.lineWidth = 2;
        g.globalAlpha = clamp(f.l * 4, 0, 1);
        g.beginPath();
        g.moveTo(p[0], p[1]);
        g.lineTo(p[0] - f.vx * k * 0.03, p[1] - f.vy * k * 0.03);
        g.stroke();
        g.globalAlpha = 1;
        continue;
      }
      debris(f, p, k);
    }
    overlay();
    if (mask) {
      const z = 330,
        q = mask.tex,
        k = z / Math.max(q.width, q.height);
      g.save();
      g.translate(
        CX + Math.sign(mask.r) * (1 - mask.l / 0.32) ** 2 * W,
        H * 0.5 - 110 * (1 - mask.l / 0.32),
      );
      g.rotate(mask.r * (1 + 7 * (1 - mask.l / 0.32)));
      g.globalAlpha = clamp(mask.l * 5, 0, 1) * 0.96;
      g.drawImage(
        q,
        (-q.width * k) / 2,
        (-q.height * k) / 2,
        q.width * k,
        q.height * k,
      );
      g.restore();
    }
    if (safe > 0 && mode > 0 && !over) {
      g.strokeStyle =
        "rgba(255,70,50," + (0.35 + 0.25 * Math.sin(t * 20)) + ")";
      g.lineWidth = 5;
      g.strokeRect(0, 0, W, H);
    }
    if (hitT < 0.35 && mode > 0) {
      g.fillStyle = "rgba(200,30,20," + (0.35 - hitT) + ")";
      g.fillRect(-40, -40, W + 80, H + 80);
    }
    if(visualSword==="shuriken")shuriken.paint(g);else if(visualSword==="odachi")odachi.paint(g);else if (trail.length > 1) {
      g.lineCap = "round";
      for (const [w, c, v] of visualSword==="claw"?[[7,"#49d7ff",.55],[2.5,"white",.95]]:visualSword==="kitchen"?[[9,"#ffdbae",.45],[4,"white",.9]]:visualSword==="beam"||mode === 2
        ? [
            [26, "#7a1cff", 0.3],
            [13, "#c14dff", 0.55],
            [5, "#fff", 0.95],
          ]
        : [
            [15, "#bfe6ff", 0.25],
            [7, "#fff", 0.95],
          ]) {
        g.strokeStyle = c;
        for (let i = 1; i < trail.length; i++) {
          const a = trail[i - 1],
            b = trail[i];
          g.globalAlpha = v * clamp(b.l * 12, 0, 1);
          g.lineWidth = 1 + (((w * b.l) / 0.115) * i) / trail.length;
          g.beginPath();
          const d=Math.hypot(b.x-a.x,b.y-a.y)||1;
          for(const offset of visualSword==="claw"?[-10,0,10]:[0]){
            const dx=(b.y-a.y)*offset/d,dy=(a.x-b.x)*offset/d;
            g.moveTo(a.x+dx,a.y+dy);g.lineTo(b.x+dx,b.y+dy)
          }
          g.stroke();
        }
      }
      g.globalAlpha = 1;
    }
    if(!over&&phase==="run"&&combo>1){
      comboBadge(g,combo,W*.5,Math.max(169+hudInset,H*.21),course.boss?.58:.71,
        comboT > rules.comboTime ? .17 : rules.comboTime-comboT,clamp(comboT/.27,0,1),calm||flair.reduce);
    }
    if (big && !over && !course.boss) {
      const u = clamp((1.05 - Math.min(1.05, big.l % 1.5)) * 9, 0, 1),
        z = Math.min(38, (W * 0.78) / Math.max(4, big.s.length));
      g.save();
      g.translate(CX, H * .24);
      g.rotate(-0.05);
      g.scale(1.5 - 0.5 * u, 1.5 - 0.5 * u);
      g.globalAlpha = clamp(big.l * 3, 0, 1);
      g.font = "900 " + z + 'px "Hiragino Sans","Noto Sans JP",sans-serif';
      g.textAlign = "center";
      g.lineJoin = "round";
      g.lineWidth = z * 0.2;
      g.strokeStyle = "#1a0805";
      g.strokeText(big.s, 0, 0);
      g.fillStyle = big.s === "ズバババーン" ? "#ff4a2e" : "#fff";
      g.fillText(big.s, 0, 0);
      g.restore();
    }
    if (!calm && flash > 0) {
      g.fillStyle = "rgba(255,214,163," + flair.glow(flash) + ")";
      g.fillRect(-40, -40, W + 80, H + 80);
    }
    if(course.warp){
      const key=dashRoute[course.warp.next].key,bright=key==="school",red=key==="lantern";
      const a=course.warp.age;
      const v=1-easeIn((Math.abs(a-.35)-.05)/.30);
      g.save();g.globalAlpha=v;g.fillStyle=bright?"#ecdabb":red?"#100810":"#060d22";g.fillRect(0,0,W,H);
      g.translate(W/2,H/2);
      for(let i=0;i<24;i++){
        const radius=Math.hypot(W,H)*.56*((i/24+(calm?0:a*.92))%1);
        g.strokeStyle=(bright?"rgba(255,255,255,":red?"rgba(240,81,40,":"rgba(114,202,255,")+(.03+.23*radius/Math.hypot(W,H))+")";
        g.lineWidth=.8+i%3;g.beginPath();g.arc(0,0,radius,0,TAU);g.stroke()
      }
      g.font="900 38px serif";g.textAlign="center";g.fillStyle=bright?"#492f23":"#ffedc0";g.fillText(dashRoute[course.warp.next].name,0,10);g.restore()
    }
    g.restore();drawHit();
  }
  let lastM = 0,hudInset=0;
  function size() {
    vw = innerWidth;
    vh = document.getElementById('c').getBoundingClientRect().height || innerHeight;
    dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = vw * dpr;
    cv.height = vh * dpr;
    S = clamp(Math.min(vw / 390, vh / 700), 0.6, 2);
    W = vw / S;
    H = vh / S;
    hudInset=Math.max(0,((parseFloat(getComputedStyle($("hud")).paddingTop)||12)-12)/S);CX = W / 2;
    HY = H * 0.44;
    F = Math.min(H * 0.74, Math.max(286, W * 0.58));
    $("street").width = cv.width;
    $("street").height = cv.height;
  }

  let last = performance.now(),
    slow = 0;

  function loop(n) {
    const elapsed = Math.max(0,(n-last)/1000),dt = Math.min(.04,elapsed);
    last = n;
    if(phase==="tea")teaFrame(Math.min(.2,elapsed));
    if (phase === "run") {
      slow = clamp(slow + (dt > 0.026 ? 2 : -0.4), 0, 60);
      limit = slow > 22 ? 32 : 92;
      step(dt);
      render();
    }
    requestAnimationFrame(loop);
  }
  $("street").addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    pause();
  });
  $("street").addEventListener("webglcontextrestored", async () => {
    try {
      const old = world;
      world = streetScene($("street"));
      for(const i of sets.keys()){
        await world.load(image,streetIDs[i],true);
        await prepareSides(i)
      }
      const remap = (p) => world.props[old.props.indexOf(p)];
      for (const q of items) if (q.side) q.side = remap(q.side);
      const past = Array.from(cleared, remap);
      cleared.clear();
      for (const p of course.wires) world.snip(remap(p));
      course.wires = new Set(Array.from(course.wires, remap));
      for (const p of past) {
        world.cut(p);
        cleared.add(p);
      }
      render();
    } catch (e) {
      console.error(e);
    }
  });
  size();
  addEventListener("resize", () => {
    size();
    if (phase !== "load"&&phase!=="failed") render();
  });
  const starter=readPack();
  Promise.all([starter,art(),catalog.ready])
    .finally(()=>clearInterval(progress))
    .then(() => {
      prefetch(0);
      performance.mark("dash-ready");noteLoad(false);
      phase = "title";
      $("go").disabled = false;
      $("go").classList.add("strike168");$("go").textContent = "ズバる";
      zone = 0;
      newRun();

      try {
        if (previewSession.getItem("dashGo") === "yes") {
          previewSession.removeItem("dashGo");
          audio();
          // Navigation may lose user activation. Never advance silently while audio is blocked.
          if(mute||!ac||ac.state==="running")start();
          else {
            $("go").textContent="タップして疾走斬り";
            const begin=()=>{
              if(phase==="title"&&ac.state==="running"&&!document.hidden)start();
              if(phase!=="title")ac.removeEventListener("statechange",begin);
            };
            ac.addEventListener("statechange",begin);
          }
        }
      } catch {}
      render();
      requestAnimationFrame(loop);
    })
    .catch((e) => {
      console.error(e);
      noteLoad(true);phase = "failed";$("menu").hidden=false;$("hud").hidden=true;
      $("sub").textContent =
        "読み込めませんでした。通信状態を確認して再度お試しください。";
      $("go").classList.remove("strike168");$("go").textContent = "もう一度読み込む";
      $("go").disabled = false;
      $("go").onclick = () => location.reload();
    });
})();
