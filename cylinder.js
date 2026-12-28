"use strict";
function cylinder({
  R,
  TOP,
  GY,
  H,
  S,
  dpr,
  images,
  population = () => 1,
  withStand = false,
  allowBurn = false,
}) {
  const profile=images.veg?.outline(R,TOP,GY);
  const eye = profile?.24:0.5,
    open = 0.42;
  let face, ember, burnt;
  if (allowBurn && images.faceBurnt) {
    /* 焼けた断面：同じ渦を黒く焦がし、所々に灰と深い割れを足す */ const c2 =
        mk(R * 4, R * 4),
      b2 = c2.getContext("2d");
    b2.drawImage(images.faceBurnt, 0, 0, R * 4, R * 4);
    b2.scale(2, 2);
    b2.translate(R, R);
    b2.beginPath();
    b2.arc(0, 0, R, 0, TAU);
    b2.clip();
    for (let i = 0; i < 760; i++) {
      const a = rnd(0, TAU),
        q = R * Math.sqrt(Math.random());
      b2.globalAlpha = rnd(0.12, 0.5);
      b2.fillStyle = ["#050303", "#1a0c06", "#4a3a30", "#6e5c50"][i % 4];
      b2.beginPath();
      b2.ellipse(
        Math.cos(a) * q,
        Math.sin(a) * q,
        rnd(0.6, 3.4),
        rnd(0.4, 1.4),
        a + 1.57,
        0,
        TAU,
      );
      b2.fill();
    }
    b2.globalAlpha = 1;
    burnt = c2;
    /* 割れ目の奥に残る火。熱いうちだけ光らせて重ねる */ const c3 = mk(
        R * 4,
        R * 4,
      ),
      b3 = c3.getContext("2d");
    b3.scale(2, 2);
    b3.translate(R, R);
    b3.beginPath();
    b3.arc(0, 0, R, 0, TAU);
    b3.clip();
    b3.lineCap = "round";
    for (let i = 0; i < 64; i++) {
      let a = rnd(0, TAU),
        q = R * Math.sqrt(rnd(0.06, 1));
      const P = [[Math.cos(a) * q, Math.sin(a) * q]];
      for (let k = 0; k < 5; k++) {
        a += rnd(-0.16, 0.2);
        q = Math.min(R, q + rnd(-3.4, 3.8));
        P.push([Math.cos(a) * q, Math.sin(a) * q]);
      }
      for (const [w, s] of [
        [2.6, "rgba(255,60,6,.35)"],
        [1.2, "rgba(255,130,28,.8)"],
        [0.5, "rgba(255,232,170,.9)"],
      ]) {
        b2.lineWidth = w;
        b3.lineWidth = w;
        b3.strokeStyle = s;
        b3.beginPath();
        for (const p of P) b3.lineTo(p[0], p[1]);
        b3.stroke();
      }
      b2.strokeStyle = "rgba(0,0,0,.75)";
      b2.lineWidth = 1;
      b2.beginPath();
      for (const p of P) b2.lineTo(p[0], p[1]);
      b2.stroke();
    }
    ember = c3;
  }
  /* ---------- 計算の芯 ----------
 巻藁は半径Rの筒。刃の通った面を y = y0 + a*x + b*z と置く（xは右、yは下、zは手前）。
   a … 指の傾き   b … 面がこちらへどれだけ開いて見えるか
 1つの破片は「筒を、何枚かの面で上下から削った残り」。
   T … この面より下だけが残る（上側を斬られた面）   B … この面より上だけが残る
 斬るたびに面を1枚足すだけなので、斬り口をまたいで何度でも斬れる */
  const eyeY = () => TOP + (GY - TOP) * eye,
    at = (p, x, z) => p.y + p.a * x + p.b * z,
    zf = (x) => Math.sqrt(Math.max(0, R * R - x * x));
  const plane = (y, a, k = 1) => ({
    y,
    a,
    b: clamp(
      ((y - eyeY()) / (H * 0.92)) * k + open * Math.abs(a),
      -0.55,
      Math.max(0.6, open * Math.abs(a)),
    ),
  });
  /* 多角形を ax+by+c>=0 の側だけ残す */
  function half(P, a, b, c) {
    const O = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i],
        q = P[(i + 1) % P.length],
        u = a * p[0] + b * p[1] + c,
        v = a * q[0] + b * q[1] + c;
      if (u >= 0) O.push(p);
      if (u >= 0 !== v >= 0) {
        const t = u / (u - v);
        O.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]);
      }
    }
    return O;
  }
  /* 真ん中で割った形。ぶつかりの計算と、指が当たったかの判定に使う */
  function shape(T, B, contour=profile) {
    let P = contour||[
      [-R, -999],
      [R, -999],
      [R, 1999],
      [-R, 1999],
    ];
    for (const p of T) P = half(P, -p.a, 1, -p.y);
    for (const p of B) P = half(P, p.a, -1, p.y);
    return P;
  }
  /* 面pの上で、実際に残っている斬り口の範囲（xとz） */
  let DISC = [];
  function faceOf(p, T, B, top, ring=DISC) {
    let P = ring;
    for (const q of T)
      if (q !== p && P.length) P = half(P, p.a - q.a, p.b - q.b, p.y - q.y);
    for (const q of B)
      if (q !== p && P.length) P = half(P, q.a - p.a, q.b - p.b, q.y - p.y);
    return P;
  }

  const N = withStand ? 128 : 64;
  let unit, baseSkin, stand;
  function bitmap(w, h) {
    const c = document.createElement("canvas");
    c.width = Math.ceil(w * unit);
    c.height = Math.ceil(h * unit);
    const ctx = c.getContext("2d");
    ctx.scale(unit, unit);
    return [c, ctx];
  }
  function art() {
    unit = Math.min(2.5, dpr * S * 1.15);
    const [c, b] = bitmap(2 * R, GY - TOP + 2 * R + 4);
    b.translate(R, R + 2 - TOP);
    if(!profile)wrap(b, 0, TOP - R - 2, GY + R + 2);
    baseSkin = c;
    if (images.preview) face = images.preview;
    else {
      face = images.preview = document.createElement("canvas");
      face.width = face.height = 384;
      const f = face.getContext("2d");
      f.imageSmoothingQuality = "high";
      f.drawImage(images.face, 0, 0, 384, 384);
    }
    if (withStand) stand = desk();
  }
  // 初回に縄と織り目を投影した画像から、倒れた分の高さだけを補正する。
  function tiltSkin(b, tip, lo, hi) {
    const n = population() > 18 ? 24 : 72;
    for (let j = 0; j < n; j++) {
      const x = -R * Math.cos((Math.PI * j) / n),
        x2 = -R * Math.cos((Math.PI * (j + 1)) / n);
      const dz = zf((x + x2) * 0.5) * tip;
      const left = x + R,
        w = Math.min(x2 - x + 0.82 / unit, 2 * R - left);
      const sy = Math.max(0, lo + dz - TOP + R + 2),
        h = Math.min(hi - lo, baseSkin.height / unit - sy);
      if (h > 0)
        b.drawImage(
          baseSkin,
          left * unit,
          sy * unit,
          w * unit,
          h * unit,
          x,
          sy + TOP - R - 2 - dz,
          w,
          h,
        );
    }
  }
  function wrap(ctx, tip, lo, hi) {
    const L = GY - TOP;
    for (let i = 0; i < N; i++) {
      const u = i / N,
        v = (i + 1) / N,
        x = -R * Math.cos(Math.PI * u),
        end = -R * Math.cos(Math.PI * v),
        z = zf(-R * Math.cos((Math.PI * (u + v)) / 2));
      const project = (y) => y + z * ((y - eyeY()) / (H * 0.92) - tip);
      const y0 = project(TOP),
        y1 = project(GY),
        scale = (y1 - y0) / L;
      const from = Math.max(lo, y0) - 1,
        to = Math.min(hi, y1) + 1;
      if (to <= from) continue;
      const a = Math.max(y0, from),
        b = Math.min(y1, to);
      ctx.drawImage(
        images.skin,
        u * 512,
        ((a - y0) / scale / L) * (images.skin.height||1536),
        512 / N,
        ((b - a) / scale / L) * (images.skin.height||1536),
        x,
        a,
        end - x + 1 / unit,
        b - a,
      );
      if (lo < y0 + 1)
        ctx.drawImage(
          images.skin,
          u * 512,
          0,
          512 / N,
          1,
          x,
          lo,
          end - x + 1 / unit,
          y0 - lo + 1,
        );
      if (hi > y1 - 1)
        ctx.drawImage(
          images.skin,
          u * 512,
          (images.skin.height||1536)-1,
          512 / N,
          1,
          x,
          y1 - 1,
          end - x + 1 / unit,
          hi - y1 + 1,
        );
    }
  }
  function desk() {
    const [c, b] = bitmap(210, 100);
    let seed = 5551;
    const rng = () => (seed = Math.imul(seed, 16807) >>> 0) / 4294967296;
    const grad = (y, h, colors) => {
      let m = b.createLinearGradient(0, y, 0, y + h);
      colors.forEach((v, i) => m.addColorStop(i / (colors.length - 1), v));
      return m;
    };
    b.fillStyle = "#0403039a";
    b.beginPath();
    b.ellipse(106, 74, 101, 17, 0, 0, TAU);
    b.fill();
    b.beginPath();
    b.roundRect(12, 50, 186, 29, 6);
    b.fillStyle = grad(50, 29, [
      "#24170f",
      "#815231",
      "#58351d",
      "#3d2519",
      "#211512",
    ]);
    b.fill();
    b.beginPath();
    b.moveTo(12, 53);
    b.lineTo(31, 28);
    b.lineTo(179, 28);
    b.lineTo(198, 53);
    b.lineTo(195, 61);
    b.lineTo(15, 61);
    b.closePath();
    b.fillStyle = grad(28, 33, ["#694223", "#aa7450", "#875531", "#be8a58"]);
    b.fill();
    function line(x, y, u, v, w, col) {
      b.beginPath();
      b.strokeStyle = col;
      b.lineWidth = w;
      b.moveTo(x, y);
      b.lineTo(u, v);
      b.stroke();
    }
    for (let i = 0; i < 550; i++) {
      const y = 29 + 48 * rng(),
        m = Math.max(14, 51 - y * 0.74),
        x = m + (182 - m) * rng();
      line(
        x,
        y,
        Math.min(210 - m, x + rng() * 69),
        y + rng() - 0.5,
        rng() * 0.9,
        rng() < 0.55 ? "#160b054a" : "#f9c98c33",
      );
    }
    for (let i = 0; i < 23; i++) {
      const x = 32 + 145 * rng(),
        y = 32 + 27 * rng();
      b.beginPath();
      b.fillStyle = "#331c1438";
      b.ellipse(x, y, rng() * 15, rng() * 3, 0, 0, TAU);
      b.fill();
    }
    for (let i = 0; i < 18; i++) {
      let x = 30 + rng() * 137,
        y = 37 + rng() * 21,
        dx = (rng() - 0.5) * 45;
      line(x, y, x + dx, y - 7, 1, "#371d10aa");
      line(x, y + 0.7, x + dx, y - 6.3, 0.44, "#eed393ab");
    }
    if(profile){
      const foot=images.veg.root?R*.41:R*.31;
      for(const [rx,ry,opacity] of [[R+8,8,.51],[foot+10,4.8,.76],[foot+5,2.4,.99]]){
        b.save();b.translate(105,45);b.scale(rx,ry);
        const contact=b.createRadialGradient(0,0,0,0,0,1);
        contact.addColorStop(0,"rgba(25,10,3,"+opacity+")");contact.addColorStop(1,"rgba(20,7,2,0)");
        b.fillStyle=contact;b.fillRect(-1,-1,2,2);b.restore()
      }
      return c
    }
    b.fillStyle = "#22170fa1";
    b.beginPath();
    b.ellipse(105, 47, R + 10, 13, 0, 0, TAU);
    b.fill();
    b.fillStyle = grad(0, 52, ["#cfab76", "#7b5534", "#462818"]);
    b.fillRect(99, 0, 12, 48);
    return c;
  }
  function outline(points) {
    const path = new Path2D();
    for (const [x, y] of points) path.lineTo(x, y);
    path.closePath();
    return path;
  }
  // 前縁と断面で同じ円周の分割数を使う。
  const JAG = Array.from({ length: 97 }, () => Math.random() ** 2.2);
  function daikonFlesh(b,cy){
    // Normalized face coordinates; rings and fibres follow both foreshortening
    // and the slope of the cut. Keep the original macro photograph underneath.
    if(!images.pith){
      const c=images.pith=mk(384,384),g=c.getContext("2d");
      let seed=71;
      const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
      g.translate(192,192);g.scale(192,192);
      g.fillStyle="#dfddbe";g.fillRect(-1,-1,2,2);
      g.drawImage(face,-1.015,-1.015,2.03,2.03);
      const wash=g.createRadialGradient(-.12,-.18,.03,0,0,1);
      for(const [r,col] of [[0,"#eff9ed88"],[.64,"#fafff778"],[.83,"#d3dfbe62"],[.92,"#fffef3ac"],[1,"#b8b4858a"]])wash.addColorStop(r,col);
      g.fillStyle=wash;g.fillRect(-1,-1,2,2);
      for(let i=0;i<245;i++){
        const theta=random()*TAU,from=.05+random()*.45,to=.71+random()*.19;
        g.save();g.rotate(theta);g.beginPath();g.moveTo(from,0);
        g.quadraticCurveTo(.62,.045*(random()-.5),to,.025*(random()-.5));
        g.strokeStyle=i%3?"#fffffe63":"#88986d37";g.lineWidth=.002+random()*.006;g.stroke();g.restore()
      }
      for(const [r,w,col] of [[.984,.032,"#aaa77f99"],[.956,.018,"#fffef1bc"],[.855,.012,"#9ba77b87"],[.836,.008,"#ffffffa8"]]){
        g.beginPath();g.arc(0,0,r,0,TAU);g.lineWidth=w;g.strokeStyle=col;g.stroke()
      }
      const sheen=g.createLinearGradient(-.8,-.6,.8,.5);
      sheen.addColorStop(0,"#ffffff00");sheen.addColorStop(.32,"#ffffff49");sheen.addColorStop(.55,"#ffffff00");
      g.fillStyle=sheen;g.fillRect(-1,-1,2,2)
    }
    b.drawImage(images.pith,-1,-1,2,2);
    const green=clamp(((cy-TOP)/(GY-TOP)-.58)*3,0,1);
    if(green){
      const rim=b.createRadialGradient(0,0,.77,0,0,1);
      rim.addColorStop(0,"#d9e89700");rim.addColorStop(1,"#a5b544b0");
      b.globalAlpha=green;b.fillStyle=rim;b.fillRect(-1,-1,2,2);b.globalAlpha=1
    }
  }
  const measured=images.veg?.contour(R,TOP,GY);
  function cutOutline(T,B){return shape(T,B,measured)}
  function chord(P,p){
    const xs=[];
    for(let i=0;i<P.length;i++){
      const a=P[i],b=P[(i+1)%P.length];
      const s=a[1]-p.y-p.a*a[0],t=b[1]-p.y-p.a*b[0];
      if(Math.abs(s)<1e-7)xs.push(a[0]);
      if(s*t<0)xs.push(a[0]+(b[0]-a[0])*s/(s-t))
    }
    if(xs.length<2)return;
    const l=Math.min(...xs),r=Math.max(...xs);
    if(r-l<.08)return;
    return {mid:(l+r)/2,rx:(r-l)/2}
  }
  function section(P,p){
    const remaining=chord(P,p);
    if(!remaining)return;
    // When crossing a previous face, the intersection is a chord, not a
    // new rounded end. Trim the parent ring by the remaining planes in faceOf.
    const span=chord(measured,p)||remaining;
    const {mid,rx}=span,cy=p.y+p.a*mid;
    const rz=chord(measured,{y:cy,a:0})?.rx||rx;
    const rim=DISC.map(([x,z])=>[mid+x*rx/R,z*rz/R]);
    return {mid,rx,rz,cy,rim}
  }
  // The positive-z semicircle of this same ring bounds the front skin.
  function surfaceEdge(p,a,b){
    const {mid,rx,rz,rim}=p.section;
    const left=Math.min(a,b),right=Math.max(a,b);
    const atX=x=>[x,at(p,x,rz*Math.sqrt(Math.max(0,1-((x-mid)/rx)**2)))];
    const arc=[atX(right)];
    for(let j=1;j<N;j++){
      const [x,z]=rim[j];
      if(x>left&&x<right)arc.push([x,at(p,x,z)])
    }
    arc.push(atX(left));
    return a<b?arc.reverse():arc
  }
  let roast;
  function burnLayer(){
    if(roast)return roast;
    const c=document.createElement("canvas");c.width=c.height=256;
    const ctx=c.getContext("2d"),im=ctx.createImageData(256,256);
    let seed=475;
    const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
    for(let j=0;j<65536;j++){
      const x=j%256-128,y=(j>>8)-128,r=Math.hypot(x,y)/128;
      const ash=Math.sin(x*.22+Math.sin(y*.37))*Math.cos(y*.13+x*.09)*.13+random()*.26;
      const k=Math.max(.07,.97-r**4*.88-ash-(random()<.045?.32:0));
      im.data.set([Math.min(255,200*k+20),148*k**1.15+7,99*k**1.3+4,255],j*4)
    }
    ctx.putImageData(im,0,0);return roast=c
  }
  function produceBake(q,T,B){
    const boundary=[],backing=[],faces=[],planes=T.concat(B).filter(p=>!p.end),P=q.cutOutline;
    const joints=new Map();
    for(let i=0;i<P.length;i++){
      const a=P[i],b=P[(i+1)%P.length];
      const cut=planes.find(p=>p.section&&[a,b].every(([x,y])=>Math.abs(y-p.y-p.a*x)<.00001));
      if(!cut)continue;
      const arc=surfaceEdge(cut,a[0],b[0]);
      joints.set(i,{cut,arc})
    }
    for(let i=0;i<P.length;i++){
      const joint=joints.get(i);
      if(joint){
        boundary.push(...joint.arc);
        // Extend skin under the visible cap, inside its back rim. Separately
        // antialiased clips meeting at a tangent otherwise leave a hairline.
        const front=joint.cut.b*(T.includes(joint.cut)?1:-1)>.001;
        if(front)for(const [x,y] of joint.arc){
          const chordY=joint.cut.y+joint.cut.a*x;
          backing.push([x,chordY-.8*(y-chordY)])
        }
        else backing.push(...joint.arc)
      }else if(!joints.has((i+P.length-1)%P.length)){
        boundary.push(P[i]);backing.push(P[i])
      }
    }
    for(const p of planes){
      if(!p.section||p.b*(T.includes(p)?1:-1)<.001)continue;
      const clipped=faceOf(p,T,B,false,p.section.rim);
      if(clipped.length>=3)faces.push({p,pts:clipped.map(([x,z])=>[x,at(p,x,z)])})
    }
    const contour=boundary.concat(...faces.map(f=>f.pts)),ys=contour.map(p=>p[1]);
    if(!ys.length)return null;
    const lo=Math.floor(Math.min(...ys))-3,hi=Math.ceil(Math.max(...ys))+3;
    const [c,b]=bitmap(R*2+8,hi-lo),side=outline(boundary);
    b.translate(R+4,-lo);b.save();b.clip(outline(backing));
    b.drawImage(images.veg.skin,-R,TOP,R*2,GY-TOP);b.restore();
    for(const {cut,arc} of joints.values())if(cut.beam&&!faces.some(f=>f.p===cut)){
      b.save();b.clip(side);b.beginPath();
      for(const p of arc)b.lineTo(...p);
      b.strokeStyle="#260d04";b.lineWidth=2;b.stroke();
      if(cut.h){b.globalAlpha=cut.h;b.strokeStyle="#ff4a08";b.lineWidth=1;b.stroke()}
      b.restore()
    }
    for(const {p,pts} of faces){
      const {mid,rx,rz}=p.section,path=outline(pts);
      b.save();b.clip(path);b.transform(1,p.a,0,p.b,0,p.y);
      b.translate(mid,0);b.scale(rx,rz);
      b.fillStyle="#dedcab";b.fillRect(-1,-1,2,2);
      if(images.veg.root)daikonFlesh(b,p.section.cy);
      else b.drawImage(face,-1.01,-1.01,2.02,2.02);
      const glow=b.createRadialGradient(0,0,.02,0,0,1);
      glow.addColorStop(0,"#ffffff08");
      glow.addColorStop(1,images.veg.root?"#a9975d24":"#4c340f46");
      b.fillStyle=glow;b.fillRect(-1,-1,2,2);
      if(p.beam){b.globalCompositeOperation="multiply";b.drawImage(burnLayer(),-1,-1,2,2)}
      b.restore();
      if(p.beam&&p.h){b.save();b.clip(path);b.globalAlpha=p.h;b.strokeStyle="#ff530b";b.lineWidth=2;b.stroke(path);b.restore()}
    }
    return {c,lo,side,tip:q.tip,contour}
  }
  function bake(q) {
    const sh = (p) => ({
        y: p.y,
        a: p.a,
        b: p.b - q.tip,
        end:p.end,beam:p.beam,section:p.section,
        h: p.heat || 0,
      }),
      T = q.T.map(sh),
      B = q.B.map(sh);
    let upper = [],
      lower = [],
      faces = [],
      lo = GY + 200,
      hi = -100;
    if(profile)return produceBake(q,T,B);
    function bound(y) {
      lo = Math.min(lo, y);
      hi = Math.max(hi, y);
    }
    for (let i = 0; i <= N; i++) {
      const x = -R * Math.cos((Math.PI * i) / N),
        z = zf(x);
      let t = -Infinity,
        b = Infinity;
      for (const p of T) t = Math.max(t, at(p, x, z));
      for (const p of B) b = Math.min(b, at(p, x, z));
      if (b >= t) {
        upper.push([x, t]);
        lower.push([x, b]);
        bound(t);
        bound(b);
      }
    }
    for (const [planes, sign] of [
      [T, 1],
      [B, -1],
    ])
      for (const p of planes) {
        if (p.b * sign < 0.004) continue;
        const P = faceOf(p, T, B);
        if (P.length < 3) continue;
        const pts = P.map(([x, z]) => [x, at(p, x, z)]);
        for (const [, y] of pts) bound(y);
        faces.push({ p, pts, sign });
      }
    lo = Math.floor(lo) - 4;
    hi = Math.ceil(hi) + 4;
    if (hi <= lo) return null;
    let c = q.cache?.c,
      b;
    // 宙にある破片は通常の獲物と同じ描画シートに収める。
    let tile, sx, sy, w, h;
    if (!withStand) {
      w = Math.ceil((2 * R + 8) * unit);
      h = Math.ceil((hi - lo + 3) * unit);
      tile = slot(w + 4, h + 4);
      sx = tile.x + 2;
      sy = tile.y + 2;
      c = tile.c;
      b = c.getContext("2d");
      b.save();
      b.clearRect(tile.x, tile.y, w + 4, h + 4);
      b.translate(sx, sy);
      b.beginPath();
      b.rect(0, 0, w, h);
      b.clip();
      b.scale(unit, unit);
    } else if (!c || c.height < Math.ceil((hi - lo) * unit)) {
      [c, b] = bitmap(2 * R + 8, hi - lo + 3);
    } else {
      b = c.getContext("2d");
      b.resetTransform();
      b.clearRect(0, 0, c.width, c.height);
      b.scale(unit, unit);
    }
    b.translate(R + 4, -lo);
    const surface=upper.concat(lower.reverse());
    const side = outline(surface);
    if (upper.length > 1) {
      b.save();
      b.clip(side);
      if (!q.tip)
        b.drawImage(
          baseSkin,
          -R,
          TOP - R - 2,
          baseSkin.width / unit,
          baseSkin.height / unit,
        );
      else tiltSkin(b, q.tip, lo, hi);
      b.strokeStyle = "#24180899";
      b.lineWidth = 2.5;
      if(!images.veg)b.stroke(side);
      {
        const g = b;
        for (const p of [...T, ...B]) {
          if (!p.beam) continue;
          g.lineJoin = "round";
          g.beginPath();
          for (let i = 0; i <= 40; i++) {
            const x = -R * Math.cos((Math.PI * i) / 40);
            g.lineTo(x, at(p, x, zf(x)));
          }
          for (const [w, c] of [
            [52, "rgba(40,17,6,.2)"],
            [32, "rgba(26,11,4,.36)"],
            [18, "rgba(14,6,3,.6)"],
            [8, "rgba(5,3,2,.9)"],
          ]) {
            g.lineWidth = w;
            g.strokeStyle = c;
            g.stroke();
          }
          /* 焦げは、藁の筋に沿って不ぞろいに走る */ const up = B.includes(p)
              ? -1
              : 1,
            sd = Math.abs((p.y * 7 + p.a * 31) | 0);
          g.beginPath();
          for (let i = 1; i < 44; i++) {
            const x = -R * Math.cos((Math.PI * i) / 44),
              y = at(p, x, zf(x));
            g.moveTo(x, y);
            g.lineTo(x + 0.6, y + up * (9 + JAG[(i * 13 + sd) % 97] * 38));
          }
          g.lineCap = "round";
          g.lineWidth = 2.6;
          g.strokeStyle = "rgba(9,4,2,.5)";
          g.stroke();
          g.beginPath();
          for (let i = 0; i <= 40; i++) {
            const x = -R * Math.cos((Math.PI * i) / 40);
            g.lineTo(x, at(p, x, zf(x)));
          }
          if (p.h > 0)
            for (const [w, c] of [
              [11, "rgba(255,70,10," + 0.3 * p.h + ")"],
              [4.5, "rgba(255,130,30," + 0.8 * p.h + ")"],
              [1.8, "rgba(255,225,150," + p.h + ")"],
            ]) {
              g.lineWidth = w;
              g.strokeStyle = c;
              g.stroke();
            }
        }
      }
      b.restore();
    }
    for (const { p, pts, sign } of faces) {
      const path = outline(pts),
        u = clamp((Math.abs(p.a) - 3) / 2, 0, 1),
        mix = u * u * (3 - 2 * u);
      b.save();
      b.clip(path);
      if (images.candy) {
        candySection(b,pts,p);
        b.restore();
        b.lineWidth=1.3;
        b.strokeStyle="#ffdedc";
        b.stroke(path);
        continue;
      }
      if (mix < 1) {
        b.save();
        b.transform(1, p.a, 0, p.b, 0, p.y);
        b.drawImage(p.beam ? burnt : face, -R, -R, R * 2, R * 2);
        if (p.h > 0) {
          const e = b.createRadialGradient(0, 0, 0, 0, 0, R);
          e.addColorStop(0, "rgba(255,60,8," + 0.08 * p.h + ")");
          e.addColorStop(0.7, "rgba(255,80,12," + 0.22 * p.h + ")");
          e.addColorStop(1, "rgba(255,150,50," + 0.8 * p.h + ")");
          b.fillStyle = e;
          b.fillRect(-R, -R, R * 2, R * 2);
          b.globalCompositeOperation = "lighter";
          b.globalAlpha = Math.min(1, p.h * 1.25);
          b.drawImage(ember, -R, -R, R * 2, R * 2);
          b.globalAlpha = 1;
          b.globalCompositeOperation = "source-over";
        }
        b.restore();
      }
      if (mix > 0) {
        b.save();
        b.globalAlpha = mix;
        // 長い割れ目では横が奥行きz、縦がい草の高さy。
        b.transform(-p.b / p.a, 0, 1 / p.a, 1, -p.y / p.a, 0);
        b.drawImage(
          p.beam ? images.longBurnt : images.long,
          -R,
          TOP - R,
          R * 2,
          GY - TOP + 2 * R,
        );
        if (p.h > 0) {
          b.globalAlpha = mix * p.h;
          b.globalCompositeOperation = "lighter";
          for (let y = TOP - R; y < GY + R; y += 2 * R)
            b.drawImage(ember, -R, y, R * 2, R * 2);
        }
        b.restore();
      }
      b.fillStyle = sign > 0 ? "#8ba3750c" : "#38250c32";
      b.fillRect(-R, lo, R * 2, hi - lo);
      b.restore();
      if (p.beam) {
        b.save();
        b.clip(path);
        b.strokeStyle = "#0c0705";
        b.lineWidth = 5;
        b.stroke(path);
        if (p.h) {
          b.globalCompositeOperation = "lighter";
          b.globalAlpha = p.h;
          b.strokeStyle = "#fe5a13";
          b.lineWidth = 2;
          b.stroke(path);
          b.globalAlpha = 0.22 * p.h;
          b.fillStyle = "#fc4506";
          b.fill(path);
        }
        b.restore();
        continue;
      }
      if(images.veg)continue;
      // 斬り口の細い影と、向きの異なる短い毛羽
      b.lineJoin = "round";
      b.lineWidth = 0.62;
      b.strokeStyle = "#5b4927b0";
      b.stroke(path);
      b.strokeStyle = "#dac18db3";
      b.lineWidth = 0.47;
      b.beginPath();
      for (let i = 0; i < pts.length; i++) {
        const [x, y] = pts[i],
          [x2, y2] = pts[(i + 1) % pts.length],
          n = Math.ceil(hyp(x - x2, y - y2) / 2.3);
        for (let j = 0; j < n; j++) {
          const k = i * 41 + j * 77;
          if (k % 3 === 0) continue;
          const t = (j + 0.5) / n,
            X = x + (x2 - x) * t,
            Y = y + (y2 - y) * t;
          b.moveTo(X, Y);
          b.lineTo(X + Math.sin(k) * 1.27, Y + Math.cos(3 * k) * 1.32);
        }
      }
      b.stroke();
    }
    if (tile) b.restore();
    return { c, lo, tip: q.tip, side, tile, sx, sy, w, h, contour:withStand?surface.concat(...faces.map(f=>f.pts)):null };
  }
  function solid(q, g) {
    if (
      !q.cache ||
      Math.abs(q.cache.tip - q.tip) * R * unit >
        (population() > 18 ? 1.7 : 0.46)
    )
      q.cache = bake(q);
    const a = q.cache;
    if (!a) return;
    const { lo, c, side } = a,
      w = c.width / unit,
      h = c.height / unit;
    g.drawImage(c, -R - 4, lo, w, h);
    if(!profile)shade(g, q.r, side);
  }
  function shade(g, angle, side) {
    // 左上の光源を筒の横軸へ投影する。回転しても光源は動かさない。
    const x = Math.cos(angle) + Math.sin(angle),
      k = clamp(0.5 - 0.17 * x, 0.23, 0.77);
    const light = g.createLinearGradient(-R, 0, R, 0);
    for (const [v, col] of [
      [0, "#201809a8"],
      [k * 0.45, "#231e112a"],
      [k, "#fff5c544"],
      [k + (1 - k) * 0.44, "#2c220c16"],
      [1, "#140f05b3"],
    ])
      light.addColorStop(v, col);
    g.fillStyle = light;
    g.fill(side);
  }

  for (let i = 0; i < N * 2; i++)
    DISC.push([
      R * Math.cos((i / (N * 2)) * TAU),
      R * Math.sin((i / (N * 2)) * TAU),
    ]);

  art();
  return {
    at,
    zf,
    plane,
    shape,cutOutline,section,
    faceOf,
    eyeY,
    solid,
    stand,
    bake,
    shade,
    unit,
  };
}

// 通常モードでは断面の形だけを共用し、移動と跳ね返りは通常の破片と同じにする。
function fallingTube(o) {
  const R = o.w / 2,
    ctx = cylinder({ R, TOP: 0, GY: o.h, H, S, dpr, images: o.photo.images,allowBurn:!!o.photo.images.faceBurnt });
  const initial = { T: [ctx.plane(0, 0)], B: [ctx.plane(o.h, 0)] };
  function divide(q, a, b) {
    const dx = b[0] - a[0],
      slope = clamp((b[1] - a[1]) / (Math.abs(dx) < 0.01 ? 0.01 : dx), -14, 14);
    const mid = (a[1] + b[1]) / 2 - slope * ((a[0] + b[0]) / 2 - R);
    const p = ctx.plane(mid, slope, Math.max(0, Math.cos(q.r)));
    if (Math.abs(slope) < 3)
      p.b = clamp(
        (q.y - H * 0.5) / (H * 0.92) + 0.42 * Math.abs(slope),
        -0.55,
        Math.max(0.6, 0.42 * Math.abs(slope)),
      );
    p.beam=gear.id==="beam"&&!!o.photo.images.faceBurnt&&!!o.photo.images.longBurnt;
    const { T, B } = q.planes,
      top = { T, B: [...B, p] },
      bottom = { T: [...T, p], B };
    return dx >= 0 ? [bottom, top] : [top, bottom];
  }
  function sprite(planes) {
    const q = ctx.bake({ ...planes, tip: 0 });
    if (!q) return null;
    const { c, lo, side, tile, sx, sy, w, h } = q;
    return {
      c,
      x0: -4,
      y0: lo,
      k: ctx.unit,
      tile,
      w,
      h,
      sx,
      sy,
      side,
    };
  }
  return { initial, divide, sprite, shade: ctx.shade };
}
