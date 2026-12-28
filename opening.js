"use strict";
function setupHome() {
  const read = (k, d) => {
    try {
      return previewLocal.getItem(k) || d;
    } catch {
      return d;
    }
  };
  document.body.classList.remove("opening");
  const menu = $("menu"),
    m = $("modes"),
    box = $("readyMode");
  arcadeMusic.home();
  const prime = $("runCity");
  m.prepend(prime);
  m.insertBefore($("maki"), $("m1"));
  $("maki").insertAdjacentHTML("beforeend", "<small>キュウリ・大根・巻藁・バルーン</small>");
  $("m0").querySelector("span").textContent = "斬り放題";
  $("loadout").hidden = true;
  $("musouStart").hidden = true;
  menu.querySelector("nav").prepend($("mr"));
  $("roomRow").hidden = true;
  ledger.home(true);
  addEventListener("pageshow",e=>{if(e.persisted)ledger.home(true)});
  $("hint").textContent = "";
  box.insertBefore($("chooseGear"), $("begin"));
  $("cancelMode").onclick = () => box.close();
  function go(fn) {
    const el = $("wipe");
    if (!el.hidden) return;
    audio();
    el.hidden = false;
    setTimeout(fn, 240);
    setTimeout(() => (el.hidden = true), 510);
  }
  window.modeReady = (id, title, desc) => {
    box.querySelector("h2").textContent = title;
    const lock=gear.fixed(id);
    $("chooseGear").hidden=!!lock;
    box.querySelector("p").textContent=(lock?(lock==="katana"?"日本刀":"包丁")+"　・　":"")+desc;
    $("begin").onclick = () => {
      box.close();
      go(() => launch(id));
    };
    box.showModal();
    arcadeMusic.prepare(id);
    if (id === "normal") actions.prepare(id).catch(() => {});
  };
  let enter = $("maki").onclick;
  $("maki").onclick = () => go(enter);
  arcade.setup();reviewUI();
  if(!new URLSearchParams(location.search).has("home"))shatterScreen(true);
  $("m0").onclick=()=>arcade.choose("normal",i=>window.modeReady(i?"hard":"normal","斬り放題 ・ "+arcade.name,i?"白い光を斬る。ドクロは避ける":"光が消えるまで斬る"));
  prime.onclick = () =>arcade.choose("dash",()=>
    go(() => {
      try {
        previewSession.setItem("dashGo", "yes");
        previewSession.setItem("dashMuted", mute?"yes":"no");
      } catch {}
      location.href = "./dash.html"+(ledger.dev?"?dev=1":"");
    }));
}

// Snapshot once. Use the same radial fracture and glass sound as the last missed object.
function shatterScreen(title){
  const canvas=$("intro"),c=canvas.getContext("2d"),still=document.createElement("canvas");
  const w=innerWidth,h=innerHeight,d=Math.min(2,devicePixelRatio,1500/Math.max(w,h));
  still.width=canvas.width=Math.round(w*d);still.height=canvas.height=Math.round(h*d);
  const b=still.getContext("2d"),reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
  b.scale(d,d);b.fillStyle="#050916";b.fillRect(0,0,w,h);
  if(title){
    const light=b.createRadialGradient(w/2,h/2,0,w/2,h/2,w*.79);
    light.addColorStop(0,"#183951");light.addColorStop(1,"#01040b");b.fillStyle=light;b.fillRect(0,0,w,h);
    const size=Math.min(w*.94,h*1.64);
    b.drawImage($("logo"),(w-size)/2,h*.5-size*3/14,size,size*3/7)
  }else b.drawImage($("c"),0,0,w,h);
  const bits=[];
  if(!reduced){
    const panel=impact.fracture(W*.51,H*.49,3,Math.hypot(W,H)*.78,true);
    b.drawImage(panel.surf,0,0,w,h);
    for(const q of panel.fragments){
      const points=q.p.map(([x,y])=>[x*w/W,y*h/H]);
      const xs=points.map(a=>a[0]),ys=points.map(a=>a[1]);
      const l=Math.max(0,Math.min(...xs)),top=Math.max(0,Math.min(...ys));
      const width=Math.min(w,Math.max(...xs))-l,height=Math.min(h,Math.max(...ys))-top;
      if(width<=0||height<=0)continue;
      const path=new Path2D();for(const p of points)path.lineTo(...p);path.closePath();
      bits.push({path,x:q.x*w/W,y:q.y*h/H,l,top,width,height,vx:q.vx*w/W,vy:q.vy*h/H,spin:q.w,wait:Math.random()*.1+Math.min(.08,Math.hypot(q.x-W/2,q.y-H/2)*.00018)})
    }
  }
  let struck=false,frame=0,shown=0,broken=false;
  function assemble(time){
    const progress=Math.min(1,Math.max(0,(time-.13)/.87));
    const ease=1-(1-progress)**2,zoom=3.95-2.95*ease;
    const scale=Math.min(w*.94,h*1.64)/700*zoom;
    c.save();c.fillStyle="#010510";c.fillRect(0,0,w,h);
    const halo=c.createRadialGradient(w/2,h/2,0,w/2,h/2,.77*w);
    halo.addColorStop(0,"#193957");halo.addColorStop(1,"#020712");c.fillStyle=halo;c.fillRect(0,0,w,h);
    c.translate(w/2,h/2);c.scale(scale,scale);c.translate(-108-242*ease,-150);
    c.translate(5,35);c.rotate(-.064);
    brand.tiles.forEach((tile,i)=>{
      const age=time-[0,.25,.405,.55,.70,.845][i];if(age<0)return;
      if(shown<=i){
        shown=i+1;
        if(ac?.state==="running"){osc("sine",184-i*9,51,.21,i?.38:.69);nz("lowpass",1600,120,.8,.096,.22)}
      }
      const k=[1.1,.89,.94,1.12,.77,1.12][i];
      c.save();c.translate([58,159,257,367,460,560][i]+52*k,72+60*k);
      const bump=1+.58*Math.max(0,1-age/.12)**2;c.scale(bump,bump);
      c.drawImage(tile,-100*k,-102*k,200*k,204*k);c.restore()
    });c.restore()
  }
  const hit=()=>{if(struck)return;struck=true;if(title&&ac?.state==="running")mix.play("edge",.87,1.22)};
  function dismiss(){
    cancelAnimationFrame(frame);canvas.hidden=true;canvas.width=canvas.height=1;
    canvas.onpointerdown=null;canvas.style.pointerEvents=""
  }
  const start=performance.now(),impactTime=title?(reduced?.38:1.43):0;
  canvas.hidden=false;canvas.style.pointerEvents=title?"auto":"none";
  canvas.onpointerdown=e=>{e.preventDefault();audio();if(reduced)dismiss()};
  function draw(now){
    const time=(now-start)/1000,t=time-impactTime;
    if(t>(reduced?.19:.85)||document.hidden||(!title&&state==="menu")){dismiss();return}
    c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);
    if(t>=-.15)hit();
    if(title&&t>=0&&!broken){
      broken=true;
      if(ac?.state==="running"){brokenGlassSound();mix.play("shatter",.61,.52,.235);osc("sine",107,35,.47,.53)}
    }
    if(title&&!reduced&&t<0){
      assemble(time);
      if(t>-.32&&t<-.15){c.save();c.globalCompositeOperation="lighter";c.globalAlpha=.68*Math.sin(Math.PI*(t+.32)/.17);c.drawImage(canvas,0,0,w,h);c.restore()}
      if(ac?.state!=="running"&&!mute){c.fillStyle="#ffebbc";c.font="bold 14px sans-serif";c.textAlign="center";c.fillText("タップで音をオン",w/2,h*.83)}
      if(t<-.15){frame=requestAnimationFrame(draw);return}
    }
    if(title&&!reduced&&t<0){ /* full lettering under the blade */ }else if(t<0||reduced){
      c.save();if(reduced&&t>0)c.globalAlpha=Math.max(0,1-t/.19);
      c.drawImage(still,0,0,w,h);c.restore()
    }else{
      for(const q of bits){
        const u=Math.max(0,t-q.wait-.065),y=q.vy*u+h*3.45*u*u;
        if(q.top+y>h+q.height)continue;
        c.save();c.translate(q.x+q.vx*u,q.y+y);c.rotate(q.spin*u);c.scale(Math.cos(u*q.spin*1.7),1);c.translate(-q.x,-q.y);
        c.clip(q.path);c.drawImage(still,q.l*d,q.top*d,q.width*d,q.height*d,q.l,q.top,q.width,q.height);
        c.strokeStyle="rgba(190,230,255,"+Math.max(.11,.36-1.2*t)+")";c.lineWidth=.85;c.stroke(q.path);c.restore()
      }
    }
    if(title&&t>-.15&&t<.1){
      c.save();c.beginPath();c.moveTo(0,h*.5+w*.104);c.lineTo(w*Math.min(1,(t+.15)/.13),h*.5+w*.104-w*.208*Math.min(1,(t+.15)/.13));
      c.strokeStyle="white";c.shadowColor="#2ecaff";c.shadowBlur=12;c.lineWidth=3;c.stroke();c.restore()
    }
    frame=requestAnimationFrame(draw)
  }
  draw(start)
}
