"use strict";
const $ = (i) => document.getElementById(i),
  cv = $("c"),
  g = cv.getContext("2d"),
  TAU = Math.PI * 2,
  calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
const hyp = Math.hypot,
  clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  rnd = (a, b) => a + Math.random() * (b - a),
  out = (q) => 1 - (1 - q) ** 3,
  any = (a) => a[(Math.random() * a.length) | 0];
let vw,
  vh,
  dpr,
  S = 1,
  W,
  H,
  GY,
  kind = 0,
  mute = (()=>{try{return previewLocal.getItem("mute102")==="true"}catch{return false}})(),
  spark = 0,
  blade = 0,
  dark = 0,
  flash = 0,
  ring = 0,
  rx = 0,
  ry = 0;
const F = {};
// 描画バッファと、いま指が触れているCSS上の矩形を直接対応させる。
function canvasPoint(canvas, event, scale) {
  const box = canvas.getBoundingClientRect();
  return [
    ((event.clientX - box.left) * canvas.width) / (box.width * scale),
    ((event.clientY - box.top) * canvas.height) / (box.height * scale),
  ];
}
const area = (p) => {
  let a = 0;
  for (let i = 0; i < p.length; i++) {
    const q = p[(i + 1) % p.length];
    a += p[i][0] * q[1] - q[0] * p[i][1];
  }
  return Math.abs(a / 2);
};
const cen = (p) => {
  let a = 0,
    x = 0,
    y = 0;
  for (let i = 0; i < p.length; i++) {
    const q = p[(i + 1) % p.length],
      k = p[i][0] * q[1] - q[0] * p[i][1];
    a += k;
    x += (p[i][0] + q[0]) * k;
    y += (p[i][1] + q[1]) * k;
  }
  return [x / (3 * a), y / (3 * a)];
};
function split(p, x, y, nx, ny) {
  const A = [],
    B = [];
  for (let i = 0; i < p.length; i++) {
    const a = p[i],
      b = p[(i + 1) % p.length],
      da = (a[0] - x) * nx + (a[1] - y) * ny,
      db = (b[0] - x) * nx + (b[1] - y) * ny;
    if (da >= 0) A.push(a);
    if (da <= 0) B.push(a);
    if (da * db < 0) {
      const q = da / (da - db),
        m = [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q];
      A.push(m);
      B.push(m);
    }
  }
  return [A, B];
}
function mk(w, h) {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.ceil(w));
  c.height = Math.max(1, Math.ceil(h));
  return c;
}
