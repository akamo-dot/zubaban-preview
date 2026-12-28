"use strict";
const KIND = {},
  HULL = {};
const lin = (b, a, z) => {
  const q = b.createLinearGradient(0, 0, 0, GY);
  q.addColorStop(0, a);
  q.addColorStop(1, z);
  return q;
};
const BGS = [
  [
    "漆黒",
    (b) => {
      b.fillStyle = "#0c0b10";
      b.fillRect(0, 0, W, H);
      b.save();
      b.translate(W / 2, H * 0.42);
      b.fillStyle = "#17151d";
      for (let i = 0; i < 14; i++) {
        b.rotate(TAU / 14);
        b.beginPath();
        b.moveTo(0, 0);
        b.lineTo(H * 1.2, -H * 0.13);
        b.lineTo(H * 1.2, H * 0.13);
        b.fill();
      }
      b.restore();
    },
  ],
  [
    "月夜",
    (b) => {
      b.fillStyle = lin(b, "#0a1030", "#2a2f66");
      b.fillRect(0, 0, W, H);
      b.fillStyle = "#343b7a";
      b.beginPath();
      b.arc(W * 0.7, H * 0.3, W * 0.34, 0, TAU);
      b.fill();
      b.fillStyle = "#8c8fb8";
      b.beginPath();
      b.arc(W * 0.7, H * 0.3, W * 0.24, 0, TAU);
      b.fill();
      b.fillStyle = "#7b7ea9";
      for (const [x, y, q] of [
        [0.64, 0.27, 0.05],
        [0.76, 0.33, 0.07],
        [0.7, 0.37, 0.03],
      ]) {
        b.beginPath();
        b.arc(W * x, H * y, W * q, 0, TAU);
        b.fill();
      }
      for (const [c, h, k] of [
        ["#171c46", 150, 44],
        ["#0d1130", 86, 60],
      ]) {
        b.fillStyle = c;
        for (let i = -1; i < W / k + 1; i++) {
          const z = h * (0.6 + ((((i * 37) % 50) + 50) % 50) / 90),
            x = i * k;
          b.beginPath();
          b.moveTo(x - 9, GY - z);
          b.quadraticCurveTo(x + k / 2, GY - z - 7, x + k / 2, GY - z - 22);
          b.quadraticCurveTo(x + k / 2, GY - z - 7, x + k + 9, GY - z);
          b.lineTo(x + k, GY);
          b.lineTo(x, GY);
          b.fill();
        }
      }
    },
  ],
  [
    "墨",
    (b) => {
      b.fillStyle = "#1b1a1c";
      b.fillRect(0, 0, W, H);
      b.lineCap = "round";
      for (let i = 0; i < 26; i++) {
        b.strokeStyle = i % 3 ? "#29282b" : "#333135";
        b.lineWidth = 2 + ((i * 7) % 9);
        const q = W * 0.34 + ((i * 13) % 34) - 14;
        b.beginPath();
        b.arc(
          W / 2 + ((i % 5) - 2) * 1.5,
          H * 0.42,
          q,
          -1.1 + ((i * 17) % 20) / 60,
          4.5 + ((i * 11) % 30) / 60,
        );
        b.stroke();
      }
      b.fillStyle = "#29282b";
      for (let i = 0; i < 24; i++) {
        const a = i * 2.4,
          q = W * (0.4 + ((i * 29) % 30) / 100);
        b.beginPath();
        b.arc(
          W / 2 + Math.cos(a) * q,
          H * 0.42 + Math.sin(a) * q,
          1 + (i % 5),
          0,
          TAU,
        );
        b.fill();
      }
    },
  ],
  [
    "紅蓮",
    (b) => {
      b.fillStyle = lin(b, "#120306", "#4a0b10");
      b.fillRect(0, 0, W, H);
      for (const [c, h, k, o] of [
        ["#5f1013", 250, 86, 0],
        ["#7d1913", 165, 64, 30],
        ["#9c2a14", 90, 46, 12],
      ]) {
        b.fillStyle = c;
        for (let i = -1; i < W / k + 1; i++) {
          const x = i * k + o,
            z = h * (0.7 + ((((i * 43) % 40) + 40) % 40) / 90);
          b.beginPath();
          b.moveTo(x - k * 0.3, GY);
          b.bezierCurveTo(
            x - k * 0.2,
            GY - z * 0.5,
            x + k * 0.7,
            GY - z * 0.55,
            x + k * 0.45,
            GY - z,
          );
          b.bezierCurveTo(
            x + k * 1.2,
            GY - z * 0.6,
            x + k * 1.1,
            GY - z * 0.3,
            x + k * 1.35,
            GY,
          );
          b.fill();
        }
      }
    },
  ],
  [
    "宇宙",
    (b) => {
      b.fillStyle = "#050812";
      b.fillRect(0, 0, W, H);
      for (let i = 0; i < 130; i++) {
        b.fillStyle = i % 9 ? "#5d6a8c" : "#c9d2ea";
        b.beginPath();
        b.arc((i * 97.3) % W, (i * 61.7) % GY, i % 9 ? 0.9 : 1.7, 0, TAU);
        b.fill();
      }
      b.fillStyle = "#143a45";
      b.beginPath();
      b.arc(W * 0.2, H * 0.6, W * 0.3, 0, TAU);
      b.fill();
      b.fillStyle = "#0c2630";
      b.beginPath();
      b.arc(W * 0.26, H * 0.63, W * 0.27, 0, TAU);
      b.fill();
      b.strokeStyle = "#3b6470";
      b.lineWidth = 5;
      b.beginPath();
      b.ellipse(
        W * 0.2,
        H * 0.6,
        W * 0.46,
        W * 0.09,
        -0.35,
        -0.35,
        Math.PI + 0.35,
      );
      b.stroke();
    },
  ],
];
let bgi = 0,
  bgc = null;
try {
  bgi =
    clamp(+previewLocal.getItem("kirihodai-v1-bg") || 0, 0, BGS.length - 1) | 0;
} catch {}

let sceneImage = null,
  sceneRequest = 0;
function paintBg() {
  const id = bgi,
    request = ++sceneRequest;
  const canvas = mk(W * S * dpr, H * S * dpr),
    b = canvas.getContext("2d");
  $("bg").textContent = "背景 " + BGS[id][0];
  function place(img) {
    if (request !== sceneRequest) return;
    sceneImage = { id, img };
    const w = canvas.width,
      h = canvas.height;
    const k = Math.max(w / img.width, h / img.height);
    const x = [0.5, 0.26, 0.5, 0.68, 0.38][id];
    b.resetTransform();
    b.imageSmoothingQuality = "high";
    b.drawImage(
      img,
      (w - img.width * k) * x,
      (h - img.height * k) * 0.5,
      img.width * k,
      img.height * k,
    );
    const shade = b.createLinearGradient(0, 0, 0, h);
    shade.addColorStop(0, "#06050bd4");
    shade.addColorStop(0.14, "#08081646");
    shade.addColorStop(0.52, "#07061222");
    shade.addColorStop(1, "#08070ecc");
    b.fillStyle = shade;
    b.fillRect(0, 0, w, h);
    bgc = canvas;
  }
  if (sceneImage?.id === id) {
    place(sceneImage.img);
    return;
  }
  // 通信待ちでも操作できるように既存の背景を残す。
  if (!bgc || bgc.width !== canvas.width || bgc.height !== canvas.height) {
    b.scale(S * dpr, S * dpr);
    BGS[id][1](b);
    bgc = canvas;
  }
  readPhoto("art/scene" + id + ".webp")
    .then(place)
    .catch(() => {
      if (request !== sceneRequest) return;
      b.setTransform(S * dpr, 0, 0, S * dpr, 0, 0);
      BGS[id][1](b);
      bgc = canvas;
    });
}
