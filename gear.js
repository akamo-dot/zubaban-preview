"use strict";
const gear = (() => {
  let list = [],
    stages = [],
    equipped,
    practiceItem,
    unlocked = false, trueMaster = false, changeMaster,
    onUse = null;

  const available=o=>{
    if(unlocked&&o.type!=="suite")return true;
    if(o.id==="desk"||o.id==="katana")return pathA.sword;
    if(o.id==="maki")return pathA.straw;
    if(o.type==="suite")return catalog.can(o.id)||(o.id==="suite_balloon"?unlocked:trueMaster);
    return catalog.can(o.id)||o.access!=="paid"&&(pathA.p?.level||1)>=pathA.gate(o.id)
  };
  const icons = new Map();
  function icon(id) {
    if(id==="shuriken")return shuriken.icon();
    if (icons.has(id)) return icons.get(id);
    if(["kitchen","katana","claw","beam","odachi"].includes(id)){const pic=forgedIcon(id,id==="katana"&&pathA.p?.gold);icons.set(id,pic);return pic}
    const c = mk(720, 240),
      b = c.getContext("2d");
    b.scale(2, 2);
    b.translate(8, 60);
    const grad = (x, y, X, Y, ...cols) => {
      let s = b.createLinearGradient(x, y, X, Y);
      cols.forEach((col, i) => s.addColorStop(i / (cols.length - 1), col));
      return s;
    };
    const steel = grad(
      96,
      -38,
      103,
      38,
      "#262e37",
      "#acbdc6",
      "#f8fdff",
      "#8393a7",
      "#435267",
      "#d9edf7",
      "#fff",
    );
    const gold = grad(
      0,
      -15,
      0,
      15,
      "#825023",
      "#ffe5a1",
      "#9e5f22",
      "#fcd079",
      "#593814",
    );
    const fill = (p, color, edge) => {
      const path = new Path2D(p);
      b.fillStyle = color;
      b.fill(path);
      if (edge) {
        b.lineWidth = 1;
        b.strokeStyle = edge;
        b.stroke(path);
      }
    };
    const box = (x, y, w, h, color, r = 1) => {
      b.beginPath();
      b.roundRect(x, y, w, h, r);
      b.fillStyle = color;
      b.fill();
    };
    const metal = grad(
      0,
      -10,
      0,
      10,
      "#151b26",
      "#97a3af",
      "#222b33",
      "#05070b",
      "#78818d",
    );
    const grip =
      id === "dao"
        ? 148
        : id === "axe"
          ? 268
          : id === "knife"
            ? 140
            : id === "beam"
              ? 97
              : 105;
    box(
      4,
      -10,
      grip,
      22,
      id === "axe"
        ? grad(0, -10, 0, 12, "#643419", "#c98442", "#70331c", "#351808")
        : metal,
      6,
    );
    if (["katana", "dao", "knife"].includes(id))
      for (let i = 10; i < grip - 14; i += 11) {
        fill(
          "M" + i + " -10 l6 0 9 21 -6 0Z",
          id === "dao" ? "#9a2219" : "#1c1822",
          "#655341",
        );
      }
    for (const x of [6, grip - 7]) box(x, -11, 7, 23, gold, 2);
    if (id === "kitchen" || id === "knife")
      for (let x of [26, 52, 78]) box(x, -2, 5, 5, steel, 3);
    if(id==="claw"){
      for(let i=0;i<3;i++){
        b.save();b.translate(0,(i-1)*32);b.rotate((i-1)*.028);
        const blade=grad(0,-12,0,14,"#20364b","#95b3c8","#f0faff","#57768c","#172431");
        fill("M92 -10 Q242 -26 332 15 Q254 -3 92 13Z",blade,"#bce3ff");
        fill("M100 8 Q253 -9 332 15 Q268 -2 100 13Z","#efffff");
        fill("M133 -5 Q230 -15 292 3 Q227 -10 133 0Z","#26374a");
        b.restore()
      }
      box(76,-50,36,100,metal,9);box(102,-48,6,96,gold,2);
      for(const y of [-32,0,32])box(84,y-5,10,10,gold,5);
      for(let x=12;x<69;x+=10)box(x,-11,6,22,"#773421",2);
    }else if (id === "kitchen") {
      fill("M99 -9 L330 -10 Q307 25 243 29 L103 30Z", steel, "#d2deea");
      fill("M103 22 Q292 27 330 -10 Q309 33 103 30Z", "#f9ffff");
      box(91, -10, 16, 21, steel);
    } else if (id === "katana") {
      fill(
        "M104 -6 Q255 -7 339 -25 Q328 -3 107 8Z",
        pathA.p?.gold?gold:grad(0, -14, 1, 8, "#e6f5ff", "#596975", "#eef9ff", "#89949a"),
        "#fff",
      );
      box(98, -24, 8, 49, gold, 4);
      box(106, -8, 15, 16, gold);
    } else if (id === "dao") {
      fill(
        "M139 -7 Q194 -8 222 -30 Q250 -13 291 -26 L338 -50 Q308 33 205 27 L148 8Z",
        steel,
        "#e5eeee",
      );
      fill("M155 6 Q283 42 338 -50 Q300 47 155 8", "#fff");
      box(142, -25, 9, 50, gold, 4);
      fill(
        "M136 5 Q126 48 58 22 Q84 46 103 38 L82 47 Q138 52 143 8Z",
        "#d33422",
      );
    } else if (id === "axe") {
      fill(
        "M233 -23 L262 -22 Q299 -21 325 -48 Q351 0 321 50 Q301 22 239 23Z",
        steel,
        "#d7dde2",
      );
      fill("M311 -37 L325 -48 Q350 0 321 50 L307 38 Q327 1 311 -37", "#effbff");
      box(245, -21, 17, 43, metal);
      for (let x = 20; x < 93; x += 7) box(x, -11, 6, 24, metal);
    } else if (id === "beam") {
      b.save();
      b.shadowColor = "#a848ff";
      b.shadowBlur = 29;
      for (let w of [24, 14, 7])
        box(
          92,
          -w / 2,
          245,
          w,
          w === 7 ? "#fff" : w === 14 ? "#d692ff" : "#8431f6",
          w / 2,
        );
      b.restore();
      for (let i = 10; i < 92; i += 12) box(i, -12, 7, 25, steel);
      box(64, -15, 7, 7, "#d32d30");
    } else {
      fill("M137 -10 L247 -12 L327 -1 L255 14 L137 14Z", steel, "#effaff");
      fill("M143 6 L327 -1 L255 14 L143 14Z", "#e5efff");
      box(133, -18, 8, 38, steel);
    }
    icons.set(id, c);
    return c;
  }
  const lock =
    '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="10" width="16" height="12" rx="3"/><path d="M7 10V7a5 5 0 0 1 10 0v3M12 15v3"/></svg>';
  function picture(o) {
    const im = new Image();
    im.alt = "";
    im.draggable = false;
    im.src = o.id==="odachi"?"./public/art/yoto.png":o.card ? "./public/" + o.card : icon(o.id).toDataURL();
    return im;
  }
  function row(id, items, action, selected = equipped) {
    const rail = $(id),
      parent = rail.parentElement;
    rail.replaceChildren();
    parent.classList.toggle("allItems", unlocked || id === "cards");
    for (const o of items) {
      o.level=pathA.gate(o.id);
      const b = document.createElement("button"),
        name = document.createElement("strong"),
        status = document.createElement("small");
      b.type = "button";
      b.dataset.id = o.id;
      name.textContent = o.id==="suite_tv"?"リビング":o.name;
      const locked = !available(o);
      b.className =
        "tile" + (locked ? " locked" : "") + (o === selected ? " chosen" : "");
      if(locked&&catalog.item(o.id)){
        b.classList.add("trial96");const price=catalog.price(o.id);
        b.setAttribute("aria-label",name.textContent+" 鍵付き "+price+" お試し");
        status.innerHTML=lock+" "+price+"　お試し";
      }else if (locked) {
        status.innerHTML=lock+" "+pathA.lock(o.id);
        b.setAttribute("aria-label", o.name+"　"+pathA.lock(o.id));
      } else
        status.textContent =
          o === selected
            ? "✓ 選択中"
            : o.access === "free"
              ? "無料"
              : "マスター";
      if (!locked) status.textContent = (o===selected?"✓ ":"")+(o.access==="future"?"使用可":o.practice&&!onUse?"試し斬りへ":o===selected?"選択中":"使用可");
      if(catalog.can(o.id))status.textContent="お試し";
      b.append(picture(o), name, status);if(o.id==="odachi"||o.id==="shuriken"){b.title=o.description;if(locked)status.textContent=catalog.read().used[o.id]?"試作中":"無料で1プレイ"}
      if(id==="cards"){
        if(!locked)status.textContent=ledger.stat(o.name);
        else if(catalog.item(o.id))status.innerHTML="<b>"+catalog.price(o.id)+"</b>　お試し";
        else {
          const condition=o.id==="maki"?"大根を10太刀":"日本刀で開く";
          status.innerHTML=lock+" "+condition;
          b.setAttribute("aria-label",o.name+"　"+condition);b.disabled=true
        }
      }
      b.onclick = () => {
        audio();
        if(locked&&catalog.item(o.id))return catalog.offer(o.id,()=>action(o));
        if (!available(o)) status.textContent=pathA.lock(o.id);
        else action(o);
      };
      rail.append(b);
    }
    if (!parent.querySelector(".arrows")) {
      const nav = document.createElement("div");
      nav.className = "arrows";
      for (const d of [-1, 1]) {
        const btn = document.createElement("button");
        btn.className = "arrow";
        btn.textContent = d < 0 ? "‹" : "›";
        btn.setAttribute("aria-label", d < 0 ? "前へ" : "次へ");
        btn.onclick = () =>
          rail.scrollBy({
            left: d * (rail.children[0].offsetWidth + 12),
            behavior: calm ? "instant" : "smooth",
          });
        nav.append(btn);
      }
      parent.append(nav);
    }
    rail.scrollLeft = 0;
  }
  const fixed=m=>({sen:"kitchen",setsuna:"katana",spot:"katana"})[m];
  function playing(){return (state==="trial"||state==="setsuna")&&fixed(mode)?list.find(x=>x.id===fixed(mode)):equipped}
  function use(o) {
    if(equipped?.id!==o.id)odachi.clear();
    if(o.id==="odachi")odachi.prepare();
    equipped = o;
    $("equipped").textContent = o.name;
    $("chooseGear").title = o.name;
    $("chooseGear").querySelector("img").src = o.id==="odachi"?"./public/art/yoto.png":icon(o.id).toDataURL();
  }
  function choose(cb,standard=false,selection=null) {
    onUse = cb;
    blades.stop();
    const choices = cb&&!standard
      ? [...list.filter((o) => !o.practice || available(o)), ...list.filter((o) => o.practice && !available(o))]
      : list.filter(o=>!o.practice);
    $("armory").classList.toggle("training", !!cb&&!standard);
    $("armory").querySelector("h2").textContent = cb&&!standard
      ? "武器を選ぶ"
      : "武器を選ぶ";
    row(
      "weapons",
      choices,
      (b) => {
        if(!catalog.item(b.id)&&$("arena").hidden)catalog.end("weapon");
        practiceItem = b.practice ? b : null;
        if (!b.practice) use(b)
        $("armory").close();
        if (onUse) onUse(b);
        else if (b.practice) $("maki").click();
        else preview(b.id);
      },
      selection||(cb&&!standard ? practiceItem || equipped : equipped),
    );
    $("gearLabel").textContent = unlocked
      ? trueMaster?"真のマスター":"マスター・全武器"
      : "武器をタップして選択";
    if (!$("armory").open) $("armory").showModal();
    const rail = $("weapons"),
      current = rail.querySelector(".chosen");
    rail.scrollLeft = current.offsetLeft - rail.offsetLeft;
  }
  function preview(k) {
    if(k==="shuriken")return shuriken.fx(osc,nz,"throw",1);
    if (k === "beam") blades.beamOn();
    else if (k === "katana") blades.ready();
    else edgeSound(k);
  }
  async function loadStages(){
    stages=[];
    try{
      await catalog.ready;const rows=await assets99.json("./targets.json?rev=150");
      if(!Array.isArray(rows))return false;
      const valid=rows.filter(o=>o&&o.id&&o.name&&Array.isArray(o.parts)&&catalog.public(o.id));
      if(!["desk","maki","root","kyuri"].every(id=>valid.some(o=>o.id===id)))return false;
      stages=valid;return true
    }catch{return false}
  }
  async function init() {
    [list] = await Promise.all([assets99.json("./swords.json?ab=1"),catalog.ready,loadStages()]);
    const im = new Image();
    im.alt = "";
    $("chooseGear").prepend(im);
    use(list[0]);
    $("chooseGear").onclick = () => choose(null);
    $("gearClose").onclick = () => $("armory").close();
    const secret=document.createElement("button"),heading=$("feelHeading");
    secret.id="secret98";secret.hidden=true;heading.after(secret);
    const trigger=document.createElement("button");
    trigger.textContent=heading.textContent;heading.replaceChildren(trigger);
    let taps=0,at=0;
    trigger.onclick=()=>{
      const now=performance.now();
      taps=now-at<900?taps+1:1;at=now;
      if(taps<5)return;
      taps=0;secret.hidden=false;if(!unlocked)changeMaster(1)
    };
    $("feelDialog").addEventListener("close",()=>{taps=0;secret.hidden=!unlocked});
    $("homeMaster").hidden=!ledger.dev;
    const switches=ledger.dev?[$("homeMaster"),secret]:[secret];
    const setMaster = (level) => {
      unlocked = level>0;
      trueMaster = level===2;
      for (const button of switches) {
        button.setAttribute("aria-pressed", String(unlocked));
        button.dataset.level=String(level);button.setAttribute("aria-label",["通常","マスター","真のマスター"][level]+"・切り替え");
        button.textContent=trueMaster?"真のマスター":unlocked?"マスター 入":button.id==="homeMaster"?"マスターモード　切":"マスター 切";
        button.title=trueMaster?"押すと通常に戻る":unlocked?"もう一度押すと真のマスター":"押すとマスター";
        button.disabled = false;
      }
      if (!available(equipped)) use(list[0]);
      if(practiceItem&&!available(practiceItem))practiceItem=null;
      pathA.update();
      $("tune").open = false;
      $("tune").querySelector("summary").textContent = unlocked
        ? trueMaster?"調整・全解除":"調整・マスター"
        : "調整";
    };
    let initial=false;
    try {
      initial=ledger.dev&&(previewLocal.getItem("kirihodai.master") ?? previewSession.getItem("kirihodai.master"))==="on";
    } catch {}
    let session=0;
    try{session=Number(previewSession.getItem("settings.unlock"))}catch{}
    setMaster(initial?1:[1,2].includes(session)?session:0);
    secret.hidden=!unlocked;
    changeMaster = level => {
      setMaster(level);
      // Settings access expires with the tab. Keep the developer URL independent.
      try {
        if(ledger.dev)previewLocal.setItem("kirihodai.master",unlocked?"on":"off");
        else previewSession.setItem("settings.unlock",String(level))
      }catch{}
      ledger.home();
      const room=matGame.scene?.state?.id?.startsWith("suite_");
      if(room&&!trueMaster){
        if($("armory").open)$("armory").close();
        matGame.refresh();
        return;
      }
      if($("armory").open){
        if(!$("picker").hidden && matGame.active)matGame.refresh();
        choose(onUse);
      }else matGame.refresh();
    };
    for(const button of switches)
      button.onclick=()=>changeMaster(trueMaster?0:unlocked?2:1);
  }
  return {
    init,
    settle(kind){
      catalog.end(kind);
      if(!available(equipped))use(list.find(o=>o.id==="katana"&&available(o))||list[0]);
      if(practiceItem&&!available(practiceItem))practiceItem=null
    },
    get all(){return unlocked},get full(){return trueMaster},
    master(on){if(unlocked!==on)changeMaster(on?1:0)},
    equip(id){const b=list.find(o=>o.id===id);if(!b||!available(b))return;practiceItem=b.practice?b:null;if(!b.practice)use(b)},
    repaint(){icons.delete("katana");use(equipped)},
    icon,
    choose,
    preview,
    available,
    loadStages,stages: (items, go) => row("cards", items, go),
    get targets() {
      return stages;
    },
    get practiceItem() {
      return practiceItem || equipped;
    },
    fixed, get current() {
      return playing();
    },
    get id() {
      return playing()?.id || "kitchen";
    },
    get modal() {
      return $("armory").open;
    },
  };
})();

// 短い音を武器別に合成。連続入力では同時に重なる余韻を抑える。
let edgeWhen = -1;
function edgeSound(id) {
  if(id==="odachi")return odachi.tone(osc);
  if(!mute&&!mix.old&&id!=="beam"&&recording("edge",id==="kitchen"?1.08:1,.73))return;
  if (!ac || mute) return;
  if (id === "beam") {
    blades.hit(id);
    return;
  }

  const now = ac.currentTime;
  if (now - edgeWhen < 0.042) return;
  edgeWhen = lastCutAccent = now;
  const k = rnd(0.92, 1.09);
  if(id==="claw"){
    for(let i=0;i<3;i++){
      nz("bandpass",6600-i*670,780,2.7,.087,.37,.024*i);
      osc("triangle",1620-i*210,390,.068,.072,.024*i)
    }
    osc("sine",210,68,.102,.23);return
  }
  if (id === "kitchen") {
    // A short dry scrape, then a light tap on the board.
    nz("highpass",3500*k,1350,.8,.079,.34,0,false,.0015);
    nz("bandpass",2250*k,680,1.5,.069,.62,.004,false,.001);
    nz("bandpass",980*k,520,2.2,.047,.47,.022,false,.001);
  } else if (id === "knife") {
    nz("bandpass", 1550 * k, 330, 1, 0.067, 0.66, 0, false, 0.001, true);
    nz("lowpass", 490 * k, 82, 1.6, 0.093, 0.83, 0.005, false, 0.001);
    nz("bandpass", 3300, 1250, 2, 0.052, 0.31, 0.032, false, 0.002);
  } else if (id === "axe") {
    nz("lowpass", 520 * k, 50, 1.3, 0.31, 1, 0, true, 0.001, true);
    osc("sine", 166 * k, 39, 0.21, 0.78);
    for (let i = 0; i < 6; i++)
      nz(
        "bandpass",
        rnd(600, 1900),
        230,
        2,
        0.09,
        0.67,
        i * 0.011,
        false,
        0.001,
      );
  } else if (id === "katana") {
    nz("bandpass", 2300, 440, 1, 0.23, 0.81, 0, false, 0.008, true);
    nz("lowpass", 580, 62, 1, 0.235, 0.87, 0.014, false, 0.002);
    for (const f of [740, 1165, 1890])
      nz("bandpass", f * k, f * k * 0.91, 29, 0.3, 0.92, 0.024, true, 0.001);
  } else {
    nz("highpass", 2900 * k, 820, 0.72, 0.11, 0.43, 0, false, 0.002);
    nz("bandpass", 1900 * k, 510, 1.4, 0.095, 0.67, 0.006, false, 0.001, true);
    nz("lowpass", 880 * k, 158, 1.6, 0.095, 0.75, 0.024, false, 0.001);
    nz("bandpass", 3200 * k, 2050, 5, 0.06, 0.53, 0.021, false, 0.001);
  }
}
function prick(o, x, y, dx = 0, dy = 1) {
  const list = (o.holes ??= []);
  if (list.length >= 240) list.shift();
  list.push([x, y, rnd(-0.84, 0.54), rnd(0.57, 0.8)]);
  edgeSound("knife");
  feedback.emit("cut", "knife", dx, dy);
}
function holes(ctx, o, polygon) {
  if (!o.holes?.length) return;
  ctx.save();
  if (polygon) {
    ctx.beginPath();
    for (const p of polygon) ctx.lineTo(...p);
    ctx.closePath();
    ctx.clip();
  }
  for (const [x, y, a, z] of o.holes) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(a);
    ctx.scale(z, z);
    ctx.fillStyle = "#10050877";
    ctx.beginPath();
    ctx.ellipse(0, 0, 4.6, 10, 0.07, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-0.5, -11);
    ctx.lineTo(3, 1);
    ctx.lineTo(-1, 11);
    ctx.lineTo(-3, 0);
    ctx.closePath();
    ctx.fillStyle = "#0c0709";
    ctx.fill();
    ctx.strokeStyle = "#965732b0";
    ctx.lineWidth = 0.85;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(1, -7);
    ctx.lineTo(2.7, 1);
    ctx.lineTo(0.4, 8);
    ctx.strokeStyle = "#ffdc9ec0";
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}
function stampLine(holder, x, y, test) {
  const prev = holder.stab;
  if (prev && hyp(x - prev[0], y - prev[1]) < 18) return;
  const n = prev
    ? Math.min(80, Math.floor(hyp(x - prev[0], y - prev[1]) / 18))
    : 1;
  holder.stab = [x, y];
  for (let i = 1; i <= n; i++)
    test(
      prev ? prev[0] + ((x - prev[0]) * i) / n : x,
      prev ? prev[1] + ((y - prev[1]) * i) / n : y,
      prev ? x-prev[0] : 0, prev ? y-prev[1] : 1,
    );
}
function stabPlay(x, y, dx, dy) {
  const q = targets()
    .slice()
    .reverse()
    .find((q) => inside(q, x, y));
  if (!q) return;
  if (q.bomb) {
    bombHit(q);
    return;
  }
  brand.hit(q.o.t);
  if (q.o.explosive) {
    tally(1);
    blast(q);
    return;
  }
  const [u, v] = q.giant ? [x - q.x, y - q.y] : loc(q, x, y);
  prick(q, u, v, dx, dy);
  if (q.giant) {
    q.go = true;
    if ((q.pierced || 0) < F.lines) {
      q.pierced = (q.pierced || 0) + 1;
      tally(1);
    }
  } else if (!q.o.hit) {
    q.o.hit = true;
    tally(1);
  }
}

// Offset each blade normal to the stroke, keeping the middle blade under the finger.
function clawLines(a,b,gap=16){
  const x=b[0]-a[0],y=b[1]-a[1],f=gap/(Math.hypot(x,y)||1);
  return [0,-1,1].map(i=>[a,b].map(([u,v])=>[u-i*y*f,v+i*x*f]));
}
function clawStrike(piece,a,b,queued,cut,parts){
  let group=[piece];
  for(const [u,v] of clawLines(a,b)){
    if(queued){queued(piece,u,v);continue}
    const next=[];
    for(const p of group){
      if(!parts.includes(p))continue;
      const halves=cut(p,u,v);
      if(halves)next.push(...halves);else next.push(p);
    }
    group=next;
  }
}
function clawTrail(g,points,gap=16){
  if(points.length<2)return;
  g.save();g.lineCap="round";
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i];
    if(a.x===b.x&&a.y===b.y)continue;
    g.globalAlpha=Math.min(1,(b.l??.18)*5)*(.3+.7*i/points.length);
    g.beginPath();
    for(const [u,v] of clawLines([a.x,a.y],[b.x,b.y],gap)){
      g.moveTo(...u);g.lineTo(...v)
    }
    g.lineWidth=5;g.strokeStyle="#14beed66";g.stroke();
    g.lineWidth=1.8;g.strokeStyle="#f2ffff";g.stroke();
  }
  g.restore();
}
