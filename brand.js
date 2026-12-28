"use strict";
const brand = (() => {
  const name = "ズバババーン",
    motto = "斬っちゃダメなものほど、気持ちいい。";
  const make = (w, h) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c;
  };
  const logo = $("logo"),
    ctx = logo.getContext("2d"),
    layer = make(1400, 600);
  // Independent ink strokes for the title, drawn once at twice display size.

  const marks = "M58 9L72 1 79 22 70 27 67 22 67 25Z M76 4L92 -2 96 19 86 22Z";
  const strokes = {
    ズ:
      "M-1 23L6 25 53 14 67 29 54 55Q88 66 111 100L89 91 96 100 73 91 43 67Q19 92 -22 104L-7 93 -21 98Q17 70 33 40L5 51Z" +
      marks,
    バ:
      "M14 31L25 31 46 40Q30 87 -13 99L-4 92 -17 97 4 76 -4 82Q14 55 14 31M48 33L57 27Q89 44 99 82L91 78 96 87 72 99 70 90 68 94Q67 64 48 33Z" +
      marks,
    ー: "M-4 39L5 45 103 29 93 34 106 34 86 54 63 55 77 57 4 68Z",
    ン: "M-2 11Q18 13 46 26L31 54 3 24 12 27ZM-5 71L4 73Q52 65 105 2L90 32 104 18Q85 70 9 102L12 96 5 99Z",
    "！": "M14 3L50 -6 23 65 4 69ZM1 77L24 71 18 94 -6 100Z",
  };
  let seed = 841;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  function stamp(key, red) {
    const image = make(400, 320),
      g = image.getContext("2d");
    g.setTransform(2, 0, -0.32, 2, 108, 40);
    const p = new Path2D(strokes[key]);
    const ink = g.createLinearGradient(0, 0, 0, 104);
    ink.addColorStop(0, red ? "#ff6334" : "#fffef8");
    ink.addColorStop(0.45, red ? "#ff3620" : "#fffdfa");
    ink.addColorStop(1, red ? "#c6110d" : "#e7e6db");
    g.lineJoin = "round";
    g.strokeStyle = "#090709";
    g.lineWidth = red ? 9 : 7;
    g.stroke(p);
    g.fillStyle = g.strokeStyle = ink;
    g.lineWidth = red ? 3 : 1;
    g.stroke(p);
    g.fill(p);
    g.clip(p);
    g.globalCompositeOperation = "destination-out";
    for (let i = 0; i < 230; i++) {
      const x = random() * 115 - 12,
        y = random() * 111;
      g.globalAlpha = 0.24 + random() * 0.75;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + (random() - 0.4) * 1.8, y + random() * 1.35);
      g.lineTo(x - 2 - random() ** 4 * 18, y + random() ** 3 * 8);
      g.fill();
    }
    return image;
  }

  const tiles = Array.from(name, (key, i) => stamp(key, i >= 3));
  function finish() {
    const g = layer.getContext("2d");
    g.setTransform(2, 0, 0, 2, 0, 0);
    g.clearRect(0, 0, 700, 300);
    g.save();
    g.translate(5, 35);
    g.rotate(-0.064);
    const widths = [1.1, 0.89, 0.94, 1.12, 0.77, 1.12];
    tiles.forEach((tile, i) => {
      let k = widths[i];
      g.drawImage(
        tile,
        [58, 159, 257, 367, 460, 560][i] - 48 * k,
        72 - 42 * k,
        200 * k,
        204 * k,
      );
    });
    g.restore();
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.clearRect(0, 0, 700, 300);
    for (let sign of [-1, 1]) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, 209);
      ctx.lineTo(700, 65);
      ctx.lineTo(700, sign < 0 ? 0 : 300);
      ctx.lineTo(0, sign < 0 ? 0 : 300);
      ctx.closePath();
      ctx.clip();
      ctx.translate(sign * 5, sign * 4);
      ctx.drawImage(layer, 0, 0, 700, 300);
      ctx.restore();
    }
    let l = ctx.createLinearGradient(0, 209, 700, 65);
    l.addColorStop(0, "#49cfff00");
    l.addColorStop(0.38, "#e2ffff");
    l.addColorStop(0.75, "#60cdff");
    l.addColorStop(1, "#35bfff00");
    ctx.shadowBlur = 13;
    ctx.shadowColor = "#00baff";
    ctx.strokeStyle = l;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 209);
    ctx.lineTo(700, 65);
    ctx.stroke();
    ctx.shadowBlur = 0;
  }
  finish();
  let item = "",
    n = 0;
  function hit(id, swing) {
    item = photoCatalog.get(id)?.name || item;
    if (swing) {
      if (swing.scored) return;
      swing.scored = true;
    }
    n++;
  }
  function result() {
    if (matGame.active)
      return {
        what: matGame.subject,
        count: matGame.swings,
      };
    return { what: item, count: n };
  }
  function caption(r) {
    return r.count && r.what
      ? r.what + "を、ズバった。"
      : "斬っちゃダメなものほど、気持ちいい。";
  }
  function show() {

    const r = result();
    $("outcome").textContent = caption(r);
    $("resultBrand").hidden = false;
  }
  function card(r) {
    const card = make(1200, 630),
      c = card.getContext("2d");
    c.fillStyle = "#080c17";
    c.fillRect(0, 0, 1200, 630);
    const im = $("mark");
    if (im.naturalWidth) {
      c.drawImage(im, 0, 65, 500, 500);
      const vignette = c.createRadialGradient(250, 315, 210, 250, 315, 250);
      vignette.addColorStop(0, "#080c1700");
      vignette.addColorStop(1, "#080c17");
      c.fillStyle = vignette;
      c.fillRect(0, 65, 500, 500);
    }
    c.drawImage(logo, 458, 87, 730, 313);
    c.textAlign = "center";
    c.fillStyle = "white";
    c.font = "bold 34px sans-serif";
    c.fillText(caption(r), 816, 460, 670);
    if (r.count) {
      c.fillStyle = "#86dcff";
      c.font = "bold 38px sans-serif";
      c.fillText(r.count + "太刀", 816, 532);
    }
    return card;
  }
  return {
    name,
    card,tiles,
    finish,
    hit,
    show,
    reset() {
      item = "";
      n = 0;
      $("resultBrand").hidden = true;
    },
    message() {
      const r = result(),
        choices = ["ストレスやわー。もうズバるしかないわ。", motto];
      if (r.what && r.count) choices.push(caption(r) + r.count + "太刀。");
      return {
        r,
        text: name + "　" + choices[Math.floor(Math.random() * choices.length)],
      };
    },
  };
})();
