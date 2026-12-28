"use strict";
// Coordinates are in the object's unrotated frame. Tiles retain their alpha
// across cuts, including transparent holes and disconnected silhouettes.
const carving=(()=>{
 const trace=(g,a)=>{g.beginPath();for(const p of a)g.lineTo(...p);g.lineCap=g.lineJoin="round"};
 function tile(c,x,y,k){
   return {c,x,y,k,alpha:c.getContext("2d").getImageData(0,0,c.width,c.height).data}
 }
 function hit(o,x,y){
   const i=Math.floor((x-o.x)*o.k),j=Math.floor((y-o.y)*o.k);
   return i>=0&&j>=0&&i<o.c.width&&j<o.c.height&&o.alpha[(i+j*o.c.width)*4+3]>60
 }
 function divide(o,a,inside,thin=false,beam=false,material=""){
   if(a.length<2)return;
   const {c,x,y,k,alpha}=o,w=c.width,h=c.height,N=w*h;
   const line=a.map(([u,v])=>[(u-x)*k,(v-y)*k]);
   const bounds=boxOf(line);
   if(bounds.l>w||bounds.t>h||bounds.r<0||bounds.b<0)return;
   const mask=mk(w,h),g=mask.getContext("2d",{willReadFrequently:true});
   trace(g,line);g.lineWidth=1.35;g.stroke();
   const ink=g.getImageData(0,0,w,h).data,labels=new Int32Array(N);
   let touched=0;
   for(let i=0;i<N;i++)if(alpha[i*4+3]>44){
     if(ink[i*4+3]>64){labels[i]=-1;touched++}else labels[i]=-2
   }
   if(touched<5*k)return;
   // Four-way flood fill avoids jumping a diagonal cut by a single pixel.
   const queue=new Int32Array(N),groups=[null];
   for(let i=0;i<N;i++)if(labels[i]===-2){
     const id=groups.length;
     let end=1,l=w,r=0,t=h,b=0,contact=0;
     queue[0]=i;labels[i]=id;
     function add(j){
       if(labels[j]===-1)contact++;
       else if(labels[j]===-2){labels[j]=id;queue[end++]=j}
     }
     for(let n=0;n<end;n++){
       const q=queue[n],u=q%w,v=(q/w)|0;
       if(u<l)l=u;if(u>r)r=u;if(v<t)t=v;if(v>b)b=v;
       if(u)add(q-1);if(u<w-1)add(q+1);if(v)add(q-w);if(v<h-1)add(q+w)
     }
     groups.push({id,l,r,t,b,n:end,contact})
   }
   const big=groups.slice(1).filter(f=>f.contact>3&&f.n>15*k*k).sort((a,b)=>b.n-a.n).slice(0,6);
   if(big.length<2)return;
   const loop=hyp(a[0][0]-a.at(-1)[0],a[0][1]-a.at(-1)[1])<1;
   if(loop){
     const path=new Path2D();for(const v of line)path.lineTo(...v);
     for(const f of big){
       const j=labels.indexOf(f.id);f.plug=g.isPointInPath(path,j%w+.5,Math.floor(j/w)+.5)
     }
     if(!big.some(f=>f.plug)||!big.some(f=>!f.plug))return;
     big.sort((a,b)=>Number(a.plug)-Number(b.plug))
   }
   const parts=big.map(({id,l,r,t,b})=>{
     const W=r-l+1,H=b-t+1,out=mk(W,H),z=out.getContext("2d"),im=z.createImageData(W,H);
     for(let v=0;v<H;v++)for(let u=0;u<W;u++){
       const i=(t+v)*w+l+u;if(labels[i]!==id)continue;
       const j=(v*W+u)*4;
       for(let q=0;q<4;q++)im.data[j+q]=alpha[i*4+q]
     }
     z.putImageData(im,0,0);
     z.save();z.translate(-l,-t);z.globalCompositeOperation="source-atop";
     trace(z,line);
     const depth=thin?1.65:clamp(Math.min(w,h)/k*.079,3.4,11);
     // Project the cut wall towards the light. Opposite sides of a hole
     // expose different widths, with occlusion against the back edge.
     function rim(ctx,r,paint,offset=.53){
       ctx.save();ctx.translate(-.38*r*offset,-r*offset);
       trace(ctx,line);ctx.strokeStyle=paint;ctx.lineWidth=2*r;ctx.stroke();ctx.restore()
     }
     const D=depth*k;
     rim(z,D+1.4,"#140c07ce");
     if(inside){
       const band=mk(W,H),bc=band.getContext("2d");bc.translate(-l,-t);
       rim(bc,D,"#000");bc.globalCompositeOperation="source-in";
       inside(bc,x,y,k,w,h);z.drawImage(band,l,t)
     }
     rim(z,D,"#140a063c");rim(z,D*.77,"#fee7a61a");
     if(material==="fridge"){
       rim(z,D*.57,"#f3eedf");rim(z,D*.49,"#b69f69");
       rim(z,D*.43,"#f5dfa7");rim(z,D*.23,"#373a3c");rim(z,D*.17,"#acb8bd")
     }
     if(material==="monitor"){
       rim(z,D*.42,"#14171a");rim(z,D*.31,"#656f79");rim(z,D*.21,"#151a1f")
     }
     rim(z,1+D*.18,"#110c08a1",.12);rim(z,1+k*.39,beam?"#ffad51":"#fff1ccbe",.09);
     z.restore();
     return tile(out,x+l/k,y+t/k,k)
   });
   return {parts,loop}
 }
 return {tile,hit,divide}
})();
