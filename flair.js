"use strict";
const flair=(()=>{let flashAt=-Infinity;
function reduced(){return matchMedia("(prefers-reduced-motion: reduce)").matches||document.querySelector("#motion")?.getAttribute("aria-pressed")==="false"||(()=>{try{return previewLocal.getItem("kirihodai-feedback-motion")==="off"}catch{return false}})()}
  function glow(value) {
    const time = performance.now();
    if (reduced() || !value) return 0;
    if (time - flashAt > 340) flashAt = time;
    return time - flashAt < 90 ? Math.min(0.12, value) : 0;
  }
  function ceiling(a, out) {
    const limiter = a.createWaveShaper(),
      samples = new Float32Array(2049);
    for (let i = 0; i < samples.length; i++)
      samples[i] = 0.95 * Math.tanh((i - 1024) / 1050);
    limiter.curve = samples;
    out.connect(limiter);
    limiter.connect(a.destination);
  }
return {ceil:ceiling,glow,get reduce(){return reduced()}};})();
