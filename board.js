"use strict";
// Prepare the photographed skin once. All cuts, input and dynamics use makeStraw.
function uprightProduce(target,images,host){
 const photo=images[target.extra[0]],face=images[target.extra[1]];
 const skin=mk(photo.height,photo.width*(target.id==="root"?.934:1)),ctx=skin.getContext("2d");
 ctx.translate(0,photo.width);ctx.rotate(-Math.PI/2);ctx.drawImage(photo,0,0);
 const w=skin.width,h=skin.height,pixels=ctx.getImageData(0,0,w,h).data,edges=[];
 for(let i=0;i<=96;i++){
   const row=Math.round(i*(h-1)/96);
   let l=w,r=-1;
   for(let j=0;j<w;j++)if(pixels[(row*w+j)*4+3]>90){l=Math.min(l,j);r=j}
   if(r>=l)edges.push([l/w,r/w,i/96])
 }
 // Keep the existing convex Matter body. The knife and the visible side
 // instead share a subpixel contour sampled from the actual skin.
 const root=target.id==="root",rows=[];
 for(let y=0;y<h;y++){
   let l=0,r=w;
   const alpha=x=>pixels[(y*w+x)*4+3];
   while(l<w&&alpha(l)<136)l++;
   while(r>l&&alpha(r-1)<136)r--;
   if(l<r)rows.push({l,r,y})
 }
 const smoothed=rows.map((row,i)=>{
   let l=0,r=0,n=0;
   const radius=root?5:2;
   for(let j=Math.max(0,i-radius);j<=Math.min(rows.length-1,i+radius);j++){
     const f=radius+1-Math.abs(i-j);
     l+=rows[j].l*f;r+=rows[j].r*f;n+=f
   }
   return {l:l/n,r:r/n,y:row.y}
 });
 // Give the contour sole ownership of the antialiased edge. Extend opaque
 // neighbouring texels underneath it, including the trimmed stem scar.
 const pad=ctx.createImageData(w,h),raw=smoothed.map(p=>({...p}));
 for(const [i,{y}] of rows.entries()){
   // Trim the stem and round the shoulder down onto the stand. Use
   // neighbouring skin, not a repeated scanline, through the contact zone.
   const t=root?clamp((y-h+96)/95,0,1):0;
   const row=rows[i-Math.round(36*t*t)];
   if(t>0){
     const base=raw[i-Math.round(36*t*t)],narrow=1-.64*t**5;
     const center=(base.l+base.r)/2,half=(base.r-base.l)*.5*narrow;
     smoothed[i].l=center-half;smoothed[i].r=center+half
   }
   for(let x=0;x<w;x++){
     const margin=Math.min(3,Math.floor((row.r-row.l-1)/2));
     const j=(row.y*w+clamp(x,row.l+margin,row.r-margin-1))*4,k=(y*w+x)*4;
     const light=1-.31*t**4;
     for(let c=0;c<3;c++)pad.data[k+c]=pixels[j+c]*light;
     pad.data[k+3]=255
   }
 }
 for(let y=0;y<rows[0].y;y++)pad.data.copyWithin(y*w*4,rows[0].y*w*4,(rows[0].y+1)*w*4);
 for(let y=rows.at(-1).y+1;y<h;y++)pad.data.copyWithin(y*w*4,(y-1)*w*4,y*w*4);
 ctx.putImageData(pad,0,0);
 const samples=smoothed.filter(({y},i)=>i===0||i===smoothed.length-1||y%(root?4:2)===0);
 const veg={root,contour(R,top,bottom){
   const point=(v,x)=>[R*(2*x/w-1),top+(bottom-top)*(v.y-rows[0].y)/(rows.at(-1).y-rows[0].y)];
   return samples.map(v=>point(v,v.l)).concat(samples.map(v=>point(v,v.r)).reverse())
 },skin,aspect:w/h,background:images[target.background],
   outline(R,top,bottom){
     // A single convex body avoids overlapping compound parts at the cut.
     const vertices=edges.flatMap(([l,r,v])=>[l,r].map(u=>({x:R*(2*u-1),y:top+(bottom-top)*v})));
     return Matter.Vertices.hull(vertices).map(({x,y})=>[x,y])
   }
 };
 return makeStraw(target,{veg,face},host)
}
