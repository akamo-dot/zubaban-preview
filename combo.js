"use strict";
// Stable teeth and a single pop per cut keep the type readable during fast chains.
function comboBadge(g,n,x,y,size,age,opacity,reduce){
  if(n<2||opacity<=0)return;
  const level=Math.floor(n/50), tier=Math.min(5,level);
  const color=["#b9edff","#56ffcf","#ffd449","#ff8442","#ff537f","#c999ff"][level%6];
  const pop=reduce?0:Math.max(0,1-age/.17)**2;
  const scale=size*(1+.055*tier+pop*(n%50===0?.29:.13));
  g.save();g.translate(x,y);g.rotate(-.075);g.scale(scale,scale);
  g.globalAlpha=opacity;g.lineJoin="round";
  const teeth=18+tier*2;
  g.beginPath();
  for(let i=0;i<2*teeth;i++){
    const a=i*Math.PI/teeth;
    const r=i%2?.84:1+.12*Math.sin(i*37)+tier*.018;
    g.lineTo(Math.cos(a)*97*r,Math.sin(a)*40*r);
  }
  g.closePath();
  g.lineWidth=8;g.strokeStyle="#080c19";g.stroke();
  g.lineWidth=3.5;g.strokeStyle=color;g.stroke();
  g.fillStyle="#0d1120";g.fill();
  if(level){
    g.strokeStyle=color;g.lineWidth=2;
    for(let i=0;i<2+tier;i++){
      const a=(i*2.4+level*.5);
      g.beginPath();g.moveTo(108*Math.cos(a),46*Math.sin(a));
      g.lineTo(121*Math.cos(a),54*Math.sin(a));g.stroke();
    }
  }
  g.transform(1,0,-.14,1,0,0);g.textBaseline="middle";g.textAlign="center";
  g.font="italic 1000 38px Arial,sans-serif";
  const w=Math.min(63,g.measureText(n).width),left=-33;
  g.fillStyle="#374264";g.fillText(n,left,5,w);
  g.fillStyle=level?color:"#fff";g.fillText(n,left,2,w);
  g.font="900 19px sans-serif";g.fillStyle=level?"white":color;
  g.fillText("連斬り！",36,3,61);
  g.restore();
}
