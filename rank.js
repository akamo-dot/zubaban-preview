"use strict";
/* ---------- ランキング：モードごとに上位10人。端末に残す ---------- */
const MODES = [
    ["normal", "斬り放題", "光が消えるまで斬る"],
    ["hard", "ハード", "ドクロは斬るな"],
    ["setsuna", "刹那斬り", "合図で巻藁を斬る"],
    ["sen", "千枚斬り", "キャベツを薄く均一に"],
    ["spot", "指定斬り", "水色の線の間を斬る"],
    ["point", "急所斬り", "弱点を見抜いて一太刀で崩す"],
  ],
  UNIT = { shura:"斬",normal: "斬", hard: "斬", sen: "点", spot: "本", point: "点" },
  asc = (m) => m === "setsuna",
  fmt = (m, v) => (asc(m) ? (v / 1000).toFixed(3) + "秒" : v + UNIT[m]);
const divisions=["normal","hard","shura"];let ranks = {normalClaw:[],hardClaw:[],shuraClaw:[], shura:[],normal: [], hard: [], setsuna: [], sen: [], spot: [], point: [] },
  pend = null,
  tab = "normal";
try {
  const v = JSON.parse(previewLocal.getItem("kirihodai-v1-rank"));
  if(v?.point?.length&&!v.pointScored){ranks.pointLegacy=v.point;v.point=[]}
  else if(v?.pointLegacy)ranks.pointLegacy=v.pointLegacy;
  for(const k of divisions)if(Array.isArray(v?.[k+"Claw"]))ranks[k+"Claw"]=v[k+"Claw"].slice(0,10);
  if(Array.isArray(v?.shura))ranks.shura=v.shura.slice(0,10);
  for (const [k] of MODES)
    if (Array.isArray(v?.[k]))
      ranks[k] = v[k]
        .filter((q) => Number.isFinite(q?.v) && typeof q.n === "string")
        .slice(0, 10);
} catch {}
const placeOf = (m, v) =>
  ranks[m].filter((q) => (asc(m) ? q.v <= v : q.v >= v)).length + 1;
const playerKey = "kirihodai-v1-players";
const isGuest = (n) => !n || n === "名無し" || n === "プレイヤー";
let players = [];
try {
  const names = JSON.parse(previewLocal.getItem(playerKey));
  if (Array.isArray(names)) players = names;
  players.unshift(previewLocal.getItem("kirihodai-v1-name"));
} catch {}
players = [
  ...new Set(
    [
      ...players,
      ...Object.values(ranks)
        .flat()
        .map((q) => q.n),
    ]
      .filter((n) => typeof n === "string" && !isGuest(n.trim()))
      .map((n) => n.trim().slice(0, 8)),
  ),
];
function ending(v) {
  pend=null;$("owner89").hidden=true;
  guide129.result(mode,!v);
  const hadHall=infinite157.eligible();ledger.end(v,maxc);if(!hadHall&&infinite157.eligible())setTimeout(()=>{if(state==="over")infinite157.unlock()},1700);playStats.finish(true);
  const prev=ranks[mode]?.[0]?.v;mix.end(v>0&&(["normal","hard"].includes(mode)?isNew.n:mode==="sen"?X.newBest:!prev||(mode==="setsuna"?v<prev:v>prev)));
  $("progress").hidden=true;
  say("","");brand.show();
  resultValue = v;
  $("playHome").hidden = true;
  $("end").hidden = false;
  $("bg").hidden = true;
  arcade.win(true,fmt(mode,v));
  if (!(v > 0)||ledger.last?.revived) return;
  const boardKey=division99();
  const n = placeOf(boardKey, v);
  if (n > 10) return;
  const row={n:arcade.profile||"プレイヤー",v};
  if(divisions.includes(mode))row.swings=ledger.swings;
  if(mode==="sen")row.cuts=X.lines.length;
  const list=ranks[boardKey];list.splice(n-1,0,row);const removed=list.length>10?list.pop():null;
  pend={m:boardKey,v,row,place:n,removed};
  saveRank(row.n);
  $("owner89").onclick=()=>arcade.rename(row.n,saveRank);
}
function showRank(m, me) {
  tab = m;
  const base=m.replace("Claw","");
  $("divide99").hidden=!divisions.includes(base);
  $("divide99").value=m.endsWith("Claw")?"claw":"normal";
  $("rank").hidden = false;
  [...$("tabs").children].forEach((b, i) =>
    b.setAttribute("aria-pressed", String((MODES.filter(a=>a[0]!=="point")[i]?.[0]||"shura") === base)),
  );
  const l = $("list");
  l.textContent = "";
  if (!ranks[m].length) {
    const q = document.createElement("p");
    q.textContent = "まだ記録がない";
    l.append(q);
  }
  ranks[m].forEach((q, i) => {
    const li = document.createElement("li");
    if (q === me) li.className = "me";
    for (const [t, x] of [
      ["b", i + 1 + "位"],
      ["span", isGuest(q.n) ? "プレイヤー" : q.n],
      [
        "em",
        (m === "sen" && Number.isInteger(q.cuts) ? q.cuts + "回　" : "") +
          fmt(base, q.v),
      ],
    ]) {
      const e = document.createElement(t);
      e.textContent = x;
      li.append(e);
    }
    l.append(li);
  });
}
function saveRank(n) {
  if (!pend) return;
  if (!isGuest(n)) players = [n, ...players.filter((name) => name !== n)];
  pend.row.n=n;
  $("owner89").hidden=false;
  $("owner89").textContent="この端末で"+pend.place+"位　"+n+"　✎ 名前変更";
  try {
    previewLocal.setItem("kirihodai-v1-rank", JSON.stringify({...ranks,pointScored:true}));
    if(!isGuest(n))previewLocal.setItem(playerKey,JSON.stringify([...new Set([n,...JSON.parse(previewLocal.getItem(playerKey)||"[]"),...players])]));
  } catch {}

  $("entry").hidden = true;

}
MODES.forEach(([k, n]) => {if(k==="point")return;
  const b = document.createElement("button");
  b.textContent = n;
  b.onclick = () => showRank(k);
  $("tabs").append(b);
});
const shuraTab=document.createElement("button");shuraTab.textContent="修羅";shuraTab.onclick=()=>showRank("shura");$("tabs").append(shuraTab);
$("close").onclick = () => {
  $("rank").hidden = true;
};
$("er").onclick = () => showRank(division99());
$("mr").onclick = () => showRank(tab);
$("playHome").onclick = $("em").onclick = toMenu;
MODES.forEach(([k, n, d], i) => {
  const b = document.createElement("button"),
    q = document.createElement("small");
  b.id = "m" + i;
  const label = document.createElement("span");
  label.className = "modeTitle";
  label.textContent = i === 0 ? "ズバる" : n;
  b.append(label);
  q.textContent = i === 0 ? n : d;
  b.append(q);
  b.disabled = true;
  if(k==="point")b.hidden=true;b.onclick=()=>window.modeReady(k,n,d);
  $("modes").append(b);
});

function division99(){
 return divisions.includes(mode)?divisions[arcade.tier]+(["claw","odachi","shuriken"].includes(gear.id)?"Claw":""):mode
}
const divide99=document.createElement("select");divide99.id="divide99";
divide99.add(new Option("通常の部","normal"));divide99.add(new Option("特別武器の部","claw"));
divide99.onchange=()=>showRank(tab.replace("Claw","")+(divide99.value==="claw"?"Claw":""));
$("list").before(divide99);
const dash99=document.createElement("button");dash99.id="dashTop99";dash99.textContent="疾走斬り";
dash99.onclick=()=>window.dashRanks99();$("tabs").append(dash99);
function retract99(){
 if(!pend)return;
 const a=ranks[pend.m];a.splice(a.indexOf(pend.row),1);if(pend.removed)a.push(pend.removed);
 pend=null;$("owner89").hidden=true;
 try{previewLocal.setItem("kirihodai-v1-rank",JSON.stringify({...ranks,pointScored:true}))}catch{}
}
