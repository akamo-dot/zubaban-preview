"use strict";
function makeDesk(target, images, host) {
  const cv = $("mat"),
    pick = any,
    bind = (type, fn) => bladeListener(cv,type, fn, { signal: host.signal });
  let sword = host.effect,
    spd = 0,
    rect;
  const { ready, click, sizzle, loadSnd, beamOn, beamOff } = blades;
  function cutSnd(q) {
    if(target.id==="desk"&&practiceHit(sword,q.o.mat))return;
    if(!mix.old&&sword!=="beam")return materialCut(q.o.mat,145);
    if(q.o.mat==="glass")thickGlass(osc,nz,.84);
    if(target.id==="pillow" || target.id==="pudding")return;
    if (sword === "beam") blades.hit(sword);
    else edgeSound(sword);
  }
  function humStep(dt) {
    spd *= Math.exp(-dt * 6);
    blades.move(sword === "beam" && inp.on && (!K || K.ph === "cut"), spd);
  }
  let g = cv.getContext("2d"),
    vw,
    vh,
    dpr,
    W,
    H,
    S,
    CX,
    DY,
    FY,
    TOP = 112,
    objs = [],
    parts = [],
    fx = [],
    trail = [],
    mark = null,
    flash = 0,
    t = 0,
    count = 0,
    slow = 1,
    acc = 0,
    awake = false,
    screenOn = 1,
    puff,
    thud = 0;
  const rr = (b, x, y, w, h, r) => {
    b.beginPath();
    b.roundRect(x, y, w, h, r);
  };
  const fill = (b, s) => {
      b.fillStyle = s;
      b.fill();
    },
    lin = (b, x0, y0, x1, y1, ...s) => {
      const q = b.createLinearGradient(x0, y0, x1, y1);
      s.forEach((v, i) => q.addColorStop(i / (s.length - 1), v));
      return q;
    };
  const T = (b, s, x, y, z, f, al = "left") => {
    b.font = "700 " + z + 'px "Hiragino Sans","Noto Sans JP",sans-serif';
    b.textAlign = al;
    b.fillStyle = f;
    b.fillText(s, x, y);
  };
  function build() {
    return target.parts.map((o) => {
      const x0 = CX + o.x,
        y0 = DY + o.y,
        x1 = x0 + o.w,
        y1 = y0 + o.h,
        w = o.w,
        h = y1 - y0,
        k = dpr * S;
      const pts = o.pts
        ? o.pts.map(([x, y]) => [CX + x, DY + y])
        : [
            [x0, y0],
            [x1, y0],
            [x1, y1],
            [x0, y1],
          ];
      function paint(key) {
        const c = document.createElement("canvas");
        c.width = Math.ceil(w * k);
        c.height = Math.ceil(h * k);
        const b = c.getContext("2d");
        b.scale(k, k);
        const img=images[key==="off"?o.out:o[key]];
        const drawH=o.n==="stand"&&key!=="in"?w*img.height/img.width:h;
        b.drawImage(img,0,0,w,drawH);
        if(key==="off"){
          b.globalCompositeOperation="source-atop";
          b.fillStyle=o.n==="monitor"?"#080d14f7":"#090c11af";
          if(o.n==="monitor")b.fillRect(4,4,w-8,h*.77);
          else b.fillRect(0,0,w,h);
        }
        return c;
      }
      const cOn = paint("out");
      const alpha=o.elec?cOn.getContext("2d").getImageData(0,0,cOn.width,cOn.height).data:null;
      return {
        ...o,
        x0,
        y0,
        x1,
        y1,
        pts,
        M: 0,
        cOn,alpha,
        cOff: o.off ? paint("off") : cOn,
        cIn: paint("in"),
      };
    });
  }
  /* ---------- 形と斬る計算 ----------
 点は [x, y, ふちの種類]。ふちの種類は、その点から次の点までの辺が 0＝元の輪郭、{b,t}＝斬り口（b はビーム、t は斬った時刻） */
  function half(P, a, b, c, tag) {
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
          u >= 0 ? tag : p[2],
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
  const M = Matter,
    eng = M.Engine.create({ positionIterations: 9, velocityIterations: 7 });
  eng.gravity.y = 1.2;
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
  function make(o, P, from) {
    const [cx, cy] = cen(P),
      q = {
        o,
        P,
        cx,
        cy,
        r: from ? from.r : 0,
        x: cx,
        y: cy,
        body: null,
        v: null,
        cut: !!from,
      };
    if (from) [q.x, q.y] = toG(from, [cx, cy]);
    if (from?.holes) q.holes = from.holes.filter(([x, y]) => inP(q.P, x, y));
    return q;
  }
  /* 手前の列と後ろの列は、互いにぶつからない。机の板と床には両方がぶつかる */
  const CAT = { 1: 2, 2: 4, 3: 8 },
    HIT = { 1: 1 | 2 | 8, 2: 1 | 4 | 8, 3: 1 | 2 | 4 | 8 };
  function embody(q) {
    const L = q.o.layer || 1;
    q.body = M.Bodies.fromVertices(
      q.x,
      q.y,
      [q.P.map(([x, y]) => ({ x, y }))],
      {
        friction: 0.35,
        frictionStatic: 0.6,
        frictionAir: 0.005,
        restitution: q.o.mat === "paper" ? 0.02 : 0.16,
        density: q.o.dens,
        collisionFilter: { category: CAT[L], mask: HIT[L] },
      },
    );
    q.body.part = q;
    M.Body.setPosition(q.body, { x: q.x, y: q.y });
    M.Body.setAngle(q.body, q.r);
    if (q.v) {
      M.Body.setVelocity(q.body, { x: q.v[0] / 60, y: q.v[1] / 60 });
      M.Body.setAngularVelocity(q.body, q.v[2] / 60);
      q.v = null;
    }
    M.Composite.add(eng.world, q.body);
  }
  const drop = (q) => {
    if (q.body) M.Composite.remove(eng.world, q.body);
    q.body = null;
  };
  // Cutting loose paperwork should not disturb supported equipment.
  function wake(){
    const intact=target.id==="desk"&&!parts.some(q=>q.cut&&["leg","drawer","board"].includes(q.o.n));
    const displaySafe=intact&&!parts.some(q=>q.cut&&["stand","monitor"].includes(q.o.n));
    awake=true;
    for(const q of parts){
      if(q.bladeWait)continue;
      if(!q.body)embody(q);
      if(target.id!=="desk")continue;
      const fixed=!q.cut&&(q.o.n==="pc"?intact:["stand","monitor"].includes(q.o.n)?displaySafe:false);
      if(fixed!==q.body.isStatic)M.Body.setStatic(q.body,fixed);
    }
  }
  // Released props use the same polygon cutter as the casing.
  let reserved=0, motes=[], jelly=0, candy=null;
  function spawn(n,x,y,w,h,image,depth=0){
    if(parts.length>=130)return;
    const o={n,x0:x-w/2,y0:y-h/2,w,h,layer:2,dens:.001,mat:"metal",M:0,depth};
    const scale=dpr*S;
    o.cOn=o.cOff=mk(Math.ceil(w*scale),Math.ceil(h*scale));
    o.cOn.getContext("2d").drawImage(image,0,0,o.cOn.width,o.cOn.height);
    o.cIn=o.cOn;
    const q=make(o,[[x-w/2,y-h/2,0],[x+w/2,y-h/2,0],[x+w/2,y+h/2,0],[x-w/2,y+h/2,0]],null);
    parts.push(q);
    if(n==="can")q.v=[rnd(-170,170),rnd(-275,50),rnd(-12,12)];
    embody(q);
    if(n==="safe")M.Body.setStatic(q.body,true);
    else {q.body.friction=.1;q.body.restitution=.47}
  }
  function spray(kind,A,Z,total){
    for(let i=0;i<total && motes.length<120 && motes.length+parts.length+reserved<130;i++){
      const u=Math.random();
      motes.push({kind,x:A[0]+(Z[0]-A[0])*u,y:A[1]+(Z[1]-A[1])*u,
        vx:rnd(-180,180),vy:rnd(-330,-60),r:rnd(0,6.28),z:rnd(.48,1.22),age:0,
        color:kind==="syrup"?"#a03c07":pick(["#fffaca","#ffb117","#ff7015"])});
    }
  }
  function surprise(o,A,Z){
    const x=(A[0]+Z[0])/2,y=(A[1]+Z[1])/2;
    if(o.n==="vending"&&!o.open){
      o.open=true;o.blow=t;
      sparks(x,y,3);
      for(let i=0;i<24;i++)spawn("can",CX+(i%6-2.5)*29,clamp(y,FY-355,FY-50)-Math.floor(i/6)*43,22,36,images["art/can"+(i%6)+".webp"]);
      for(let i=0;i<17;i++)nz("bandpass",rnd(1300,3300),430,4,.11,.26,i*.05);
    }else if(o.n==="can"&&!o.open){
      o.open=true;spray("juice",A,Z,24);nz("highpass",5700,1300,1,.29,.3);
    }else if(o.n==="pillow"){
      spray("down",A,Z,68);nz("highpass",4500,980,.6,.1,.23);
    }else if(o.n==="safe"&&!o.open){
      o.open=true;
      const d=o.depth||0,k=1+d*.63;
      for(let f of [247,562,1129])osc("triangle",f*k,f*k*.89,.42/k,.21/k);
      nz("bandpass",1100*k,280*k,3,.19,.46/k);
      for(const q of parts)if(q.o===o&&q.body){
        q.body.collisionFilter.mask=1;
        M.Body.setVelocity(q.body,{x:q.x<CX?-4:4,y:-3});
        M.Body.setAngularVelocity(q.body,q.x<CX?-.075:.075);
      }
      if(d<2){
        const a=d===0?.68:.42;
        spawn("safe",CX,FY-160*a,300*a,320*a,images[target.parts[0].out],d+1);
      }else{
        candy={x:CX,y:FY-90,vx:109,vy:-225,r:0};
        osc("sine",1310,857,.22,.24,.48);
      }
    }else if(o.n==="pudding"){
      jelly=.3;
      osc("sine",340,83,.26,.35);osc("sine",112,281,.14,.24,.09);
      nz("lowpass",980,100,1.2,.23,.6,.30);
      spray("syrup",A,Z,22);
    }
  }
  function advanceProps(dt){
    if(candy){
      candy.vy+=910*dt;candy.x+=candy.vx*dt;candy.y+=candy.vy*dt;
      candy.r+=candy.vx*dt/14;
      if(candy.y>FY-15){candy.y=FY-15;candy.vy*=-.43;candy.vx*=.87}
      if(outsideForSecond(candy,candy.x < -18||candy.x>W+18,dt))candy=null;
    }
    for(const m of motes){
      m.age+=dt;
      if(m.rest)continue;
      if(m.kind==="down"){
        m.vy=Math.min(110*m.z+38,m.vy+dt*415);
        m.vx*=Math.exp(-dt*2.2);
        m.x+=Math.cos(m.age*4+m.r)*dt*41;
      }else m.vy+=dt*860;
      if(m.kind==="syrup"){
        m.vx*=.87;m.vy=Math.min(155,m.age*110);
      }
      m.y+=m.vy*dt;m.x+=m.vx*dt;

      if(m.y>=FY-7*m.z){m.rest=true;m.y=FY-rnd(2,16);m.r=rnd(-.4,.4)}
    }
    motes=motes.filter(m=>!outsideForSecond(m,m.x < -40||m.x>W+40,dt)&&(m.kind!=="juice"||m.age<1.1)).slice(0,Math.max(0,130-parts.length-reserved));
  }
  function drawProps(g){
    for(const m of motes){
      if(m.kind==="syrup" && jelly>0)continue;
      g.save();g.translate(m.x,m.y);g.scale(m.z,m.z);
      if(m.kind==="down"){
        g.rotate(m.rest?m.r:m.r+Math.sin(m.age*4));
        g.fillStyle="#fffef6";g.fill(feather);
        g.strokeStyle="#becdd9";g.lineWidth=.8;g.beginPath();g.moveTo(-16,2);g.quadraticCurveTo(-1,2,12,-4);g.stroke();
      }else{
        const syrup=m.kind==="syrup";
        g.fillStyle=m.color;
        g.beginPath();g.ellipse(0,0,m.rest?9:3,m.rest?2:syrup?15:5,0,0,TAU);g.fill();
        g.fillStyle="#fff8";g.fillRect(-1,-2,1,4);
      }
      g.restore();
    }
    if(candy){
      g.save();g.translate(candy.x,candy.y);g.rotate(candy.r);
      g.fillStyle="#f12d54";g.beginPath();g.arc(0,0,15,0,TAU);g.fill();g.clip();
      for(let i=0;i<7;i++){g.rotate(TAU/7);g.fillStyle="#fff3d7";g.fill(swirl)}
      g.fillStyle="#fffa";g.beginPath();g.ellipse(-5,-7,5,2,-.7,0,TAU);g.fill();g.restore();
    }
  }
  const feather=new Path2D("M-13 2Q-9 -7 -3 -4L-4 -1L0 -5Q7 -8 15 -5Q12 1 7 3L5 1L5 4Q-2 8 -13 2");
  const swirl=new Path2D("M0 0Q8 -9 19 -3L18 4Q8 -5 0 0");


  function fresh() {
    feedback.emit("reset");
    reserved=0;motes=[];candy=null;jelly=0;
    objs = build();
    fx = [];
    trail = [];
    mark = null;
    dim = flash = acc = 0;
    slow = 1;
    M.Composite.clear(eng.world, false);
    K = null;
    awake = false;
    screenOn = 1;
    count = 0;
    host.startSwings?.();
    fx = [];
    parts = objs.map((o) =>
      make(
        o,
        o.pts.map((p) => [p[0], p[1], 0]),
        null,
      ),
    );
    const w = (x, y, a, b) =>
      M.Composite.add(
        eng.world,
        M.Bodies.rectangle(x, y, a, b, {
          isStatic: true,
          friction: 0.7,
          collisionFilter: { category: 1, mask: 14 },
        }),
      );
    w(CX, FY + 100, W * 24, 200);
  }
  const order = (a, b) => a.o.layer - b.o.layer;
  M.Events.on(eng, "collisionStart", (e) => {
    for (const p of e.pairs) {
      const v = hyp(
          p.bodyA.velocity.x - p.bodyB.velocity.x,
          p.bodyA.velocity.y - p.bodyB.velocity.y,
        ),
        q = p.bodyA.part || p.bodyB.part;
      feedback.contact(p, FY);
      if (!q || v < 3 || target.id==="pillow" || target.id==="pudding") continue;
      const m = q.o.mat,
        big = Math.min(1, area(q.P) / 2600);

      if (t - thud > 0.05) {
        thud = t;
        const k = edgeGain(p,W)*clamp(v / 13, 0.12, 1) * (0.35 + 0.65 * big)*(m==="glass"?GLASS_GAIN:1);
        if (m === "wood") {
          nz("lowpass", 620, 70, 1, 0.24, 1.1 * k, 0, true, 0.002, true);
          nz(
            "bandpass",
            420,
            240,
            2.5,
            0.09,
            0.9 * k,
            0.01,
            false,
            0.002,
            true,
          );
        } else if (m === "metal" || m === "glass") {
          nz(
            "bandpass",
            rnd(1400, 2600),
            900,
            5,
            0.12,
            0.7 * k,
            0,
            true,
            0.001,
            true,
          );
          nz("lowpass", 500, 80, 1, 0.16, 0.7 * k, 0, false, 0.002, true);
        } else if (m === "ceramic") {
          for (let i = 0; i < 4; i++)
            nz(
              "bandpass",
              rnd(2800, 6400),
              rnd(2400, 5200),
              14,
              0.09,
              0.5 * k,
              i * 0.02,
              true,
              0.001,
            );
        } else if (m === "paper") nz("lowpass", 900, 200, 0.8, 0.12, 0.5 * k);
        else
          nz(
            "bandpass",
            rnd(1100, 2200),
            700,
            2,
            0.05,
            0.6 * k,
            0,
            false,
            0.001,
            true,
          );
      }
    }
  });

  /* ---------- 斬ったときに起きること ---------- */
  const {sparks,bolt,zap,paintCircuit}=circuitFX(()=>fx);
  /* 物ごとの反応。(A,Z) は斬り口の両端 */
  function react(o, A, Z, quiet) {
    if(target.surprise)return surprise(o,A,Z);
    const at = (u) => [A[0] + (Z[0] - A[0]) * u, A[1] + (Z[1] - A[1]) * u],
      m = o.mat;
    const n = quiet ? 0.5 : 1;
    if (o.elec) {
      const n = [0, 5, 12, 17][o.elec];
      for (let i = 0; i < n; i++) {
        const [x, y] = at(Math.random());
        sparks(x, y, 1);
      }
      o.pulses = Array.from(
        { length: 1 + o.elec },
        (_, i) => t + 0.3 * (i + 1),
      );
      if (o.elec >= 2) {
        if (!quiet || fx.filter((f) => f.k === "bolt").length < 3)
          bolt(...A, ...Z);
        o.blow = t;
        if (!quiet && !calm) flash = 0.05;
      }
      if (!quiet) zap(0.18);
    }
    if (o.keys && !quiet)
      for (let i = 0; i < 5; i++)
        nz("bandpass", 1100 + i * 115, 600, 7, 0.048, 0.17, i * 0.038);
    if ((o.paper || m === "paper") && !quiet)
      nz("bandpass", 1850, 360, 0.9, 0.21, 0.23, 0, false, 0.026);
    if (o.keys && o.keys > 0)
      for (let i = 0; i < 8 && o.keys > 0; i++) {
        o.keys -= 0.5;
        const [x, y] = at(Math.random());
        fx.push({
          k: "key",
          x: x + rnd(-26, 26),
          y: o.y0 + (y - o.y0) - 4,
          vx: rnd(-130, 130),
          vy: -rnd(140, 420),
          r: rnd(0, 6),
          w: rnd(-12, 12),
          l: 99,
          c: pick(["#20222a", "#2b2d35", "#373c41", "#181920"]),
        });
      }
    if (o.paper || m === "paper")
      for (let i = 0; i < (o.paper ? 9 : 4); i++) {
        const [x, y] = at(Math.random());
        fx.push({
          k: "sheet",
          x,
          y,
          vx: rnd(-120, 120),
          vy: -rnd(90, 330),
          r: rnd(-0.6, 0.6),
          w: rnd(-1.4, 1.4),
          s: rnd(0, 6),
          l: 99,
          z: o.paper ? rnd(17, 25) : rnd(7, 12),
        });
      }
    if (o.wet)
      for (let i = 0; i < 30 * n; i++) {
        const [x, y] = at(Math.random());
        fx.push({
          k: "drop",
          x,
          y,
          vx: rnd(-150, 150),
          vy: -rnd(20, 260),
          l: rnd(0.6, 1.3),
          r: rnd(1, 3.2),
        });
      }
    if (m === "ceramic" && !quiet)
      for (let i = 0; i < 9; i++)
        nz(
          "bandpass",
          rnd(2600, 7000),
          rnd(2200, 6000),
          18,
          rnd(0.06, 0.16),
          0.5,
          i * 0.012 + rnd(0, 0.05),
          true,
          0.001,
        );
    const C = {
      wood: ["#e9cb98", "#a9773f", "#d9b27a"],
      glass: ["#dff2ff", "#9fc6e0", "#1b2230"],
      metal: ["#cfd6e2", "#747d90"],
      plastic: ["#f4f6fa", "#aab2c1"],
      paper: ["#fff", "#eee8d8"],
      ceramic: ["#fff", "#dde3ec"],
    }[m];
    for (let i = 0; i < 11 * n; i++) {
      const [x, y] = at(Math.random());
      fx.push({
        k: "chip",
        x,
        y,
        vx: rnd(-190, 190),
        vy: -rnd(20, 260),
        l: rnd(0.4, 1.1),
        r: rnd(1.5, m === "wood" ? 6 : 3.6),
        a: rnd(0, 3),
        w: rnd(-10, 10),
        c: pick(C),
      });
    }
  }
  function lineOf(q, A, Z) {
    const a = toL(q, A),
      b = toL(q, Z),
      dx = b[0] - a[0],
      dy = b[1] - a[1],
      d = hyp(dx, dy);
    if (d < 5) return null;
    // Ignore passes through transparent margins in the equipment images.
    const o=q.o;
    if(o.alpha){
      let covered=0;
      for(let i=0;i<=d;i+=1.5){
        const x=Math.floor((a[0]+dx*i/d-o.x0)*o.cOn.width/o.w);
        const y=Math.floor((a[1]+dy*i/d-o.y0)*o.cOn.height/o.h);
        if(x>=0&&x<o.cOn.width&&y>=0&&y<o.cOn.height&&o.alpha[(y*o.cOn.width+x)*4+3]>64)covered++;
        if(covered>=3)break;
      }
      if(covered<3)return null;
    }
    return [-dy / d, dx / d, (dy * a[0] - dx * a[1]) / d];
  }
  function halves(q, l, min, tag) {
    const U = half(q.P, l[0], l[1], l[2], tag),
      L = half(q.P, -l[0], -l[1], -l[2], tag);
    if (U.length < 3 || L.length < 3 || area(U) < min || area(L) < min)
      return null;
    const u = make(q.o, U, q),
      v = make(q.o, L, q);
    u.src = v.src = q.src || q;
    return [u, v];
  }
  const tagNow = (d) => ({ b: sword === "beam", t: t + d });
  function cutNow(q, A, Z) {
    const l = lineOf(q, A, Z);
    if (!l) return;
    const h = halves(q, l, 32, tagNow(0));
    if (!h) return;
    const b = q.body,
      vx = b ? b.velocity.x * 60 : 0,
      vy = b ? b.velocity.y * 60 : 0,
      w = b ? b.angularVelocity * 60 : 0,
      c = Math.cos(q.r),
      s = Math.sin(q.r),
      nx = l[0] * c - l[1] * s,
      ny = l[0] * s + l[1] * c,
      i = parts.indexOf(q);
    drop(q);
    h.forEach((k, j) => {
      k.src = null;
      const e = j ? -1 : 1;
      const push=target.id==="desk"&&sword==="kitchen"?17:48;
      const slide=target.id==="desk"&&sword==="katana"?98:0;
      k.v = [vx + (nx*push-ny*slide)*e, vy + (ny*push+nx*slide)*e, w + rnd(-0.5, 0.5)];
    });
    parts.splice(i, 1, ...h);
    wake();
    trim();
    count++;
    host.noteSwing?.(A, Z);
    const D = hyp(Z[0] - A[0], Z[1] - A[1]) || 1,
      ux = (Z[0] - A[0]) / D,
      uy = (Z[1] - A[1]) / D;
    mark = {
      x0: A[0] - ux * 40,
      y0: A[1] - uy * 40,
      x1: Z[0] + ux * 40,
      y1: Z[1] + uy * 40,
      t: 0,
    };
    cutSnd(q);
    if (sword === "beam") {
      sizzle(0.25, 0.25);
      puffs(A, Z, 3);
    }
    react(q.o, A, Z);
    feedback.emit("cut", target.id==="desk"&&sword==="kitchen"?"chop":sword, Z[0]-A[0], Z[1]-A[1]);
    $("read").textContent = matGame.swings + " 太刀";
    return h;
  }
  function trim() {
    while (parts.length > 130) {
      const k = parts.slice().sort((a, b) => area(a.P) - area(b.P))[0];
      drop(k);
      parts.splice(parts.indexOf(k), 1);
    }
  }
  function puffs(A, Z, n) {
    for (let i = 0; i < n; i++) {
      const u = Math.random();
      fx.push({
        k: "smoke",
        x: A[0] + (Z[0] - A[0]) * u,
        y: A[1] + (Z[1] - A[1]) * u,
        vx: rnd(-8, 8),
        vy: -rnd(22, 48),
        z: rnd(5, 9),
        l: rnd(1.2, 2.4),
        m: 2.4,
        s: rnd(0, 6),
      });
    }
  }

  /* ---------- 剣豪：時を止めて斬り、離すと一気に崩れる ---------- */
  let K = null,
    kengo = host.ken,
    dim = 0;
  const LIM = 3,
    BEAT = mix.beat;
  function kBegin() {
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
    const l = lineOf(q, A, Z);
    if (!l || !halves(q, l, 28, 0)) return;
    /* 光る線は、物の端から端まで */ const on = [];
    for (let i = 0; i < q.P.length; i++) {
      const p = q.P[i],
        r = q.P[(i + 1) % q.P.length],
        u = l[0] * p[0] + l[1] * p[1] + l[2],
        v = l[0] * r[0] + l[1] * r[1] + l[2];
      if (u >= 0 !== v >= 0) {
        const s = u / (u - v);
        on.push(toG(q, [p[0] + (r[0] - p[0]) * s, p[1] + (r[1] - p[1]) * s]));
      }
    }
    if (on.length < 2) return;
    K.cuts.push({ q, l, A: on[0], Z: on[1] });
    count++;
    host.noteSwing?.(A, Z);
    cutSnd(q);
    feedback.emit("cut", target.id==="desk"&&sword==="kitchen"?"chop":sword, Z[0]-A[0], Z[1]-A[1]);
    $("read").textContent = matGame.swings + " 太刀";
  }
  function kEnd() {
    if (!K || K.ph !== "cut") return;
    if (!K.cuts.length) {
      K = null;
      sword === "beam" ? beamOff() : click();
      $("read").textContent = "なぞって斬る。離すと崩れる";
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
      const c = K.todo.shift(),
        tag = tagNow(BEAT - K.t);
      for (const q of parts.slice()) {
        if (q !== c.q && q.src !== c.q) continue;

        const h = halves(q, c.l, 28, tag);
        if (!h) continue;
        drop(q);
        parts.splice(parts.indexOf(q), 1, ...h);
        h[0].fresh = h[1].fresh = true;
        trim();
      }
    }
  }
  function kFall() {
    K.glow=0;
    K.ph = "fall";host.release();
    K.t = 0;
    let i = 0;
    for (const q of parts) {
      if (!q.fresh) continue;
      q.fresh = false;
      const e = i++ % 2 ? 1 : -1;
      q.v = [(q.x - CX) * 0.35 + e * rnd(8, 70), -rnd(0, 60), rnd(-0.8, 0.8)];
    }
    wake();
    slow = 0.12;
    flash = !calm && K.cuts.some((c) => c.q.o.elec >= 2) ? 0.05 : 0;
    K.cuts.forEach((c, j) => react(c.q.o, c.A, c.Z, true));
    if (K.cuts.some((c) => c.q.o.elec)) zap(0.22);
    if (!target.surprise){
      if(K.cuts.every(c=>c.q.o.mat==="paper"))nz("bandpass",3400,510,1,.4,.44);
      else {rubble(1.2,.6);scrape(.4)}
    }
    blades.scatter(K.cuts.length,"desk");
    feedback.emit("release", sword);
    if (sword === "beam") {
      sizzle(1, 0.35);
      for (const c of K.cuts) puffs(c.A, c.Z, 1);
    }
  }
  function kStep(dt) {
    K.t += dt;
    if (K.ph === "cut") {
      if (!K.over && K.t >= LIM) {
        K.over = true;
        $("read").textContent = matGame.swings + " 太刀　指を離す";
      }
    } else if (K.ph === "beat") {
      kSplit(Math.max(5,Math.ceil(K.todo.length/Math.max(1,(BEAT-K.t)*45))));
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
      g.lineCap = "butt";
      g.beginPath();
      for (const c of K.cuts) {
        g.moveTo(c.A[0], c.A[1]);
        g.lineTo(c.Z[0], c.Z[1]);
      }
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
            [1.5, "#fff", 1],
          ]) {
        g.globalAlpha = v * a;
        g.strokeStyle = s;
        g.lineWidth = w;
        g.stroke();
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

  /* ---------- 指 ---------- */
  const inp = { id: null, on: false, l: null, at: -9, ts: 0 },
    toW = (e) => canvasPoint(cv, e, dpr * S);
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
    return true;
  };
  function pt(x, y) {
    const n = [x, y];
    for (const q of parts.slice()) {
      const h = inside(q, n);
      if (h && !q.in) q.in = toL(q, inp.l);
      else if (!h && q.in) {
        const a = toG(q, q.in);
        q.in = null;
        if(K)kCut(q,a,n);else if(sword==="claw")clawStrike(q,a,n,null,cutNow,parts);else cutNow(q,a,n);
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
        const pair=cutNow(q,...l);
        if(pair){
          m.s.seen.add(q);
          const delay=Math.min(.105,.021*m.s.n++);
          for(const p of pair){
            p.arc=m.s;
            if(!delay||!p.body||p.body.isStatic)continue;
            p.bladeWait={until:t+delay,v:{...p.body.velocity},spin:p.body.angularVelocity};
            M.Body.setStatic(p.body,true);
          }
        }
      }
      return
    }
    trail.push({ x, y, l: 0.2 });
    if (!inp.l) {
      inp.l = [x, y];
      return;
    }
    const l = inp.l,
      n = Math.max(1, Math.ceil(hyp(x - l[0], y - l[1]) / 4));
    for (let i = 1; i <= n; i++)
      pt(l[0] + ((x - l[0]) * i) / n, l[1] + ((y - l[1]) * i) / n);
  }
  shuriken.bind(cv,()=>sword==="shuriken",toW,(kind,gain)=>{audio();shuriken.fx(osc,nz,kind,gain)},host.signal);
  bind("pointerdown", (e) => {
    if (inp.on || jelly>0) return;
    audio();
    loadSnd();
    inp.stab = null;
    host.beginSwing?.();
    if(!kengo && target.surprise && K?.ph==="fall")K=null;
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
  const up = (e) => {
    if (e.pointerId !== inp.id) return;
    inp.on = false;
    humStep(0);
    for (const q of parts) q.in = null;
    if (K) kEnd();
  };
  bind("pointerup", up);
  bind("pointercancel", up);
  bind("lostpointercapture", (e) => {
    if (inp.on && inp.id === e.pointerId) up(e);
  });

  /* ---------- 動き ---------- */
  function step(dt0) {
    if(sword==="shuriken")shuriken.step(dt0,()=>parts,inside,(q,a,b,m)=>{
      const pair=cutNow(q,a,b);if(!pair)return false;
      for(const child of pair)child.star=m
    });
    t += dt0;
    humStep(dt0);
    const act = inp.on && t - inp.at < 0.12;
    if (K) kStep(dt0);
    const froze = K && K.ph !== "fall";
    if(!froze&&sword==="odachi")odachi.linger(m=>{
      for(const q of parts.slice()){
        if(!q.body||q.cut||m.s.seen.has(q)||q.body.isStatic||q.body.speed<.04)continue;
        const l=odachi.contact(m,p=>inside(q,p),[q.x,q.y],Math.hypot(q.o.w,q.o.h));
        if(l&&cutNow(q,...l))m.s.seen.add(q)
      }
    });
    if (K && K.ph === "fall")
      slow = K.t < 0.55 ? 0.16 : Math.min(1, 0.16 + (K.t - 0.55) * 1.5);
    else if (froze) slow = 0;
    else slow += ((act && !kengo ? 0.45 : 1) - slow) * Math.min(1, dt0 * 16);
    dim += ((froze ? 0.46 : 0) - dim) * Math.min(1, dt0 * (froze ? 22 : 7));
    if(jelly>0) jelly=Math.max(0,jelly-dt0);
    const dt = jelly>0||target.id==='desk'&&!K&&sword==='katana'&&mark&&mark.t<.1 ? 0 : dt0 * slow;
    if(target.surprise && !froze)advanceProps(jelly>0?0:dt0);
    flash = Math.max(0, flash - dt0 * 4);
    show = Math.max(0, show - dt0 * 0.95);
    for (const p of trail) p.l -= dt0;
    trail = trail.filter((p) => p.l > 0);
    if (mark && (mark.t += dt0) > 0.28) mark = null;
    if(!froze&&sword==="odachi")for(const p of parts){
      const wait=p.bladeWait;
      if(!wait||!p.body||t<wait.until)continue;
      M.Body.setStatic(p.body,false);
      M.Body.setVelocity(p.body,wait.v);
      M.Body.setAngularVelocity(p.body,wait.spin);
      p.bladeWait=null;
    }
    if (!froze) acc = Math.min(acc + dt, 0.05);
    while (acc >= 1 / 120) {
      M.Engine.update(eng, 1000 / 120);
      acc -= 1 / 120;
    }
    for (const q of parts) {
      if (q.body) {
        q.x = q.body.position.x;
        q.y = q.body.position.y;
        q.r = q.body.angle;
      }
      if (!froze && q.cut && q.o.pulses?.length) {
        if (t >= q.o.pulses[0]) {
          q.o.pulses.shift();
          const E = [];
          q.P.forEach((p, i) => {
            if (p[2]) E.push([p, q.P[(i + 1) % q.P.length]]);
          });
          if (E.length) {
            const [a, b] = pick(E),
              u = Math.random(),
              v = Math.random(),
              A = toG(q, [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]),
              B = toG(q, [a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v]);
            bolt(A[0], A[1], B[0] + rnd(-9, 9), B[1] + rnd(-9, 9));
            sparks(A[0], A[1], 2, 0.65);
            if (Math.random() < 0.5) puffs(A, B, 1);
            if (t - zapT > 0.06) {
              zapT = t;
              zap(0.09);
            }
          }
        }
      }
    }
    trimBodies(parts,eng.world,W,froze?0:dt0);
    for (const f of fx) {
      f.l -= dt;
      const G = f.k === "smoke" ? 0 : f.k === "sheet" ? 150 : 720;
      if (f.rest) continue;
      f.vy = (f.vy || 0) + G * dt;
      if (f.k === "smoke") {
        f.z += 13 * dt;
        f.x += (f.vx + Math.sin(t * 1.7 + f.s) * 11) * dt;
        f.y += f.vy * dt;
        continue;
      }
      if (f.k === "bolt") continue;
      if (f.k === "sheet") {
        f.vx *= 1 - 1.6 * dt;
        f.vy = Math.min(f.vy, 62);
        f.x += (f.vx + Math.sin(t * 2.6 + f.s) * 48) * dt;
        f.r = Math.sin(t * 2.6 + f.s) * 0.7 + f.w * 0.2;
        f.y += f.vy * dt;
        if (f.y > FY - 1 + rnd(0, 0.1)) {
          f.rest = true;
          f.y = FY - 1 + (f.s % 3);
          f.r = rnd(-0.07, 0.07);
        }
        continue;
      }
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      if (f.w) f.r = (f.r || 0) * 1 + (f.k === "key" ? f.w * dt : 0);
      if (f.k === "chip") f.a += f.w * dt;
      if (f.y > FY - 2 && f.vy > 0) {
        if (f.k === "drop") {
          f.l = Math.min(f.l, 0.02);
          continue;
        }
        f.y = FY - 2;
        f.vy *= -0.38;
        f.vx *= 0.6;
        if (f.w) f.w *= 0.5;
        if (f.k === "key" && Math.abs(f.vy) < 26) {
          f.rest = true;
          f.r = 0;
          f.y = FY - 2;
        }
      }

    }
    fx = fx.filter((f) => f.l > 0&&!outsideForSecond(f,f.x < -90||f.x>W+90,dt0));
    if (fx.length > 700) fx.splice(0, fx.length - 700);
  }
  let zapT = 0;

  /* ---------- 描く ---------- */
  const HOT = 3.2,
    heat = (e) =>
      e && e.b ? Math.ceil(clamp(1 - (t - e.t) / HOT, 0, 1) * 4) / 4 : 0;
  let budget = 0;
  function sprite(q) {
    const o = q.o,
      dark =
        o.blow != null &&
        q.cut &&
        !(t - o.blow < 0.55 && Math.sin(t * 90 + q.cx) > 0.1);
    let hs = dark ? 100 : 0;
    for (const p of q.P) hs += heat(p[2]);
    if (q.sp && (q.sp.hs === hs || budget <= 0)) return q.sp;
    budget--;
    let x0 = 1e9,
      y0 = 1e9,
      x1 = -1e9,
      y1 = -1e9;
    for (const [x, y] of q.P) {
      x0 = Math.min(x0, x);
      x1 = Math.max(x1, x);
      y0 = Math.min(y0, y);
      y1 = Math.max(y1, y);
    }
    const m = 4,
      k = dpr * S;
    x0 -= m;
    y0 -= m;
    x1 += m;
    y1 += m;
    const c = q.sp ? q.sp.c : document.createElement("canvas");
    c.width = Math.ceil((x1 - x0) * k);
    c.height = Math.ceil((y1 - y0) * k);
    const b = c.getContext("2d");
    b.setTransform(k, 0, 0, k, -x0 * k, -y0 * k);
    const draw = (i) =>
        b.drawImage(i, o.x0 - o.M, o.y0 - o.M, i.width / k, i.height / k),
      path = () => {
        b.beginPath();
        for (const p of q.P) b.lineTo(p[0], p[1]);
        b.closePath();
      };
    b.save();
    path();
    b.clip();
    draw(dark ? o.cOff : o.cOn);
    /* 斬り口の帯：中身をのぞかせる */ const wd =
      o.mat === "wood" && o.n !== "drawer" ? 4 : 6;
    let any = false;
    b.save();
    b.beginPath();
    for (let i = 0; i < q.P.length; i++) {
      const p = q.P[i],
        r = q.P[(i + 1) % q.P.length];
      if (!p[2]) continue;
      any = true;
      const dx = r[0] - p[0],
        dy = r[1] - p[1],
        d = hyp(dx, dy) || 1;
      let nx = (-dy / d) * wd,
        ny = (dx / d) * wd;
      if ((q.cx - p[0]) * nx + (q.cy - p[1]) * ny < 0) {
        nx = -nx;
        ny = -ny;
      }
      const scale = Math.min(1, d*.085/wd);
      cutLens(b,p[0],p[1],dx,dy,nx*scale,ny*scale);
    }
    if (any) {
      b.clip("nonzero");
      b.globalCompositeOperation="source-atop";
      draw(o.cIn);
    }
    b.restore();
    b.globalCompositeOperation="source-atop";
    b.lineCap = "round";
    for (let i = 0; i < q.P.length; i++) {
      const p = q.P[i],
        r = q.P[(i + 1) % q.P.length],
        e = p[2];
      if (!e) continue;
      const ln = (w, s) => {
        b.lineWidth = w;
        b.strokeStyle = s;
        b.beginPath();
        b.moveTo(p[0], p[1]);
        b.lineTo(r[0], r[1]);
        b.stroke();
      };
      if (e.b) {
        ln(30, "rgba(20,9,4,.28)");
        ln(17, "rgba(12,6,3,.55)");
        ln(8, "rgba(5,3,2,.88)");
        const h = heat(e);
        if (h > 0) {
          ln(9, "rgba(255,70,10," + 0.35 * h + ")");
          ln(4, "rgba(255,130,30," + 0.85 * h + ")");
          ln(1.6, "rgba(255,228,160," + h + ")");
        }
      } else ln(.55, "rgba(255,255,255,.36)");
    }
    b.restore();
    q.sp = { c, hs, x: x0, y: y0, w: c.width / k, h: c.height / k };
    return q.sp;
  }
  function paintBase(g) {
    g.drawImage(bg, -40, -40, W + 80, H + 80);
  }
  function paintPart(g, q) {
    g.save();
    if(jelly && q.o.n==="pudding"){
      const k=1+Math.sin(jelly*Math.PI*14)*.082;
      g.translate(CX,FY-68);g.scale(k,1/k);g.translate(-CX,68-FY);
    }
    g.translate(q.x, q.y);
    g.rotate(q.r);
    g.translate(-q.cx, -q.cy);
    const s = sprite(q);
    if (s) g.drawImage(s.c, s.x, s.y, s.w, s.h);
    holes(g, q, q.P);
    g.restore();
  }
  function render() {
    g.setTransform(dpr * S, 0, 0, dpr * S, 0, 0);
    g.save();
    feedback.view(g, S);
    paintBase(g);
    const mo = objs.find((o) => o.n === "monitor");
    const want =
      mo && mo.blow != null
        ? t - mo.blow < 0.55
          ? Math.random() * 0.8
          : 0
        : 1;
    screenOn += (want - screenOn) * 0.5;
    if (!target.surprise && screenOn > 0.02) {
      g.save();
      g.globalCompositeOperation = "lighter";
      g.globalAlpha = screenOn;
      g.drawImage(glow, CX - 11 - 210, DY - 88 - 190, 420, 380);
      g.restore();
    }
    budget = K && K.ph === "beat" ? 14 : 7;
    for (const q of parts) paintPart(g,q);
    if(target.surprise)drawProps(g);
    for (const f of fx) {
      if (f.k === "sheet") {
        g.save();
        g.translate(f.x, f.y);
        g.rotate(f.r);
        const sy = f.rest
          ? 0.14
          : 0.3 + 0.7 * Math.abs(Math.cos(t * 2.1 + f.s));
        g.scale(1, sy);
        // The sheet bends along its long axis as it flutters.
        g.scale(f.z, f.z);
        const fold=f.rest?0.02:.12*Math.sin(t*5+f.s);
        g.transform(1,fold,.08,1,0,0);
        g.fillStyle=lin(g,-.37,-.4,.4,.46,"#bfcbe0","#fffaf1","#c1bdba","#f6eddf");
        g.beginPath();
        g.moveTo(-.36,-.49);g.quadraticCurveTo(0,-.5+fold,.37,-.5);
        g.lineTo(.36,.49);g.quadraticCurveTo(0,.5+fold,-.36,.5);
        g.closePath();g.fill();
        g.fillStyle="#2c4359b0";g.fillRect(-.28,-.34,.31,.052);
        for(let i=0;i<11;i++){
          const y=-.21+i*.052;
          g.fillRect(-.28,y,i%4===3?.29:.55,.014);
        }
        g.restore();
      } else if (f.k === "key") {
        g.save();
        g.translate(f.x, f.y);
        g.rotate(f.r);
        g.fillStyle = "#595e65";
        g.fillRect(-3.5, -2.6, 7, 6.2);
        g.fillStyle = f.c;
        g.fillRect(-3, -3, 6, 5);g.fillStyle="#e4e0da";g.fillRect(-1.5,-2,1.2,.6);
        g.restore();
      } else if (f.k === "chip") {
        g.save();
        g.translate(f.x, f.y);
        g.rotate(f.a);
        g.globalAlpha = Math.min(1, f.l * 3);
        g.fillStyle = f.c;
        g.fillRect(-f.r, -0.9, f.r * 2, 1.8);
        g.restore();
      } else if (f.k === "drop") {
        g.fillStyle = "#5b2f16";
        g.beginPath();
        g.arc(f.x, f.y, f.r, 0, TAU);
        g.fill();
      } else if (f.k === "smoke") {
        const u = f.l / f.m,
          z = f.z * 2.1;
        g.globalAlpha =
          clamp(Math.min(u * 1.6, (1 - u) * 6 + 0.15), 0, 1) * 0.5;
        g.drawImage(puff, f.x - z, f.y - z, z * 2, z * 2);
        g.globalAlpha = 1;
      }
    }
    drawK();
    g.save();
    g.globalCompositeOperation = "lighter";
    g.lineCap = g.lineJoin = "round";
    paintCircuit(g);
    g.restore();
    if(sword==="beam"&&inp.on&&inp.l)blades.tip(g,...inp.l);
    const customStroke=sword==="shuriken"?(shuriken.paint(g),true):sword==="odachi"?(odachi.paint(g),true):target.id==="desk"&&practiceStroke(g,trail,sword,mark);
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
    if(customStroke){}else if(sword==="claw")clawTrail(g,trail);else if (trail.length > 1) {
      g.save();
      const bm = sword === "beam";
      if (bm) g.globalCompositeOperation = "lighter";
      g.lineCap = g.lineJoin = "round";
      for (const [w, c, v] of bm
        ? [
            [24, "#7a2cff", 0.16],
            [12, "#a85cff", 0.36],
            [5, "#e6ccff", 0.9],
            [2.2, "#fff", 1],
          ]
        : [[8, "#fff", 0.9]]) {
        g.strokeStyle = c;
        for (let i = 1; i < trail.length; i++) {
          const a = trail[i - 1],
            b = trail[i];
          g.globalAlpha = v * clamp(b.l * 5, 0, 1);
          g.lineWidth =
            w *
              (bm
                ? 0.35 + (0.65 * i) / trail.length
                : ((b.l / 0.2) * i) / trail.length) +
            (bm ? 0 : 1);
          g.beginPath();
          g.moveTo(a.x, a.y);
          g.lineTo(b.x, b.y);
          g.stroke();
        }
      }
      g.restore();
    }
    drawSword();
    if (flash > 0) {
      g.fillStyle = "rgba(225,240,255," + flash * 0.6 + ")";
      g.fillRect(-40, -40, W + 80, H + 80);
    }
    g.restore();
  }
  let bg, glow;
  function scene() {
    const k = dpr * S;
    bg = document.createElement("canvas");
    bg.width = (W + 80) * k;
    bg.height = (H + 80) * k;
    const b = bg.getContext("2d");
    b.scale(k, k);
    b.translate(40, 40);
    b.fillStyle = lin(b, 0, 0, 0, FY, "#0a0b12", "#171b29");
    b.fillRect(-40, -40, W + 80, H + 80);
    const im = images[target.background],
      bw = Math.max(W + 80, ((FY + 40) * im.width) / (im.height * .804), ((H-FY+40)*im.width)/(im.height*.196)),
      bh = (bw * im.height) / im.width;
    b.drawImage(im, CX - bw / 2, FY - .804 * bh, bw, bh);
    b.fillStyle = "rgba(6,8,15,.31)";
    b.fillRect(-40, -40, W + 80, H + 80);
    b.fillStyle = "rgba(0,0,0,.6)";
    b.beginPath();
    const shadow=b.createRadialGradient(0,0,0,0,0,1);
    shadow.addColorStop(0,"#000000d9");shadow.addColorStop(1,"#00000000");
    for(const [dx,w,h] of [[0,220,26],[-164,32,6],[123,83,7]]){
      b.save();b.translate(CX+dx,FY);b.scale(w,h);b.fillStyle=shadow;b.fillRect(-1,-1,2,2);b.restore();
    }
    const mk = (f) => {
      const c = document.createElement("canvas");
      c.width = c.height = 128;
      f(c.getContext("2d"));
      return c;
    };
    glow = mk((b) => {
      const e = b.createRadialGradient(64, 64, 4, 64, 64, 64);
      e.addColorStop(0, "rgba(80,160,220,.5)");
      e.addColorStop(1, "rgba(40,90,160,0)");
      b.fillStyle = e;
      b.fillRect(0, 0, 128, 128);
    });
    puff = mk((b) => {
      const e = b.createRadialGradient(64, 64, 0, 64, 64, 64);
      e.addColorStop(0, "rgba(196,192,192,.55)");
      e.addColorStop(0.5, "rgba(170,166,168,.25)");
      e.addColorStop(1, "rgba(150,148,150,0)");
      b.fillStyle = e;
      b.fillRect(0, 0, 128, 128);
    });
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
    const clearance = vh <= 510 ? 82 : 146;
    const support = target.parts.find((o) => o.floor);
    const rise = support.y + support.h;
    const extent = rise - Math.min(...target.parts.map((o) => o.y));
    S = Math.min(vw / 390, vh / 680, (vh - clearance - 72) / extent, 1.6);
    S = Math.max(0.1, S);
    W = vw / S;
    H = vh / S;
    CX = W / 2;
    FY = H - clearance / S;
    DY = FY - rise;
    scene();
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
    loot:target.surprise ? {
      release(hits, remaining){
        reserved=remaining;
        const before=parts.slice();
        for(const q of before)drop(q);
        parts=[]; awake=true;
        for (const q of before) {
          const h=hits.find(h=>h.o.kind===q.o.n);
          if(h)surprise(q.o,[h.x-40,h.y],[h.x+40,h.y]);
        }
      },
      paint(g){
        budget=7;
        for(const q of parts)paintPart(g,q);
        drawProps(g);
      }
    }:null,
    surface() {
      budget = 130;
      return {
        W,
        H,
        S,
        scale: dpr * S,
        paintBase,
        paintPart,
        parts,
        polygon: (q) => q.P.map((p) => toG(q, p)),
        floor: FY,
        desk: true,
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
      return { count, parts, fx, K, sword, kengo, t, S, CX, DY, FY, objs, motes, candy, jelly };
    },
  };
}

function circuitFX(list){const pick=any;
  function sparks(x, y, n, v = 1) {
    n = Math.min(n, 80 - list().filter((f) => f.k === "spark").length);
    for (let i = 0; i < n; i++) {
      const a = rnd(0, TAU),
        s = rnd(60, 430) * v;
      list().push({
        k: "spark",
        x,
        y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s - 110,
        l: rnd(0.25, 0.85),
        c: pick(["#fff6cf", "#ffd45a", "#ff9a2e", "#bfe8ff"]),
      });
    }
  }
  function bolt(x0, y0, x1, y1) {
    if(list().filter(f=>f.k==="bolt").length>=12)return;const P = [[x0, y0]],
      n = 5,
      d = hyp(x1 - x0, y1 - y0);
    for (let i = 1; i < n; i++)
      P.push([
        x0 + ((x1 - x0) * i) / n + rnd(-0.2, 0.2) * d,
        y0 + ((y1 - y0) * i) / n + rnd(-0.2, 0.2) * d,
      ]);
    P.push([x1, y1]);
    list().push({ k: "bolt", P, l: 0.07 });
  }
  function zap(v) {
    for (let i = 0; i < 5; i++)
      nz(
        "highpass",
        rnd(2600, 5200),
        rnd(1800, 4200),
        0.9,
        rnd(0.006, 0.03),
        v * rnd(0.4, 1),
        i * rnd(0.008, 0.03),
        false,
        0.001,
        true,
      );
    nz("bandpass", 120, 95, 6, 0.09, v * 0.9, 0, false, 0.004, true);
  }
function paintCircuit(g,scale=1){const fx=list();g.save();const intensity=flair.reduce?.5:1;
    for (const f of fx) {
      if (f.k === "spark") {
        g.globalAlpha = intensity*Math.min(1, f.l * 3.2);
        g.strokeStyle = f.c;
        g.lineWidth = 1.7*scale;
        g.beginPath();
        g.moveTo(f.x, f.y);
        g.lineTo(f.x - f.vx * 0.028, f.y - f.vy * 0.028);
        g.stroke();
      } else if (f.k === "bolt") {
        for (const [w, s, v] of [
          [4, "#3a7cff", 0.14],
          [2, "#8fd0ff", 0.4],
          [0.8, "#fff", 0.85],
        ]) {
          g.globalAlpha = v*intensity;
          g.strokeStyle = s;
          g.lineWidth = w*scale;
          g.beginPath();
          for (const p of f.P) g.lineTo(p[0], p[1]);
          g.stroke();
        }
      }
    }
g.restore()}return {sparks,bolt,zap,paintCircuit}}
