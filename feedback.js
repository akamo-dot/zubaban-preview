"use strict";
// Only this adapter talks to the device. All durations are milliseconds.
const feedback = (() => {
  const supported = /Android/i.test(navigator.userAgent) &&
    typeof navigator.vibrate === "function";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const key = name => "kirihodai-feedback-" + name;
  function saved(name) {
    try { return previewLocal.getItem(key(name)); } catch { return null; }
  }
  let vibration = supported && saved("vibration") !== "off";
  let motion = saved("motion") === null ? !reduced.matches : saved("motion") === "on";
  let lastCut = -Infinity, lastDent = -Infinity, busyUntil = 0, quiet = false;
  let active = !document.hidden, cutAt = -Infinity, zoomAt = -Infinity, dx = 0, dy = 0;
  let intervals = [];
  let interrupted = false;
  const tones = new Set();
  function motor(pattern) {
    if (!supported) return false;
    try { return navigator.vibrate(pattern) !== false; } catch { return false; }
  }
  function cancelMotor() {
    if (busyUntil > performance.now()) motor(0);
    busyUntil = 0;
  }
  function pulse(kind, weapon, progress, now) {
    if (!vibration) return;
    let pattern;
    switch (kind) {
      case "touch": pattern = [10]; break;
      case "lift": pattern = [18]; break;
      case "release": pattern = [45, 35, 20, 28, 12, 22, 8]; break;
      case "dent":
        if (now - lastDent < 60) return;
        pattern = [Math.round(8 + 28 * progress)];
        break;
      case "land":
        if (busyUntil > now) return;
        pattern = [25]; break;
      case "explosion": pattern = [60]; break;
      case "cut":
        if (now - lastCut < 60) return;
        pattern = weapon === "beam" ? [8, 16, 8] : [weapon === "piko" || weapon === "chop" ? 6 : 12];
        break;
      default: return;
    }
    // Charge the whole proposed pattern against the preceding second. Even
    // interrupted pulses keep their reservation, so no sliding window can overrun.
    intervals = intervals.filter(([, end]) => end > now - 1000);
    const used = intervals.reduce((n, [start, end]) =>
      n + end - Math.max(start, now - 1000), 0);
    let end = now, total = 0;
    const proposed = [];
    pattern.forEach((ms, i) => {
      if (i % 2 === 0) {
        total += ms;
        proposed.push([end, end + ms]);
      }
      end += ms;
    });
    if (used + total > 300 || !motor(pattern.length === 1 ? pattern[0] : pattern)) {
      if (kind === "lift") cancelMotor();
      return;
    }
    if (kind === "cut") lastCut = now;
    if (kind === "dent") lastDent = now;
    intervals.push(...proposed);
    busyUntil = end;
  }
  function bass() {
    if (!ac || mute || !master || ac.state !== "running") return;
    const t = ac.currentTime;
    for (const [from, to, volume] of [[108, 51, .42], [238, 152, .23]]) {
      const tone = ac.createOscillator(), gain = ac.createGain();
      tone.frequency.setValueAtTime(from, t);
      tone.frequency.exponentialRampToValueAtTime(to, t + .13);
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(volume, t + .004);
      gain.gain.exponentialRampToValueAtTime(.0001, t + .15);
      tone.connect(gain).connect(master);
      tones.add(tone);
      tone.onended = () => { tones.delete(tone); gain.disconnect(); };
      mix.track(tone,1);tone.start(t);
      tone.stop(t + .16);
    }
  }
  function stop() {
    cancelMotor();
    for (const tone of tones) { tone.disconnect(); tone.stop(); }
    tones.clear();
    cutAt = zoomAt = -Infinity;
    quiet = false;
  }
  function emit(kind, weapon, x = 0, y = 0, progress = 0) {
    if(kind==="touch"){mix.setPhase("cut");}
    if(kind==="release"||kind==="reset")mix.setPhase("");
    if (kind === "reset") { interrupted = false; return stop(); }
    if (!active || document.hidden) return;
    if (kind === "touch" || kind === "cut") interrupted = false;
    if (interrupted) return;
    const now = performance.now();
    if (kind === "touch" || kind === "release") quiet = false;
    if (quiet) return;
    if (kind === "lift") quiet = true;
    if (kind === "cut" && weapon!=="odachi" && motion) {
      const length = Math.hypot(x,y);
      cutAt = now;
      dx = length ? x / length : 0;
      dy = length ? y / length : 1;
    }
    if (kind === "release") {
      if (motion) zoomAt = now;
      bass();
      if (weapon === "piko") return; // Each dent drives its own pulse.
    }
    pulse(kind, weapon, progress, now);
  }
  // Apply only to the scene, never to pointer coordinates or the HUD.
  function view(ctx, scale) {
    if (!motion) return;
    const now = performance.now(), age = now - cutAt, zoom = now - zoomAt;
    if (age < 80) {
      const amount = 2.6 * (1 - age / 80) ** 2 / scale;
      ctx.translate(dx * amount, dy * amount);
    }
    if (zoom < 150) {
      const k = 1 + .02 * (1 - zoom / 150) ** 2;
      const ratio = ctx.getTransform().a;
      ctx.translate(ctx.canvas.width * (1-k) / (2*ratio),
                    ctx.canvas.height * (1-k) / (2*ratio));
      ctx.scale(k, k);
    }
  }
  function paintSettings() {
    $("vibration").hidden = !supported;
    for (const [id, label, value] of [["vibration","振動",vibration],["motion","画面の揺れ",motion]]) {
      const b = $(id);
      b.setAttribute("aria-checked",String(value));
      b.textContent = label;
      const state = document.createElement("span");
      state.textContent = value ? "入" : "切";
      b.append(state);
    }
  }
  for (const name of ["vibration","motion"]) $(name).onclick = () => {
    if (name === "vibration") {
      vibration = supported && !vibration;
      if (!vibration) cancelMotor();
    } else {
      motion = !motion;
      cutAt = zoomAt = -Infinity;
    }
    try { previewLocal.setItem(key(name), (name === "motion" ? motion : vibration) ? "on" : "off"); } catch {}
    paintSettings();
  };
  paintSettings();
  reduced.addEventListener?.("change", () => {
    if (saved("motion") === null) { motion = !reduced.matches; paintSettings(); }
  });
  $("feelSettings").onclick = () => $("feelDialog").showModal();
  $("feelClose").onclick = () => $("feelDialog").close();
  const pause = () => { active = false; interrupted = true; stop(); };
  const resume = () => { active = !document.hidden; };
  for (const e of ["pagehide","blur"]) addEventListener(e,pause);
  for (const e of ["pageshow","focus"]) addEventListener(e,resume);
  document.addEventListener("pointerdown", () => { if (active) interrupted = false; }, true);
  document.addEventListener("visibilitychange", () => document.hidden ? pause() : resume());
  function contact({bodyA, bodyB}, floorY) {
    const floor = bodyA.isStatic ? bodyA : bodyB;
    const other = floor === bodyA ? bodyB : bodyA;
    if (!floor.isStatic || Math.abs(floor.bounds.min.y - floorY) > .1 ||
        other.isStatic || other.area < 5800 || Math.abs(other.velocity.y) <= 3 ||
        other.heavy === false || ["cloth","jelly","paper"].includes(other.part?.o.mat)) return;
    emit("land");
  }
  return { emit, view, contact, get motion(){return motion} };
})();
