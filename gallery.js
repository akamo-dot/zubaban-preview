"use strict";
// 絵の輪郭と色は同じ画像から取得する。入力中にCanvasの読み戻しはしない。
const photos = new Map(),
  photoCatalog = new Map(),
  loading = new Map();
const firstId = new URLSearchParams(location.search).get("first");
let sequence = [],
  giants = [],
  nextPhoto = null;
async function readPhoto(path) {
  const img = new Image();
  img.src = "./public/" + path;
  await img.decode();
  return img;
}
async function loadPhotos() {
  const { objects } = await (await fetch("./objects.json")).json();
  for (const item of objects) photoCatalog.set(item.id, item);
  const opening = ["daruma", "tai", "melon", "apple", "tank"];
  if (
    photoCatalog.has(firstId) &&
    !["bomb", "training", "cabbage", "tank"].includes(firstId)
  ) {
    if (!opening.includes(firstId)) opening[2] = firstId;
    opening.unshift(...opening.splice(opening.indexOf(firstId), 1));
  }
  const more = objects
    .map((o) => o.id)
    .filter(
      (id) =>
        !opening.includes(id) && !["bomb", "training", "cabbage"].includes(id),
    );
  // 各段階で異なる素材を混ぜる。
  sequence = opening.concat(more.map((_, i) => more[(i * 11) % more.length]));
  giants = sequence.filter((id) => photoCatalog.get(id).giant);
  for (const id of opening) ensurePhoto(id).catch(() => {});
  await Promise.all([ensurePhoto(opening[0]), ensurePhoto("apple")]);
}
function ensurePhoto(id) {
  if (!loading.has(id))
    loading.set(
      id,
      decodePhoto(photoCatalog.get(id)).catch((error) => {
        loading.delete(id);
        throw error;
      }),
    );
  return loading.get(id);
}
async function decodePhoto(item,pair) {
  if (item.shape === "cylinder") {
    const names = [
      "skin",
      "face",
      "long",
      "bits",
      "faceBurnt",
      "longBurnt",
    ].filter((k) => item[k]);
    const images = Object.fromEntries(
      await Promise.all(
        names.map(async (key) => [key, await readPhoto(item[key])]),
      ),
    );
    if (!images.long) {
      const img = await readPhoto(item.in);
      images.long = img;
      if (item.axis === "x") {
        const surface = mk(img.height, img.width),
          b = surface.getContext("2d");
        b.translate(0, img.width);
        b.rotate(-Math.PI / 2);
        b.drawImage(img, 0, 0);
        images.long = surface;
      }
    }
    // 丸太も縦の筒として切り、物体の向きで横向きに戻す。
    const w = item.axis === "x" ? item.h : item.w,
      h = item.axis === "x" ? item.w : item.h;
    HULL[item.id] = (w, h) => [
      [0, 0],
      [w, 0],
      [w, h],
      [0, h],
    ];
    KIND[item.id] = [w, h, 0, item.juice];
    photos.set(item.id, {
      ...item,
      w,
      h,
      images,
      tex: [images.skin, images.long],
    });
    return;
  }
  const front = pair?.[0] || readPhoto(item.out);
  const tex = await Promise.all([
    front,
    pair?.[1] || (item.in === item.out ? front : readPhoto(item.in)),
  ]);
  // 表の寸法は上限。見た目と当たり判定は同じ原画から等倍率で縮小する。
  const [iw, ih] = item.sourceSize ?? [
      tex[0].naturalWidth || tex[0].width,
      tex[0].naturalHeight || tex[0].height,
    ],
    scale = Math.min(item.w / iw, item.h / ih),
    w = Math.round(iw * scale),
    h = Math.round(ih * scale),
    ctx = mk(w, h).getContext("2d");
  ctx.drawImage(tex[0], 0, 0, w, h);
  const rgba = ctx.getImageData(0, 0, w, h).data;
  const mask = new Uint8Array(w * h),
    rows = new Uint16Array((w + 1) * h),
    points = [];
  for (let y = 0; y < h; y++) {
    let l = w,
      r = -1;
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (rgba[4 * i + 3] > 80) {
        mask[i] = 1;
        l = Math.min(x, l);
        r = x;
      }
      rows[i + y + 1] = rows[i + y] + mask[i];
    }
    if (r >= 0) points.push([l, y], [l, y + 1], [r + 1, y], [r + 1, y + 1]);
  }
  points.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  function chain(list) {
    const hull = [];
    for (const p of list) {
      while (hull.length > 1) {
        const a = hull.at(-2),
          b = hull.at(-1);
        if ((b[0] - a[0]) * (p[1] - a[1]) > (b[1] - a[1]) * (p[0] - a[0]))
          break;
        hull.pop();
      }
      hull.push(p);
    }
    hull.pop();
    return hull;
  }
  const hull = chain(points).concat(chain(points.reverse()));
  HULL[item.id] = (W, H) => hull.map(([x, y]) => [(x * W) / w, (y * H) / h]);
  KIND[item.id] = [iw * scale, ih * scale, 0, item.juice];
  photos.set(item.id, { ...item, w, h, tex, mask, rows });
}
async function warmCatalog() {
  for (const id of [
    "bomb",
    "maki",
    "cabbage",
    "melon",
    "tv",
    "rock",
    "bldg",
    "alien",
    ...sequence,
  ]) {
    await new Promise((r) => setTimeout(r, 60));
    try {
      await ensurePhoto(id);
    } catch {}
  }
}
function giantId() {
  for (let offset = 0; offset < giants.length; offset++) {
    const id = giants[(lv + offset) % giants.length];
    if (photos.has(id)&&(pathA.allowed(9)||sequence.indexOf(id)<16)) return id;
  }
  return "daruma";
}
function queueGiant() {
  const id = giantId(),
    a = photos.get(id);
  if (!a || nextPhoto?.id === id) return;
  const job = (nextPhoto = { id });
  Promise.all([a.bigOut, a.bigIn].map(readPhoto))
    .then((pair) => (job.tex = pair))
    .catch(() => {
      if (nextPhoto === job) nextPhoto = null;
    });
}
function opaque(o, x, y) {
  const a = o.photo;
  if (!a?.mask) return true;
  if (x < 0 || x >= o.w || y < 0 || y >= o.h) return false;
  return !!a.mask[
    Math.floor((y * a.h) / o.h) * a.w + Math.floor((x * a.w) / o.w)
  ];
}
// 凸多角形の左右の境界を走査し、各行の累積値から絵が含まれるか判定する。
function visiblePart(o, p) {
  const a = o.photo;
  if (!a?.mask) return true;
  const sx = a.w / o.w,
    sy = a.h / o.h;
  let y0 = a.h,
    y1 = 0;
  for (const v of p) {
    y0 = Math.min(y0, v[1] * sy);
    y1 = Math.max(y1, v[1] * sy);
  }
  for (let row = Math.max(0, Math.floor(y0)); row < Math.min(a.h, y1); row++) {
    const y = (row + 0.5) / sy;
    let lo = a.w,
      hi = 0;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const u = p[i],
        v = p[j];
      if (u[1] > y === v[1] > y) continue;
      const x = (u[0] + ((y - u[1]) * (v[0] - u[0])) / (v[1] - u[1])) * sx;
      lo = Math.min(lo, x);
      hi = Math.max(hi, x);
    }
    const off = row * (a.w + 1);
    if (
      hi > lo &&
      a.rows[off + Math.min(a.w, Math.ceil(hi))] >
        a.rows[off + Math.max(0, Math.floor(lo))]
    )
      return true;
  }
  return false;
}
