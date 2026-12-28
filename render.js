"use strict";
/* ---------- 描く ---------- */
function drawTargetBlade(q){
  const tip=q.tip;
  if(!tip||q.done)return;
  const alpha=inp.on?1:clamp(1-(t-tip.time)/.21,0,1);
  if(!alpha)return;
  const w=Math.min(154,W*.39);
  g.save();g.translate(tip.x,tip.y);
  g.rotate(tip.angle+(gear.id==="katana"?.104:0));
  g.globalAlpha=alpha;
  g.shadowColor="#061121";g.shadowBlur=5;
  g.drawImage(gear.icon(gear.id),-w*.96,gear.id==="katana"?-w*.097:-w/6,w,w/3);
  g.shadowColor=gear.id==="beam"?"#e085ff":"#00bfff";g.shadowBlur=9;
  g.fillStyle="#eaffff";g.beginPath();g.arc(0,0,3,0,TAU);g.fill();
  g.restore()
}
function katana() {
  if(gear.id==="shuriken"){const w=Math.min(vw*.16,60);g.drawImage(shuriken.icon(),(vw-w)/2,vh-w-9,w,w);return}
  if (state === "menu") {
    const space = vw - 132,
      w = Math.min(space - 16, 260, vh * 0.31);
    g.drawImage(gear.icon(gear.id), (space - w) / 2, vh - 29 - w / 6, w, w / 3);
    return;
  }
  if (gear.id !== "katana") {
    if (mode === "sen") return;
    const w = Math.min(vw * 0.78, 260, vh * 0.31);
    g.save();
    g.translate(vw / 2, vh - Math.min(vh * 0.09, 50));
    g.rotate(-0.045 * blade);
    g.drawImage(gear.icon(gear.id), -w / 2, -w / 6, w, w / 3);
    g.restore();
    return;
  }
  const y = vh - 54,
    o = blade * vw * 0.44,
    X = vw * 0.36,
    h = 17;
  g.save();
  g.translate(0, y);
  const metal = (...colors) => {
    const gradient = g.createLinearGradient(0, -h, 0, h);
    colors.forEach((color, i) =>
      gradient.addColorStop(i / (colors.length - 1), color),
    );
    return gradient;
  };
  const gold = metal("#713e17", "#ffe9a4", "#bc7925", "#f7c860", "#65360e");
  const lacquer = metal(
    "#04030b",
    "#474056",
    "#15121d",
    "#07060b",
    "#2b2030",
    "#08070c",
  );
  g.fillStyle = "#0003";
  g.fillRect(X - o - vw * 0.3, 17, vw * 2, 9);
  /* 刃 */
  g.save();
  g.beginPath();
  g.rect(-20, -40, X + 22, 80);
  g.clip();
  const L = X - o;
  g.fillStyle = pathA.p?.gold?gold:"#dfe7ee";
  g.beginPath();
  g.moveTo(L, -7);
  g.lineTo(L + vw, -7);
  g.lineTo(L + vw, 8);
  g.lineTo(L, 8);
  g.fill();
  g.fillStyle = pathA.p?.gold?"#aa6e1b":"#8f9cab";
  g.fillRect(L, -7, vw, 5);
  g.fillStyle = "#fff";
  g.beginPath();
  g.moveTo(L, 8);
  for (let x = 0; x < vw * 0.6; x += 12)
    g.quadraticCurveTo(L + x + 6, 1 + (x % 24 ? 2 : -1), L + x + 12, 4);
  g.lineTo(L + vw, 8);
  g.fill();
  g.restore();
  /* 鞘 */
  g.fillStyle = lacquer;
  g.beginPath();
  g.moveTo(X, -h + 4);
  g.lineTo(vw + 40, -h + 4);
  g.lineTo(vw + 40, h - 3);
  g.lineTo(X, h - 3);
  g.fill();
  g.fillStyle = "#ac9fbd66";
  g.fillRect(X, -h + 7, vw, 4);
  g.fillStyle = gold;
  g.fillRect(X, -h + 2, 11, h * 2 - 3);
  g.fillStyle = metal("#4f060a", "#fa6544", "#bd131b", "#650510", "#c72b22");
  g.fillRect(X + vw * 0.17, -h + 1, 16, h * 2 - 1);
  g.fillRect(X + vw * 0.17 + 22, -h + 1, 7, h * 2 - 1);
  /* 柄 */
  const E = X - o;
  g.fillStyle = lacquer;
  g.fillRect(E - vw * 0.5 - 10, -h + 4, vw * 0.5, h * 2 - 8);
  g.fillStyle = "#f4ead8";
  for (let x = E - 24; x > E - vw * 0.5; x -= 22) {
    g.beginPath();
    g.moveTo(x, -9);
    g.lineTo(x + 7, 0);
    g.lineTo(x, 9);
    g.lineTo(x - 7, 0);
    g.fill();
  }
  g.fillStyle = gold;
  g.beginPath();
  g.roundRect(E - 13, -25, 12, 50, 5);
  g.fill();
  g.fillStyle = "#8a6210";
  g.fillRect(E - 4, -22, 3, 44);
  if (!calm && !flair.reduce && spark > 0) {
    g.translate(X, 0);
    g.fillStyle = "rgba(255,255,255," + spark + ")";
    for (let i = 0; i < 8; i++) {
      g.rotate(TAU / 8);
      g.beginPath();
      g.moveTo(0, -4);
      g.lineTo((i % 2 ? 90 : 46) * (1.3 - spark * 0.5), 0);
      g.lineTo(0, 4);
      g.fill();
    }
  }
  g.restore();
}
function beam(x0, y0, x1, y1, w, c) {
  const a = Math.atan2(y1 - y0, x1 - x0),
    nx = -Math.sin(a) * w,
    ny = Math.cos(a) * w,
    m = 0.5;
  g.fillStyle = c;
  g.beginPath();
  g.moveTo(x0, y0);
  g.quadraticCurveTo(
    x0 + (x1 - x0) * m + nx * 2,
    y0 + (y1 - y0) * m + ny * 2,
    x1,
    y1,
  );
  g.quadraticCurveTo(
    x0 + (x1 - x0) * m - nx * 2,
    y0 + (y1 - y0) * m - ny * 2,
    x0,
    y0,
  );
  g.fill();
}

/* まだ大きくて危ない物は白い光。安全な大きさになると消える */
const risky = (q) =>
  !q.bomb && !q.o.hit && q.a > F.danger && q.a > q.o.a * F.ratio;
/* ぼかしは破片ごとに一度だけ作って使い回す */
function glowOf(q) {
  const P = 30,
    k = S * dpr * 0.5;
  let x0 = 1e9,
    y0 = 1e9,
    x1 = -1e9,
    y1 = -1e9;
  for (const a of q.p) {
    x0 = Math.min(x0, a[0]);
    y0 = Math.min(y0, a[1]);
    x1 = Math.max(x1, a[0]);
    y1 = Math.max(y1, a[1]);
  }
  const w = x1 - x0 + P * 2,
    h = y1 - y0 + P * 2,
    c = mk(w * k, h * k),
    b = c.getContext("2d"),
    far = 4000;
  b.scale(k, k);
  b.translate(P - x0 - far, P - y0);
  b.shadowOffsetX = far * k;
  b.shadowColor = q.bomb ? "#ff1030" : "#d8f3ff";
  b.fillStyle = "#fff";
  b.strokeStyle = "#fff";
  b.lineJoin = "round";
  b.beginPath();
  q.p.forEach((a, i) => (i ? b.lineTo(a[0], a[1]) : b.moveTo(a[0], a[1])));
  b.closePath();
  for (const [v, l] of [
    [15, 7],
    [5, 3],
  ]) {
    b.shadowBlur = v * k;
    b.lineWidth = l;
    if (q.o.photo) {
      const s = q.spr;
      b.drawImage(s.c, s.sx, s.sy, s.w, s.h, s.x0, s.y0, s.w / s.k, s.h / s.k);
    } else {
      b.fill();
      b.stroke();
    }
  }
  return { c, x: x0 - P, y: y0 - P, w, h };
}
function rim(q) {
  const G = (q.glow ||= glowOf(q)),
    u = clamp(q.y / GY, 0, 1),
    pulse = u > 0.6 && !calm ? 0.7 + 0.3 * Math.sin(t * 12) : 1;
  g.save();
  g.translate(q.x, q.y);
  g.rotate(q.r);
  g.globalAlpha = (q.bomb?.93:.25+.32*u) * pulse;
  g.drawImage(G.c, G.x - q.c[0], G.y - q.c[1], G.w, G.h);
  g.restore();
}
function draw(q, s = q.spr) {
  g.save();
  if(q.fade&&!risky(q)&&state==="play"){const u=clamp((t-q.born)/q.fade,0,1);g.globalAlpha=clamp((1-u)*1.2,0,1)*(1-.44*u);}
  g.translate(q.x, q.y);
  g.rotate(q.r);
  if(q.air&&q.fade&&state==="play"){const u=clamp((t-q.born)/q.fade,0,1);g.scale(1-.27*u,1-.37*u)}
  if (q.z && q.z !== 1) g.scale(q.z, q.z);
  // 最後の一太刀で未準備の破片も、待たせず共通の絵を切り抜いて描く。
  if (!s) {
    g.translate(-q.c[0], -q.c[1]);
    g.beginPath();
    for (const a of q.p) g.lineTo(...a);
    g.closePath();
    g.clip();
    g.drawImage(R.o.tex[q.f && Math.cos(q.f) < 0 ? 1 : 0], 0, 0, R.w, R.h);

  } else
    g.drawImage(
      s.c,
      s.sx,
      s.sy,
      s.w,
      s.h,
      s.x0 - q.c[0],
      s.y0 - q.c[1],
      s.w / s.k,
      s.h / s.k,
    );
  if (q.holes) {
    g.save();
    g.translate(-q.c[0], -q.c[1]);
    holes(g, q, q.p);
    g.restore();
  }
  if (s?.side && q.o?.tube) {
    g.translate(q.o.w / 2 - q.c[0], -q.c[1]);
    q.o.tube.shade(g, q.r, s.side);
  }
  g.restore();
}
function render() {
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.save();

  g.scale(S, S);
  if(state==="over"&&cv.classList.contains("resultPile")){
    // Keep the Fuji backdrop and the result controls on their own layers.
    g.clearRect(0,0,W+1,H+1);
    g.translate(0,H-GY-9);
    for(const q of wreck)draw(q);
    g.restore();
    return;
  }
  g.fillStyle = "#000";
  g.fillRect(-60, -60, W + 120, H + 120);
  g.save();
  feedback.view(g, S);
  g.drawImage(bgc, 0, 0, W, H);
  if (state === "over") {
    g.fillStyle = "rgba(0,0,0,.55)";
    g.fillRect(-60, -60, W + 120, H + 120);
  }
  if(!flair.reduce)drawCracks();
  g.fillStyle = "#241f2e";
  g.fillRect(-60, GY, W + 120, H);
  g.fillStyle = "#ffffff";
  g.globalAlpha = 0.35;
  g.fillRect(-60, GY, W + 120, 4);
  g.globalAlpha = 1;
  g.restore();
  if (state === "over") drawEnd();
  if (dark > 0.01) {
    g.fillStyle = "rgba(18,10,32," + dark + ")";
    g.fillRect(-60, -60, W + 120, H + 120);
  }
  /* 中央にコンボ、上に斬った数 */
  if (state === "play" || state === "giant") {
    const brush = 'px "Yuji Boku","Hiragino Mincho ProN",serif',
      giantOn = state === "giant";
    g.textAlign = "center";
    if((mode==="normal"||mode==="hard")&&combo>1){
      comboBadge(g,combo,W/2,giantOn?70:$("msg").classList.contains("on")?Math.min(H*.42,Math.max(210,H*.34)):142,Math.min(.84,W/440),F.combo-comboT,clamp(comboT/.23,0,1),calm||flair.reduce);
    }else if (combo > 1) {
      const z = 1 + bump * 0.14,
        f = giantOn ? 46 : Math.min(140, W * 0.34);
      g.save();
      g.translate(W / 2, giantOn ? 66 : H * 0.4);
      g.scale(z, z);
      g.globalAlpha = giantOn ? 1 : clamp(comboT / 0.4, 0, 1) * 0.5;
      g.fillStyle = "#fff";
      g.font = f + brush;
      g.fillText(combo, 0, f * 0.35);
      g.font = (giantOn ? 20 : 34) + brush;
      if (giantOn) {
        g.textAlign = "left";
        g.font = "46" + brush;
        const w = g.measureText(combo).width / 2;
        g.font = "20" + brush;
        g.fillText("コンボ", w + 8, 14);
      } else {
        g.fillText("コンボ", 0, f * 0.35 + 42);
        g.fillRect(
          -60 * clamp(comboT / F.combo, 0, 1),
          f * 0.35 + 56,
          120 * clamp(comboT / F.combo, 0, 1),
          4,
        );
      }
      g.restore();
      g.globalAlpha = 1;
    }
    if (!giantOn && cnt) {
      g.fillStyle = "#fff";
      g.font = "26" + brush;
      g.fillText(cnt + "斬", W / 2, 60);
    }
  }

  if (state === "setsuna") drawDuel();
  if (state === "trial") drawTrial();
  g.save();
  feedback.view(g, S);
  g.globalAlpha = gear.id === "knife" ? 1 : F.opacity;
  for (const q of q0) if (!q.bomb && !risky(q)) draw(q);
  g.globalAlpha = 1;
  for (const q of q0)
    if (q.bomb || risky(q)) {
      rim(q);
      draw(q);
    }
  if (R) {
    if (R.bits)
      for (const q of R.bits)
        draw(q, q.f && Math.cos(q.f) < 0 ? q.inn || null : q.spr || null);
    else {
      const q = R.phase === "in" ? clamp(R.t / 0.38, 0, 1) : 1;
      g.drawImage(
        R.o.tex[0],
        R.x,
        R.y - (1 - q * q) * H,
        R.w,
        R.h,
      );
    }
    if (!R.bits && R.holes) {
      g.save();
      g.translate(R.x, R.y);
      holes(g, R, R.hull);
      g.restore();
    }
    if (R.phase === "cut" || R.phase === "beat")
      for (const c of R.cuts) {
        const X = R.x + c.x,
          Y = R.y + c.y,
          n = clamp(c.t / 0.07, 0, 1),
          ex = 60 * (1 - clamp(c.t / 0.35, 0, 1)),
          a = c.lo - ex,
          b = a + (c.hi + ex - a) * n,
          p = [X + c.dx * a, Y + c.dy * a, X + c.dx * b, Y + c.dy * b],
          w = 1.4 + 4.5 * (1 - clamp(c.t / 0.3, 0, 1));
        beam(...p, w * 2.4 + 2, "#ffd84d70");
        beam(...p, w + 0.4, "#fff");
      }
    if (R.phase === "cut") {
      const w = W - 56,
        q = clamp(R.left / F.duration, 0, 1);
      g.fillStyle = "#ffffff40";
      g.fillRect(28, 124, w, 8);
      g.fillStyle = "#ffd84d";
      g.fillRect(28, 124, w * q, 8);
    }
  }
  g.restore();
  for (const m of marks) {
    const q = 1 - m.t / 0.26,
      n = clamp(m.t / 0.05, 0, 1),
      l = m.l;
    beam(
      m.x - m.dx * l,
      m.y - m.dy * l,
      m.x - m.dx * l + m.dx * l * 2 * n,
      m.y - m.dy * l + m.dy * l * 2 * n,
      7 * q + 0.5,
      "#ffffff80",
    );
    beam(
      m.x - m.dx * l,
      m.y - m.dy * l,
      m.x - m.dx * l + m.dx * l * 2 * n,
      m.y - m.dy * l + m.dy * l * 2 * n,
      3.4 * q,
      "#fff",
    );
  }
  for (const f of fx)
    if (f.puff) {
      const a = clamp(f.l / f.m, 0, 1);
      g.fillStyle = f.dust
        ? "rgba(244,234,216," + a * 0.7 + ")"
        : (a > 0.72
            ? "rgba(255,246,190,"
            : a > 0.45
              ? "rgba(255,190,50,"
              : a > 0.22
                ? "rgba(242,92,30,"
                : "rgba(74,58,70,") +
          Math.min(0.92, a * 2.2) +
          ")";
      g.beginPath();
      g.arc(f.x, f.y, f.r, 0, TAU);
      g.fill();
    } else if (f.straw != null) {
      g.save();
      g.translate(f.x, f.y);
      g.rotate(f.straw + f.l * 8);
      g.globalAlpha = clamp(f.l * 6, 0, 1);
      const h = f.r * 3.8;
      g.drawImage(
        photos.get("maki").images.bits,
        (f.straw % 4) * 128,
        Math.floor(f.straw / 4) * 170,
        128,
        170,
        -h * 0.38,
        -h * 0.5,
        h * 0.76,
        h,
      );
      g.restore();
    } else {
      g.fillStyle = f.c;
      g.beginPath();
      g.arc(f.x, f.y, f.r * Math.min(1, f.l * 4), 0, TAU);
      g.fill();
    }
  impact.paint();
  if (ring && ring < 0.5) {
    const q = out(ring / 0.5);
    g.strokeStyle = "rgba(255,255,255," + (1 - q) * 0.48 + ")";
    g.lineWidth = 4 * (1 - q) + 0.5;
    g.beginPath();
    g.arc(rx, ry, 280 * q, 0, TAU);
    g.stroke();
  }
  g.lineCap = "round";
  if(gear.id==="shuriken")shuriken.paint(g);else if(gear.id==="odachi")odachi.paint(g);else if(gear.id==="claw")clawTrail(g,trail);else for (let i = 1; i < trail.length; i++) {
    const a = trail[i - 1],
      b = trail[i];
    g.strokeStyle =
      (gear.id === "beam" ? "rgba(210,165,255," : "rgba(255,255,255,") +
      clamp(b.l * 4.5, 0, 1) +
      ")";
    if(gear.id==="katana" && (pathA.allowed(9)||gear.all||catalog.title)){
      g.strokeStyle=pathA.light+Math.round(255*clamp(b.l*4.5,0,1)).toString(16).padStart(2,"0");
    }
    if (gear.id === "beam") {
      g.shadowColor = "#953cff";
      g.shadowBlur = 12;
    }
    g.lineWidth = 1 + ((10 * b.l) / 0.22) * (i / trail.length);
    g.beginPath();
    g.moveTo(a.x, a.y);
    g.lineTo(b.x, b.y);
    g.stroke();
  }
  if((state==="play"&&mode==="normal")||(state==="trial"&&mode==="point"))actions.drawExtras();
  if(state==="trial"&&mode==="point")drawTargetBlade(X);
  g.restore();
  if (state !== "over" && !X?.done && !Z?.done && Z?.phase !== "foul") katana();
  if (state !== "play" && state !== "giant") {
    if (!calm && flash > 0 && state !== "over") {
      g.fillStyle = "rgba(255,216,164," + flair.glow(flash * .75) + ")";
      g.fillRect(0, 0, vw, vh);
    }
    $("msg").style.color = "#fff";
    return;
  }
  /* 上：斬り放題までのたまり具合。右上の刀傷：残り */
  g.fillStyle = "#16121f";
  g.fillRect(0, 0, vw, 16);
  const q = state === "giant" ? 1 : mode==="normal"? actions.progress : clamp(Math.min(got / need,1-giantWait/(lv?F.giantInterval:F.giantDelay)),0,1);
  g.fillStyle = q > 0.8 ? "#e8262a" : "#ffd84d";
  g.fillRect(3, 3, (vw - 6) * q, 10);
  if(state==="play"||state==="giant")showLife(life);
  if (!calm && flash > 0) {
    g.fillStyle = "rgba(255,216,164," + flair.glow(flash * .75) + ")";
    g.fillRect(0, 0, vw, vh);
  }
  $("msg").style.color = state === "giant" ? "#ffd84d" : "#fff";
}
