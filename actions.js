"use strict";
const actions = (() => {
  const rects = [
    [
      [18, 15, 328, 335],
      [386, 39, 315, 293],
      [797, 12, 217, 339],
      [49, 371, 263, 339],
      [379, 382, 319, 316],
      [741, 376, 325, 332],
      [26, 743, 306, 311],
      [376, 791, 333, 214],
      [789, 732, 231, 337],
      [15, 1189, 325, 159],
      [444, 1093, 196, 344],
      [835, 1088, 137, 351],
    ],
    [
      [107, 10, 149, 344],
      [470, 11, 143, 343],
      [767, 40, 278, 291],
      [26, 388, 310, 308],
      [395, 399, 286, 279],
      [733, 424, 345, 224],
      [17, 732, 329, 342],
      [395, 748, 292, 304],
      [769, 735, 266, 326],
      [15, 1116, 331, 316],
      [377, 1099, 331, 333],
      [769, 1094, 271, 344],
    ],
    [
      [19, 45, 329, 279],
      [395, 29, 292, 314],
      [745, 23, 319, 326],
      [25, 389, 314, 317],
      [378, 385, 329, 320],
      [802, 376, 204, 336],
      [36, 751, 288, 311],
      [369, 755, 347, 305],
      [830, 739, 151, 335],
      [23, 1108, 317, 322],
      [375, 1107, 335, 319],
      [755, 1114, 299, 311],
    ],
    [
      [50, 21, 262, 329],
      [388, 27, 308, 325],
      [773, 0, 261, 344],
      [38, 377, 284, 339],
      [370, 386, 346, 318],
      [776, 377, 262, 339],
      [12, 781, 343, 239],
      [372, 785, 341, 238],
      [735, 798, 341, 210],
      [9, 1173, 346, 199],
      [372, 1099, 342, 320],
      [739, 1087, 333, 350],
    ],
    [
      [18, 14, 329, 336],
      [387, 38, 313, 295],
      [796, 12, 220, 341],
      [48, 370, 266, 346],
      [378, 382, 321, 317],
      [741, 376, 326, 331],
      [26, 742, 306, 312],
      [376, 790, 332, 216],
      [789, 732, 229, 354],
      [15, 1189, 324, 161],
      [444, 1093, 198, 345],
      [834, 1086, 141, 353],
    ],
    [
      [106, 10, 150, 344],
      [467, 9, 149, 345],
      [761, 38, 287, 302],
      [23, 388, 312, 309],
      [392, 398, 289, 280],
      [734, 421, 342, 229],
      [15, 729, 329, 348],
      [394, 746, 292, 315],
      [763, 741, 277, 319],
      [13, 1113, 334, 321],
      [373, 1103, 332, 329],
      [763, 1093, 279, 342],
    ],
    [
      [19, 45, 330, 280],
      [395, 29, 292, 315],
      [746, 22, 318, 326],
      [24, 388, 315, 319],
      [378, 385, 330, 322],
      [803, 376, 203, 336],
      [37, 751, 287, 313],
      [370, 754, 344, 306],
      [829, 740, 153, 335],
      [23, 1108, 317, 322],
      [376, 1108, 333, 318],
      [753, 1115, 302, 311],
    ],
    [
      [49, 18, 264, 330],
      [388, 25, 308, 327],
      [774, 0, 258, 346],
      [37, 372, 285, 348],
      [370, 386, 346, 319],
      [774, 373, 266, 345],
      [17, 775, 332, 244],
      [371, 783, 343, 242],
      [733, 796, 345, 290],
      [11, 1174, 345, 201],
      [371, 1099, 344, 321],
      [735, 1086, 338, 352],
    ],
  ];
  const ids =
    "plate planter bulb balloon float beach rubber konjac gummy eraser fizz ketchup shampoo paste tissue wool tape cassette pen surprise clips pillow rice beads cards pencils pizza mochi natto nest gift bento kokeshi bear board".split(
      " ",
    );
  const names =
    "皿 植木鉢 電球 風船 浮き輪 ビーチボール ゴムボール こんにゃく グミ 消しゴム 炭酸の缶 ケチャップ シャンプー 歯みがき粉 トイレットペーパー 毛糸玉 巻き尺 カセットテープ ボールペン びっくり箱 洗濯ばさみの束 枕 米袋 ビーズの瓶 トランプ 色鉛筆の箱 ピザ 餅 納豆 マトリョーシカ プレゼント箱 弁当箱 こけし 木彫りの熊 まな板".split(
      " ",
    );
  const questions =
    "木の樽 缶詰の塔 くす玉 荷物の山 石のアーチ 本棚 テント いかだ こけしの行列 吊り橋 積み木の城 シャンデリア".split(
      " ",
    );
  const puzzles = questions.map((_, i) => "weak" + i);
  const groups = [
    "plate planter bulb neko",
    "balloon float beach",
    "rubber konjac gummy eraser",
    "fizz ketchup shampoo paste",
    "tissue wool tape cassette",
    "clock pen surprise clips",
    "pillow rice beads cards pencils",
    "pizza mochi natto",
    "nest onion gift bento",
    "kokeshi bear log board",
  ];
  const category = new Map(
    groups.flatMap((a, j) => a.split(" ").map((id) => [id, j])),
  );
  const type = (k) => category.get(k) ?? -1;
  const pools = {
    s: "apple bulb balloon rubber konjac gummy eraser fizz paste wool tape cassette pen clips beads cards mochi natto onion kokeshi egg daifuku koma".split(
      " ",
    ),
    m: "plate planter beach shampoo ketchup tissue clock surprise pencils nest gift bento bear board neko burger pumpkin camera".split(
      " ",
    ),
    L: "float pillow rice pizza log melon guitar maki".split(" "),
    G: "daruma cake earth fridge train rock tv tai".split(" "),
  };
  const sheets = new Map();
  function get(i) {
    if (!sheets.has(i))
      sheets.set(
        i,
        readPhoto("art/action" + i + ".webp").catch((e) => {
          sheets.delete(i);
          throw e;
        }),
      );
    return sheets.get(i);
  }
  async function prepare(m) {
    const quiz = m === "point",
      list = quiz ? puzzles : ids;
    const sets = quiz ? [3, 7] : [0, 1, 2, 4, 5, 6];
    if (
      list.every((k) => photos.has(k)) &&
      (quiz ||
        Object.values(pools)
          .flat()
          .every((k) => photos.has(k)))
    )
      return;
    await Promise.all(sets.map(get));
    await Promise.all(
      list.map(async (k, i) => {
        if (photos.has(k)) return;
        const z = quiz ? 3 : Math.floor(i / 12),
          r = rects[z][i % 12],
          j = type(k);
        const item = {
          id: k,
          name: (quiz ? questions : names)[i],
          sound:
            [
              "glass",
              "soft",
              "soft",
              "wet",
              "paper",
              "metal",
              "paper",
              "wet",
              "wood",
              "wood",
            ][j] || "wood",
          juice: ["#ffdc92", "#fff3dc"],
          w: quiz ? 340 : 180,
          h: quiz ? 340 : 180,
        };
        photoCatalog.set(k, item);
        const tex = await Promise.all(
          [z, z + 4].map(async (n) => {
            let c = mk(r[2], r[3]);
            c.getContext("2d").drawImage(
              await get(n),
              ...rects[n][i % 12],
              0,
              0,
              c.width,
              c.height,
            );
            return c;
          }),
        );
        if(k==="board")tex[0]=await readPhoto("art/chopboard.webp");
        await decodePhoto(item, tex);
      }),
    );
    for (const i of sets) sheets.delete(i);
    if (!quiz)
      await Promise.all(
        Object.values(pools)
          .flat()
          .filter((k) => !photos.has(k))
          .map(ensurePhoto),
      );
  }
  // Each of these blocks contains six small, three medium and one large.
  const patterns=["s s ms L sm ss m","sm s s L mss sm","s ms s L m sm ss","s m ss L smm ss"];
  let giantSpacing=84, rhythm=[], giantIn=0, phrases=0, lastPattern=-1;
  function plan(){
    let idx=phrases?Math.floor(Math.random()*patterns.length):0;
    if(idx===lastPattern)idx=(idx+1)%patterns.length;
    lastPattern=idx;
    rhythm=patterns[idx].split(" ");
    if(!--giantIn){rhythm[3]="G";giantIn=10+Math.floor(Math.random()*4)}
    phrases++;
  }
  let recent = [],
    apple = false,
    giantKey,
    particles = [],
    ties = [],
    order = 0;
  function reset() {
    recent = [];
    apple = false;
    order=phrases=0;giantIn=9;giantSpacing=84;lastPattern=-1;rhythm=[];
    particles = [];
    ties = [];
    giantKey = null;
  }
  // Each 25-cut chapter favours a different set. Keep enough choices
  // in every small/medium pool for the eight-object repeat exclusion.
  const chapters=[
    "apple egg daifuku onion mochi natto gummy rubber balloon konjac bulb plate planter beach neko burger pumpkin tissue ketchup gift bento pizza melon float",
    "wool tape cassette pen clips eraser cards beads paste fizz rubber clock surprise pencils board camera tissue gift nest shampoo beach pillow rice guitar",
    "fizz balloon paste bulb beads kokeshi gummy konjac onion tape clips shampoo ketchup surprise nest gift planter pencils bear clock camera log maki float",
    "kokeshi pen cassette rubber eraser cards wool egg natto bulb paste bear board camera neko clock burger pumpkin bento plate surprise guitar log pizza"
  ].map(line=>new Set(line.split(" ")));
  function choose(size, banned = []) {
    const available = pools[size].filter(
      (id) => !recent.includes(id) && !(id === "apple" && apple),
    );
    const theme=chapters[Math.floor(cnt/25)%chapters.length];
    const featured=available.filter(id=>theme.has(id));
    const pool=featured.length?featured:available;
    const choices=pool.filter(id=>!banned.includes(type(id)));
    const bag=choices.length?choices:pool;
    const id = bag[Math.floor(Math.random() * bag.length)];
    if (id === "apple") apple = true;
    recent = [...recent.slice(-7), id];
    return id;
  }
  function spawn() {
    if(!rhythm.length)plan();
    const group=rhythm[0],heavy=group==="L"||group==="G";
    const live=q0.filter(q=>!q.inner&&(!q.gen||risky(q)));
    if((heavy&&live.length)||live.some(q=>q.wave==="L")||live.length+group.length>3)return .07;
    const phase=heavy?3:rhythm.length===1?5:group.length>1?4:2;
    const pace=phrases===1&&order<3 ? .78 : clamp(.9+phrases*.046,.9,1.42);
    const rush=phase===5||(!heavy && order>2 && Math.random()<.27);
    rhythm.shift();
    order++;sent+=group.length;
    if(group==="G") {
      sent = 0;giantSpacing=10*giantIn;
      giantKey = choose("G");
      giant();
      return 1;
    }
    let kinds = [];
    [...group].forEach((size, i) => {
      const id = choose(size, kinds);
      kinds.push(type(id));
      const [w,h]=KIND[id],long=Math.max(w,h);
      const wanted=Math.min(W*.69,({s:96,m:165,L:255})[size]*rnd(.76,1.24));
      // Scale with the actual collision hull, including narrow pens and tubes.
      const z=Math.max(wanted/long,Math.sqrt(F.danger*1.12/area(HULL[id](w,h))),22/Math.min(w,h));
      const dim=long*z;
      const dir=(order+i)%2?1:-1;
      const travel=Math.min(W,530);
      const diagonal=group.length===1 && size!=="L" && order>1 && Math.random()<.54;
      const x=diagonal?W/2-dir*(travel*.5+dim*.39):
        group.length===1?rnd(.36,.64)*W:W/2+((i+.5)/group.length-.5)*travel;
      let q=toss(id,x,diagonal?rnd(.05,.24)*GY:-dim*.53-i*27,
        diagonal?dir*travel*rnd(.52,.66):(W/2-x)*rnd(.26,.56),
        diagonal?rnd(-98,80):heavy?rnd(42,90):pace*(rush?rnd(175,260):rnd(35,144))+i*18,z);
      q.path=diagonal?4:order<3||heavy?0:1+((i+order)%3);
      q.origin=x;
      q.wave = size;
      if (id === "pen") q.r = 0.08;
    });
    return heavy?1.4:(rush?rnd(.29,.5):group.length>1?rnd(.69,.96):rnd(.57,1.08))/pace;
  }
  function noise(j) {
    const tone = (f, h, d, v = 0.18, at = 0) => osc("sine", f, h, d, v, at);

    if (j === 1) {
      tone(1190, 130, 0.48, 0.11);
      nz("highpass", 3800, 850, 1, 0.42, 0.28);
    }
    if (j === 2) tone(140, 610, 0.15, 0.27);
    if (j === 3) nz("bandpass", 6300, 900, 0.7, 0.36, 0.46);
    if (j === 4)
      for (let i = 0; i < 7; i++)
        nz("bandpass", 2700, 800, 2, 0.06, 0.14, i * 0.038);
    if (j === 5)
      for (let i = 0; i < 5; i++)
        tone(390 - i * 40, 850 - i * 90, 0.1, 0.15, i * 0.055);
    if (j === 6) nz("highpass", 2700, 900, 1, 0.26, 0.26);
    if (j === 7) tone(285, 82, 0.19);
    if (j === 8) tone(330, 660, 0.085);
    if (j === 9) {
      nz("bandpass", 1250, 240, 1, 0.08, 0.58);
      tone(205, 65, 0.09, 0.28);
    }
  }
  const hues = ["#ee875b", "#ffcc50", "#f4f3e3", "#7eccc4", "#98adf2"];
  function sprayBits(q, id, count, dir = 0) {
    if(id==="beads"||id==="gummy")return;
    for (let i = 0; i < count; i++) {
      let a = rnd(-3, 3),
        v = rnd(70, 360);
      particles.push({
        id,
        x: q.x,
        y: q.y,
        vx: dir ? dir * rnd(180, 460) : v * Math.cos(a),
        vy: dir ? rnd(-110, 45) : Math.sin(a) * v - 115,
        age: 0,
        r: rnd(-3, 3),
        w: rnd(-10, 10),
        color:
          {
            wool: "#ce5344",
            cassette: "#352634",
            ketchup: "#ce311c",
            shampoo: "#84e77e",
            paste: "#fefeee",
            fizz: "#955627",
            rice: "#fff8d3",
            pillow: "#fffcf2",
            neko: "#ffcd54",
          }[id] || hues[i % 5],
      });
    }
    if (particles.length > 130) particles.splice(0, particles.length - 130);
  }
  function fracture(kids) {
    for (const m of kids) {
      if (q0.length + 3 > F.limit) break;
      const angle = rnd(0.5, 1.3),
        sn = Math.sin(m.r),
        cs = Math.cos(m.r);
      let pieces = [m.p];
      for (const a of [angle, angle + 1.57]) {
        pieces = pieces.flatMap((poly) => {
          const c = cen(poly),
            parts = split(poly, ...c, Math.cos(a), Math.sin(a));
          return parts.every((p) => p.length > 2 && area(p) > 90)
            ? parts
            : [poly];
        });
      }
      if (pieces.length === 1) continue;
      q0.splice(q0.indexOf(m), 1);
      recycle(m);
      for (const p of pieces) {
        if (!visiblePart(m.o, p)) continue;
        const c = cen(p),
          x = c[0] - m.c[0],
          y = c[1] - m.c[1],
          u = x * cs - y * sn,
          v = x * sn + y * cs;
        const bit = make(
          m.o,
          p,
          m.x + u,
          m.y + v,
          m.r,
          m.vx * 0.6 + u * 5,
          m.vy + v * 5,
          rnd(-6, 6),
          1,
          false,
        );
        bit.fade = rnd(0.65, 0.95);
        bit.hold = hold;
      }
    }
  }
  function after(q, kids) {
    const id = q.o.t,
      j = type(id),
      dir = q.x < W / 2 ? 1 : -1;
    if (j >= 0) noise(j);
    for (const [i, m] of kids.entries()) {
      let side = i ? 1 : -1;
      m.vx = m.vx*.5+side*rnd(55,98);
      m.fade = 0.92;
      if (q.gen) continue;
      if (j === 1) {
        m.air = side;
        m.fade = 1.7;
        m.vy = -100;
      }
      if (j === 2) {
        m.bounce = 1;
        m.fade = 2;
        m.vy = id==="konjac"?178:255;
      }
      if (j === 3) {
        m.vx = dir * (id==="fizz"?324:231) + side * 57;
        m.vy = -170 + side * 95;
      }
      if(j===9){m.vx*=.62;m.w*=.5;m.vy*=.55;}
      if (j === 5) {
        m.vy = id==="clock"?-294:-376;
        m.w = side * 7;
      }
      if (j === 7) {
        m.vx = side * (id==="mochi"?63:90);
        m.fade = 1.3;
      }
    }
    if (q.gen) return;
    if (j === 0) fracture(kids.filter(m=>!risky(m)));
    if (j === 0 || j === 6 || j === 3)
      sprayBits(q, id, j === 6 ? 32 : 18, j === 3 ? -dir : 0);
    if (j === 3 && kids.length)
      ties.push({ id, j, a: kids[0], b: kids.at(-1), born: t, dir });
    if ([4, 5, 7].includes(j) && kids.length === 2)
      ties.push({ id, j, a: kids[0], b: kids[1], born: t });
    if (j === 8 && (q.inner || 0) < 2) {
      const z =
        (Math.max(q.o.w, q.o.h) / Math.max(...KIND[id].slice(0, 2))) * 0.74;
      // Keep the shell in front so the inner layer appears as the cut opens.
      let m = toss(id, q.x, q.y, dir * 39, -254, z);
      q0.splice(q0.indexOf(m),1);q0.unshift(m);m.hold=hold;
      for(const [i,p] of kids.entries()){p.vx=(i?1:-1)*156;p.vy+=83}
      m.inner = (q.inner || 0) + 1;
      m.o.hit = true;
      m.r = q.r;
      m.w = 0.6;
      m.fade = 1.55;
    }
  }
  function move(q, k) {
    let age = t - q.born;
    if(q.fade && age>q.fade && risky(q)){q.air=0;q.bounce=0;q.fade=0;q.vy=Math.max(60,q.vy)}
    if (q.fade && age > q.fade) {
      pop(q, 0);
      return true;
    }
    if (q.air) {
      q.vx = q.air * (q.o.t==="float"?257:348) * Math.cos(age * 6);
      q.vy = -55 + 242 * Math.sin(age * 9);
      q.w = 8 * q.air;
    }
    if (
      q.bounce===1 &&
      q.vy > 0 &&
      (q.y > GY - 98 || (age > 0.56 && q.bounce === 1))
    ) {
      q.bounce++;
      q.vy = q.o.t==="konjac"?-341:-455;
      q.vx *= -0.85;
      noise(2);
    }
    if (!q.gen && q.path) {
      if(q.path===4 && Math.abs(q.x-W/2)<W*.3)q.vx*=Math.exp(-1.15*k);
      if (q.path === 1) q.vx = Math.sin(age * 4) * 74;
      if (q.path === 2) q.w = 2.6 * Math.cos(age * 3);
      if (q.path === 3) q.vy += k * 135;
      if (q.x < W * 0.11) q.vx = Math.abs(q.vx);
      if (q.x > W * 0.89) q.vx = -Math.abs(q.vx);
    }
    return false;
  }
  function tick(dt) {
    for (const p of particles) {
      p.age += dt;
      if (p.id === "pillow") {
        p.vx *= Math.exp(-3 * dt);
        p.vy += (55 - p.vy) * dt * 4;
        p.w *= Math.exp(-1.5 * dt);
      } else p.vy += dt * 660;
      p.x += dt * p.vx;
      p.y += dt * p.vy;
      p.r += dt * p.w;
    }
    particles = particles.filter((p) => p.age < 1);
    ties = ties.filter((e) => q0.includes(e.a) && q0.includes(e.b));
  }
  function sever(a, b) {
    for (const e of ties) {
      if (e.j !== 7 || e.broken || t - e.born < 0.09) continue;
      const cross = (p, r, s) =>
        (r[0] - p[0]) * (s[1] - p[1]) - (r[1] - p[1]) * (s[0] - p[0]);
      const u = [e.a.x, e.a.y],
        v = [e.b.x, e.b.y];
      if (
        Math.max(a[0], b[0]) < Math.min(u[0], v[0]) ||
        Math.min(a[0], b[0]) > Math.max(u[0], v[0]) ||
        Math.max(a[1], b[1]) < Math.min(u[1], v[1]) ||
        Math.min(a[1], b[1]) > Math.max(u[1], v[1])
      )
        continue;
      if (
        cross(a, b, u) * cross(a, b, v) <= 0 &&
        cross(u, v, a) * cross(u, v, b) <= 0
      ) {
        e.broken = true;
        e.a.vx = -290;
        e.b.vx = 290;
        tally(1);
        noise(7);
      }
    }
  }
  function drawExtras() {
    g.save();
    for (const { a, b, j, id, born, broken, dir } of ties) {
      if (broken) continue;
      const age = t - born;
      if (j === 3) {
        const x = (a.x + b.x) * 0.5,
          y = (a.y + b.y) * 0.5,
          L = Math.min(1, age * 6);
        g.globalAlpha = clamp(1 - age * 2, 0, 1);
        g.fillStyle = {
          fizz: "#b26632",
          ketchup: "#d82107",
          paste: "#fffdf0",
          shampoo: "#78cd62",
        }[id];
        g.beginPath();
        g.moveTo(x, y - 5);
        g.quadraticCurveTo(
          x - 95 * L * dir,
          y - 36,
          x - 200 * L * dir,
          y + 61 * L,
        );
        g.quadraticCurveTo(x - 104 * L * dir, y - 19, x, y + 6);
        g.fill();
        g.strokeStyle = "#fff9";
        g.lineWidth = 1;
        g.stroke();
        continue;
      }
      g.globalAlpha = clamp(1 - age * 0.9, 0, 1);
      g.lineWidth =
        j === 4 ? (id === "tissue" ? 14 : id === "wool" ? 3 : 5) : 1.9;
      g.strokeStyle =
        {
          wool: "#ee6f56",
          tape: "#ffce32",
          cassette: "#432f21",
          pizza: "#ffdc7d",
          natto: "#edc280",
        }[id] || (j === 5 ? "#bec7ce" : "#fff4d1");
      for (let l = 0; l < (j === 7 ? 6 : 1); l++) {
        g.beginPath();
        for (let i = 0; i <= 60; i++) {
          let f = i / 60;
          g.lineTo(
            a.x + (b.x - a.x) * f,
            a.y +
              (b.y - a.y) * f +
              (j === 5
                ? Math.sin(f * 62) * 8
                : j === 4
                  ? Math.sin(f * 17 + age * 10) * 17
                  : Math.sin(f * 3.14) * l * 4) +
              l * 1.7,
          );
        }
        g.stroke();
      }
    }
    for (const p of particles) {
      g.save();
      g.translate(p.x, p.y);
      g.rotate(p.r);
      g.globalAlpha = clamp((1 - p.age) * 1.6, 0, 0.94);
      g.fillStyle = p.color;
      let id = p.id;
      if (id === "confetti") {
        g.fillRect(-3, -6, 6, 12);
      } else if (id === "cards") {
        g.fillStyle = "#fff";
        g.fillRect(-7, -10, 14, 20);
        g.fillStyle = "#b6252c";
        g.fillRect(-6, -9, 12, 18);
      } else if (id === "pencils") {
        g.fillRect(-1.8, -21, 3.6, 42);
        g.fillStyle = "#dbb98a";
        g.fillRect(-1.8, -23, 3.6, 3);
      } else if (id === "neko" || id === "beads") {
        if (id === "neko") g.scale(1, 0.15 + 0.85 * Math.abs(Math.cos(p.r)));
        g.beginPath();
        g.arc(0, 0, id === "neko" ? 7 : 4, 0, TAU);
        g.fill();
        g.strokeStyle = "#884715";
        g.stroke();
        if (id === "neko") {
          g.beginPath();
          g.arc(0, 0, 5, 0, TAU);
          g.strokeStyle = "#d88622";
          g.stroke();
        }
        g.fillStyle = "#fff9";
        g.fillRect(-2, -3, 3, 2);
      } else if (id === "pillow") {
        g.beginPath();
        g.moveTo(0, 10);
        g.bezierCurveTo(-11, -1, 0, -9, 5, -15);
        g.quadraticCurveTo(5, 6, 0, 10);
        g.fill();
        g.strokeStyle = "#c5b6a4";
        g.lineWidth = 0.8;
        g.beginPath();
        g.moveTo(1, 15);
        g.quadraticCurveTo(-3, 1, 4, -12);
        g.stroke();
      } else if (type(id) === 0) {
        g.fillStyle = id === "planter" ? "#b96341" : "#effaffbb";
        g.beginPath();
        g.moveTo(-6, -8);
        g.lineTo(6, 0);
        g.lineTo(-2, 7);
        g.fill();
      } else {
        g.beginPath();
        g.ellipse(
          0,
          0,
          id === "pillow" ? 3 : 1.8,
          id === "pillow" ? 12 : 4,
          0,
          0,
          TAU,
        );
        g.fill();
      }
      g.restore();
    }
    g.restore();
  }
  return {
    reset,
    spawn,
    move,
    after,
    prepare,
    drawExtras,
    sever,
    tick,
    puzzles,
    questions,
    noise,
    sprayBits,
    get progress(){return Math.min(.99,sent/giantSpacing)},
    get giant() {
      return giantKey;
    },
  };
})();
