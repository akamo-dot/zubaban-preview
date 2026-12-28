"use strict";
window.matGame = (() => {
  const storage = {
    get(k) {
      try {
        return previewLocal.getItem("kirihodai-" + k);
      } catch {}
    },
    set(k, v) {
      try {
        previewLocal.setItem("kirihodai-" + k, v);
      } catch {}
    },
  };
  let listY=0,selectedId,down;
  let targets,
    scene,
    controller,
    blade,
    ken = false,
    epoch = 0;
  const factories = { suite:makeSuite, board:(...args)=>uprightProduce(...args), assembly: makeDesk, cylinder: makeStraw };
  function settings() {
    $("blade").textContent = "武器　"+blade.name;
    $("blade").setAttribute("aria-label", blade.name + "。武器を持ち替える");
    $("blade").dataset.effect = blade.effect;
    if(blade.id==="shuriken")ken=false;
    $("ken").disabled = blade.id==="shuriken"||!pathA.allowed(5);
    $("ken").title = "";
    $("ken").textContent =
       "剣豪 " + (ken ? "入" : "切");
    $("ken").setAttribute("aria-pressed", ken);
    $("matSound").textContent = mute ? "音 なし" : "音 あり";
  }
  function close() {
    guide129.hide();
    if(scene)gear.settle();
    down=null;playStats.pause(false);
    ledger.leave();playStats.finish();
    if(scene)blades.beamOff();
    mix.enter("practice");
    feedback.emit("reset");
    epoch++;
    controller?.abort();mix.flush();
    scene?.cancel();
    scene = null;
    startSwings();
    blades.stop();
    $("arena").hidden = true;trialRoom=false;
  }
  function retry(action){
    const b=document.createElement("button");
    b.type="button";b.textContent="もう一度読み込む";
    b.onclick=()=>{b.disabled=true;action()};
    $("picker").hidden=false;$("choiceStatus").replaceChildren(b)
  }
  async function reload(){
    const version=++epoch;
    $("choiceStatus").textContent="準備中…";
    await gear.loadStages();
    if(version!==epoch||$("practice").hidden)return;
    targets=gear.targets;select();

  }
  function select() {
    close();
    ken=ken&&pathA.allowed(5);
    $("tune").open = false;
    $("picker").append($("tune"));
    $("picker").hidden = false;
    pathA.update();
    $("choiceStatus").textContent = "斬る物を選ぶ";
    blade = gear.practiceItem;
    $("stageBlade").textContent = "武器　" + blade.name + "　›";

    const order = ["kyuri","root","maki","desk","suite_tv","suite_pantry","suite_museum","suite_balloon"];
    const priority=o=>order.includes(o.id)?order.indexOf(o.id):10;
    if(!targets.length){$("cards").replaceChildren();return retry(()=>reload())}
    gear.stages(
      targets.filter(o=>catalog.public(o.id)).sort(
        (a, b) =>
          priority(a)-priority(b)||Number(a.type==='suite')-Number(b.type==='suite')||a.level-b.level,
      ),
      pick,
    );
    const rack=$("stageRack");rack.scrollTop=listY;
    const tile=rack.querySelector('[data-id="'+selectedId+'"]');
    if(tile){const a=tile.getBoundingClientRect(),r=rack.getBoundingClientRect();rack.scrollTop+=Math.max(0,a.bottom-r.bottom)+Math.min(0,a.top-r.top)}
  }
  function pick(t){
    if(!["desk","maki"].includes(t.id)||gear.practiceItem.id!=="kitchen"||!gear.available({id:"katana"}))return open(t);
    const d=document.createElement("dialog");d.className="path129";
    const go=document.createElement("button"),back=document.createElement("button");
    go.textContent="日本刀に持ち替える";back.textContent="戻る";
    d.append(go,back);document.body.append(d);d.onclose=()=>d.remove();
    back.onclick=()=>d.close();go.onclick=()=>{d.close();gear.equip("katana");open(t)};d.showModal()
  }
  async function open(t) {
    if (!t||!gear.available(t)) return;
    listY=$("stageRack").scrollTop;selectedId=t.id;
    blade = gear.practiceItem;
    audio();
    blades.loadSnd();
    const id = ++epoch;
    $("picker").hidden=false;
    $("choiceStatus").textContent = "準備中…";
    try {
      let images = {};
      if (t.type === "cylinder") {
        await ensurePhoto(t.id);
        images = photos.get(t.id).images;
      } else
        await Promise.all(
          [t.background, ...(t.extra || []), ...t.parts.flatMap((o) => [o.in, o.out, o.off])]
            .filter(Boolean)
            .map(async (f) => (images[f] = await readPhoto(f))),
        );
      if (id !== epoch || !gear.available(t)) return;
      controller = new AbortController();
      $("arena").hidden = false;
      subject = t.name;
      $("picker").hidden = true;
      $("new").textContent = t.id==="suite_balloon"?"もう一回":"新しくする";
      $("mat").setAttribute("aria-label", t.name + "をなぞって斬る");
      settings();

      const host = {

        signal: controller.signal,
        effect: blade.effect,
        noteSwing,
        release(){pathA.release(t.id)},
        startSwings,
        beginSwing() {
          direction = null;
        },
        ken,
      };
      mix.enter("practice",t.id);if(blade.effect!=="beam")mix.start("kamae");
      const base=factories[t.type](t,images,host);
      scene=t.type==="board"||t.type==="suite"?base:trainScene(base,host,t.id);
      pathA.update();
      scene.render();
      if(catalog.item(t.id)&&!gear.all&&!catalog.activate(t.id))throw Error("ticket");
      if(catalog.item(blade.id)&&!gear.all&&!catalog.activate(blade.id))throw Error("ticket");
      if(mix.old)arrivalSound(1.2);
      storage.set("target", t.id);
      trialRoom=catalog.can(t.id);currentTarget=t.name;beginPractice();guide129.start(["shuriken","odachi"].includes(blade.id)?blade.id:ken?"ken":"practice");
    } catch (e) {
      if (id === epoch) {
        close();
        $("picker").hidden = false;
        retry(()=>open(t));
      }
      console.warn("試し斬りの読み込み失敗",e);
    }
  }
  let currentTarget,trialRoom=false;
  function beginPractice(){odachi.clear();if(blade.id==='odachi')odachi.prepare();ledger.begin("practice",blade.name,currentTarget);playStats.begin("practice",blade.name,currentTarget,ken)}
  $("armory").addEventListener("close",()=>playStats.pause(false));
  $("suiteFinish").onclick=()=>scene?.finish?.();
  $("suiteRetry").onclick=()=>$("new").click();
  $("suiteList").onclick=select;
  $("suiteNext").onclick=()=>{
    const rooms=targets.filter(o=>o.type==="suite"&&gear.available(o));
    if(!rooms.length)return select();
    const next=rooms[(rooms.findIndex(o=>o.id===scene.state.id)+1)%rooms.length];
    close();open(next);
  };

  function back(){
    if(!scene)return;
    if((trialRoom||catalog.can(blade.id)||catalog.can("shuriken")||catalog.can("odachi")||catalog.can("claw")||catalog.can("beam"))&&$("suiteEnd").hidden&&!confirm("戻ると、お試しは終わります"))return;
    select()
  }
  // Wait for the native click before replacing the scene. Switching on pointerup
  // lets the synthetic touch click land on the Home button directly underneath.
  const exit=$("leave");let landed=false;
  exit.onpointerdown=e=>{landed=false;if(e.isPrimary&&e.button===0)down=e.pointerId};
  exit.onpointercancel=()=>down=null;
  exit.onpointerup=e=>{
    const match=e.pointerId===down;down=null;
    landed=match&&document.elementFromPoint(e.clientX,e.clientY)===exit
  };
  exit.onclick=e=>{if(landed||e.detail===0){landed=false;back()}};

  $("practiceHome").onclick = $("titleBack").onclick = () => {
    close();gear.settle();
    $("tune").open = false;
    document.body.append($("tune"));
    $("practice").hidden = true;
    $("unlock").hidden=true;
    toMenu();
    $("snd").hidden = false;
    $("snd").textContent = mute ? "音 なし" : "音 あり";
  };
  $("new").onclick = () => {
    if(!scene)return;
    if(catalog.can(blade.id)||trialRoom||catalog.can("shuriken")||catalog.can("odachi")||catalog.can("claw")||catalog.can("beam"))return back();
    audio();blades.stop();mix.flush();mix.setPhase("");feedback.emit("reset");
    beginPractice();
    odachi.clear();
    if(scene.finish){scene.reset();scene.render();return}
    scene.reset();
    arrivalSound(1.2);
    scene.render();
  };
  $("ken").onclick = () => {
    if (blade.id==="shuriken"||scene.locked||!pathA.allowed(5)) return;
    ken = !ken;if(ken)guide129.start("ken");
    scene.ken(ken);playStats.config(blade.name,ken);
    settings();
  };
  $("stageBlade").onclick = () =>
    gear.choose((b) => {
      blade = b;
      $("stageBlade").textContent = "武器　" + b.name + "　›";
    });
  $("blade").onclick = () => {
    if (scene.locked) return;
    playStats.pause(true);
    gear.choose((b) => {
      blade = b;
      if(catalog.item(b.id)&&!gear.all&&!catalog.activate(b.id))return;
      odachi.clear();if(b.id==="shuriken"){ken=false;scene.ken(false)}scene.switchBlade(b.effect);if(["shuriken","odachi"].includes(b.id))guide129.start(b.id);playStats.config(blade.name,ken);
      settings();
    },false,blade);
  };

  $("matSound").onclick = () => {
    audio();
    mute = !mute;try{previewLocal.setItem("mute102",String(mute))}catch{}
    if (master) master.gain.value = mute ? 0 : 0.9;
    if (mute) blades.stop();
    settings();
  };
  addEventListener("resize", () => scene?.resize());
  if (window.ResizeObserver)
    new ResizeObserver(() => scene?.resize()).observe($("mat"));
  addEventListener("blur", () => {
    scene?.interrupt();
    blades.stop();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      scene?.interrupt();
      blades.stop();
    }
  });
  let subject = "",
    swings = 0,
    direction;
  function startSwings() {
    swings = 0;
    direction = null;
    $("read").removeAttribute("data-result");
  }
  function noteSwing(a, b) {
    if(shuriken.current){
      if(shuriken.current.practiceCounted)return;
      shuriken.current.practiceCounted=true;direction=null
    }
    if(blade.id==="odachi"&&!ken&&odachi.current){
      if(odachi.current.practiceCounted)return;
      odachi.current.practiceCounted=true;direction=null;
    }
    const delta = a && [b[0] - a[0], b[1] - a[1]];
    if (
      !delta ||
      !direction ||
      delta[0] * direction[0] + delta[1] * direction[1] <= 0
    ) {
      ledger.next();ledger.cut();ledger.checkpoint(blade.id);playStats.cut();
      const event=currentTarget==="きゅうり"?"kyuri":currentTarget==="大根"?"root":currentTarget==="巻藁"&&blade.id==="katana"?"katana":"practice";
      pathA.record(event);
      if (!swings++) $("read").dataset.result = subject + "を、ズバった。";
    }
    direction = delta;
  }
  return {
    get swings() {
      return swings;
    },
    get subject() {
      return subject;
    },
    async direct(id,weapon,useKen=false){
      if(!gear.targets.length){
        await this.enter();
        const version=++epoch;
        $("choiceStatus").textContent="準備中…";
        const ok=await gear.loadStages();
        if(epoch!==version||!this.active)return;
        if(!ok)return retry(()=>this.direct(id,weapon,useKen));
        targets=gear.targets;select()
      }
      const item=gear.targets.find(o=>o.id===id);
      if(!item||!gear.available(item))return;
      if(!this.active)await this.enter();else close();
      gear.equip(weapon);ken=useKen&&pathA.allowed(5);
      await open(item)
    },
    async enter() {
      arcadeMusic.play("practice");
      ken=ken&&pathA.allowed(5);
      blades.loadSnd();
      targets = gear.targets;
      blade = gear.practiceItem;
      $("menu").hidden = $("snd").hidden = $("bg").hidden = true;
      $("practice").hidden = false;
      select();
    },
    refresh() {
      if (this.active) select();
    },
    get active() {
      return !$("practice").hidden;
    },
    frame(dt) {
      if (scene && !this.stop) {
        scene.step(dt);
        if(!scene.locked&&mix.phase)mix.setPhase("");
        scene.render();
      }
    },
    get count() {
      return scene?.state.count || 0;
    },
    get scene() {
      return scene;
    },
  };
})();

// Match the straw release before gravity takes over.
function practiceFall(t){return clamp(.16+(t-.55)*1.5,.16,1)}

// Coordinates are logical board pixels or 1024-wide room photo pixels.
function practiceLight(g,unit=1,room){
 let dim=0,rays=[],smoke=[];
 function backdrop(){
   if(room)room.style.boxShadow=dim>.005?"inset 0 0 0 100vmax rgba(4,3,10,"+dim+")":""
 }
 function reset(){dim=0;rays=[];smoke=[];backdrop()}
 function mark(a,b,beam,clips){rays.push({a,b,beam,clips,t:0})}
 function burn(a,b){
   for(let i=0;i<5;i++){
     const f=(i+Math.random())/5;
     smoke.push({x:a[0]+(b[0]-a[0])*f,y:a[1]+(b[1]-a[1])*f,t:-i*.05,v:rnd(-14,14)})
   }
   if(smoke.length>54)smoke.splice(0,smoke.length-54)
 }
 function step(dt,frozen){
   const old=dim;dim+=((frozen?.46:0)-dim)*Math.min(1,dt*(frozen?22:7));
   if(Math.abs(old-dim)>.001||old>.005&&dim<=.005)backdrop();
   for(const r of rays)r.t+=dt;
   if(!frozen){
     rays=[];
     smoke=smoke.filter(p=>(p.t+=dt)<1.1)
   }
 }
 function paint(){
   g.save();
   for(const {x,y,t,v} of smoke){
     if(t<0)continue;
     const px=x+unit*(v*t+4*Math.sin(t*7)),py=y-unit*69*t,r=unit*(4+t*19);
     const fog=g.createRadialGradient(px,py,0,px,py,r);
     fog.addColorStop(0,"#e7e0d5");fog.addColorStop(1,"#bbc3c900");
     g.globalAlpha=.35*(1-t/1.1);g.fillStyle=fog;g.fillRect(px-r,py-r,r*2,r*2)
   }
   g.restore();
   if(dim>.005){
     g.save();g.setTransform(1,0,0,1,0,0);g.fillStyle="rgba(4,3,10,"+dim+")";
     g.fillRect(0,0,g.canvas.width,g.canvas.height);g.restore()
   }
   g.save();g.globalCompositeOperation="lighter";g.lineCap="butt";
   for(const {a,b,t,beam,clips} of rays){
     g.save();
     if(clips)for(const path of clips)g.clip(path);
     g.beginPath();g.moveTo(...a);g.lineTo(...b);
     for(const [w,c,alpha] of [[16,beam?"#ff3708":"#3f8cff",.14],[8,beam?"#ff6a1a":pathA.light,.32],[3.5,beam?"#ffb05a":"#cfe8ff",.76],[1.4,"white",1]]){
       g.globalAlpha=alpha;g.strokeStyle=c;g.lineWidth=w*unit;g.stroke()
     }
     const f=t/.18;
     if(f<1){
       const x=a[0]+(b[0]-a[0])*f,y=a[1]+(b[1]-a[1])*f,r=17*unit;
       const glow=g.createRadialGradient(x,y,0,x,y,r);
       glow.addColorStop(0,"white");glow.addColorStop(1,beam?"#ff540000":"#4b9eff00");
       g.fillStyle=glow;g.fillRect(x-r,y-r,r*2,r*2)
     }
     g.restore()
   }
   g.restore()
 }
 return {reset,mark,burn,step,paint}
}

function practiceStroke(g,points,id,mark){
 if(id!=="kitchen"&&id!=="katana")return false;
 const long=id==="katana",life=long?.2:.08;
 g.save();g.lineCap=g.lineJoin="round";
 let path=points.filter(p=>p.l>.2-life),strength=1;
 if(mark&&mark.t<life){
   let {x0,y0,x1,y1}=mark;
   let f=long?.5:Math.min(.5,36/(hyp(x1-x0,y1-y0)||1));
   path=[-f,f].map(t=>({x:(x0+x1)/2+t*(x1-x0),y:(y0+y1)/2+t*(y1-y0)}));
   strength=1-mark.t/life
 }else if(path.length)strength=(path.at(-1).l-.2+life)/life;
 if(path.length>1){
   g.beginPath();let left=long?800:68;
   for(let i=path.length-1;i>0&&left>0;i--){
     const a=path[i],b=path[i-1],d=hyp(a.x-b.x,a.y-b.y)||1,f=Math.min(1,left/d);
     if(i===path.length-1)g.moveTo(a.x,a.y);
     g.lineTo(a.x+(b.x-a.x)*f,a.y+(b.y-a.y)*f);left-=d
   }
   for(const [w,c] of long?[[13,"#529aff39"],[5,"#9cdcff99"],[1.65,"white"]]:[[9,"#56250655"],[6,"#ffc66d"],[3.4,"#fffbe7"]]){
     g.globalAlpha=strength;g.strokeStyle=c;g.lineWidth=w;g.stroke()
   }
 }
 g.restore();return true
}
let lastPracticeHit=-1;
function practiceHit(id,material){
 if(id!=="kitchen"&&id!=="katana")return false;
 if(mute||!ac||ac.currentTime>=lastPracticeHit&&ac.currentTime-lastPracticeHit<.034)return true;
 lastPracticeHit=ac.currentTime;
 if(id==="kitchen"){
   nz("bandpass",material==="wet"?3300:1760,580,1,.062,.75);
   osc("triangle",282,88,.078,.46,.012);
   nz("bandpass",650,210,2,.064,.78,.013)
 }else{
   // v90 edge, at the blade contact. Keep transient and body on the same clock.
   if(!mix.play("edge",1,.73,0,true))nz("bandpass",4800,710,1,.13,.62);
   osc("sine",164,101,.139,.32);
   osc("triangle",712,328,.105,.13);
   const wet=["wet","crisp","soft","fruit","melon"].includes(material);
   const hard=["device","metal","speaker","panel","glass","screen","pc","bell"].includes(material);
   nz("bandpass",wet?1950:hard?3450:1120,wet?320:hard?1280:425,1.4,.118,.25,.008);
   if(wet)nz("lowpass",1250,220,1,.103,.2,.024);
   if(hard)osc("sine",1320,1130,.13,.067,.009)
 }
 return true
}
