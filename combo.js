"use strict";
// One lacquer plate for both games. Keep its silhouette still between hits.
const chainPlate = new Path2D("M-107 26 Q-89 18 -78 -25 Q8 -21 103 -31 Q87 -20 78 21 Q-22 19 -107 26Z");
const chainMetals = [
  ["#ffebb7","#c58c43"],["#a5ffff","#389caf"],["#ffdf6c","#e18326"],
  ["#ffa588","#d4452c"],["#edc4ff","#985acf"],["#fff9df","#deab51"]
];
function comboBadge(g,n,x,y,size,age,opacity,reduce){
  if(n<2||opacity<=0)return;
  const tier=Math.min(5,Math.floor(n/50)),[light,deep]=chainMetals[tier];
  const pop=reduce?0:Math.max(0,1-Math.max(0,age)/.18)**3;
  const scale=size*(1+.035*tier+pop*(n%50===0?.14:.06));
  g.save();g.translate(x,y);g.rotate(-.052);g.scale(scale,scale);
  g.globalAlpha=opacity;g.lineJoin="round";
  const metal=g.createLinearGradient(-97,0,95,6);
  [deep,"#fff7db",light,deep,"#fffbea",deep].forEach((v,i)=>metal.addColorStop(i/5,v));
  const lacquer=g.createLinearGradient(0,-26,0,25);
  lacquer.addColorStop(0,"#384056");lacquer.addColorStop(.44,"#141a2a");
  lacquer.addColorStop(.46,"#090d19");lacquer.addColorStop(1,"#151221");
  g.shadowColor="#0009";g.shadowBlur=5;g.shadowOffsetY=3;
  g.fillStyle=lacquer;g.fill(chainPlate);g.shadowBlur=g.shadowOffsetY=0;
  g.strokeStyle=metal;g.lineWidth=1.8;g.stroke(chainPlate);
  g.transform(1,0,-.12,1,0,0);
  g.textBaseline="alphabetic";g.textAlign="center";
  g.font="italic 900 39px Arial,sans-serif";
  const w=Math.min(69,g.measureText(n).width),cx=-37;
  const foil=g.createLinearGradient(0,-18,0,17);
  foil.addColorStop(0,"#fff");foil.addColorStop(.44,light);foil.addColorStop(.67,deep);foil.addColorStop(1,light);
  g.shadowColor="black";g.shadowOffsetY=2;g.fillStyle=foil;g.fillText(n,cx,12,w);
  g.font='900 21px "Hiragino Mincho ProN","Yu Mincho",serif';
  g.fillStyle="#fff8e8";g.fillText("連斬り",35,7,60);
  g.restore();
}
