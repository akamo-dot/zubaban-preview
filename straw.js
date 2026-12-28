"use strict";
function makeStraw(target, images, host) {
  const cv = $("mat"),
    screen2 = cv.getContext("2d"),
    bind = (type, fn) => bladeListener(cv,type, fn, { signal: host.signal });
  const veg=images.veg,heavy=veg&&target.id==="root";
  let sword = host.effect,
    spd = 0,
    rect;
  const { ready, click, sizzle, loadSnd, beamOn, beamOff } = blades;
  function cutSnd() {
    if(!images.candy&&practiceHit(sword,veg?"wet":"straw"))return;
    if (images.candy) return snapCandy();
    if (sword === "beam") blades.hit(sword);
    else edgeSound(sword);
  }
  function humStep(dt) {
    spd *= Math.exp(-dt * 6);
    blades.move(sword === "beam" && inp.on && (!K || K.ph === "cut"), spd);
  }
  let g = screen2,
    vw,
    vh,
    dpr,
    W,
    H,
    S,
    GY,
    CX,
    R = 46,
    TOP,
    puff,
    parts = [],
    fx = [],
    mark = null,
    acc = 0,
    trail = [],
    flash = 0,
    t = 0,
    scar = null;

  let tube, plane, shape, at, zf;
  function art() {
    tube = cylinder({
      R,
      TOP,
      GY,
      H,
      S,
      dpr,
      images,
      population: () => parts.length,
      withStand: true,
      allowBurn: true,
    });
    ({ plane, shape, at, zf } = tube);
    if (!puff) {
      puff = document.createElement("canvas");
      puff.width = puff.height = 64;
      const s = puff.getContext("2d"),
        e = s.createRadialGradient(32, 32, 0, 32, 32, 32);
      e.addColorStop(0, "rgba(196,188,184,.55)");
      e.addColorStop(0.5, "rgba(170,162,160,.25)");
      e.addColorStop(1, "rgba(150,144,142,0)");
      s.fillStyle = e;
      s.fillRect(0, 0, 64, 64);
    }
  }
  const HOT = veg?1.5:3.6,
    heat = (p) =>
      p.beam ? Math.ceil(clamp(1 - (t - p.born) / HOT, 0, 1) * 4) / 4 : 0;
  const M = Matter,
    eng = M.Engine.create({ positionIterations: 10, velocityIterations: 8 });
  eng.gravity.y = 1.2;
  if(veg)eng.enableSleeping=true;
  let count = 0,
    thud = 0,
    slow = 1;
  M.Events.on(eng, "collisionStart", (e) => {
    for (const p of e.pairs) {
      const v = hyp(
        p.bodyA.velocity.x - p.bodyB.velocity.x,
        p.bodyA.velocity.y - p.bodyB.velocity.y,
      );
      feedback.contact(p, GY + 16);
      if (v > 3.5 && t - thud > 0.07) {
        thud = t;
        const k = clamp(v / 14, 0.15, 1)*edgeGain(p,W);
        if(veg){osc("triangle",heavy?161:297,heavy?60:119,.093,k*(heavy?.56:.3));nz("bandpass",heavy?453:985,166,1,.072,k*.36);continue}
        nz("lowpass", 700, 60, 1, 0.28, k, 0, true, 0.002, true);
      }
    }
  });
  /* 破片の中の座標と、画面の座標の行き来。(cx,cy)＝形の重心、(x,y)＝その画面での位置 */
  const toL = (q, [x, y]) => {
    const c = Math.cos(q.r),
      s = Math.sin(q.r),
      X = x - q.x,
      Y = y - q.y;
    return [q.cx + X * c + Y * s, q.cy - X * s + Y * c];
  };
  const toG = (q, [x, y]) => {
    const c = Math.cos(q.r),
      s = Math.sin(q.r),
      X = x - q.cx,
      Y = y - q.cy;
    return [q.x + X * c - Y * s, q.y + X * s + Y * c];
  };
  function make(T, B, from, fixed) {
    const P = shape(T, B),
      c = M.Vertices.centre(P.map(([x, y]) => ({ x, y }))),
      q = {
        T,
        B,
        P,
        cx: c.x,
        cy: c.y,
        r: from ? from.r : 0,
        tip: from ? from.tip : 0,
        fixed,
        body: null,
        wait: 0,
        v: null,
        x: CX + c.x,
        y: c.y,
      };
    if(veg)q.cutOutline=tube.cutOutline(T,B);
    if (from) [q.x, q.y] = toG(from, [c.x, c.y]);
    if (from?.holes) q.holes = from.holes.filter(([x, y]) => inP(q.P, x, y));
    return q;
  }
  function embody(q) {
    q.body = M.Bodies.fromVertices(
      q.x,
      q.y,
      [q.P.map(([x, y]) => ({ x, y }))],
      {
        isStatic: q.fixed,
        friction: q.fixed ? 0.5 : 0,
        frictionStatic: 0.4,
        frictionAir: veg?.006:0.004,
        sleepThreshold: veg?32:60,
        restitution: veg?(heavy?.024:.135):0.12,
        density: veg?(heavy?.00155:.00072):0.001,
      },
    );
    if(images.candy) q.body.collisionFilter={group:0,category:q.fixed?2:4,mask:q.fixed?2:5};
    M.Body.setPosition(q.body, { x: q.x, y: q.y });
    M.Body.setAngle(q.body, q.r);
    if (!q.fixed && q.v) {
      M.Body.setVelocity(q.body, { x: q.v[0] / 60, y: q.v[1] / 60 });
      M.Body.setAngularVelocity(q.body, q.v[2] / 60);
    }
    M.Composite.add(eng.world, q.body);
  }
  const drop = (q) => {
    if (q.body) M.Composite.remove(eng.world, q.body);
    q.body = null;
    if(veg)for(const other of parts)if(other.body&&!other.fixed){M.Sleeping.set(other.body,false);other.quiet=0}
  };
  function fresh() {
    feedback.emit("reset");
    smq = scrapeAt = 0;
    fx = [];
    trail = [];
    mark = null;
    dim = flash = acc = 0;
    slow = 1;
    K = null;
    M.Composite.clear(eng.world, false);
    count = 0;
    host.startSwings?.();
    scar = null;
    const G = GY + 16;
    const w = (x, y, a, b) =>
      M.Composite.add(
        eng.world,
        M.Bodies.rectangle(x, y, a, b, { isStatic: true, friction: veg&&y===0?0:0.5 }),
      );
    w(CX, G + 100, W * 24, 200);
    const s = make([plane(TOP, 0)], [plane(GY, 0)], null, true);
    if(veg){s.T[0].end=s.B[0].end=true;w(CX,GY+10,175,20)}
    embody(s);
    parts = [s];
  }
  function planeOf(q, A, Z) {
    const p0 = toL(q, A),
      p1 = toL(q, Z);
    let dx = p1[0] - p0[0],
      dy = p1[1] - p0[1];
    if (hyp(dx, dy) < 10) return null;
    if (Math.abs(dx) < 0.01) dx = 0.01;
    const a = clamp(dy / dx, -14, 14),
      mx = (p0[0] + p1[0]) / 2;
    const section = plane((p0[1] + p1[1]) / 2 - a * mx, a, Math.max(0, Math.cos(q.r)));
    if(veg){
      section.section=tube.section(q.cutOutline,section);
      if(!section.section)return null
    }
    if (images.candy) section.b = .68 * Math.hypot(1,a);
    return section;
  }
  // Area alone lets long, thread-thin slices become rigid bodies.
  function sliver(q){
    const P=q.cutOutline||q.P;
    let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity;
    for(const [x,y] of P){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)}
    return area(P)<Math.min(4.5,R*.12)*hyp(r-l,b-t);
  }
  function halves(q, p, min) {
    const U = make(q.T, [...q.B, p], q, false),
      L = make([...q.T, p], q.B, q, q.fixed);
    if(veg&&[U,L].some(o=>o.cutOutline.length<3||area(o.cutOutline)<1))return null;
    if (U.P.length < 3 || L.P.length < 3 || area(U.P) < min || area(L.P) < min)
      return null;
    if(sliver(U)||sliver(L))return null;
    U.src = L.src = q.src || q;
    return [U, L];
  }
  function slash2(q, A, Z) {
    const p = planeOf(q, A, Z);
    if (!p) return false;
    const h = halves(q, p, 70);
    if (!h) return false;
    const [U, L] = h,
      a = p.a,
      i = parts.indexOf(q);
    if (sword === "beam") {
      p.beam = true;
      p.born = t;
    }
    U.src = L.src = null;
    const go = Z[0] >= A[0] ? 1 : -1,
      b = q.body;
    drop(q);
    if (q.fixed) {
      /* 立っている筒：上だけが、斬り口に沿って滑り出す */ const d =
          Math.abs(a) < 0.13 ? go : a > 0 ? 1 : -1,
        l = hyp(1, a),
        v = 60 + 145 / l;
      U.wait = !images.candy&&sword==="katana"?.1:!images.candy&&sword==="kitchen"?.012:.07;
      U.v = [(d * v) / l, (a * d * v) / l, 0];
      if(!images.candy&&sword==="kitchen")U.v=[d*44,-39,d*.76];
      if(veg){
        const slip=(sword==="kitchen"?169:sword==="claw"?178:198)*(heavy?.91:1);
        U.v=[d*slip/l,a*d*slip/l,0];
        if(sword!=="katana")U.wait=.005
      }
      if(images.candy && Math.abs(a)<=2) U.v=[d*195,-112,d*.95];
      if (images.candy && Math.abs(a)>2) U.v=[Math.sign(a)*315,-55,Math.sign(a)*.28];
      embody(L);
    } else {
      /* 倒れた破片や、落ちている途中の破片：勢いを引き継いで、左右に少し離れる */ const n =
          [a / hyp(1, a), -1 / hyp(1, a)],
        c = Math.cos(q.r),
        s = Math.sin(q.r),
        nx = n[0] * c - n[1] * s,
        ny = n[0] * s + n[1] * c,
        vx = b ? b.velocity.x * 60 : q.v ? q.v[0] : 0,
        vy = b ? b.velocity.y * 60 : q.v ? q.v[1] : 0,
        w = b ? b.angularVelocity * 60 : 0;
      for (const [k, e] of [
        [U, 1],
        [L, -1],
      ]) {
        k.v = veg?[vx+nx*e*8,vy+ny*e*8,w+e*go*.07]:[vx + nx * 70 * e, vy + ny * 70 * e - 30, w + e * go * 0.5];
        embody(k);
      }
    }
    parts.splice(i, 1, ...(p.b - q.tip >= 0 ? [L, U] : [U, L]));
    count++;
    host.noteSwing?.(A, Z);
    scar = null;
    const D = hyp(Z[0] - A[0], Z[1] - A[1]) || 1,
      ux = (Z[0] - A[0]) / D,
      uy = (Z[1] - A[1]) / D;
    mark = {
      x0: A[0] - ux * 45,
      y0: A[1] - uy * 45,
      x1: Z[0] + ux * 45,
      y1: Z[1] + uy * 45,
      t: 0,
    };
    cutSnd();
    if (sword === "beam") sizzle(0.3, 0.3);
    if (images.candy) candyRoll();
    else if (!veg&&U.wait) scrapeAt = 0.1;
    flash = calm ? 0 : 0.3;
    feedback.emit("cut", !images.candy&&sword==="kitchen"?"chop":sword, Z[0]-A[0], Z[1]-A[1]);
    for (let k = 0; k < (veg?5:26); k++) {
      const u = Math.random();
      fx.push({
        x: A[0] + (Z[0] - A[0]) * u,
        y: A[1] + (Z[1] - A[1]) * u,
        vx: ux * rnd(20, 330) + rnd(-60, 60),
        vy: uy * rnd(20, 260) - rnd(0, 170),
        l: images.candy ? rnd(1.6,2.5) : rnd(0.4, 1.1),
        r: rnd(2, 7),
        w: rnd(-9, 9),
        a: rnd(0, 3),
        c: chip(k),
      });
    }
    if (sword === "beam") smoke(A, Z, 5);
    if (parts.length > 46) {
      const k = parts
        .filter((z) => !z.fixed)
        .sort((m, n) => area(m.P) - area(n.P))[0];
      drop(k);
      parts.splice(parts.indexOf(k), 1);
    }
    $("read").textContent = matGame.swings + " 太刀";
    return h;
  }
  let scrapeAt = 0;
  const chip = (k) =>
    sword === "beam"
      ? ["#ff9a3a", "#ffd98a", "#ff5a1c", "#3a2418"][k % 4]
      : ["#f0dca5", "#c9a55c", "#fff3cc"][k % 3];
  /* 焼けた面から、しばらく煙が立ちのぼる。だんだん細くなって消える */
  const SMK = veg?1.65:6.5;
  let smq = 0;
  function smolder(dt) {
    if (K && K.ph !== "fall") return;
    const L = [];
    for (const q of parts)
      for (const p of q.B.concat(q.T))
        if (p.beam && t - p.born < SMK && t >= p.born) L.push([q, p]);
    if (!L.length) return;
    smq += dt * Math.min(30, 8 + L.length * 1.6);
    while (smq > 1) {
      smq--;
      const [q, p] = L[(Math.random() * L.length) | 0],
        k = 1 - (t - p.born) / SMK;
      if (Math.random() > k || fx.length >= 240) continue;
      const a = rnd(0, TAU),
        d = R * Math.sqrt(Math.random()) * 0.9,
        x = Math.cos(a) * d,
        z = Math.sin(a) * d,
        y = at(p, x, z) - q.tip * z;
      if (!inside(q, toG(q, [x, p.y + p.a * x + (q.T.includes(p) ? 1 : -1)])))
        continue;
      const w = toG(q, [x, y]);
      fx.push({
        smoke: rnd(5, 9),
        x: w[0],
        y: w[1],
        vx: rnd(-6, 6),
        vy: -rnd(26, 52),
        l: rnd(1.5, 2.8),
        m: 2.8,
        s: rnd(0, 6),
        d: 0.35 + 0.65 * k,
        r: 0,
        w: 0,
        a: 0,
      });
    }
  }
  function smoke(A, Z, n) {
    for (let i = 0; i < n; i++) {
      const u = Math.random();
      if (fx.length < 240)
        fx.push({
          smoke: rnd(5, 11),
          x: A[0] + (Z[0] - A[0]) * u,
          y: A[1] + (Z[1] - A[1]) * u,
          vx: rnd(-10, 10),
          vy: -rnd(20, 45),
          l: rnd(1.1, 2),
          m: 2,
          s: rnd(0, 6),
          d: 0.9,
          r: 0,
          w: 0,
          a: 0,
        });
    }
  }

  /* ---------- 剣豪モード ----------
 触れた瞬間にチャキッ、暗転して時が止まる。斬った所は光るだけで、まだ割れない。
 時間が来て指を離すとチン。一拍おいて、斬った線のとおりに、ゆっくり、一気にばらける */
  let kengo = host.ken,
    K = null,
    dim = 0;
  const LIM = 3,
    BEAT = mix.beat,
    MAXPART = 84;
  function kBegin() {
    if (scrapeAt > 0) scrapeAt = 0;
    for (const q of parts)
      if (q.wait > 0) {
        q.wait = 0;
        embody(q);
      }
    K = { ph: "cut", t: 0, cuts: [], glow: 0, over: false };
    sword === "beam" ? beamOn() : ready();
    feedback.emit("touch", sword);
    for (const q of parts) q.src = null;
    $("read").textContent = "";
  }
  function kCut(q, A, Z) {
    if(sword==="claw")return clawStrike(q,A,Z,queueSingle,null,parts);
    queueSingle(q,A,Z);
  }
  function queueSingle(q,A,Z){
    if (K.over) return;
    const p = planeOf(q, A, Z);
    if(p&&veg)p.direction=Math.sign(Z[0]-A[0])||1;
    if (!p || !halves(q, p, 60)) return;
    if(K.cuts.some(c=>c.q===q && Math.abs(c.p.y-p.y)+R*Math.abs(c.p.a-p.a)<4.5*hyp(1,p.a)))return;
    /* 光る線は、筒の手前の丸みに沿わせる */ const L = [];
    for (let i = 0; i <= 200; i++) {
      const v=Math.PI*i/200,
        x=p.section?p.section.mid-p.section.rx*Math.cos(v):-R*Math.cos(v),
        z=p.section?p.section.rz*Math.sin(v):zf(x),
        y = at(p, x, z) - q.tip * z;
      let ok = true;
      for (const k of q.T) if (y < at(k, x, z) - q.tip * z) ok = false;
      for (const k of q.B) if (y > at(k, x, z) - q.tip * z) ok = false;
      if (ok) L.push(toG(q, [x, y]));
    }
    K.cuts.push({ q, p, L });
    count++;
    host.noteSwing?.(A, Z);
    cutSnd();
    feedback.emit("cut", !images.candy&&sword==="kitchen"?"chop":sword, Z[0]-A[0], Z[1]-A[1]);
    const D = hyp(Z[0] - A[0], Z[1] - A[1]) || 1;
    for (let i = 0; i < 7; i++) {
      const u = Math.random();
      K.sp = K.sp || [];
      K.sp.push({
        x: A[0] + (Z[0] - A[0]) * u,
        y: A[1] + (Z[1] - A[1]) * u,
        vx: ((Z[0] - A[0]) / D) * rnd(40, 260) + rnd(-50, 50),
        vy: ((Z[1] - A[1]) / D) * rnd(40, 260) + rnd(-50, 50),
        l: rnd(0.12, 0.35),
      });
    }
    $("read").textContent = matGame.swings + " 太刀";
  }
  function kEnd() {
    if (!K || K.ph !== "cut") return;
    if (!K.cuts.length) {
      K = null;
      sword === "beam" ? beamOff() : click();
      $("read").textContent = "なぞって斬る。離すとばらける";
      return;
    }
    K.ph = "beat";
    K.t = 0;
    K.glow = 1;
    K.todo = K.cuts.slice();
    blades.sheathe();
    feedback.emit("lift", sword);
  }
  function kSplit(n) {
    while (n-- > 0 && K.todo.length) {
      const c = K.todo.shift();
      if (sword === "beam") {
        c.p.beam = true;
        c.p.born = t + BEAT - K.t;
      }
      for (const q of parts.slice()) {
        if (q !== c.q && q.src !== c.q) continue;

        const h = halves(q, c.p, 55);
        if (!h) continue;
        drop(q);
        parts.splice(
          parts.indexOf(q),
          1,
          ...(c.p.b - q.tip >= 0 ? [h[1], h[0]] : h),
        );
        h[0].fresh = h[1].fresh = true;
        if(parts.length>MAXPART){
          const chip=parts.filter(p=>!p.fixed).reduce((a,b)=>area(a.P)<area(b.P)?a:b);
          drop(chip);parts.splice(parts.indexOf(chip),1)
        }
      }
    }
  }
  function kFall() {
    K.glow=0;
    K.ph = "fall";
    host.release();
    K.t = 0;
    let i = 0;
    for (const q of parts) {
      if (!q.fresh) continue;
      q.fresh = false;
      q.age = 0;
      const e = i++ % 2 ? 1 : -1;
      q.v = [(q.x - CX) * 1.1 + e * rnd(25, 120), -rnd(0, 70), rnd(-1.1, 1.1)];
      if(veg&&!q.fixed){
        const cut=q.B.findLast(p=>!p.end)||q.T.findLast(p=>!p.end);
        const a=cut?.a||0,dir=Math.abs(a)>.19?Math.sign(a):cut?.direction||e;
        const speed=dir*rnd(166,212)/hyp(1,a);
        q.v=[speed,speed*a-rnd(10,32),dir*rnd(.12,.48)]
      }
      embody(q);
    }
    slow = 0.12;
    flash = calm ? 0 : 0.35;
    if(veg)practiceHit(sword,"wet");else if (images.candy) snapCandy(); else rubble(1.3, 0.75);
    if(veg){}else if (images.candy) candyRoll(); else scrape(0.45);
    blades.scatter(K.cuts.length,"straw");
    feedback.emit("release", sword);
    for (const c of K.cuts)
      for (let k = 0; k < 5 && c.L.length; k++) {
        const p = c.L[(Math.random() * c.L.length) | 0];
        fx.push({
          x: p[0],
          y: p[1],
          vx: rnd(-150, 150),
          vy: -rnd(0, 170),
          l: images.candy ? rnd(1.6,2.5) : rnd(0.4, 1.1),
          r: rnd(2, 7),
          w: rnd(-9, 9),
          a: rnd(0, 3),
          c: chip(k),
        });
      }
    if (sword === "beam") {
      sizzle(1.1, 0.4);
      for (const c of K.cuts)
        if (c.L.length > 1) smoke(c.L[0], c.L[c.L.length - 1], 1);
    }
    $("read").textContent = matGame.swings + " 太刀";
  }
  function kStep(dt) {
    K.t += dt;
    if (K.sp) {
      for (const s of K.sp) {
        s.l -= dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
      }
      K.sp = K.sp.filter((s) => s.l > 0);
    }
    if (K.ph === "cut") {
      if (!K.over && K.t >= LIM) {
        K.over = true;
        $("read").textContent = matGame.swings + " 太刀　指を離す";
        if (!inp.on) kEnd();
      }
    } else if (K.ph === "beat") {
      kSplit(Math.max(3,Math.ceil(K.todo.length/Math.max(1,(BEAT-K.t)*45))));
      K.glow = Math.max(0.25, K.glow - dt * 1.6);
      if (K.t >= BEAT && !K.todo.length) kFall();
    } else {
      K.glow = Math.max(0, K.glow - dt * 2.5);
      if (K.t > 1.5) K = null;
    }
  }
  function drawK() {
    if (dim > 0.01) {
      g.fillStyle = "rgba(4,3,10," + dim + ")";
      g.fillRect(-40, -40, W + 80, H + 80);
    }
    if (!K) return;
    const a =
      K.ph === "cut" ? (K.over ? 0.75 + 0.25 * Math.sin(K.t * 16) : 1) : K.glow;
    if (a > 0) {
      g.save();
      g.globalCompositeOperation = "lighter";
      g.lineCap = "butt";g.lineJoin="round";
      // K.cuts reference the stationary source pieces until release.
      g.beginPath();
      for(const q of new Set(K.cuts.map(c=>c.q))){
        const points=q.cutOutline||q.P;
        points.forEach((pt,i)=>{
          const [x,y]=toG(q,pt);
          if(i)g.lineTo(x,y);else g.moveTo(x,y)
        });
        g.closePath()
      }
      if(K.cuts.length)g.clip();
      g.beginPath();
      for (const c of K.cuts)
        c.L.forEach((p, i) =>
          i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]),
        );
      for (const [w, s, v] of sword === "beam"
        ? [
            [18, "#ff3c08", 0.16],
            [9, "#ff6a1a", 0.36],
            [4.2, "#ffb05a", 0.8],
            [1.6, "#fff2cf", 1],
          ]
        : [
            [15, "#3f8cff", 0.13],
            [8, pathA.light, 0.28],
            [3.6, "#cfe8ff", 0.75],
            [1.5, "#ffffff", 1],
          ]) {
        g.globalAlpha = v * a;
        g.strokeStyle = s;
        g.lineWidth = w;
        g.stroke();
      }
      g.fillStyle = "#fff";
      for (const s of K.sp || []) {
        g.globalAlpha = Math.min(1, s.l * 5);
        g.fillRect(s.x - 1.2, s.y - 1.2, 2.4, 2.4);
      }
      g.restore();
    }
    if (K.ph === "cut") {
      const q = clamp(1 - K.t / LIM, 0, 1);
      g.fillStyle = "#ffffff30";
      g.fillRect(CX - 70, 62, 140, 3);
      g.fillStyle = q < 0.3 ? "#ff5a5a" : "#cfe8ff";
      g.fillRect(CX - 70 * q, 62, 140 * q, 3);
    }
  }

  function clang() {
    nz("lowpass", 620, 70, 1, 0.25, 0.9, 0, false, 0.002, true);
  }
  const inp = { id: null, on: false, l: null, at: -9 },
    toW = (e) => canvasPoint(cv, e, dpr * S);
  const inside = (q, p) => {
    const [x, y] = toL(q, p);
    if(veg)return inP(q.cutOutline,x,y);
    if (Math.abs(x) > R) return false;
    for (const k of q.T) if (y < k.y + k.a * x) return false;
    for (const k of q.B) if (y > k.y + k.a * x) return false;
    return true;
  };
  // 剣豪中は物が静止している。画面上の左右の折り返しを、破片ごとに追う。
  // 折り返しの丸い部分は行きの終点と帰りの始点に分け、縦の一太刀にしない。
  const turnDistance = 14;
  function followSweep(q, n) {
    if (!q.sweep) {
      const start = toG(q, q.in);
      const dx = n[0] - start[0];
      if (
        Math.abs(dx) < turnDistance ||
        Math.abs(n[1] - start[1]) > Math.abs(dx) * 1.5
      )
        return;
      q.sweep = { sign: Math.sign(dx), start, tip: n, back: n, extreme: n[0] };
      return;
    }
    const s = q.sweep;
    const retreat = (s.extreme - n[0]) * s.sign;
    if (retreat < 0) {
      s.extreme = n[0];
      // 横の移動が止まった後の縦方向のずれを、行きの傾きに加えない。
      const advance = Math.abs(n[0] - s.tip[0]);
      if (advance > 4 || Math.abs(n[1] - s.tip[1]) <= advance * 1.5) s.tip = n;
    }
    if (retreat <= 4) s.back = n;
    if (retreat < turnDistance) return;
    kCut(q, s.start, s.tip);
    q.in = toL(q, s.back);
    q.sweep = { sign: -s.sign, start: s.back, tip: n, back: n, extreme: n[0] };
  }
  function pt(x, y) {
    const n = [x, y];
    for (const q of parts.slice()) {
      const h = inside(q, n);
      if (h && !q.in) {
        q.in = toL(q, inp.l);
        q.sweep = null;
      }
      if (q.in && K?.ph === "cut" && !K.over) followSweep(q, n);
      if (!h && q.in) {
        const a = toG(q, q.in), sweep=q.sweep;
        const sameEdge =
          K && Math.abs(q.in[0]) >= R && Math.sign(q.in[0]) * toL(q, n)[0] >= R;
        q.in = null;
        q.sweep = null;
        if (sameEdge) continue;
        if(K){
          // Use the tracked outward leg, never the chord across a U-turn.
          if(sweep && Math.abs(n[1]-a[1])>1.5*Math.abs(n[0]-a[0]))kCut(q,sweep.start,sweep.tip);
          else kCut(q,a,n);
        }else if(sword==="claw")clawStrike(q,a,n,null,slash2,parts);else slash2(q,a,n);
      }
    }
    inp.l = n;
  }
  function move(e) {
    const [x, y] = toW(e),
      nw = e.timeStamp || performance.now();
    if (inp.l && nw > inp.ts)
      spd +=
        ((hyp(x - inp.l[0], y - inp.l[1]) / Math.max(4, nw - inp.ts)) * 1000 -
          spd) *
        0.35;
    inp.ts = nw;
    inp.at = t;
    if (sword === "knife" && !kengo && !target.surprise) {
      stampLine(inp, x, y, (X, Y, dx, dy) => {
        const q = parts
          .slice()
          .reverse()
          .find((q) => inside(q, [X, Y]));
        if (!q) return;
        prick(q, ...toL(q, [X, Y]), dx, dy);
        count++;
        host.noteSwing?.();
        $("read").textContent = count + " 突き";
      });
      return;
    }
    if(sword==="odachi"){
      const p=[x,y];
      if(!inp.l){odachi.reset();inp.l=p;return}
      const m=odachi.swing(inp.l,p);if(!m)return;
      inp.l=p;
      for(const q of parts.slice().sort((a,b)=>b.y-a.y)){
        if(m.s.seen.has(q)||q.arc===m.s)continue;
        const l=odachi.contact(m,v=>inside(q,v));
        if(!l)continue;
        if(K){kCut(q,...l);m.s.seen.add(q);continue}
        const pair=slash2(q,...l);
        if(pair){m.s.seen.add(q);for(const p of pair)p.arc=m.s}
      }
      return
    }
    if(!K)trail.push({ x, y, l: 0.2 });
    if (!inp.l) {
      inp.l = [x, y];
      return;
    }
    const l = inp.l,
      d = hyp(x - l[0], y - l[1]),
      n = Math.max(1, Math.ceil(d / 5));
    for (let i = 1; i <= n; i++)
      pt(l[0] + ((x - l[0]) * i) / n, l[1] + ((y - l[1]) * i) / n);
  }
  shuriken.bind(cv,()=>sword==="shuriken",toW,(kind,gain)=>{audio();shuriken.fx(osc,nz,kind,gain)},host.signal);
  bind("pointerdown", (e) => {
    if (inp.on) return;
    audio();
    loadSnd();
    inp.stab = null;
    host.beginSwing?.();
    if (kengo) {
      if (K && (K.ph !== "fall" || K.t < 0.7)) return;
      kBegin();
    }
    inp.on = true;
    if(!kengo&&sword==="beam")beamOn();
    humStep(0);
    inp.id = e.pointerId;
    inp.l = null;
    for (const q of parts) q.in = null;
    trail = [];
    try {
      cv.setPointerCapture(e.pointerId);
    } catch {}
    move(e);
  });
  bind("pointermove", (e) => {
    if (!inp.on || e.pointerId !== inp.id) return;
    const l = e.getCoalescedEvents?.() || [];
    for (const q of l.length ? l : [e]) move(q);
  });
  /* 途中で指を離したら、そこまでの深さで刃が止まる */
  const up = (e) => {
    if (e.pointerId !== inp.id) return;
    inp.on = false;
    humStep(0);
    if (K) {
      for (const q of parts) q.in = null;
      kEnd();
      return;
    }
    const q = parts.find((q) => q.fixed);
    if (q && q.in && inp.l) {
      const a = toG(q, q.in);
      if (hyp(inp.l[0] - a[0], inp.l[1] - a[1]) > 12) {
        scar = [a, inp.l];
        clang();
      }
    }
    for (const q of parts) q.in = null;
  };
  bind("pointerup", up);
  bind("pointercancel", up);
  bind("lostpointercapture", (e) => {
    if (inp.on && inp.id === e.pointerId) up(e);
  });

  function step(dt0) {
    if(sword==="shuriken")shuriken.step(dt0,()=>parts,inside,(q,a,b,m)=>{
      const pair=slash2(q,a,b);if(!pair)return false;
      for(const child of pair)child.star=m
    });
    t += dt0;
    humStep(dt0);
    smolder(dt0);
    const act = inp.on && t - inp.at < 0.12;
    if (K) kStep(dt0);
    const froze = K && K.ph !== "fall";
    if(!froze&&sword==="odachi"&&!kengo)odachi.linger(m=>{
      for(const q of parts.slice()){
        if(!q.body||q.fixed||q.body.speed<.04||q.arc===m.s||m.s.seen.has(q)||q.burnt)continue;
        const l=odachi.contact(m,p=>inside(q,p));
        const pair=l&&slash2(q,...l);
        if(pair){m.s.seen.add(q);for(const part of pair)part.burnt=true}
      }
    });
    if (K && K.ph === "fall")
      slow = K.t < 0.55 ? 0.16 : Math.min(1, 0.16 + (K.t - 0.55) * 1.5);
    else if (froze) slow = 0;
    else slow += ((act && !kengo ? 0.45 : 1) - slow) * Math.min(1, dt0 * 16);
    dim += ((froze ? 0.46 : 0) - dim) * Math.min(1, dt0 * (froze ? 22 : 7));
    const dt = dt0 * slow;
    flash = Math.max(0, flash - dt0 * 4);
    show = Math.max(0, show - dt0 * 0.95);
    for (const p of trail) p.l -= dt0;
    trail = trail.filter((p) => p.l > 0);
    if (mark && (mark.t += dt0) > 0.28) mark = null;
    if (scrapeAt > 0 && (scrapeAt -= dt0) <= 0) {
      if (sword === "beam") scrape(0.3);
      else {
        click();
        scrape(0.4);
      }
    }
    for (const q of parts) if (q.wait > 0 && (q.wait -= !images.candy&&sword==="katana"?dt0:dt) <= 0) embody(q);
    if (!froze) acc = Math.min(acc + dt, 0.05);
    while (acc >= 1 / 120) {
      M.Engine.update(eng, 1000 / 120);
      acc -= 1 / 120;
    }
    for (const q of parts)
      if (q.body && !q.fixed) {
        /* 斬った直後はすべり、しばらくしたら積もる */ q.age =
          (q.age || 0) + dt;
        if(veg&&q.age>.5&&!q.body.isSleeping&&q.body.speed<.78&&Math.abs(q.body.angularVelocity)<.023&&eng.pairs.list.some(p=>p.isActive&&Math.abs(p.collision.normal.y)>.3&&(p.bodyA===q.body||p.bodyB===q.body))){
          if((q.quiet=(q.quiet||0)+dt)>.19)M.Sleeping.set(q.body,true)
        }else q.quiet=0;
        if(veg)q.body.frictionAir=q.body.bounds.max.y>GY-12?.045:.006;
        q.body.friction = veg?(q.age>.42?.45:0):q.age > 1 ? 0.45 : 0;
        q.x = q.body.position.x;
        q.y = q.body.position.y;
        q.r = q.body.angle;
        q.tip += ((veg?.2*(1-Math.cos(q.r)):0.5*Math.abs(Math.sin(q.r))) - q.tip) * Math.min(1, dt * 9);
      }
    trimBodies(parts,eng.world,W,froze?0:dt0,R*.62+6);
    for (const f of fx) {
      f.l -= dt;
      if (f.smoke) {
        f.smoke += 13 * dt;
        f.x += (f.vx + Math.sin(t * 1.7 + f.s) * 11) * dt;
        f.y += f.vy * dt;
        continue;
      }
      f.vy += 620 * dt;
      f.vx *= 1 - 1.5 * dt;
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      if (images.candy && f.y>GY+12){
        f.y=GY+12;
        if(f.vy>115 && t-thud>.055){osc("triangle",1500+f.r*64,710,.038,.08);thud=t}
        f.vy*=-.42;
        f.w=f.vx/Math.max(2,f.r);
      }
      f.a += f.w * dt;
    }
    fx = fx.filter((f) => f.l > 0&&!outsideForSecond(f,f.x < -90||f.x>W+90,dt0));
    if(images.candy && fx.length>120) fx.splice(0,fx.length-120);
  }
  function paintBase(g) {
    if(veg){
      const img=veg.background,scale=Math.max(W/img.width,H/img.height);
      g.drawImage(img,(W-img.width*scale)/2,(H-img.height*scale)*.78,img.width*scale,img.height*scale);
      g.drawImage(tube.stand,CX-105,GY-45,210,100);
      return
    }
    g.drawImage(bgc, -5, -5, W + 10, H + 10);
    g.fillStyle = "#17131b";
    g.fillRect(-40, GY + 10, W + 80, H);
    g.drawImage(tube.stand, CX - 105, GY - 43, 210, 100);
  }
  function paintPart(g, q) {
    g.save();
    if(veg){g.shadowOffsetX=2*dpr*S;g.shadowOffsetY=3*dpr*S;g.shadowColor="#22150568";g.shadowBlur=4*dpr*S}
    g.translate(q.x, q.y);
    g.rotate(q.r);
    g.translate(-q.cx, -q.cy);
    tube.solid(q, g);
    holes(g, q, q.P);
    g.restore();
  }
  function render() {
    g.setTransform(dpr * S, 0, 0, dpr * S, 0, 0);
    g.save();
    feedback.view(g, S);
    paintBase(g);
    let budget = 3;
    for (const q of parts) {
      let temp = 0;
      for (const p of q.T.concat(q.B)) if (p.beam) temp += p.heat = heat(p);
      if (temp !== q.temp && (!q.cache || budget-- > 0)) {
        q.cache = null;
        q.temp = temp;
      }
      paintPart(g, q);
    }
    drawK();
    if (scar) {
      const [a, b] = scar;
      g.lineCap = "round";
      g.strokeStyle = "#2a1808";
      g.lineWidth = 5;
      g.beginPath();
      g.moveTo(clamp(a[0], CX - R, CX + R), a[1]);
      g.lineTo(b[0], b[1]);
      g.stroke();
      g.strokeStyle = "#fff0c0";
      g.lineWidth = 1.5;
      g.stroke();
    }
    for (const f of fx) {
      if (f.smoke) {
        const u = f.l / f.m;
        g.globalAlpha =
          clamp(Math.min(u * 1.6, (1 - u) * 6 + 0.15), 0, 1) * 0.62 * f.d;
        const z = f.smoke * 2.1;
        g.drawImage(puff, f.x - z, f.y - z, z * 2, z * 2);
        g.globalAlpha = 1;
        continue;
      }
      g.save();
      g.translate(f.x, f.y);
      g.rotate(f.a);
      g.globalAlpha = Math.min(1, f.l * 3);
      g.fillStyle = f.c;
      if (sword === "beam") g.fillRect(-f.r, -0.8, f.r * 2, 1.6);
      else if(veg){g.fillStyle=heavy?"#eee9c6":"#b5cc7c";g.fillRect(-1,-.5,2,1)}
      else g.drawImage(images.bits, -f.r, -2, f.r * 2, 4);
      g.restore();
    }
    if(sword==="beam"&&inp.on&&inp.l)blades.tip(g,...inp.l);
    const customStroke=sword==="shuriken"?(shuriken.paint(g),true):sword==="odachi"?(odachi.paint(g),true):!images.candy&&practiceStroke(g,trail,sword,mark);
    if (!customStroke&&mark && sword!=="claw") {
      const q = 1 - mark.t / 0.28;
      g.lineCap = "round";
      for (const [w, c] of sword === "beam"
        ? [
            [16 * q, "#a85cff44"],
            [7 * q, "#ff9a5a99"],
            [3 * q, "#fff"],
          ]
        : [
            [9 * q, pathA.light+"80"],
            [3 * q, "#fff"],
          ]) {
        g.strokeStyle = c;
        g.lineWidth = w;
        g.beginPath();
        g.moveTo(mark.x0, mark.y0);
        g.lineTo(mark.x1, mark.y1);
        g.stroke();
      }
    }
    if(customStroke){}else if(sword==="claw")clawTrail(g,trail);else if (sword === "beam" && trail.length > 1) {
      g.save();
      g.globalCompositeOperation = "lighter";
      g.lineCap = g.lineJoin = "round";
      for (const [w, c, v] of [
        [24, "#7a2cff", 0.16],
        [12, "#a85cff", 0.36],
        [5, "#e6ccff", 0.9],
        [2.2, "#ffffff", 1],
      ]) {
        g.strokeStyle = c;
        for (let i = 1; i < trail.length; i++) {
          const a = trail[i - 1],
            b = trail[i];
          g.globalAlpha = v * clamp(b.l * 6, 0, 1);
          g.lineWidth = w * (0.35 + (0.65 * i) / trail.length);
          g.beginPath();
          g.moveTo(a.x, a.y);
          g.lineTo(b.x, b.y);
          g.stroke();
        }
      }
      g.restore();
    } else
      for (let i = 1; i < trail.length; i++) {
        const a = trail[i - 1],
          b = trail[i];
        g.lineCap = "round";
        g.strokeStyle = "rgba(255,255,255," + clamp(b.l * 5, 0, 0.9) + ")";
        g.lineWidth = 1 + ((7 * b.l) / 0.2) * (i / trail.length);
        g.beginPath();
        g.moveTo(a.x, a.y);
        g.lineTo(b.x, b.y);
        g.stroke();
      }
    drawSword();
    if (flash > 0) {
      g.fillStyle = "rgba(255,255,255," + flash * 0.6 + ")";
      g.fillRect(-40, -40, W + 80, H + 80);
    }
    g.restore();
  }
  /* 持ち替え：選んだ剣を一瞬だけ見せる */
  let show = 0;
  function drawSword() {
    if (show <= 0) return;
    const u = out(clamp((1 - show) * 5, 0, 1));
    g.save();
    g.globalAlpha = clamp(show * 4, 0, 1);
    g.beginPath();
    g.rect(CX - 136, TOP - 66, 272 * u, 92);
    g.clip();
    g.drawImage(gear.icon(sword), CX - 136, TOP - 72, 272, 91);
    g.restore();
  }
  function size() {
    rect = cv.getBoundingClientRect();
    vw = rect.width;
    vh = rect.height;
    dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = vw * dpr;
    cv.height = vh * dpr;
    S = Math.min(vw / 390, vh / 700, 1.6);
    W = vw / S;
    H = vh / S;
    CX = W / 2;
    GY = H - (vh <= 510 ? 82 : 162) / S;
    // 390×844 の巻藁を基準に、台から上の長さと直径を同比率で変える。
    const length = Math.max(1, Math.min(578, GY - Math.max(104, 72 / S)));
    TOP = GY - length;
    R = veg?length*veg.aspect/2:(length * (images.candy ? 75 : 50)) / 578;
    art();
    fresh();
  }
  function label() {
    if (sword === "knife" && !kengo && !target.surprise) {
      $("read").textContent = count + " 突き";
      return;
    }
    $("read").textContent = kengo ? "なぞって離す" : matGame.swings + " 太刀";
  }
  function cancel() {
    inp.on = false;
    inp.id = null;
    spd = 0;
    blades.stop();
  }
  function reset() {
    cancel();
    fresh();
    label();
  }
  size();
  label();
  return {
    surface() {
      return {
        W,
        H,
        S,
        scale: dpr * S,
        paintBase,
        paintPart,
        parts,
        polygon: (q) => (q.cutOutline||q.P).map((p) => toG(q, p)),
        floor: GY + 10,
        desk: false,
      };
    },
    reset,
    step,
    render,
    resize() {
      const box = cv.getBoundingClientRect();
      if (!box.width || !box.height || (box.width === vw && box.height === vh))
        return;
      cancel();
      size();
      label();
    },
    cancel,
    interrupt() {
      if (inp.on) up({ pointerId: inp.id });
      cancel();
    },
    get locked() {
      return inp.on || (K && K.ph !== "fall");
    },
    switchBlade(v) {
      sword = v;
      show = 1;
      gear.preview(sword);
      label();
    },
    ken(v) {
      kengo = v;
      label();
    },
    get state() {
      return { count, parts, fx, K, sword, kengo, t, S, CX, GY, R, TOP };
    },
  };
}
