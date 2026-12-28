"use strict";
// Each fragment keeps its cut planes in the original object's coordinate system.
// Rasterize material layers on creation, never in the animation loop.
function roomSections(ctx,p,textures,sheets,materials){
 const [shape,core,layers]=materials[p.id];
 function image(index,x,y,w,h,start=0,span=1){
   if(typeof index==="string"){ctx.fillStyle=index;ctx.fillRect(x,y,w,h);return}
   const im=sheets[Math.floor(index/6)];
   if(index>=18){
     const col=(index-18)%2,row=Math.floor((index-18)/2);
     const u=im.width/2,v=im.height/3;
     ctx.drawImage(im,u*(col+.016),v*(row+.016),u*.968,v*.968,x,y,w,h);
     return
   }
   const sw=im.width/3,sh=im.height/2;
   ctx.drawImage(im,(index%3+.014)*sw,(Math.floor(index%6/3)+.014+start*.97)*sh,sw*.972,sh*.97*span,x,y,w,h)
 }
 function outline(x,y,w,h){
   ctx.beginPath();
   if(shape==="round"){
     ctx.moveTo(x,y+h*.5);
     ctx.bezierCurveTo(x+w*.07,y-h*.18,x+w*.93,y-h*.18,x+w,y+h*.5);
     ctx.bezierCurveTo(x+w*.93,y+h*1.18,x+w*.07,y+h*1.18,x,y+h*.5)
   }else{
     const bevel=Math.min(h*.38,w*.14),skew=shape==="slab"?0:bevel*.68;
     ctx.moveTo(x,y);ctx.lineTo(x+w,y);ctx.lineTo(x+w-skew,y+h);ctx.lineTo(x+skew,y+h)
   }
   ctx.closePath()
 }
 function draw(cut,start,end){
   const len=end-start;
   if(len<3)return;
   const {x,y,tx,ty,nx,ny}=cut;
   const pos=clamp(.5+(y+(start+end)*.5*ty)/p.h,0,1);
   const reach=Math.max(...p.hull.map(a=>(a[0]-x)*nx+(a[1]-y)*ny));
   const depth=Math.min(reach*.66,len*(shape==="slab"?.15:shape==="round"?.51:.445),Math.min(p.w,p.h)*.56,65)*(ny<-.2?.49:1);
   if(depth<.7)return;
   ctx.save();
   ctx.transform(tx,ty,nx,ny,x+start*tx,y+start*ty);
   outline(0,0,len,depth);ctx.clip();
   let pad=0;
   for(const [texture,thick] of layers){
     const w=len-2*pad,h=depth-2*pad;
     if(h<.55||w<1)break;
     outline(pad,pad,w,h);ctx.clip();
     image(texture,pad,pad,w,h);
     pad+=Math.min(thick,depth*thick/15)
   }
   let material=core;
   if(p.id==="oven"&&pos>.8)material=14;
   if(p.id==="sink"&&pos<.37)material=16;
   if(p.id==="cooker"&&pos>.78)material=14;
   if(p.id==="rice"&&pos>.55)material=16;
   if(p.id==="table"&&pos>.36)material=11;
   // Horizontal planes look down into the cavity. A steep cut exposes
   // a vertical stack of shelves, pipes or coils. Do not repeat a whole
   // appliance on a thin recut.
   const horizontal=Math.abs(tx)>.66;
   if(horizontal&&material<5)material=p.id==="fridge"&&pos>.66?23:18+material;
   if(p.id==="oven"&&Math.abs(ty)>.75&&x>p.w*.22)material=14;
   if(p.id==="fridge"&&pos>.91)material=14;
   if(p.id==="sink"&&pos<.21)material=12;
   if(depth-2*pad>.65){
     ctx.save();outline(pad,pad,len-2*pad,depth-2*pad);ctx.clip();
     const span=1;
     ctx.save();
     // Preserve shelf orientation for opposite stroke directions.
     if((horizontal?tx:ty)<0){ctx.translate(len,0);ctx.scale(-1,1)}
     if(!horizontal&&core<5){ctx.translate(len,0);ctx.rotate(Math.PI/2)}
     const turn=!horizontal&&core<5;
     const width=turn?depth:len,height=turn?len:depth;
     const fraction=core<5?Math.min(1,len/(horizontal?p.w:p.h)):1;
     const offset=clamp((horizontal?(x+(start+end)*tx*.5)/p.w:pos-.5)+.5-fraction*.5,0,1-fraction);
     const a=(width-2*pad)/(turn?1:fraction),b=(height-2*pad)/(turn?fraction:1);
     image(material,pad-(turn?0:a*offset),pad-(turn?b*offset:0),a,b,clamp(pos-span/2,0,1-span),span);
     ctx.restore();
     const shade=ctx.createLinearGradient(0,pad,0,depth-pad);
     shade.addColorStop(0,"#080604a0");shade.addColorStop(.24,"#1a110a21");
     shade.addColorStop(.77,"#ffeca407");shade.addColorStop(1,"#180c0488");
     if(ny<-.2){ctx.fillStyle="#17090150";ctx.fillRect(0,0,len,depth)}
     ctx.fillStyle=shade;ctx.fillRect(0,0,len,depth);
     ctx.restore()
   }
   ctx.restore();
   ctx.save();ctx.transform(tx,ty,nx,ny,x+start*tx,y+start*ty);
   outline(0,0,len,depth);
   ctx.lineWidth=.74;ctx.strokeStyle= cut.beam?"#ffae61":"#fff6d8ab";ctx.stroke();
   ctx.restore()
 }
 // Alpha runs exclude negative space between legs, handles and the tap.
 const alpha=textures[p.id].alpha;
 for(const cut of p.seams){
   const {x,y,tx,ty,nx,ny}=cut;
   let lo=Infinity,hi=-Infinity;
   for(const [a,b] of p.hull)if(Math.abs((a-x)*nx+(b-y)*ny)<.04){
     const u=(a-x)*tx+(b-y)*ty;lo=Math.min(lo,u);hi=Math.max(hi,u)
   }
   let start=null;
   for(let u=lo;u<hi;u++){
     const i=Math.floor(((x+u*tx+nx*.7)/p.w+.5)*96),j=Math.floor(((y+u*ty+ny*.7)/p.h+.5)*96);
     const hit=i>=0&&i<96&&j>=0&&j<96&&alpha[(j*96+i)*4+3]>110;
     if(hit&&start===null)start=u;
     if(!hit&&start!==null){draw(cut,start,u);start=null}
   }
   if(start!==null)draw(cut,start,hi)
 }
}
