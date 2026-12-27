// Wordless Standoff: Robot Vacuum vs. One Stubborn Sock
// Deterministic code-drawn 1024x1024 PNG. No text anywhere in the image.
// Run: MAKEFUN_OUTPUT_DIR=/output node main.ts
import { deflateSync } from "node:zlib";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const S = 2; // supersample factor for anti-aliasing
const W = 1024 * S, H = 1024 * S;
const buf = new Uint8Array(W * H * 3);

type Col = [number, number, number];
const C = (hex: string): Col => [
  parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16),
];

function px(x: number, y: number, c: Col, a = 1) {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 3;
  buf[i] = Math.round(buf[i] * (1 - a) + c[0] * a);
  buf[i + 1] = Math.round(buf[i + 1] * (1 - a) + c[1] * a);
  buf[i + 2] = Math.round(buf[i + 2] * (1 - a) + c[2] * a);
}

function rect(x: number, y: number, w: number, h: number, c: Col, a = 1) {
  for (let j = Math.floor(y * S); j < (y + h) * S; j++)
    for (let i = Math.floor(x * S); i < (x + w) * S; i++) px(i, j, c, a);
}

function ellipse(cx: number, cy: number, rx: number, ry: number, c: Col, a = 1) {
  const x0 = Math.floor((cx - rx) * S), x1 = Math.ceil((cx + rx) * S);
  const y0 = Math.floor((cy - ry) * S), y1 = Math.ceil((cy + ry) * S);
  for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
    const dx = (i / S - cx) / rx, dy = (j / S - cy) / ry;
    if (dx * dx + dy * dy <= 1) px(i, j, c, a);
  }
}
const circle = (cx: number, cy: number, r: number, c: Col, a = 1) => ellipse(cx, cy, r, r, c, a);

function ring(cx: number, cy: number, rx: number, ry: number, t: number, c: Col, a = 1) {
  const x0 = Math.floor((cx - rx - t) * S), x1 = Math.ceil((cx + rx + t) * S);
  const y0 = Math.floor((cy - ry - t) * S), y1 = Math.ceil((cy + ry + t) * S);
  for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
    const dx = (i / S - cx) / rx, dy = (j / S - cy) / ry;
    const d = Math.sqrt(dx * dx + dy * dy);
    if (Math.abs(d - 1) * Math.min(rx, ry) <= t / 2) px(i, j, c, a);
  }
}

function poly(pts: [number, number][], c: Col, a = 1) {
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const x0 = Math.floor(Math.min(...xs) * S), x1 = Math.ceil(Math.max(...xs) * S);
  const y0 = Math.floor(Math.min(...ys) * S), y1 = Math.ceil(Math.max(...ys) * S);
  for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
    const x = i / S, y = j / S;
    let inside = false;
    for (let k = 0, l = pts.length - 1; k < pts.length; l = k++) {
      const [xi, yi] = pts[k], [xj, yj] = pts[l];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
    }
    if (inside) px(i, j, c, a);
  }
}

function line(x1: number, y1: number, x2: number, y2: number, t: number, c: Col, a = 1) {
  const pad = t / 2 + 2;
  const x0 = Math.floor((Math.min(x1, x2) - pad) * S), x3 = Math.ceil((Math.max(x1, x2) + pad) * S);
  const y0 = Math.floor((Math.min(y1, y2) - pad) * S), y3 = Math.ceil((Math.max(y1, y2) + pad) * S);
  const dx = x2 - x1, dy = y2 - y1, len2 = dx * dx + dy * dy || 1;
  for (let j = y0; j <= y3; j++) for (let i = x0; i <= x3; i++) {
    const x = i / S, y = j / S;
    let u = ((x - x1) * dx + (y - y1) * dy) / len2;
    u = Math.max(0, Math.min(1, u));
    const d = Math.hypot(x - (x1 + u * dx), y - (y1 + u * dy));
    if (d <= t / 2) px(i, j, c, a);
  }
}

function arc(cx: number, cy: number, r: number, a0: number, a1: number, t: number, c: Col, a = 1) {
  const steps = Math.max(8, Math.floor(Math.abs(a1 - a0) * r / 4));
  let prev: [number, number] | null = null;
  for (let k = 0; k <= steps; k++) {
    const ang = a0 + ((a1 - a0) * k) / steps;
    const p: [number, number] = [cx + r * Math.cos(ang), cy + r * Math.sin(ang)];
    if (prev) line(prev[0], prev[1], p[0], p[1], t, c, a);
    prev = p;
  }
}

function star(cx: number, cy: number, r: number, c: Col, a = 1) {
  poly([[cx, cy - r], [cx + r * 0.22, cy - r * 0.22], [cx + r, cy], [cx + r * 0.22, cy + r * 0.22],
    [cx, cy + r], [cx - r * 0.22, cy + r * 0.22], [cx - r, cy], [cx - r * 0.22, cy - r * 0.22]], c, a);
}

// ---------- palette ----------
const wall = C("#f0cf9a"), wallDark = C("#e0b978"), floor = C("#a96f3e"), plank = C("#8f5a30");
const rugRed = C("#9e3a2c"), rugCream = C("#eed9ae"), rugTeal = C("#2e6f6a");
const ink = C("#2b2118"), shadow = C("#5a3418");
const vacBody = C("#37424e"), vacTop = C("#e8e4da"), vacAccent = C("#e8734a"), vacDark = C("#232b33");
const sockCol = C("#f4ead2"), sockShade = C("#d9c69c"), sockRed = C("#c73e33"), sockGrey = C("#8d99a6");
const hatCol = C("#7a4a26"), hatDark = C("#5d3719"), dust = C("#cbb489");

// ---------- room ----------
rect(0, 0, 1024, 575, wall);
rect(0, 545, 1024, 30, wallDark); // baseboard shadow line
rect(0, 575, 1024, 449, floor);
for (let i = 0; i < 7; i++) rect(0, 600 + i * 62, 1024, 4, plank, 0.55);
for (let i = 0; i < 9; i++) line(60 + i * 120, 575, 20 + i * 135, 1024, 3, plank, 0.35);

// window with high-noon sun, centre back
rect(408, 52, 208, 250, C("#fff3cf"));
rect(408, 52, 208, 250, ink, 0); // noop keep order
for (const [x, y, w, h] of [[400, 44, 224, 14], [400, 298, 224, 14], [400, 44, 14, 268], [610, 44, 14, 268], [505, 44, 14, 268], [400, 168, 224, 12]] as const)
  rect(x, y, w, h, hatCol);
circle(512, 118, 34, C("#ffd94d"));
star(512, 118, 52, C("#ffe98a"), 0.8);
// light shaft spilling onto the rug
poly([[420, 310], [604, 310], [760, 830], [270, 830]], C("#ffedb5"), 0.30);

// wall clock: both hands straight up = high noon
circle(168, 150, 62, C("#fdf6e0"));
ring(168, 150, 62, 62, 10, hatCol);
for (let k = 0; k < 12; k++) {
  const a = (k / 12) * Math.PI * 2;
  circle(168 + 48 * Math.sin(a), 150 - 48 * Math.cos(a), k % 3 === 0 ? 5 : 3, ink);
}
line(168, 150, 168, 106, 8, ink);
line(168, 150, 176, 112, 6, sockRed);
circle(168, 150, 7, ink);

// crooked picture frame (the tension shook it)
poly([[800, 96], [952, 122], [936, 244], [784, 218]], hatCol);
poly([[818, 116], [934, 136], [922, 224], [804, 204]], C("#bfe0d8"));
ellipse(868, 196, 52, 20, C("#e8c98a")); // desert hill in the picture
line(868, 196, 868, 150, 12, C("#3e7d4e"));
line(868, 168, 846, 168, 9, C("#3e7d4e")); line(846, 168, 846, 148, 9, C("#3e7d4e"));
line(868, 178, 890, 178, 9, C("#3e7d4e")); line(890, 178, 890, 158, 9, C("#3e7d4e"));

// sofa silhouette, left back
rect(28, 398, 250, 150, C("#7d4b3a"));
rect(28, 398, 250, 46, C("#8d5844"));
rect(16, 452, 44, 110, C("#6e4132")); rect(246, 452, 44, 110, C("#6e4132"));
rect(66, 448, 92, 66, C("#96614c")); rect(164, 448, 92, 66, C("#96614c"));

// houseplant pretending to be a cactus, right back
poly([[902, 520], [978, 520], [962, 600], [918, 600]], C("#b45a35"));
rect(896, 500, 88, 26, C("#c96a40"));
line(940, 505, 940, 368, 34, C("#3e7d4e"));
line(940, 440, 896, 440, 24, C("#3e7d4e")); line(896, 440, 896, 396, 24, C("#3e7d4e"));
line(940, 462, 982, 462, 24, C("#35704a")); line(982, 462, 982, 416, 24, C("#35704a"));
circle(940, 352, 10, C("#e8734a"));

// ---------- rug ----------
ellipse(512, 812, 478, 196, rugRed);
ellipse(512, 812, 438, 172, rugCream);
ellipse(512, 812, 400, 150, rugTeal);
ellipse(512, 812, 362, 130, rugRed);
for (let k = 0; k < 28; k++) { // diamond pattern ring
  const a = (k / 28) * Math.PI * 2;
  const x = 512 + 381 * Math.cos(a), y = 812 + 140 * Math.sin(a);
  poly([[x, y - 11], [x + 11, y], [x, y + 11], [x - 11, y]], rugCream, 0.9);
}
for (let k = 0; k < 36; k++) { // fringe
  const a = (k / 36) * Math.PI * 2;
  if (Math.sin(a) < -0.25) continue;
  line(512 + 472 * Math.cos(a), 812 + 192 * Math.sin(a),
       512 + 498 * Math.cos(a), 812 + 208 * Math.sin(a), 5, rugCream);
}

// long dramatic shadows stretching toward the viewer (absurdly long for noon)
poly([[130, 750], [490, 750], [600, 1010], [60, 1010]], shadow, 0.34);
poly([[650, 765], [805, 765], [960, 1010], [770, 1010]], shadow, 0.34);

// vacuum tyre tracks curving in, then stopping dead
for (let k = 0; k < 9; k++) {
  const t = k / 8, x = 40 + t * 150, y = 940 - t * 150 + Math.sin(t * 3) * 18;
  line(x, y, x + 26, y - 16, 9, C("#6e4132"), 0.65);
  line(x + 34, y + 26, x + 60, y + 10, 9, C("#6e4132"), 0.65);
}

// ---------- robot vacuum (left gunslinger) ----------
// dust puffs kicked up behind it
for (const [x, y, r] of [[92, 700, 34], [128, 742, 44], [70, 752, 28], [150, 690, 24]] as const) {
  circle(x, y, r, dust, 0.75); circle(x - r * 0.3, y - r * 0.3, r * 0.55, C("#e2d0a8"), 0.8);
}
// body: fat disc seen at a low three-quarter angle
ellipse(300, 712, 218, 104, vacDark);
ellipse(300, 690, 218, 104, vacBody);
ellipse(300, 664, 196, 88, vacTop);
ellipse(300, 656, 150, 62, C("#f4f0e6"));
// bumper stripe facing the sock (elliptical, hugging the disc edge)
for (let k = 0; k < 40; k++) {
  const a0 = -0.38 + (k / 40) * 1.45, a1 = -0.38 + ((k + 1) / 40) * 1.45;
  line(300 + 212 * Math.cos(a0), 692 + 100 * Math.sin(a0),
       300 + 212 * Math.cos(a1), 692 + 100 * Math.sin(a1), 24, vacAccent);
  line(300 + 212 * Math.cos(a0), 684 + 100 * Math.sin(a0),
       300 + 212 * Math.cos(a1), 684 + 100 * Math.sin(a1), 6, C("#ffb08a"));
}
// lidar turret wearing a cowboy hat
ellipse(262, 596, 62, 26, vacDark);
rect(232, 556, 60, 42, vacBody);
ellipse(262, 556, 30, 13, vacAccent);
ellipse(262, 540, 104, 26, hatCol);           // hat brim
poly([[212, 540], [228, 478], [296, 478], [314, 540]], hatCol); // crown
poly([[218, 522], [308, 522], [314, 540], [212, 540]], hatDark); // hat band
circle(262, 530, 9, C("#ffd94d"));            // sheriff-ish badge dot
// angry sensor eyes locked on the sock
circle(392, 640, 27, C("#ffffff")); circle(452, 652, 27, C("#ffffff"));
circle(404, 644, 13, ink); circle(464, 656, 13, ink);
circle(408, 639, 4, C("#ffffff")); circle(468, 651, 4, C("#ffffff"));
line(362, 606, 414, 626, 13, ink);            // brows angled down-in
line(486, 620, 434, 634, 13, ink);
// grille mouth: gritted teeth
rect(386, 694, 92, 26, vacDark);
for (let k = 0; k < 6; k++) rect(392 + k * 15, 694, 4, 26, C("#cfd6dd"));
// power button + status light
circle(196, 646, 15, vacAccent); circle(196, 646, 7, C("#ffd9c9"));
circle(160, 676, 8, C("#7dd87d"));
// side brush = gunslinger fingers twitching over an invisible holster
circle(512, 742, 17, vacAccent);
for (const [ex, ey] of [[586, 700], [600, 738], [588, 778], [560, 806]] as const) {
  line(512, 742, ex, ey, 11, C("#f2c14e"));
  circle(ex, ey, 8, C("#f7d67c"));
}
arc(540, 742, 84, -0.7, 0.7, 6, ink, 0.55);   // twitch motion arcs
arc(540, 742, 108, -0.55, 0.55, 6, ink, 0.35);

// ---------- the sock (right gunslinger, standing its ground) ----------
// body: upright L, toe pointing at the vacuum like a boot
poly([[676, 428], [786, 428], [786, 668], [800, 726], [772, 772], [612, 772],
      [578, 748], [590, 706], [652, 688], [676, 640]], sockCol);
// shading along the back edge
poly([[742, 428], [786, 428], [786, 668], [800, 726], [772, 772], [726, 772],
      [736, 660], [734, 500]], sockShade, 0.85);
// cuff with two red stripes
rect(670, 420, 122, 64, sockCol);
rect(670, 436, 122, 15, sockRed);
rect(670, 460, 122, 15, sockRed);
for (let k = 0; k < 8; k++) rect(678 + k * 15, 420, 5, 64, sockShade, 0.7); // ribbing
// grey heel and toe cap, tucked inside the sock silhouette
ellipse(758, 706, 34, 44, sockGrey);
ellipse(626, 742, 40, 30, sockGrey);
arc(626, 742, 34, 2.4, 4.2, 6, C("#6f7b88"));
// a darned patch: this sock has seen things
rect(700, 596, 46, 40, C("#7fa8a0"));
for (let k = 0; k < 4; k++) {
  line(702 + k * 12, 594, 702 + k * 12, 638, 3, C("#5d857c"));
  line(698, 602 + k * 11, 748, 602 + k * 11, 3, C("#5d857c"));
}
// tiny cowboy hat, tilted defiant
ellipse(724, 414, 92, 22, hatCol);
poly([[678, 414], [692, 360], [756, 360], [772, 414]], hatCol);
poly([[684, 398], [766, 398], [772, 414], [678, 414]], sockRed);
// angry eyes staring back (oversized so the defiance reads at a glance)
circle(698, 532, 29, C("#ffffff")); circle(756, 532, 29, C("#ffffff"));
circle(686, 537, 14, ink); circle(744, 537, 14, ink);
circle(681, 531, 5, C("#ffffff")); circle(739, 531, 5, C("#ffffff"));
line(664, 492, 722, 514, 14, ink);
line(790, 492, 732, 514, 14, ink);
// flat unimpressed mouth
line(700, 588, 758, 583, 11, ink);
// sweat drop: brave, but not that brave
poly([[812, 500], [830, 538], [812, 556], [794, 538]], C("#7ec8e8"));
circle(812, 540, 15, C("#7ec8e8"));
// loose thread trailing like a fuse
arc(676, 640, 44, 2.6, 4.4, 5, sockRed);
circle(640, 606, 6, sockRed);

// ---------- centre: lint tumbleweed rolling between them ----------
const twx = 548, twy = 838;
for (let k = 0; k < 14; k++) {
  const a = (k / 14) * Math.PI * 2 + 0.4;
  arc(twx + 16 * Math.cos(a + 1), twy + 12 * Math.sin(a + 1), 34, a, a + 2.4, 6, C("#b99a68"), 0.95);
}
circle(twx, twy, 30, dust, 0.28);
for (let k = 0; k < 10; k++) {
  const a = k * 2.4;
  arc(twx + 14 * Math.cos(a), twy + 10 * Math.sin(a), 26, a, a + 3.6, 5, C("#d8bd8a"), 0.95);
}
for (const [x, y] of [[twx - 20, twy - 14], [twx + 18, twy + 8], [twx + 2, twy - 26]] as const)
  circle(x, y, 7, C("#e8dcbc"));
arc(twx - 92, twy + 30, 60, 3.4, 5.6, 5, dust, 0.8); // its dust trail
// stare-down glint midway between the eyes
star(548, 618, 34, C("#ffd94d"));
star(548, 618, 18, C("#fff3b0"));
// floating dust motes in the light shaft
for (const [x, y, r] of [[470, 420, 5], [540, 470, 4], [500, 540, 6], [590, 400, 4], [440, 500, 4]] as const)
  circle(x, y, r, C("#fff6d8"), 0.9);

// dust-bunny townsfolk watching from the rug's edge
for (const [x, y, r] of [[150, 928, 30], [226, 950, 22], [858, 934, 28], [928, 902, 20]] as const) {
  circle(x, y, r, C("#b8a888"));
  circle(x - r * 0.45, y - r * 0.55, r * 0.55, C("#c6b696"));
  circle(x + r * 0.45, y - r * 0.5, r * 0.5, C("#c6b696"));
  circle(x - r * 0.32, y - r * 0.1, 4.5, ink);
  circle(x + r * 0.32, y - r * 0.1, 4.5, ink);
}
// one dust bunny waves a tiny flag for the underdog; wind streaks cross the rug
line(884, 912, 884, 862, 5, hatCol);
poly([[884, 862], [922, 874], [884, 888]], C("#2e9e97"));
for (const [x, y, len] of [[430, 820, 90], [470, 862, 70], [400, 780, 60]] as const)
  line(x, y, x + len, y - 8, 5, C("#f7e8c4"), 0.75);
// one lost button, collateral damage
circle(420, 902, 17, sockRed);
for (const [dx, dy] of [[-6, -6], [6, -6], [-6, 6], [6, 6]] as const) circle(420 + dx, 902 + dy, 3, ink);

// vignette corners for drama
for (const [x, y] of [[0, 0], [1024, 0], [0, 1024], [1024, 1024]] as const)
  ellipse(x, y, 300, 300, C("#3a2410"), 0.08);

// ---------- downsample + PNG encode ----------
const out = new Uint8Array(1024 * 1024 * 3);
for (let j = 0; j < 1024; j++) for (let i = 0; i < 1024; i++) {
  const o = (j * 1024 + i) * 3;
  for (let ch = 0; ch < 3; ch++) {
    let sum = 0;
    for (let dy = 0; dy < S; dy++) for (let dx = 0; dx < S; dx++)
      sum += buf[((j * S + dy) * W + i * S + dx) * 3 + ch];
    out[o + ch] = Math.round(sum / (S * S));
  }
}
const crcTable = new Int32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  crcTable[n] = c;
}
function crc32(data: Uint8Array): number {
  let c = 0xffffffff;
  for (const b of data) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Uint8Array): Uint8Array {
  const len = new Uint8Array(4);
  new DataView(len.buffer).setUint32(0, data.length);
  const body = new Uint8Array(4 + data.length);
  body.set([...type].map((ch) => ch.charCodeAt(0)), 0);
  body.set(data, 4);
  const crc = new Uint8Array(4);
  new DataView(crc.buffer).setUint32(0, crc32(body));
  const all = new Uint8Array(4 + body.length + 4);
  all.set(len, 0); all.set(body, 4); all.set(crc, 4 + body.length);
  return all;
}
const ihdr = new Uint8Array(13);
const dv = new DataView(ihdr.buffer);
dv.setUint32(0, 1024); dv.setUint32(4, 1024);
ihdr[8] = 8; ihdr[9] = 2; // 8-bit RGB
const raw = new Uint8Array(1024 * (1 + 1024 * 3));
for (let j = 0; j < 1024; j++) {
  raw[j * (1 + 3072)] = 0;
  raw.set(out.subarray(j * 3072, (j + 1) * 3072), j * (1 + 3072) + 1);
}
const png = Buffer.concat([
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
  chunk("IHDR", ihdr),
  chunk("IDAT", deflateSync(raw, { level: 9 })),
  chunk("IEND", new Uint8Array(0)),
]);
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.png"), png);
console.log(`wrote ${join(outDir, "entry.png")} (${png.length} bytes)`);
