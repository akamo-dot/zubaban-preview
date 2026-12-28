"use strict";
let ac,
  drive,
  master,
  verb,
  noise,
  lastHit = 0;
function audio() {
  if (ac && ac.state !== "closed") {
    if (ac.state !== "running") ac.resume().catch(() => {});
    return;
  }
  try {
    ac = new (window.AudioContext || window.webkitAudioContext)({latencyHint:.005});
    const context = ac;
    lastCutAccent = lastArrival = lastHit = -1;
    edgeWhen = -1;
    blades.resetAudio();
    ac.onstatechange = () => {
      if (ac === context && !document.hidden && ac.state === "interrupted")
        ac.resume().catch(() => {});
    };
    if (ac.state !== "running") ac.resume().catch(() => {});

    const c = ac.createGain(); // zero-lookahead, followed by the shared soft ceiling
    flair.ceil(ac,c);
    master = ac.createGain();
    master.gain.value = mute ? 0 : 0.9;
    master.connect(c);
    arcadeMusic.attach(ac,master);mix.attach(ac,master);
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
  if (recording("draw")) return;
  nz("bandpass", 1800, 5200, 1.1, 0.2, 0.3, 0, false, 0.05);
  nz("highpass", 4200, 7600, 0.8, 0.13, 0.14, 0.05, false, 0.03);
}
// 登場は一群につき一度。斬った直後は余韻を優先。
let lastArrival = -1,
  lastCutAccent = -1;
function arrivalSound(weight = 1) {
  if (!ac || mute || ac.state !== "running") return;
  const now = ac.currentTime;
  if (now - lastArrival < 0.34 || now - lastCutAccent < 0.17) return;
  lastArrival = now;
  const k = clamp(weight, 0.8, 1.25);
  nz("bandpass", 630, 2100, 0.8, 0.124, 0.18, 0, false, 0.034);
  nz("lowpass", 850, 105, 1.1, 0.17, 0.55 * k, 0.033, false, 0.004);
  nz("bandpass", 440 / k, 190 / k, 3, 0.19, 0.51, 0.038, false, 0.003);
  nz("bandpass", 1780, 830, 2, 0.055, 0.18, 0.039, false, 0.001);
}
// The material transient sits under the existing weapon and critical accents.
function targetImpact(o){
  const id=o.t;
  const mat=({tv:"glass",dash_spacehat:"glass",dash_bell:"bell",dash_ronin:"armor",
    apple:"crisp",dragon:"scale",clock:"clock",camera:"camera",pumpkin:"hard"})[id]||o.photo?.sound;
  const rate=({melon:.75,pine:1.15,burger:.77,bread:1.25,earth:.72,rock:1.1,
    dash_copier:.71,dash_saucer:1.25,dash_kasa:.77,dash_oniLamp:1.25})[id]||1;
  const pitch=rate*rnd(.97,1.03);
  const burst=(freq,end,d,gain,delay=0,q=1.3)=>nz("bandpass",freq*pitch,end*pitch,q,d,gain,delay,false,.001);
  const thump=(f,level)=>osc("sine",f*pitch,57,.14,level,.007);
  if(!mix.old)return materialCut(mat,Math.max(o.w,o.h));
  slash(6);
  switch(mat){
    case "glass":case "ceramic":
      if(!recording("shatter",mat==="glass"?pitch:.72*pitch,.82))thickGlass(osc,nz,.6);
      thump(255,.38*GLASS_GAIN);break;
    case "clock":case "camera":case "armor":case "metal":case "bell":
      thump(198,.44);
      for(const [i,f] of [1,1.49,2.73,4.14].entries()){
        const hz=({clock:1210,camera:875,armor:542,bell:1085}[mat]||721)*pitch*f;
        osc("sine",hz,hz*.98,mat==="bell"?.77:.29,.22/(1+i*.54),.01+i*.002,true);
      }
      burst(5200,690,.11,.65);
      if(mat==="camera"||mat==="clock")for(let i=1;i<4;i++)burst(1800+i*850,890,.05,.52,.043*i);
      break;
    case "stone":case "hard":
      thump(155,.55);nz("lowpass",940,96,1,.28,.87,0,false,.002,true);
      for(let i=0;i<6;i++)burst(rnd(840,3100),236,.094,.54,i*.029);
      break;
    case "paper":case "cloth":
      for(let i=0;i<6;i++)burst(7100-i*550,1700,.072,mat==="paper"?.5:.28,i*.016,.78);
      break;
    case "wood":case "hollow":
      burst(1700,285,.13,.84);burst(3300,680,.065,.68,.035);
      osc("triangle",mat==="hollow"?366:229,124,.18,.34);break;
    case "wet":case "scale":case "crisp":
      thump(225,.39);
      if(mat!=="wet")for(let i=0;i<4;i++)burst(3400+i*600,830,.065,.62,.016*i);
      for(let i=0;i<6;i++)osc("sine",rnd(190,480)*pitch,rnd(540,1150)*pitch,.052,.13,.021*i);
      break;
    default:
      nz("lowpass",1260*pitch,100,.9,.18,.74);burst(2300,240,.21,.49,.02,.7);
      thump(143,.33);
  }
}
let lastTexture=-1;
function materialCut(mat,size=145,chain=0){
  const large=size>=260, rate=(large?.9:size<105?1.1:1)*(1+Math.min(chain||0,90)*.0016);
  if(!recording(large?"heavy":"edge",rate,large?1:.67))nz("highpass",4200,750,.74,.09,.39);
  if(ac.currentTime-lastTexture<.035)return;
  lastTexture=ac.currentTime;
  const at=.016,v=large?1.1:.84,d=(large?.22:size<105?.084:.14);
  const grit=(f,h,q=1,g=1,dt=0)=>nz("bandpass",f*rate,h*rate,q,d,g*v,at+dt,false,.001);
  switch(mat){
    case "ceramic":case "glass":case "porcelain":
      recording("crack",rate,.8,at);recording("shatter",rate*(mat==="glass"?1:.76),1,.044);
      if(mat!=="glass")grit(570,193,2,.86);break;
    case "paper":case "book":grit(8200,1900,.7,.85);grit(4700,2500,1.2,.52,.026);break;
    case "cloth":case "soft":case "fabric":grit(1900,230,.54,.86);grit(760,136,.8,.67,.039);break;
    case "wood":case "hollow":grit(1080,170,1.8);osc("triangle",335*rate,107,d,.39,at);break;
    case "metal":case "steel":case "clock":case "camera":
      recording("hit",1.22,.43,at);
      grit(3700,790,1.35);for(const f of [1320,2497])osc("sine",f*rate,f*rate*.95,d*1.8,.13,at);break;
    case "stone":case "rock":case "hard":grit(720,96,.75,1.1);grit(2220,360,1,.52,.046);break;
    case "wet":case "scale":case "crisp":
      grit(1550,245,.68);grit(4950,760,.9,.7,.021);
      for(let i=0;i<3;i++)osc("sine",rnd(210,400),rnd(530,900),.047,.15,at+i*.018);break;
    default:grit(1220,192,.8);grit(3700,720,.8,.7,.026);grit(810,389,2,.52,.065)
  }
  if(large)osc("sine",233,115,.17,.32,.005)
}
function slash(chain, material) {
  if(!mix.old&&gear.id!=="beam")return materialCut(material,140,chain);
  if(mode==="normal" && gear.id!=="beam"){
    const brittle=["glass","ceramic"].includes(material);
    const soft=["soft","wet","rubber"].includes(material);
    const timber=["wood","hollow"].includes(material);
    const rate=(soft?1.12:timber ? .87 : 1)*(.956+.088*Math.random());
    const gain=1/Math.sqrt(1+Math.max(0,(chain||1)-1)*.08);
    recording("edge",rate,(brittle ? .23 : .78)*gain);
    if(!brittle){
      // Keep a short, descending edge after the initial fabric impact.
      nz("bandpass",5500*rate,840,1.18,.27,.54*gain,.019,false,.024);
      nz("bandpass",3020*rate,310,1.55,.31,.61*gain,.043,true,.014);
    }
    if(brittle){
      const glass=material==="glass";
      if(!recording("shatter",(.95+Math.random()*.1)*(glass?1:.77),.96*gain)) thickGlass(osc,nz,.62*gain);
      nz("bandpass",glass?480:310,110,1.7,.21,.82*gain*GLASS_GAIN,.002,false,.002,true);
    } else if(timber)nz("bandpass",650,137,1.48,.15,.85*gain,.009,false,.001,true);
    else if(soft)nz("lowpass",1650,146,.82,.105,.61*gain,.013,false,.001,true);
    else if(material==="metal")nz("bandpass",3110,2240,13,.18,.44*gain,.009,true,.001);
  }else if(material==="glass")thickGlass(osc,nz,.96);
  if(mode!=="normal"||material!=="glass"||gear.id==="beam")edgeSound(gear.id);
}
function click() {
  if (recording("click")) return;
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
  if (recording("scrape")) return;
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
  if (recording("rubble")) return;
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
  if (recording("boom")) {osc("sine",225,112,.23,.39);return}
  /* ガーン */ nz(
    "lowpass",
    260,
    49,
    1.2,
    0.45,
    p * 0.8,
    0,
    false,
    0.002,
    true,
  );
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
  if (recording("hit",1.12-Math.min(.34,m*.28),Math.min(1,.26+m))) return;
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


// 粒の中心周波数、低域、長さ、フィルターの鋭さ
function recording(key,rate=1,level=1,delay=0){return mix.play(key,rate,level,delay)}
function wakeAudio() {
  if (!document.hidden && ac && !mute && ac.state !== "running") audio();
}
for (const event of [
  "pointerdown",
  "pointerup",
  "touchend",
  "visibilitychange",
])
  document.addEventListener(event, wakeAudio, { capture: true, passive: true });
for (const event of ["focus", "pageshow"]) addEventListener(event, wakeAudio);
