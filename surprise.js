"use strict";
function snapCandy(){
  nz("highpass",4100,1600,.9,.065,.44);
  osc("triangle",1450,530,.054,.32);
}
function candyRoll(){
  for(let i=0;i<7;i++) osc("triangle",1100+i*110,510,.042,.16/(1+i*.32),.38+i*.084);
}
function candyArt(){
  const skin=mk(512,1536), c=skin.getContext("2d"), bits=mk(36,28), face=mk(384,384);
  c.fillStyle="#fff8e7";c.fillRect(0,0,512,1536);
  c.transform(1,-.71,0,1,0,0);
  for(let y=-150;y<2100;y+=260){
    const gr=c.createLinearGradient(0,y,0,y+148);
    ["#a70019","#ff3c51","#ec052d","#b90a22"].forEach((v,i)=>gr.addColorStop(i/3,v));
    c.fillStyle=gr;c.fillRect(0,y,512,145);
    c.fillStyle="#f3203d";c.fillRect(0,y+161,512,10);
  }
  c.resetTransform();
  const gl=c.createLinearGradient(0,0,512,0);
  for(const [x,v] of [[0,"#400421a0"],[.22,"#fff0"],[.29,"#fff9"],[.32,"#fff3"],[.35,"#fff0"],[.68,"#32102324"],[.87,"#fff6"],[1,"#74001f99"]])gl.addColorStop(x,v);
  c.fillStyle=gl;c.fillRect(0,0,512,1536);
  const g=bits.getContext("2d");g.fillStyle="#ff2040";g.fill(new Path2D("M0 6L26 0L36 19L15 28Z"));g.fillStyle="#ffefdc";g.fillRect(9,5,12,8);
  return {candy:true,skin,face,bits,long:face,faceBurnt:face,longBurnt:face};
}
// Derive the face axes from the actual projected polygon, including clipped ends.
function candySection(g,pts,p){
  const r=Math.atan(p.a),c=Math.cos(r),s=Math.sin(r);
  const uv=pts.map(([x,y])=>[x*c+y*s,y*c-x*s]);
  const limits=i=>[Math.min(...uv.map(a=>a[i])),Math.max(...uv.map(a=>a[i]))];
  const [l,h]=limits(0),[t,b]=limits(1);
  g.rotate(r);g.translate((l+h)/2,(t+b)/2);
  g.scale(Math.max(.01,(h-l)/2),Math.max(.01,(b-t)/2));
  const sugar=g.createRadialGradient(-.2,-.2,0,0,0,1);
  sugar.addColorStop(0,"#fffdf1");sugar.addColorStop(.78,"#ffe5bf");sugar.addColorStop(.9,"#fff6e1");sugar.addColorStop(1,"#e8193e");
  g.fillStyle=sugar;g.fillRect(-2,-2,4,4);
  g.fillStyle="#331321";
  for(const x of [-.34,.34]){g.beginPath();g.ellipse(x,-.12,.103,.145,0,0,TAU);g.fill()}
  g.beginPath();g.ellipse(0,.226,.076,.101,0,0,TAU);g.fill();
}
