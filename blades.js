"use strict";
const blades = (() => {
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
  function ready() {
    if(recording("draw",.68,.74)){osc("sine",224,69,.21,.48);nz("bandpass",1680,245,1.3,.18,.34);return}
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
  // Leave a gap after the last swipe. The guard seats before the 450ms release.
  function sheathe(){
    beamOff();mix.setPhase("beat");
    if(!recording("saya"))click();
  }
  function scatter(count,material){
    mix.setPhase("");
    const n=Math.min(12,Math.max(4,count*2));
    for(let i=0;i<n;i++){
      const at=.028*i+.00091*i*i;
      const f=(material==="desk"?2120:1360)*rnd(.68,1.48);
      const v=.58/(1+i*.11);
      nz("bandpass",f,f*.15,1.7,.095,v,at,false,.001);
      nz("highpass",5400,1770,.85,.077,v*.44,at+.006,false,.002);
      if(i%2===0)osc("triangle",f*.21,78,.078,v*.42,at+.004);
    }
  }
  function sizzle(d, v) {
    nz("highpass", 3600, 2400, 0.7, d, v * 0.5, 0, false, 0.03);
    for (let t = 0; t < d; t += rnd(0.02, 0.07))
      nz(
        "bandpass",
        rnd(2200, 5200),
        rnd(1200, 2600),
        1.6,
        rnd(0.008, 0.025),
        v * (1 - t / d) * rnd(0.4, 1),
        t,
        false,
        0.001,
        true,
      );
  }
  const bank = {},
    deep = [58, 2.05, 320, [1, 0.87, 0.78, 0.53, 0.42, 0.29, 0.17, 0.12]];
  let voice,
    last = -1,
    prev,
    when = -1;
  function loadSnd() {
    if (!ac) return;
    for (const k of ["beam"]) {
      if (bank[k]) continue;
      bank[k] = [];
      for (let i = 1; i <= 5; i++)
        fetch("./public/audio/" + k + "/" + i + ".wav")
          .then((r) => r.arrayBuffer())
          .then((b) => ac.decodeAudioData(b))
          .then((b) => bank[k].push(b))
          .catch(() => {});
    }
  }
  function hit(k) {
    if (!ac || mute) return;
    const now = ac.currentTime,
      L = bank[k] || [];
    if (now - when < 0.03) return;
    when = now;
    if (k === "katana") return edgeSound(k);
    if (!L.length) {
      if (k === "beam") beamOn();
      else slash(5);
      return;
    }
    let i;
    do i = Math.floor(Math.random() * L.length);
    while (i === last && L.length > 1);
    last = i;
    if (prev) {
      prev.gain.cancelScheduledValues(now);
      prev.gain.setTargetAtTime(0.25, now, 0.03);
    }
    const s = ac.createBufferSource(),
      q = ac.createGain();
    s.buffer = L[i];
    s.playbackRate.value = rnd(0.94, 1.07);
    q.gain.value = (k === "beam" ? 1.2 : 0.94)*(mix.phase==="cut"?.5:1);
    s.connect(q).connect(master);
    mix.track(s,1,"beam",true);s.start();
    prev = q;
  }
  function start() {
    const [f, rate, cut, amps] = deep,
      a = ac.currentTime,
      filter = ac.createBiquadFilter(),
      lfo = ac.createOscillator(),
      sw = ac.createGain(),
      depth = ac.createGain(),
      gate = ac.createGain(),
      gain = ac.createGain();
    filter.frequency.value = cut;
    filter.Q.value = 0.82;
    lfo.frequency.value = rate;
    sw.gain.value = cut * 0.48;
    depth.gain.value = 0.36;
    gain.gain.value = 0.57;
    lfo.connect(sw).connect(filter.frequency);
    lfo.connect(depth).connect(gain.gain);
    gate.gain.value = 0;
    filter.connect(gain).connect(gate).connect(master);
    const wave = ac.createPeriodicWave(
      new Float32Array(amps.length + 1),
      Float32Array.from([0, ...amps]),
    );
    const os = [1, 0.989].map((v, i) => {
      const o = ac.createOscillator(),
        g = ac.createGain();
      o.setPeriodicWave(wave);
      o.frequency.value = f * v;
      g.gain.value = i ? 0.27 : 1;
      o.connect(g).connect(filter);
      o.start();
      return o;
    });
    lfo.start();
    return {
      update(u) {
        const n = ac.currentTime;
        gate.gain.setTargetAtTime(0.43 + 0.33 * u, n, 0.024);
        lfo.frequency.setTargetAtTime(rate + (5.8 - rate) * u, n, 0.055);
        filter.frequency.setTargetAtTime(cut + 118 * u, n, 0.04);
        os.forEach((o, i) =>
          o.frequency.setTargetAtTime(
            f * (1 - 0.011 * i + 0.075 * u),
            n,
            0.045,
          ),
        );
      },
      end() {
        const n = ac.currentTime;
        gate.gain.setTargetAtTime(0, n, mix.phase==="cut"?.009:.052);
        os.forEach((o) => {
          o.frequency.setTargetAtTime(f * 0.55, n, 0.06);
          o.stop(n + 0.4);
        });
        lfo.stop(n + 0.4);
      },
    };
  }
  function stop() {
    voice?.end();
    voice = null;
  }
  function move(on, speed) {
    if (!on || !ac || mute) {
      stop();
      return;
    }
    voice ??= start();
    voice.update(clamp(speed / 1750, 0, 1));
  }
  function tip(g,x,y){
    g.save();
    const glow=g.createRadialGradient(x,y,1,x,y,22);
    glow.addColorStop(0,"#fff");glow.addColorStop(.19,"#e9ccff");
    glow.addColorStop(.43,"#9743ffbf");glow.addColorStop(1,"#6112ff00");
    g.fillStyle=glow;g.fillRect(x-22,y-22,44,44);g.restore();
  }
  function beamOn() {
    if (ac && !mute) osc("sine", 147, 62, 0.31, 0.52);
  }
  function beamOff() {
    stop();
  }
  return {
    click,
    ready,
    chin,
    sheathe, scatter,
    sizzle,
    loadSnd,
    tip,beamOn,
    beamOff,
    hit,
    move,
    stop,
    resetAudio() {
      voice = null;
      prev = null;
      when = -1;
      for (const k of Object.keys(bank)) delete bank[k];
    },
    get loaded() {
      return [bank.katana?.length, bank.beam?.length];
    },
  };
})();
