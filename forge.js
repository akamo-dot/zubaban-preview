"use strict";
// Draw at card resolution once. Gameplay and cards share the same transparent surface.
function forgedIcon(id,gilded){
 const c=document.createElement("canvas");c.width=1440;c.height=480;
 const g=c.getContext("2d");g.scale(4,4);g.translate(8,60);
 let seed=42;const rand=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
 function grad(y,h,colors,x=0,d=0){
   const a=g.createLinearGradient(x,y,x+d,y+h);
   colors.split(" ").forEach((col,i,b)=>a.addColorStop(i/(b.length-1),"#"+col));return a
 }
 const steel="111922 647887 ffffff a9c0ce 5f7385 334350 111825 35414a bdd2d9 5a686f",
 brass="381c09 925417 fff5b7 b37835 572809 281605 db9940 775023",
 ebony="0e0906 573326 87513a 532a19 30160f 1f0e0a 0a0504 502b20";
 function shape(p,col,line,width=.3){
   const a=new Path2D(p);g.fillStyle=col;g.fill(a);
   if(line){g.strokeStyle=line;g.lineWidth=width;g.stroke(a)}return a
 }
 function rect(x,y,w,h,s=steel,r=.6){
   g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=grad(y,h,s);g.fill();
   g.strokeStyle="#141619";g.lineWidth=.32;g.stroke()
 }
 function pin(x,y,r){
   g.save();g.translate(x,y);g.rotate(-.74);
   for(let i=0;i<3;i++){g.fillStyle=i===0?"#130f0e":grad(-r,2*r,i===1?brass:steel);
   g.beginPath();g.arc(0,0,r*(1-i*.19),0,7);g.fill()}g.restore()
 }
 function texture(path,wood=false){
   g.save();g.clip(path);
   for(let i=0;i<1150;i++){
     const x=rand()*358,y=rand()*102-51;
     g.lineWidth=.08+rand()*.28;g.strokeStyle=rand()<.5?"#fffad739":"#030c1560";
     g.beginPath();g.moveTo(x,y);
     g.quadraticCurveTo(x+8,y+rand()*2-1,x+rand()*42,y+(wood?-2:1)*rand());g.stroke()
   }g.restore()
 }
 function blade(p,edge,y,h,damask=false){
   const a=shape(p,grad(y,h,gilded?brass:"d8e4ea 425666 202e38 4f6270 92a4b1 bbccd3 566875 ffffff",0,-1),"#ccd7dd");
   g.save();g.clip(a);
   if(damask)for(let i=0;i<61;i++){
     g.beginPath();
     for(let x=80;x<342;x+=.9)g.lineTo(x,y+i*.76+2.1*Math.sin(x*.14+i*.35)+Math.sin(.36*x+i*.12)+.33*Math.sin(x*.8));
     g.strokeStyle=i%2?"#ffffff43":"#13191e66";g.lineWidth=.3;g.stroke()
   }
   g.globalCompositeOperation="soft-light";g.fillStyle=grad(-20,65,"101621 ffffff 101824 152130 ffffff e2faff 232938 ffffff 18242e",95,201);g.fillRect(0,-55,350,110);g.restore();
   texture(a);shape(edge,grad(-22,58,"ffffff 697a83 ffffff b5c7d0 ffffff",94,203),"#f1fbff",.34)
 }
 function wrap(len){
   rect(2,-9,len,18,steel,5);
   for(let x=6;x<len-7;x+=10){
     for(const sign of [1,-1]){
       g.save();g.translate(x,0);g.scale(1,sign);
       shape("M-3 -9L4 -9L13 1L9 5Z",grad(-9,14,"171618 595355 1c2229 05070a"),"#000");
       for(let i=0;i<6;i++){g.strokeStyle="#fff3db44";g.lineWidth=.23;g.beginPath();g.moveTo(i-3,-8);g.lineTo(9+i*.6,3-i*.44);g.stroke()}
       g.restore()
     }
   }
   rect(2,-9.5,6,19,brass,2);rect(len-6,-10,8,20,brass,1);
 }
 if(id==="kitchen"){
   const grip=shape("M4 -8Q28 -14 69 -10L123 -9L123 8 Q48 5 13 14 Q3 15 4 -8",grad(-12,27,ebony),"#a7a29b",.7);
   texture(grip,true);for(let x of [18,51,86])pin(x,x===18?1:0,2.9);
   rect(97,-10,18,19,steel,2);rect(98,-10,1,19,brass);
   blade("M112 -10Q219 -15 339 -6 Q287 26 220 28 L118 29 116 9 112 8Z","M118 25 Q272 29 339 -6 Q287 26 220 28 L118 29Z",-13,43,true);
 }else if(id==="katana"){
   wrap(96);rect(97,-23,7,46,brass,3);rect(99,-23,3,46,steel,1);
   g.save();g.transform(1,-.065,0,1,0,7);
   blade("M104 -8 Q249 -3 340 -17Q335 -7 314 -4Q231 10 104 8Z","M105 4Q250 5 323 -8L340 -17Q335 -7 314 -4Q231 10 104 8Z",-10,19);
   g.restore();rect(104,-9,12,18,brass);
 }else if(id==="odachi"){
   // Silver cutting bevel over a violet, faceted core.
   g.save();
   const arc="M93 -11 Q225 -3 340 -45 Q321 -11 273 -3 Q195 17 93 11Z";
   for(let i=0;i<12;i++){
     const h=rand()*58-29;
     g.beginPath();g.moveTo(76,0);
     g.bezierCurveTo(120,h*2.8,191,-h*1.7,226,h*.56-6);
     g.bezierCurveTo(261,h*2.82-12,290,-40-h*.64,340,-45);
     g.strokeStyle=i%2?"#844dff55":"#5546ff69";g.shadowColor="#8746ff";g.shadowBlur=24;
     g.lineWidth=.17+rand()*.94;g.stroke()
   }
   g.shadowColor="#6434ff";g.shadowBlur=34;
   const body=shape(arc,grad(-10,25,"181139 2219b5 6e27ff 190b71 100851",90,2.9),"#b5a5ff",.8);
   g.save();g.clip(body);g.shadowBlur=0;
   for(let i=0;i<220;i++){
     let x=93+rand()*250,y=rand()*60-41;
     g.fillStyle=i%3?"#8a6fff26":"#08063475";
     g.beginPath();g.moveTo(x,y);g.lineTo(x+12+rand()*32,y-4-rand()*12);
     g.lineTo(x+rand()*17,y+rand()*6);g.fill()
   }
   g.restore();
   shape("M93 6 Q155 11 195 4 L228 -2 Q305 -15 340 -45 Q321 -11 273 -3 Q195 17 93 11Z",grad(-20,48,"eefaff 596484 ffffff 5d5a85 d8e1ff ffffff 414466",108,187),"#fcfaff",.6);
   g.shadowBlur=13;g.shadowColor="#d8acff";
   for(const x of [127,197,289]){
     const y=2-32*((x-100)/230)**2;
     g.save();g.translate(x,y);g.rotate(-.38);g.scale(x===197?1:.65,.67);
     shape("M-17 0 L-1 -1 0 -6 1 -1 18 0 1 1 0 6 -1 1Z","#fff6ff");g.restore()
   }
   g.restore();wrap(84);rect(77,-10,11,20,steel);
   for(const x of [20,43,66]){
     g.save();g.translate(x,0);
     shape("M-6 0L0 -6 6 0 0 6Z",grad(-6,12,"fafbff 4437ee 121085 947fff"),"#e6ddff",.7);
     g.restore()
   }
   rect(85,-26,8,52,brass,2);rect(87,-24,3,48,brass,1);
 }else if(id==="claw"){
   wrap(77);
   for(let i=-1;i<=1;i++){
     g.save();g.translate(0,i*30);g.transform(1,-.045,0,1,0,5);
     blade("M97 -10 Q247 -26 336 22Q242 -3 97 12Z","M98 8Q245 -8 336 22 Q242 -3 97 12Z",-14,27);
     shape("M105 -3Q200 -14 280 2 Q204 -9 105 2Z","#192733");
     g.restore()
   }
   rect(71,-46,36,92,steel,8);rect(75,-45,26,90,ebony,6);
   for(let y of [-30,0,30]){rect(81,y-11,31,22,steel,3);pin(91,y,6)}
 }else{
   g.save();g.globalCompositeOperation="lighter";
   for(let i=0;i<3;i++){
     g.shadowColor=i===2?"#a6ffff":"#007bff";g.shadowBlur=[69,28,9][i];
     g.fillStyle=["#004eff77","#00aaffbb","#edffff"][i];g.beginPath();
     g.roundRect(96,-[7,5,3][i],243,[14,10,6][i],6);g.fill()
   }
   g.restore();rect(3,-13,105,26,steel,7);
   for(let x=6;x<65;x+=5)rect(x,-14,3,28,steel);
   rect(70,-13,5,26,brass);pin(82,0,5);rect(92,-15,9,30,steel,2);rect(102,-11,8,22,steel);
 }
 return c
}
