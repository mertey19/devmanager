const fs = require("node:fs");
const path = require("node:path");

const size = 256;
const pixels = Buffer.alloc(size * size * 4);

function setPixel(x, y, color) {
  if (x < 0 || y < 0 || x >= size || y >= size) return;
  const offset = (y * size + x) * 4;
  pixels[offset] = color.b;
  pixels[offset + 1] = color.g;
  pixels[offset + 2] = color.r;
  pixels[offset + 3] = color.a;
}

function lerp(a, b, t) {
  return Math.round(a + (b - a) * t);
}

function blend(base, top) {
  const alpha = top.a / 255;
  return {
    r: lerp(base.r, top.r, alpha),
    g: lerp(base.g, top.g, alpha),
    b: lerp(base.b, top.b, alpha),
    a: Math.max(base.a, top.a),
  };
}

function inRoundRect(x, y, rectX, rectY, rectW, rectH, radius) {
  const right = rectX + rectW - 1;
  const bottom = rectY + rectH - 1;
  const cx = x < rectX + radius ? rectX + radius : x > right - radius ? right - radius : x;
  const cy = y < rectY + radius ? rectY + radius : y > bottom - radius ? bottom - radius : y;
  return (x - cx) ** 2 + (y - cy) ** 2 <= radius ** 2;
}

function fillRoundRect(rectX, rectY, rectW, rectH, radius, color) {
  for (let y = rectY; y < rectY + rectH; y += 1) {
    for (let x = rectX; x < rectX + rectW; x += 1) {
      if (inRoundRect(x, y, rectX, rectY, rectW, rectH, radius)) {
        setPixel(x, y, color);
      }
    }
  }
}

function fillRect(rectX, rectY, rectW, rectH, color) {
  for (let y = rectY; y < rectY + rectH; y += 1) {
    for (let x = rectX; x < rectX + rectW; x += 1) {
      setPixel(x, y, color);
    }
  }
}

function drawLine(x0, y0, x1, y1, width, color) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const steps = Math.max(Math.abs(dx), Math.abs(dy));
  for (let i = 0; i <= steps; i += 1) {
    const x = x0 + (dx * i) / steps;
    const y = y0 + (dy * i) / steps;
    fillRoundRect(Math.round(x - width / 2), Math.round(y - width / 2), width, width, Math.ceil(width / 2), color);
  }
}

for (let y = 0; y < size; y += 1) {
  for (let x = 0; x < size; x += 1) {
    if (!inRoundRect(x, y, 12, 12, 232, 232, 48)) continue;
    const t = (x + y) / (size * 2);
    const base = {
      r: lerp(14, 20, t),
      g: lerp(116, 184, t),
      b: lerp(111, 166, t),
      a: 255,
    };
    const glow = Math.hypot(x - 186, y - 64) < 120
      ? { r: 251, g: 191, b: 36, a: 42 }
      : { r: 0, g: 0, b: 0, a: 0 };
    setPixel(x, y, blend(base, glow));
  }
}

fillRoundRect(43, 58, 170, 140, 22, { r: 12, g: 19, b: 18, a: 238 });
fillRect(43, 83, 170, 2, { r: 45, g: 212, b: 191, a: 180 });
fillRoundRect(61, 72, 12, 12, 6, { r: 244, g: 63, b: 94, a: 255 });
fillRoundRect(81, 72, 12, 12, 6, { r: 251, g: 191, b: 36, a: 255 });
fillRoundRect(101, 72, 12, 12, 6, { r: 52, g: 211, b: 153, a: 255 });

drawLine(93, 113, 69, 136, 13, { r: 238, g: 245, b: 239, a: 255 });
drawLine(69, 136, 93, 159, 13, { r: 238, g: 245, b: 239, a: 255 });
drawLine(163, 113, 187, 136, 13, { r: 238, g: 245, b: 239, a: 255 });
drawLine(187, 136, 163, 159, 13, { r: 238, g: 245, b: 239, a: 255 });
drawLine(139, 107, 118, 166, 12, { r: 45, g: 212, b: 191, a: 255 });

fillRoundRect(70, 178, 116, 10, 5, { r: 31, g: 41, b: 38, a: 255 });
fillRoundRect(70, 178, 82, 10, 5, { r: 251, g: 191, b: 36, a: 255 });

const dibHeaderSize = 40;
const maskRowBytes = Math.ceil(size / 32) * 4;
const pixelData = Buffer.alloc(size * size * 4);
for (let y = 0; y < size; y += 1) {
  const sourceY = size - 1 - y;
  pixels.copy(pixelData, y * size * 4, sourceY * size * 4, (sourceY + 1) * size * 4);
}

const mask = Buffer.alloc(maskRowBytes * size);
const dib = Buffer.alloc(dibHeaderSize + pixelData.length + mask.length);
dib.writeUInt32LE(dibHeaderSize, 0);
dib.writeInt32LE(size, 4);
dib.writeInt32LE(size * 2, 8);
dib.writeUInt16LE(1, 12);
dib.writeUInt16LE(32, 14);
dib.writeUInt32LE(0, 16);
dib.writeUInt32LE(pixelData.length + mask.length, 20);
pixelData.copy(dib, dibHeaderSize);
mask.copy(dib, dibHeaderSize + pixelData.length);

const ico = Buffer.alloc(6 + 16 + dib.length);
ico.writeUInt16LE(0, 0);
ico.writeUInt16LE(1, 2);
ico.writeUInt16LE(1, 4);
ico[6] = 0;
ico[7] = 0;
ico[8] = 0;
ico[9] = 0;
ico.writeUInt16LE(1, 10);
ico.writeUInt16LE(32, 12);
ico.writeUInt32LE(dib.length, 14);
ico.writeUInt32LE(22, 18);
dib.copy(ico, 22);

const buildDir = path.join(__dirname, "..", "build");
fs.mkdirSync(buildDir, { recursive: true });
fs.writeFileSync(path.join(buildDir, "icon.ico"), ico);

const svg = `<svg width="256" height="256" viewBox="0 0 256 256" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg" x1="24" y1="28" x2="226" y2="228" gradientUnits="userSpaceOnUse">
      <stop stop-color="#0e746f"/>
      <stop offset="1" stop-color="#14b8a6"/>
    </linearGradient>
  </defs>
  <rect x="12" y="12" width="232" height="232" rx="48" fill="url(#bg)"/>
  <circle cx="186" cy="64" r="82" fill="#fbbf24" opacity=".16"/>
  <rect x="43" y="58" width="170" height="140" rx="22" fill="#0c1312" opacity=".94"/>
  <path d="M43 84h170" stroke="#2dd4bf" stroke-width="2" opacity=".7"/>
  <circle cx="67" cy="78" r="6" fill="#f43f5e"/>
  <circle cx="87" cy="78" r="6" fill="#fbbf24"/>
  <circle cx="107" cy="78" r="6" fill="#34d399"/>
  <path d="M93 113 69 136l24 23M163 113l24 23-24 23M139 107l-21 59" stroke="#eef5ef" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M139 107l-21 59" stroke="#2dd4bf" stroke-width="12" stroke-linecap="round"/>
  <rect x="70" y="178" width="116" height="10" rx="5" fill="#1f2926"/>
  <rect x="70" y="178" width="82" height="10" rx="5" fill="#fbbf24"/>
</svg>
`;
fs.writeFileSync(path.join(buildDir, "icon.svg"), svg);
console.log("Created build/icon.ico and build/icon.svg");
