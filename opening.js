"use strict";
function setupHome() {
  document.body.classList.remove("opening");
  const menu = $("menu"),
    m = $("modes"),
    box = $("readyMode");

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
  box.onclose=()=>{if($("wipe").hidden)gear.settle()};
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
    $("begin").textContent="ズバる";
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
  pathA.mount();infinite157.home();homeTools();daily.init();arcadeMusic.home();
  $("m0").onclick=()=>arcade.choose("normal",i=>window.modeReady(i?"hard":"normal","斬り放題 ・ "+arcade.name,i?"白い光を斬る。ドクロは避ける":"光が消えるまで斬る"));
  prime.onclick = () =>arcade.choose("dash",()=>{
    box.querySelector("h2").textContent="疾走斬り ・ "+arcade.name;
    box.querySelector("p").textContent="ぶつかる前に斬れ。";
    $("chooseGear").hidden=false;
    $("begin").onclick=()=>{box.close();go(() => {
      catalog.sessionDash(gear.id,gear.all);
      try {
        previewSession.setItem("dashGo", "yes");
        previewSession.setItem("dashMuted", mute?"yes":"no");
      } catch {}
      location.href = friendTest.url("./dash.html"+(ledger.dev?"?dev=1":""));
    })};box.showModal()});
}

// Snapshot once. Use the same radial fracture and glass sound as the last missed object.
function shatterScreen(title){
  const canvas=$("intro"),c=canvas.getContext("2d"),still=document.createElement("canvas");
  const w=innerWidth,h=parseFloat(document.documentElement.style.getPropertyValue('--pageH'))||innerHeight,d=Math.min(2,devicePixelRatio,1500/Math.max(w,h));
  still.width=canvas.width=Math.round(w*d);still.height=canvas.height=Math.round(h*d);
  const b=still.getContext("2d"),reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
  b.scale(d,d);b.fillStyle="#050916";b.fillRect(0,0,w,h);
  if(title){
    const light=b.createRadialGradient(w/2,h/2,0,w/2,h/2,w*.79);
    light.addColorStop(0,"#183951");light.addColorStop(1,"#01040b");b.fillStyle=light;b.fillRect(0,0,w,h);
    const size=Math.min(w*.94,h*1.15);
    b.drawImage(brand.movie,(w-size)/2,h*.5-size*488/1278,size,size*976/1278)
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
    const u=Math.min(1,Math.max(0,(time-.12)/.79)),ease=1-(1-u)**2;
    const size=Math.min(w*.94,h*1.15);
    c.save();
    const halo=c.createRadialGradient(w/2,h/2,0,w/2,h/2,w*.79);
    halo.addColorStop(0,"#183951");halo.addColorStop(1,"#01040b");c.fillStyle=halo;c.fillRect(0,0,w,h);
    const timing=[0,.30,.56,1.36],count=timing.filter(t=>t<=time).length;
    if(count>shown){
       shown=count;
       if(ac?.state==="running"){
         arcadeMusic.duck();if(count===4){osc('sine',158,48,.5,.79);nz('lowpass',980,150,.8,.29,.47)}osc("sine",255-count*14,62,.185,count===1||count===4?.78:.57);
         osc("triangle",430-count*23,115,.12,.27);nz("bandpass",2950,330,1,.11,.41)
       }
    }
    const land=Math.min(1,Math.max(0,(time-1.36)/.21)),settle=1-(1-land)**3;
    const zoom=1+1.15*(1-ease)+(time<1.36?.23:-.15*(1-settle));
    c.translate(w/2,h/2);c.scale(size*zoom/1278,size*zoom/1278);
    c.translate(-385-218*ease-36*settle,time<1.36?-238:-488);
    if(time>impactTime-.17)c.drawImage(brand.movie,0,0);
    else brand.lettering(c,count,time-(timing[count-1]||0));
    c.restore()
  }
  const hit=()=>{if(struck)return;struck=true;if(title&&ac?.state==="running"){arcadeMusic.duck();mix.play("edge",.94,1.38);nz("bandpass",6800,510,.95,.19,.58);osc("triangle",1060,160,.13,.24)}};
  function dismiss(){
    cancelAnimationFrame(frame);canvas.hidden=true;canvas.width=canvas.height=1;
    if(title){canvas.onpointerup=canvas.ontouchend=canvas.onclick=null;daily.after();arcadeMusic.wake()}canvas.onpointerdown=null;canvas.style.pointerEvents=""
  }
  let elapsed=0,prevFrame=0;
  const start=performance.now(),impactTime=title?(reduced?.55:2.56):0;
  canvas.hidden=false;canvas.style.pointerEvents=title?"auto":"none";
  let touched=false;
  if(title){
    canvas.onpointerdown=()=>{touched=false};
    const tap=e=>{
      e.preventDefault();
      if(canvas.hidden||touched)return;
      touched=true;
      if(daily.touch())dismiss()
    };
    canvas.onpointerup=canvas.ontouchend=canvas.onclick=tap;
  }
  function draw(now){
    // Heavy first-frame work must never bunch several title hits into one frame.
    if(prevFrame)elapsed+=Math.min(.065,(now-prevFrame)/1000);
    prevFrame=now;
    const time=title?elapsed:(now-start)/1000,t=time-impactTime;
    if(t>(reduced?.19:.85)||document.hidden||(!title&&state==="menu")){dismiss();return}
    c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);
    if(t>=-.27)hit();
    if(title&&t>=0&&!broken){
      broken=true;
      if(ac?.state==="running"){brokenGlassSound();mix.play("shatter",.61,.31,.235);osc("sine",107,35,.47,.53)}
    }
    if(title&&!reduced&&t<0){
      assemble(time);
      if(t>-.44&&t<-.27){c.save();c.globalCompositeOperation="lighter";c.globalAlpha=.68*Math.sin(Math.PI*(t+.44)/.17);c.drawImage(canvas,0,0,w,h);c.restore()}
      if(t<-.27){frame=requestAnimationFrame(draw);return}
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
    if(title&&t>-.27&&t<.1){
      const p=Math.min(1,(t+.27)/.14),x=w*p,y=h*.5+w*(.05-.1*p);
      c.save();c.globalAlpha=Math.min(1,(.10-t)/.2);
      c.beginPath();c.moveTo(0,h*.5+w*.05);c.lineTo(x,y);
      c.strokeStyle="white";c.shadowColor="#8ec6ff";c.shadowBlur=12;c.lineWidth=2;c.stroke();
      c.translate(x,y);c.rotate(-.10);c.fillStyle="#fff";c.beginPath();c.moveTo(-58,0);c.lineTo(-2,-2);c.lineTo(0,-21);c.lineTo(2,-2);c.lineTo(58,0);c.lineTo(2,2);c.lineTo(0,21);c.lineTo(-2,2);c.fill();c.restore()
    }
    frame=requestAnimationFrame(draw)
  }
  draw(start)
}

function homeTools(){
  const top=document.createElement("header");
  top.id="homeTop";
  $("menu").prepend(top);
  top.append($("identity"),$("feelSettings"));
  const sync=()=>{
    const state=document.createElement("span");state.textContent=mute?"切":"入";$("homeAudio").replaceChildren("音",state);
    $("homeAudio").setAttribute("aria-checked",String(!mute))
  };
  $("homeAudio").onclick=()=>{$("snd").click();if(mute)blades.stop()};
  new MutationObserver(sync).observe($("snd"),{childList:true,characterData:true,subtree:true});
  sync();
  const symbols={
    mr:["順位","M7 3h10v5a5 5 0 0 1-10 0z M7 5H3v1q0 5 5 5m9-6h4v1q0 5-5 5M12 13v5m-4 2h8"],
    share:["共有","M12 15V2m-5 5 5-5 5 5M6 10H4v11h16V10h-2"],
    shop96:["ショップ","M4 11v10h16V11M2 9l3-6h14l3 6q-2 5-5 1-2 4-5 0-2 4-5 0-3 4-5-1ZM10 21v-6h4v6"]
  };
  for(const [id,[name,d]] of Object.entries(symbols)){
    $(id).innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+d+'"/></svg>'+name
  }
  const gearIcon='<svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="12" r="7.7"/><circle cx="12" cy="12" r="3.1"/>'+Array.from({length:8},(_,i)=>'<path transform="rotate('+i*45+' 12 12)" stroke-width="3" d="M12 2v1.8"/>').join("")+'</svg>';
  for(const id of ["feelSettings","matSound"]){
    $(id).innerHTML=gearIcon;
    $(id).setAttribute("aria-label","設定");
    $(id).setAttribute("title","設定")
  }
  $("journey").setAttribute("aria-description","ミッション")
}
