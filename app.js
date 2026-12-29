"use strict";
$("snd").textContent=mute?"音 なし":"音 あり";
function size() {
  const box = cv.getBoundingClientRect();
  if (!box.width || !box.height) return;
  if (
    box.width === vw &&
    box.height === vh &&
    dpr === Math.min(2, devicePixelRatio || 1)
  )
    return;
  vw = box.width;
  vh = box.height;
  dpr = Math.min(2, devicePixelRatio || 1);
  cv.width = vw * dpr;
  cv.height = vh * dpr;
  S = Math.min(1.6, vw / 390, vh / 700);
  W = vw / S;
  H = vh / S;
  GY = H - Math.min(100, vh * 0.18) / S;

  paintBg();
  // Resizing the backing store clears the previous frame before the next RAF.
  if(!document.body.classList.contains("opening")&&(state==="play"||state==="giant"))render();
}
addEventListener("resize", () => {
  size();
});
function syncView() {
  size();
}
if (window.ResizeObserver) new ResizeObserver(syncView).observe(cv);
window.visualViewport?.addEventListener("resize", syncView);
addEventListener("pageshow", syncView);
$("snd").onclick = () => {
  audio();
  mute = !mute;try{previewLocal.setItem("mute102",String(mute))}catch{}
  $("snd").textContent = mute ? "音 なし" : "音 あり";
  if (master) master.gain.value = mute ? 0 : 0.9;
};
$("bg").onclick = () => {
  audio();
  bgi = (bgi + 1) % BGS.length;
  try {
    previewLocal.setItem("kirihodai-v1-bg", bgi);
  } catch {}
  paintBg();
};
$("em").onclick = toMenu;
try {
  if (previewLocal.getItem("kirihodai-hint")) $("hint").textContent = "";
} catch {}
let starting = false;
async function launch(k,target="") {
  odachi.clear();
  if (starting) return;
  audio();
  blades.loadSnd();
  mix.enter(k);if(k!=="setsuna")mix.start("draw");
  if(k==="sen")preparePlate();
  if(k==="spot"){
    registerTrials();
    trialChoice=pickTrial(lastTarget);
    for(const id of trialPool)ensurePhoto(id).catch(()=>{});
  }
  const needed = {
    hard: ["bomb"],
    setsuna: ["maki"],
    sen: ["cabbage"],
    spot: [trialChoice],

  };
  const missing = (needed[k] || []).filter((id) => !photos.has(id));
  if (missing.length || k==="point" || k==="normal") {
    starting = true;
    $("hint").textContent = "読み込み中…";
    try {
      if(k==="point"||k==="normal")await actions.prepare(k);
      await Promise.all(missing.map(ensurePhoto));
    } catch {
      $("hint").textContent = "もう一度お試しください";
      return;
    } finally {
      starting = false;
    }
  }
  size();
  start(k);pathA.play(k);
  $("hint").textContent = "";
  try {
    previewLocal.setItem("kirihodai-hint", "1");
  } catch {}
}
$("senAgain").onclick = () => {
  if (state === "trial" && mode === "sen" && X?.phase === "cut") launch("sen");
};
$("senFinish").onclick = () => {
  if (state === "trial" && mode === "sen" && X?.phase === "cut") {
    audio();
    say("", "");
    senEnd();
  }
};
$("again").onclick = () => launch(mode);
$("retryGear").onclick=()=>gear.choose(()=>launch(mode,lastTarget),true);
$("retryTarget").onclick=switchTrial;
$("targetClose").onclick=()=>$("targetDialog").close();
let installEvent;
const installed = () => {
  $("install").hidden =
    navigator.standalone || matchMedia("(display-mode: standalone)").matches;
};
installed();
addEventListener("appinstalled", () => {
  $("install").hidden = true;
});
addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  installEvent = e;
});
$("install").onclick = () => {
  if (installEvent) {
    installEvent.prompt();
    installEvent = null;
    return;
  }
  const android = /Android/i.test(navigator.userAgent);
  $("safari").textContent = android
    ? "Chromeで開いてください。"
    : "アプリ内で見ている場合は、先にSafariで開いてください。";
  $("steps").replaceChildren();
  [
    android ? "メニューを開く" : "Safariの「共有」をタップ",
    android
      ? "「ホーム画面に追加」を選択"
      : "「ホーム画面に追加」を選び、名前を「ズバババーン」にして追加",
  ].forEach((v, i) => {
    const p = document.createElement("p");
    p.append($(i ? "install" : "share").firstElementChild.cloneNode(true), v);
    $("steps").append(p);
  });
  $("help").showModal();
};
let toastTimer;
async function share() {
  brand.finish();
  const url = new URL("./", location.href).href,
    { r, text } = brand.message();
  const data = { url, title: brand.name, text };
  if (navigator.canShare) {
    try {
      const bytes = atob(brand.card(r).toDataURL().split(",")[1]);
      const files = [
        new File(
          [Uint8Array.from(bytes, (x) => x.charCodeAt(0))],
          "zubaban.png",
          { type: "image/png" },
        ),
      ];
      if (navigator.canShare({ ...data, files })) data.files = files;
    } catch {}
  }
  if (navigator.share)
    try {
      await navigator.share(data);
      return;
    } catch (e) {
      if (e.name === "AbortError") return;
      if (data.files)
        try {
          delete data.files;
          await navigator.share(data);
          return;
        } catch (err) {
          if (err.name === "AbortError") return;
        }
    }
  const copy = [brand.name, text, url].join("\n");
  try {
    await navigator.clipboard.writeText(copy);
    $("toast").hidden = false;
    $("toast").textContent = "共有文とURLをコピーしました";
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => ($("toast").hidden = true), 1800);
  } catch {
    prompt("コピー", copy);
  }
}
$("share").onclick = $("matShare").onclick = $("send").onclick = share;
async function boot() {
  const [feel] = await Promise.all([
    fetch("./feel.json").then((r) => r.json()),
    loadPhotos(),
    gear.init(),
  ]);
  Object.assign(F, feel);

  size();
  toMenu();
  if (ledger.dev) {
    const panel = $("tune");
    panel.hidden = false;
    for (const key of Object.keys(F)) {
      const label = document.createElement("label"),
        input = document.createElement("input");
      input.type = "number";
      input.value = F[key];
      input.step = "any";
      input.min = 0;
      input.onchange = () => {
        if (input.valueAsNumber > 0) F[key] = input.valueAsNumber;
        input.value = F[key];
      };
      label.append(key, input);
      panel.append(label);
    }
    window.dbg = {
      step,
      render,
      toss,
      giant,
      start,
      toMenu,
      finish,
      get s() {
        return {
          state,
          wreck,
          felled,
          combo,
          maxc,
          recs,
          mode,
          X,
          Z,
          ranks,
          cracks,
          shards,
          cnt,
          life,
          got,
          need,
          lv,
          n: q0.length,
          q0,
          R,
          S,
          GY,
          W,
          H,
          fx: fx.length,
          t,
        };
      },
    };
  }
  for (const b of $("modes").children) b.disabled = false;
  $("maki").disabled = false;
  $("maki").onclick = async () => {
    if (starting) return;
    starting = true;
    audio();
    const hint = $("hint");
    const prev = hint.textContent;
    try {
      await matGame.enter();
      hint.textContent = prev;
    } catch (e) {
      bootRetry(e);
    } finally {
      starting = false;
    }
  };
  await Promise.all([pathA.init(),Promise.race([brand.ready,new Promise(r=>setTimeout(r,1800))])]);
  setupHome();catalog.migrate();
  warmCatalog();
  let last = performance.now();
  function loop(n) {
    const dt = clamp((n - last) / 1000, 0, 0.04);
    last = n;
    if(guide129.waiting){render();requestAnimationFrame(loop);return}
    if ($("stop96")?.open||pathA.freeze){requestAnimationFrame(loop);return}
    if(document.body.classList.contains("opening")||state==="menu"&&!matGame.active&&!musou.active){requestAnimationFrame(loop);return}
    if (musou.active) musou.frame(n);
    else if (matGame.active) {
      if (!gear.modal) matGame.frame(dt);
    } else if (!window.dbg?.stop) {
      step(dt);
      render();
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}
boot()
  .then(() => {
    if (false)
      navigator.serviceWorker.register("./sw.js").catch(() => {});
  })
  .catch((e) => {
    $("intro").hidden=true;document.body.classList.remove("opening");$("hint").textContent = "読み込めません。再度開いてください";
    bootRetry(e);
  });

function bootRetry(error){
  console.warn("起動データ読み込み失敗",error);
  const d=document.createElement("dialog"),b=document.createElement("button");
  b.textContent="もう一度読み込む";b.onclick=()=>location.reload();
  d.append(b);document.body.append(d);d.showModal()
}

$("menu").addEventListener("scroll",()=>document.body.style.setProperty("--scroll150",-$("menu").scrollTop+"px"),{passive:true});
