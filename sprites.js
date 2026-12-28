"use strict";
/* 表の絵のまま、斬り口に沿ってだけ中身を見せる */
const hullDist = (h, x, y) => {
  let m = 1e9;
  for (let i = 0; i < h.length; i++) {
    const a = h[i],
      b = h[(i + 1) % h.length],
      dx = b[0] - a[0],
      dy = b[1] - a[1],
      u = clamp(
        ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1),
        0,
        1,
      );
    m = Math.min(m, hyp(x - a[0] - dx * u, y - a[1] - dy * u));
  }
  return m;
};
// 破片を共有シートの空き矩形に詰める。両側が空けば親の矩形へ戻す。
const sheets = [];
function reserve(node, w, h) {
  if (node.busy || node.w < w || node.h < h) return null;
  if (node.a) return reserve(node.a, w, h) || reserve(node.b, w, h);
  const dw = node.w - w,
    dh = node.h - h;
  if (dw < 8 && dh < 8) {
    node.busy = true;
    return node;
  }
  const vertical = dw > dh;
  const { x, y, c } = node;
  node.a = {
    x,
    y,
    c,
    parent: node,
    w: vertical ? w : node.w,
    h: vertical ? node.h : h,
  };
  node.b = {
    x: x + (vertical ? w : 0),
    y: y + (vertical ? 0 : h),
    c,
    parent: node,
    w: vertical ? dw : node.w,
    h: vertical ? node.h : dh,
  };
  return reserve(node.a, w, h);
}
function slot(w, h) {
  for (const sheet of sheets) {
    const r = reserve(sheet, w, h);
    if (r) return r;
  }
  const size = Math.max(1024, w, h);
  const sheet = { x: 0, y: 0, w: size, h: size, c: mk(size, size) };
  sheets.push(sheet);
  return reserve(sheet, w, h);
}
function release(s) {
  if (!s?.tile) return;
  let a = s.tile;
  s.tile = null;
  a.busy = false;
  while (a.parent) {
    const p = a.parent;
    if (p.a.busy || p.b.busy || p.a.a || p.b.a) return;
    p.a = p.b = null;
    a = p;
  }
  if (sheets.length > 2) {
    sheets.splice(sheets.indexOf(a), 1);
    a.c.width = 1;
  }
}
function recycle(q) {
  release(q.spr);
  release(q.inn);
  q.glow = null;
}
// A cut has the most depth at the centre. The two faces meet at the silhouette.
function cutLens(b, x, y, dx, dy, nx, ny) {
  b.moveTo(x,y);
  b.lineTo(x+dx,y+dy);
  b.bezierCurveTo(
    x+dx*.82+nx*1.333, y+dy*.82+ny*1.333,
    x+dx*.18+nx*1.333, y+dy*.18+ny*1.333, x,y
  );
  b.closePath();
}
function exposeFace(b,o,a,d,L,nx,ny,width) {
  const tx=(d[0]-a[0])/L,ty=(d[1]-a[1])/L;
  // Split the chord at transparent gaps, including hollows in the silhouette.
  const steps=Math.min(360,Math.ceil(L)), step=L/steps;
  let start=-1;
  for(let i=0;i<=steps;i++){
    const u=(i+.5)*step;
    if(i<steps && opaque(o,a[0]+u*tx+nx*.45,a[1]+u*ty+ny*.45)){
      if(start<0)start=i;
      continue;
    }
    if(start<0)continue;
    const len=(i-start)*step,x=a[0]+tx*start*step,y=a[1]+ty*start*step;
    start=-1;
    if(len<3)continue;
    const depth=Math.min(width,len*(o.deepFace?.137:.071));
    b.save();
    b.beginPath();
    cutLens(b,x,y,tx*len,ty*len,nx*depth,ny*depth);
    b.clip();
    b.globalCompositeOperation="source-atop";
    if(o.t==="training"){
      const cavity=b.createLinearGradient(x,y,x+nx*depth,y+ny*depth);
      cavity.addColorStop(0,"#d9e0e6");cavity.addColorStop(.13,"#fafbff");
      cavity.addColorStop(.18,"#485361");cavity.addColorStop(.72,"#141d2b");
      cavity.addColorStop(.9,"#858e98");cavity.addColorStop(1,"#fff");
      b.fillStyle=cavity;b.fill()
    }else b.drawImage(o.tex[1],0,0,o.w,o.h);
    const sheen=b.createLinearGradient(x,y,x+nx*depth,y+ny*depth);
    sheen.addColorStop(0,"#fff9db64");
    sheen.addColorStop(.16,"#fff7e81a");
    sheen.addColorStop(.55,"#33100000");
    sheen.addColorStop(1,"#20090050");
    b.fillStyle=sheen;
    b.fill();
    b.restore();
  }
}
function sprite(o, p, inn, edge) {
  let x0 = 1e9,
    y0 = 1e9,
    x1 = -1e9,
    y1 = -1e9;
  for (const q of p) {
    x0 = Math.min(x0, q[0]);
    y0 = Math.min(y0, q[1]);
    x1 = Math.max(x1, q[0]);
    y1 = Math.max(y1, q[1]);
  }
  x0 -= 1;
  y0 -= 1;
  const k = S * dpr,
    w = Math.ceil((x1 - x0 + 1) * k),
    h = Math.ceil((y1 - y0 + 1) * k),
    tile = slot(w + 4, h + 4),
    c = tile.c,
    sx = tile.x + 2,
    sy = tile.y + 2,
    b = c.getContext("2d");
  b.save();
  b.clearRect(sx - 2, sy - 2, w + 4, h + 4);
  b.translate(sx, sy);
  b.beginPath();
  b.rect(0, 0, w, h);
  b.clip();
  b.scale(k, k);
  b.translate(-x0, -y0);
  const path = () => {
    b.beginPath();
    p.forEach((q, i) => (i ? b.lineTo(q[0], q[1]) : b.moveTo(q[0], q[1])));
    b.closePath();
  };
  path();
  b.save();
  b.clip();
  b.drawImage(o.tex[inn && o.tex[1] ? 1 : 0], 0, 0, o.w, o.h);
  if ((edge === true || (edge === 2 && o.photo)) && !inn && o.tex[1]) {
    const w = clamp(
        Math.sqrt(area(p)) * (edge === 2 || o.deepFace ? 0.18 : 0.1),
        2,
        edge === 2 || o.deepFace ? 16 : 8,
      ),
      C = cen(p),
      l = [];
    for (let i = 0; i < p.length; i++) {
      const a = p[i],
        d = p[(i + 1) % p.length],
        L = hyp(d[0] - a[0], d[1] - a[1]);
      if (L > 4 && hullDist(o.hull, (a[0] + d[0]) / 2, (a[1] + d[1]) / 2) > 0.8)
        l.push([L, a, d]);
    }
    l.sort((a, b) => b[0] - a[0]);
    for (const [L, a, d] of l.slice(0, 4)) {
      let nx = -(d[1] - a[1]) / L,
        ny = (d[0] - a[0]) / L;
      if ((C[0] - a[0]) * nx + (C[1] - a[1]) * ny < 0) {
        nx = -nx;
        ny = -ny;
      }

      exposeFace(b,o,a,d,L,nx,ny,w);
      if(gear.id==="beam"){
        b.save();b.globalCompositeOperation="source-atop";
        b.beginPath();b.moveTo(...a);b.lineTo(...d);
        for(const [width,color] of [[1.95*w,"#331104bd"],[1.18*w,"#210803"],[.65*w,"#ae2109"],[.34*w,"#ff4414"],[1.3,"#ffecab"]]){
          b.lineWidth=width;b.strokeStyle=color;b.stroke()
        }
        b.restore()
      }
    }
  }
  b.restore();
  b.restore();
  return { c, x0, y0, k, tile, sx, sy, w, h };
}

/* 絵は種類ごとに一度だけ描いて使い回す */
function texOf(t, w, h, p = 0) {
  if (t === "bldg" && p) {
    const photo = photos.get(t);
    photo.colors ??= [];
    if (!photo.colors[p]) {
      const [front, back] = photo.tex;
      const surface = mk(front.naturalWidth, front.naturalHeight);
      const ctx = surface.getContext("2d");
      ctx.drawImage(front, 0, 0);
      ctx.globalCompositeOperation = "source-atop";
      ctx.fillStyle = ["", "#ff9d473f", "#32bfbf40", "#8956d344"][p];
      ctx.fillRect(0, 0, surface.width, surface.height);
      photo.colors[p] = [surface, back];
    }
    return photo.colors[p];
  }
  return photos.get(t).tex;
}
