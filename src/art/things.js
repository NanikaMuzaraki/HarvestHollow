// Buildings, machines and icons, and buildArt(), which draws every picture once when the game starts
const plank = (p, x, y, w, h, r, gap = 5) => {
  p.rect(x, y, w, h, r[2]);
  for (let j = 0; j < h; j += gap) { p.rect(x, y + j, w, 1, r[3]).rect(x, y + Math.min(h, j + gap) - 1, w, 1, r[1]); for (let i = (j / gap * 13) % 23; i < w; i += 23) p.rect(x + i, y + j, 1, Math.min(h - j, gap) - 1, r[1]); }
};
// Sloping roof made of rows of shingles
const roof = (p, y0, y1, x0, x1, spread, r) => {
  for (let y = y0; y <= y1; y++) {
    const t = (y - y0) / (y1 - y0), a = Math.round(x0 - spread * t), b = Math.round(x1 + spread * t), row = Math.floor((y - y0) / 5), k = (y - y0) % 5;
    for (let x = a; x <= b; x++) {
      const q = x + (row % 2) * 4 + 80, j = q % 8, n = hash2(Math.floor(q / 8), row, 3); let c = r[k === 4 ? 1 : k === 0 ? 3 : 2];
      if (j === 0 || (k === 3 && (j === 1 || j === 7))) c = r[1]; else if (n > .8 && k < 3) c = r[3]; else if (n < .12) c = r[1];
      if (x < a + 2) c = r[4]; if (x > b - 2) c = r[0]; p.px(x, y, c);
    }
  }
  p.rect(x0, y0 - 2, x1 - x0 + 1, 3, r[1]).rect(x0, y0 - 2, x1 - x0 + 1, 1, r[4]);
};
const windowAt = (p, x, y, w, h, lit) => {
  const g = lit ? ['#e4943a', '#f7c14d', '#ffe48a', '#fff6c8'] : RAMP.glass, W = RAMP.wood;
  p.rect(x - 1, y - 1, w + 2, h + 2, W[1]).rect(x, y, w, h, g[2]).rect(x, y, w, 2, g[1]).line(x + 1, y + h - 2, x + w - 3, y + 2, g[3]).rect(x + (w >> 1), y, 1, h, W[1]).rect(x, y + (h >> 1), w, 1, W[1]).rect(x - 2, y + h + 1, w + 4, 2, W[3]);
};
const snowCap = (p, x0, x1, y, s) => { for (let x = x0; x < x1; x++) p.rect(x, y, 1, 5 + Math.floor(hash2(x >> 2, s, 4) * 5), '#f4fbfb'); };
const houseArt = (season, lit, lvl = 0, roofs = RAMP.red, door = RAMP.teal) => paint(100, 98, p => {          // lvl: 1 a kitchen (a stovepipe), 2 an oven and more rooms (a dormer, porch lamps)          // six tiles wide, bottom row 96
  const c = RAMP.cream, W = RAMP.wood, R = roofs, K = door;
  plank(p, 5, 54, 90, 38, c); p.rect(5, 54, 3, 38, W[2]).rect(92, 54, 3, 38, W[1]).rect(5, 54, 90, 4, c[0]);
  for (let x = 4; x < 96; x += 8) p.box(x, 91, 8, 5, RAMP.rock);
  p.box(70, 4, 11, 24, RAMP.rock).rect(68, 3, 15, 3, RAMP.rock[3]).rect(68, 5, 15, 1, RAMP.rock[1]);
  roof(p, 16, 55, 13, 86, 12, R);
  for (let i = 0; i < 17; i++) p.rect(41 - i, 34 + i, i * 2 + 1, 1, c[i < 15 ? 3 : 2]);
  for (let i = 0; i < 20; i++) p.rect(40 - i, 31 + i, 3, 2, R[3]).rect(40 + i, 31 + i, 3, 2, R[1]);
  windowAt(p, 38, 42, 7, 6, lit);
  if (lvl >= 2) { roof(p, 26, 40, 56, 72, 4, R); windowAt(p, 60, 31, 7, 7, lit); }
  if (lvl >= 1) { const I = RAMP.iron; p.rect(24, 12, 5, 22, I[1]).rect(25, 12, 2, 22, I[2]).rect(23, 10, 7, 3, I[3]).rect(23, 12, 7, 1, I[1]); }
  if (season === 3) snowCap(p, 11, 90, 14, 1);
  p.rect(33, 67, 18, 25, W[0]).rect(35, 69, 14, 23, K[2]).rect(35, 69, 14, 1, K[3]); [39, 44].forEach(x => p.rect(x, 70, 1, 22, K[1]));
  p.rect(38, 72, 8, 6, lit ? '#ffe48a' : RAMP.glass[2]).rect(46, 81, 2, 2, RAMP.straw[3]);
  p.rect(29, 62, 26, 3, R[2]).rect(29, 62, 26, 1, R[3]).rect(29, 65, 26, 1, R[0]).rect(31, 92, 22, 4, W[3]).rect(31, 95, 22, 1, W[1]);
  windowAt(p, 13, 68, 12, 12, lit); windowAt(p, 61, 68, 24, 12, lit);
  const petals = [['#f9c2c4', '#f7da7d'], ['#e8754a', '#fff0e8'], ['#f7a83f', '#985a9f'], ['#ffffff', '#dcecef']][season];
  for (const [x, w] of [[11, 16], [59, 28]]) {
    p.box(x, 83, w, 5, W); for (let i = 1; i < w - 1; i += 2) p.rect(x + i, 80 + (i >> 1) % 2, 2, 3, season === 3 ? '#ffffff' : RAMP.green[2 + (i >> 1) % 2]);
    for (let i = 2; i < w - 2; i += 4) p.rect(x + i, 79 + (i >> 2) % 2, 2, 2, petals[(i >> 2) % 2]);
  }
});
const coopArt = (season, lit) => paint(68, 68, p => {
  const c = RAMP.cream, W = RAMP.wood, dark = '#3a2530';
  plank(p, 5, 36, 58, 28, RAMP.red); p.rect(5, 36, 58, 4, RAMP.red[0]).rect(5, 40, 3, 24, c[3]).rect(60, 40, 3, 24, c[2]);
  roof(p, 10, 37, 11, 56, 9, RAMP.straw); if (season === 3) snowCap(p, 9, 60, 8, 5);
  p.rect(33, 45, 16, 19, c[3]).rect(35, 47, 12, 17, lit ? '#f7c14d' : dark).rect(40, 47, 1, 17, c[2]).rect(35, 56, 12, 1, c[2]);
  windowAt(p, 14, 46, 11, 9, lit); p.blob(33, 26, 6, 6, c).blob(33, 26, 4, 4, [dark]).rect(32, 21, 2, 10, c[2]);
  p.rect(52, 55, 9, 9, W[2]).rect(52, 55, 9, 1, W[4]).rect(53, 53, 7, 3, RAMP.straw[3]);
});
const ruinArt = () => paint(68, 68, p => {
  const W = RAMP.wood, G = RAMP.green;
  for (let x = 4; x < 62; x += 8) if (hash2(x, 1, 2) > .2) p.box(x, 58, 8, 6, RAMP.rock);
  plank(p, 5, 46, 16, 13, W); p.rect(5, 30, 4, 30, W[1]).rect(5, 30, 1, 30, W[3]).rect(58, 38, 4, 21, W[1]).rect(58, 38, 1, 21, W[3]).line(9, 34, 40, 56, W[1], 3).line(9, 33, 40, 55, W[3], 2).rect(48, 50, 12, 4, W[2]).rect(48, 50, 12, 1, W[3]);
  p.blob(24, 60, 6, 4, G).blob(52, 60, 7, 4, G).blob(38, 61, 4, 3, G);
});
const barnArt = (season, lit) => paint(84, 84, p => {           // five tiles wide, bottom row 82
  const R = RAMP.red, c = RAMP.cream, W = RAMP.wood, dark = '#3a2530';
  plank(p, 6, 44, 72, 36, R, 6); p.rect(6, 44, 72, 4, R[0]).rect(6, 48, 3, 32, c[3]).rect(75, 48, 3, 32, c[2]);
  for (let x = 5; x < 80; x += 8) p.box(x, 79, 8, 4, RAMP.rock);
  roof(p, 22, 45, 16, 67, 12, RAMP.bark); roof(p, 8, 22, 28, 55, 11, RAMP.bark);
  if (season === 3) { snowCap(p, 16, 68, 6, 2); snowCap(p, 4, 80, 22, 3); }
  p.rect(36, 27, 12, 12, c[3]).rect(38, 29, 8, 10, lit ? '#f7c14d' : dark).rect(41, 29, 2, 10, c[2]).rect(35, 39, 14, 2, W[3]);
  p.rect(28, 54, 28, 26, c[3]).rect(30, 56, 24, 24, R[1]).rect(41, 56, 2, 24, c[3]);
  for (const x0 of [30, 43]) p.line(x0, 56, x0 + 10, 79, c[3], 2).line(x0 + 10, 56, x0, 79, c[3], 2);
  windowAt(p, 12, 56, 9, 8, lit); windowAt(p, 63, 56, 9, 8, lit);
  p.rect(63, 72, 12, 8, W[2]).rect(63, 72, 12, 1, W[4]).rect(64, 69, 10, 4, RAMP.straw[3]).rect(64, 69, 10, 1, RAMP.straw[4]);
});
const barnRuinArt = () => paint(84, 84, p => {
  const W = RAMP.wood, R = RAMP.red, G = RAMP.green;
  for (let x = 5; x < 80; x += 8) if (hash2(x, 3, 2) > .25) p.box(x, 76, 8, 6, RAMP.rock);
  plank(p, 6, 52, 22, 24, R, 6); plank(p, 56, 60, 20, 16, R, 6);
  p.rect(6, 34, 4, 42, W[1]).rect(6, 34, 1, 42, W[3]).rect(74, 44, 4, 32, W[1]).rect(74, 44, 1, 32, W[3]).rect(40, 50, 4, 26, W[1]).rect(40, 50, 1, 26, W[3]);
  p.line(10, 38, 50, 66, W[1], 3).line(10, 37, 50, 65, W[3], 2).line(44, 54, 76, 46, W[1], 3).rect(30, 70, 16, 5, RAMP.straw[2]).rect(30, 70, 16, 1, RAMP.straw[4]);
  p.blob(20, 78, 7, 4, G).blob(62, 78, 8, 4, G).blob(46, 79, 4, 3, G);
});
const pressArt = f => paint(18, 24, p => {
  const W = RAMP.wood, I = RAMP.iron, d = [0, 1, 2][f];
  p.rect(2, 4, 3, 18, W[1]).rect(2, 4, 1, 18, W[3]).rect(13, 4, 3, 18, W[1]).rect(13, 4, 1, 18, W[3]).box(1, 2, 16, 3, W);
  p.rect(8, 5, 2, 5 + d, I[3]).box(4, 10 + d, 10, 3, W).box(4, 16, 10, 5, RAMP.cream).rect(5, 15, 8, 1, f ? RAMP.straw[3] : RAMP.cream[2]).box(3, 21, 12, 2, W);
  p.rect(5 + d * 2, 5, 4, 1, I[4]).rect(9 - d, 6, 3, 1, I[2]);
});
const cowArt = (v, f) => paint(30, 24, p => {                    // facing right. f: 0 stand, 1 and 2 steps, 3 graze, 4 graze chewing, 5 swishing its tail
  const r = COW[v], dark = r[0], step = f === 1 ? 1 : f === 2 ? -1 : 0, low = f === 3 || f === 4, hy = low ? 7 : 0, legs = [[7, -step], [10, step], [19, step], [22, -step]];
  for (const [x, s] of legs) p.rect(x + s, 15, 3, 6, r[1]).rect(x + s, 20, 3, 2, dark);
  p.blob(14, 11, 10.5, 6.2, r);
  if (v === 1) for (const [x, y, a] of [[9, 8, 3], [16, 12, 3.5], [20, 7, 2.4], [12, 14, 2]]) p.blob(x, y, a, a * .8, ['#2d2436', '#3e3448', '#514a5e']);
  p.rect(12, 16, 4, 2, '#e89a98').px(12, 18, '#e89a98').px(15, 18, '#e89a98');
  const tx = f === 5 ? 1 : 3; p.line(4, 8, tx, 15, r[1]).rect(tx - 1, 15, 3, 3, dark);
  p.blob(25, 8 + hy, 4.2, 3.8, r).rect(26, 10 + hy, 4, 3, '#e8b0a0').px(28, 11 + hy, '#a05a5a').px(26, 7 + hy, INK);
  if (f === 4) p.rect(26, 13 + hy, 3, 1, '#e8b0a0');
  p.rect(21, 4 + hy, 3, 2, r[1]).rect(24, 3 + hy, 1, 2, '#f6e9c6').rect(27, 3 + hy, 1, 2, '#f6e9c6');
});
const COW = [['#4a2a22', '#6e4030', '#9a6448', '#c08a60', '#e0b688'], ['#8d8fa8', '#b8bccb', '#dcdfe2', '#f5f4ec', '#ffffff'], ['#8a5a2b', '#b88a50', '#d8b27a', '#f0d4a0', '#fff0d0']];
const GOAT = [['#5a5668', '#8d8fa8', '#c6c3cb', '#e6e3e0', '#ffffff'], ['#3b2a2a', '#5e4038', '#87604a', '#a98062', '#cda684'], ['#2b2735', '#3a3646', '#514d60', '#6d6a7c', '#8f8a9a']];
const goatArt = (v, f) => paint(30, 24, p => {                   // the same frames as a cow
  const r = GOAT[v], step = f === 1 ? 1 : f === 2 ? -1 : 0, hy = f === 3 || f === 4 ? 7 : 0;
  for (const [x, s] of [[9, -step], [11, step], [18, step], [20, -step]]) p.rect(x + s, 15, 2, 6, r[1]).rect(x + s, 20, 2, 2, r[0]);
  p.blob(14.5, 12, 8, 4.8, r).rect(6, f === 5 ? 6 : 7, 2, 4, r[2]).px(6, f === 5 ? 5 : 6, r[4]).rect(20, 8 + hy * .5, 3, 5, r[2]);
  p.blob(23.5, 8 + hy, 3.2, 3, r).rect(25, 9 + hy, 3, 2, r[3]).px(27, 9 + hy, r[0]).px(24, 7 + hy, INK).rect(20, 7 + hy, 2, 2, r[1]).rect(24, 11 + hy, 1, 3, r[4]);
  p.rect(22, 3 + hy, 1, 3, '#e2cda3').px(21, 2 + hy, '#bfa283').rect(24, 3 + hy, 1, 2, '#f6e9c6').px(23, 2 + hy, '#e2cda3'); if (f === 4) p.rect(25, 11 + hy, 2, 1, r[1]);
});
const SHEEP = [['#b0a48f', '#d2c7b0', '#ebe3d2', '#f9f5ea', '#ffffff'], ['#6b4a34', '#8f6644', '#b98a5c', '#d9b27e', '#f0d4a0'], ['#33303f', '#4a4759', '#656278', '#85829a', '#a9a5b3']];
const sheepArt = (v, f) => paint(30, 24, p => {
  const r = SHEEP[v], face = v === 2 ? '#d8c4a4' : '#4a3a42', dim = v === 2 ? '#b09a7c' : '#33283a', step = f === 1 ? 1 : f === 2 ? -1 : 0, hy = f === 3 || f === 4 ? 7 : 0;
  for (const [x, s] of [[9, -step], [12, step], [18, step], [20, -step]]) p.rect(x + s, 16, 2, 5, face).rect(x + s, 20, 2, 2, dim);
  p.blob(14, 11.5, 9.5, 6.6, r); for (const [x, y] of [[7, 8], [12, 6], [17, 6.5], [21, 10], [6, 13], [11, 15], [17, 15]]) p.blob(x, y, 2.8, 2.4, r); if (f === 5) p.blob(4, 11, 2, 2, r);
  p.blob(24, 10 + hy, 3, 3.2, [dim, face, face]).px(25, 9 + hy, v === 2 ? INK : '#fffbe6').rect(20, 9 + hy, 2, 2, dim).blob(23, 7 + hy, 2.6, 1.8, r); if (f === 4) p.rect(25, 13 + hy, 2, 1, dim);
});
// The stall comes in two layers, so Elara can stand between them
const stallArt = back => paint(56, 60, p => {
  const W = RAMP.wood;
  if (back) { p.rect(4, 14, 3, 42, W[1]).rect(4, 14, 1, 42, W[3]).rect(49, 14, 3, 42, W[1]).rect(49, 14, 1, 42, W[3]); return; }
  p.rect(3, 40, 50, 16, W[2]).rect(3, 40, 50, 3, W[4]).rect(3, 43, 50, 1, W[0]); for (let x = 9; x < 53; x += 8) p.rect(x, 44, 1, 12, W[1]); p.rect(3, 55, 50, 1, W[0]);
  p.rect(7, 36, 13, 5, W[1]).rect(36, 36, 13, 5, W[1]); [[9, 35], [13, 34], [17, 35]].forEach(([x, y]) => p.blob(x, y, 2.6, 2.6, RAMP.purple)); [[39, 34], [45, 34]].forEach(([x, y]) => p.blob(x, y, 3.6, 3, RAMP.orange));
  for (let x = 1; x < 55; x++) { const on = Math.floor((x - 1) / 6) % 2, r = on ? RAMP.teal : RAMP.cream, d = (x - 1) % 6; p.rect(x, 4, 1, 12, r[on ? 2 : 3]).rect(x, 4, 1, 2, r[4]).rect(x, 16, 1, d === 0 || d === 5 ? 2 : 4, r[on ? 1 : 2]); }
});
const binArt = () => paint(34, 26, p => { const W = RAMP.wood, S_ = RAMP.straw, I = RAMP.iron[1]; plank(p, 2, 10, 30, 14, W, 7); p.rect(2, 10, 2, 14, I).rect(30, 10, 2, 14, I).rect(1, 5, 32, 6, W[3]).rect(1, 5, 32, 1, W[4]).rect(1, 10, 32, 1, W[0]).rect(14, 9, 6, 4, S_[2]).rect(14, 9, 6, 1, S_[4]); });
const fenceArt = (l, r, u) => paint(16, 26, p => {
  const c = RAMP.cream; for (const [on, x] of [[l, 0], [r, 8]]) if (on) p.rect(x, 11, 8, 3, c[3]).rect(x, 13, 8, 1, c[1]).rect(x, 17, 8, 3, c[3]).rect(x, 19, 8, 1, c[1]);
  if (u) p.rect(7, 0, 2, 12, c[2]); p.rect(6, 7, 4, 17, c[3]).rect(9, 8, 1, 16, c[1]).rect(7, 6, 2, 1, c[4]);
});
const signArt = () => paint(18, 22, p => { const W = RAMP.wood; p.rect(8, 12, 3, 9, W[1]).box(1, 3, 16, 10, W).rect(3, 6, 10, 1, W[0]).rect(3, 9, 7, 1, W[0]); });
const bridgeArt = whole => paint(36, 58, p => {
  const W = RAMP.wood, post = (x, y, h) => p.rect(x, y, 3, h, W[1]).rect(x, y, 1, h, W[3]);
  for (let y = 3; y < 54; y += 5) { if (!whole && y > 12 && y < 42) continue; p.box(3, y, 30 - (!whole && (y === 8 || y === 43) ? 14 : 0), 5, W); }
  if (whole) { post(2, 0, 56); post(31, 0, 56); } else [[2, 0], [31, 0], [2, 42], [31, 42], [2, 24]].forEach(([x, y]) => post(x, y, 12));
});
const chestArt = () => paint(18, 20, p => { const W = RAMP.wood; p.rect(1, 8, 16, 10, W[2]).rect(1, 8, 16, 1, W[0]).rect(1, 2, 16, 6, W[3]).rect(2, 1, 14, 1, W[4]).rect(1, 17, 16, 1, W[1]); [3, 13].forEach(x => p.rect(x, 2, 2, 16, RAMP.iron[2])); p.rect(7, 6, 4, 5, RAMP.straw[3]).rect(8, 8, 2, 2, INK); });
const jarArt = f => paint(18, 24, p => { const g = RAMP.glass; p.rect(3, 9, 12, 13, f ? '#e8754a' : g[2]).rect(2, 11, 14, 9, f ? '#cc4a3a' : g[1]).rect(3, 11, 2, 9, g[4]).rect(3, 21, 12, 1, g[0]); if (f) p.rect(8, 11 + f, 2, 2, '#f8a868').rect(13, 19 - f, 2, 2, '#f8a868'); p.rect(4, 6, 10, 3, RAMP.straw[2]).rect(4, 6, 10, 1, RAMP.straw[4]).blob(9, 5, 7, 3, RAMP.red).rect(6, 14, 7, 4, RAMP.cream[3]); });
const sprinklerArt = () => paint(16, 18, p => { const I = RAMP.iron; p.rect(7, 8, 2, 7, I[2]).box(4, 13, 8, 3, I).rect(2, 6, 12, 2, I[3]).rect(2, 7, 12, 1, I[1]).blob(8, 5, 3, 3, RAMP.teal).px(2, 5, I[4]).px(13, 5, I[4]); });

// ---- phase 5: automation ----
const beltArt = f => paint(16, 16, p => {                          // pointing right; f moves the chevrons along
  const I = RAMP.iron; p.rect(0, 2, 16, 12, '#3a3646').rect(0, 2, 16, 2, I[1]).rect(0, 12, 16, 2, I[1]).rect(0, 2, 16, 1, I[3]).rect(0, 13, 16, 1, I[0]);
  for (let x = -8; x < 24; x += 8) { const c = x + f * 2; for (let i = 0; i < 4; i++) { p.px(c + i, 4 + i, '#7b778b').px(c + i, 11 - i, '#7b778b'); } }
  for (const x of [1, 14]) p.rect(x, 3, 1, 10, I[2]);
}, null);
const sprinklerPlus = (R, big) => paint(16, 18, p => { const I = RAMP.iron; p.rect(7, 8, 2, 7, I[2]).box(3, 13, 10, 3, I).rect(1, 6, 14, 2, R[3]).rect(1, 7, 14, 1, R[1]).blob(8, 5, big ? 4 : 3, 3, R).px(1, 5, R[4]).px(14, 5, R[4]); if (big) p.rect(7, 0, 2, 3, R[3]).px(4, 2, R[4]).px(11, 2, R[4]); });
const towerArt = () => paint(18, 38, p => { const I = RAMP.steel, K = RAMP.teal; p.rect(7, 12, 4, 24, I[1]).rect(7, 12, 1, 24, I[3]).box(2, 33, 14, 4, RAMP.rock).blob(9, 8, 7, 6, K).rect(3, 8, 12, 1, K[1]).rect(1, 13, 16, 2, I[2]).px(1, 12, I[4]).px(16, 12, I[4]).rect(8, 1, 2, 2, I[3]); for (const y of [18, 24, 30]) p.rect(5, y, 8, 1, I[2]); });
const harvesterArt = (f, lit) => paint(20, 26, p => {
  const I = RAMP.steel, O = RAMP.orange; p.box(3, 10, 14, 11, I).rect(3, 10, 14, 2, I[3]).rect(5, 13, 10, 4, '#2a2f44').rect(6, 14, 3, 2, lit ? '#9adbbf' : '#cc4a3a').rect(11, 14, 3, 2, lit ? '#9adbbf' : '#cc4a3a');
  p.box(2, 21, 16, 4, RAMP.iron).rect(4, 22, 2, 2, INK).rect(14, 22, 2, 2, INK).rect(9, 5, 2, 5, I[2]).blob(10, 4, 2, 2, O);
  const a = f ? 2 : 0; p.line(17, 13, 19, 8 + a, I[2], 2).rect(17, 6 + a, 3, 2, O[3]).line(3, 13, 1, 8 - a, I[2], 2).rect(0, 6 - a, 3, 2, O[3]);
});
const planterArt = (f, lit) => paint(20, 22, p => {
  const W = RAMP.wood, G = RAMP.green; p.rect(4, 2, 12, 3, G[3]).rect(3, 4, 14, 9, W[2]).rect(3, 4, 14, 2, W[4]).rect(4, 12, 12, 1, W[0]).rect(8, 7, 4, 4, RAMP.cream[3]).rect(9, 8, 2, 2, G[2]);
  p.box(5, 13, 10, 4, RAMP.iron).rect(9, 17, 2, 2 + f, RAMP.iron[1]).blob(4, 18, 3, 3, RAMP.iron).blob(16, 18, 3, 3, RAMP.iron).px(15, 6, lit ? '#9adbbf' : '#cc4a3a');
});
const windmillArt = () => paint(22, 34, p => { const W = RAMP.wood, C = RAMP.cream; for (let y = 6; y < 31; y++) { const w = Math.round(4 + (y - 6) * .28); p.rect(11 - w, y, w * 2, 1, y % 5 ? C[3] : C[2]); } p.rect(8, 23, 6, 8, W[1]).rect(9, 24, 4, 7, W[0]).rect(5, 3, 12, 4, RAMP.red[2]).rect(5, 3, 12, 1, RAMP.red[3]).rect(9, 12, 4, 4, RAMP.glass[2]).box(3, 31, 16, 3, RAMP.rock); });
const bladesArt = () => paint(34, 34, p => {                       // four sails, turned by the renderer around the middle
  const W = RAMP.wood, C = RAMP.cream, rot = [(a, b) => [a, b], (a, b) => [-b, a], (a, b) => [-a, -b], (a, b) => [b, -a]];
  for (const r of rot) { for (let a = 1; a <= 15; a++) for (let b = 0; b <= 1; b++) { const [x, y] = r(a, b); p.px(17 + x, 17 + y, W[1]); } for (let a = 4; a <= 15; a++) for (let b = -4; b <= -1; b++) { const [x, y] = r(a, b); p.px(17 + x, 17 + y, (a + b) % 3 ? C[3] : C[2]); } }
  p.blob(17.5, 17.5, 2.5, 2.5, RAMP.iron);
});
const wheelArt = () => paint(26, 26, p => { const W = RAMP.wood; for (let a = 0; a < 8; a++) { const c = Math.cos(a * Math.PI / 4), s = Math.sin(a * Math.PI / 4); p.line(13, 13, 13 + c * 11, 13 + s * 11, W[2], 2).rect(Math.round(13 + c * 11) - 2, Math.round(13 + s * 11) - 2, 4, 4, W[3]); } p.blob(13, 13, 3, 3, RAMP.iron); for (let a = 0; a < 40; a++) p.px(13 + Math.cos(a / 40 * 6.283) * 9, 13 + Math.sin(a / 40 * 6.283) * 9, W[1]); });
const wheelFrame = () => paint(28, 30, p => { const W = RAMP.wood; p.rect(1, 10, 3, 19, W[1]).rect(1, 10, 1, 19, W[3]).rect(24, 10, 3, 19, W[1]).rect(24, 10, 1, 19, W[3]).box(0, 26, 28, 3, RAMP.rock).rect(4, 13, 20, 2, W[2]); });
const solarArt = () => paint(20, 18, p => { const K = ['#1c2a4a', '#2c4470', '#4a6ea8', '#8fb4e0', '#d6e8ff']; p.rect(9, 11, 2, 5, RAMP.iron[2]).box(5, 15, 10, 2, RAMP.iron); for (let y = 0; y < 3; y++) for (let x = 0; x < 4; x++) p.rect(1 + x * 5, 1 + y * 4, 4, 3, K[2]).px(1 + x * 5, 1 + y * 4, K[4]).rect(2 + x * 5, 3 + y * 4, 3, 1, K[1]); p.rect(0, 0, 20, 1, RAMP.iron[3]).rect(0, 13, 20, 1, RAMP.iron[1]); });

// ---- 16 x 16 icons ----
const ICON = (() => {
  const { wood: W, iron: I, teal: K, straw: Y, red: R, green: G, white: N, cream: C, purple: V, orange: O, rock } = RAMP;
  // Tools come in four metals: plain iron, copper, steel and gold. The can is the same shape in teal, copper or steel
  const TOOL = {
    hoe: (p, I) => p.line(3, 13, 11, 4, W[1], 2).line(3, 12, 11, 3, W[3]).rect(8, 2, 6, 2, I[3]).rect(12, 3, 2, 4, I[2]),
    can: (p, K) => p.box(4, 6, 7, 7, K).rect(5, 4, 5, 1, K[3]).rect(10, 5, 1, 2, K[1]).line(11, 10, 14, 6, K[2]).rect(13, 5, 2, 2, K[4]).rect(2, 7, 1, 4, K[1]).rect(2, 6, 2, 1, K[1]).rect(2, 11, 2, 1, K[1]),
    axe: (p, I) => p.line(4, 13, 10, 4, W[1], 2).line(4, 12, 10, 3, W[3]).rect(9, 2, 4, 6, I[2]).rect(12, 1, 2, 8, I[4]).rect(9, 7, 3, 1, I[1]),
    pickaxe: (p, I) => p.line(4, 13, 10, 5, W[1], 2).line(4, 12, 10, 4, W[3]).line(4, 3, 9, 3, I[3], 2).line(9, 3, 13, 9, I[2], 2).px(3, 4, I[4]).px(13, 10, I[4])
  };
  const o = {
    wood: p => p.box(2, 8, 11, 4, W).box(3, 4, 11, 4, W).rect(2, 8, 2, 4, W[4]).rect(3, 4, 2, 4, W[4]),
    stone: p => p.blob(6, 9, 4.6, 4, rock).blob(10, 8, 4, 4, rock),
    hay: p => { p.box(2, 5, 12, 8, Y); for (let x = 3; x < 13; x += 2) p.px(x, 7 + x % 3, Y[1]).px(x + 1, 10 - x % 3, Y[4]); p.rect(5, 5, 1, 8, R[2]).rect(10, 5, 1, 8, R[2]); },
    egg: p => p.blob(8, 8.5, 4.4, 5.4, RAMP.brownegg),
    milk: p => p.rect(5, 5, 6, 9, N[3]).rect(5, 5, 2, 9, N[4]).rect(10, 5, 1, 9, N[1]).rect(6, 2, 4, 3, N[2]).rect(6, 1, 4, 1, K[2]).rect(5, 8, 6, 3, K[2]).rect(5, 8, 6, 1, K[3]),
    goat_milk: p => p.rect(5, 5, 6, 9, N[3]).rect(5, 5, 2, 9, N[4]).rect(10, 5, 1, 9, N[1]).rect(6, 2, 4, 3, N[2]).rect(6, 1, 4, 1, '#4c6a8f').rect(5, 8, 6, 3, '#4c6a8f').rect(5, 8, 6, 1, '#86a8c8'),
    wool: p => { const W = RAMP.cream; p.blob(8, 9, 6, 4.6, W).blob(5, 7, 3, 2.6, W).blob(10, 6, 3.4, 2.8, W).rect(5, 9, 4, 1, W[2]).rect(9, 11, 3, 1, W[1]); },
    goat_cheese: p => { const W = RAMP.cream; p.blob(8, 9, 6, 4, W).rect(2, 9, 12, 3, W[2]).rect(3, 12, 10, 1, W[1]).rect(6, 7, 4, 1, '#63a43f').px(5, 8, '#3a7a37').px(10, 8, '#3a7a37'); },
    cheese: p => { for (let i = 0; i < 9; i++) p.rect(2 + i, 12 - i, 12 - i, i + 1, Y[i < 2 ? 2 : 3]); p.rect(2, 12, 12, 2, Y[1]).px(6, 10, Y[1]).px(9, 8, Y[1]).px(10, 11, Y[1]); },
    gear: p => { p.blob(8, 8, 6, 6, I); for (const [x, y] of [[7, 0], [7, 14], [0, 7], [14, 7], [2, 2], [12, 2], [2, 12], [12, 12]]) p.rect(x, y, 2, 2, I[2]); p.blob(8, 8, 2.4, 2.4, ['#2a1d2e']); },
    bolt: p => p.line(10, 1, 5, 9, Y[3], 2).line(5, 8, 11, 8, Y[3], 2).line(11, 8, 6, 15, Y[3], 2),
    feeder: p => p.box(2, 7, 12, 7, W).rect(3, 4, 10, 3, Y[3]).rect(3, 4, 10, 1, Y[4]).rect(5, 2, 6, 2, I[3]).rect(7, 9, 2, 2, I[2]),
    collector: p => p.box(2, 6, 12, 8, W).rect(2, 6, 12, 2, W[4]).blob(6, 4, 2.4, 2.8, RAMP.brownegg).rect(9, 2, 3, 4, N[3]).rect(9, 1, 3, 1, K[2]),
    coins: p => p.blob(8, 8, 5.6, 5.6, Y).rect(7, 5, 2, 6, Y[1]),
    sun: p => { p.blob(8, 8, 4, 4, Y); [[8, 2], [8, 13], [2, 8], [13, 8], [4, 4], [12, 4], [4, 12], [12, 12]].forEach(([x, y]) => p.px(x, y, Y[2])); },
    rain: p => { p.blob(5, 6, 4, 3, N).blob(10, 6, 5, 4, N); [[4, 11], [8, 12], [12, 11]].forEach(([x, y]) => p.rect(x, y, 1, 3, '#84c0c6')); },
    snow: p => { p.blob(5, 6, 4, 3, N).blob(10, 6, 5, 4, N); [[4, 12], [8, 13], [12, 12]].forEach(([x, y]) => p.px(x, y, '#ffffff')); },
    turnip: p => p.blob(8, 9, 5.4, 5, V).rect(6, 12, 5, 1, '#ffffff').px(8, 14, '#f5f4ec').frond(8, 5, 5, 2, G).frond(8, 5, 11, 2, G),
    potato: p => p.blob(8, 9, 6, 5, W).px(6, 8, W[1]).px(10, 10, W[1]).px(8, 6, W[1]),
    cauliflower: p => p.frond(7, 13, 2, 7, G).frond(8, 13, 13, 7, G).blob(8, 7, 5, 4.6, C).blob(5, 5, 2.6, 2.4, C).blob(11, 5, 2.6, 2.4, C).frond(7, 13, 5, 10, G).frond(8, 13, 11, 10, G),
    tomato: p => p.blob(8, 9, 5.6, 5, R).frond(8, 4, 5, 5, G).frond(8, 4, 11, 5, G).px(8, 3, G[1]),
    corn: p => { p.blob(8, 7, 3.4, 5.6, Y); for (let y = 3; y < 11; y += 2) p.px(7, y, Y[1]).px(9, y + 1, Y[1]); p.frond(7, 13, 3, 7, G).frond(8, 13, 12, 7, G); },
    pumpkin: p => p.blob(8, 9, 6.4, 5, O).rect(5, 6, 1, 7, O[1]).rect(10, 6, 1, 7, O[1]).rect(8, 2, 2, 3, G[1]),
    cranberry: p => p.blob(5, 10, 3, 3, R).blob(11, 10, 3, 3, R).blob(8, 6, 3, 3, R).frond(8, 4, 12, 2, G),
    winterroot: p => p.blob(8, 8, 4.4, 4, N).blob(8, 11, 2, 3, N).frond(8, 5, 5, 2, K).frond(8, 5, 11, 2, K)
  };
  for (const id in TOOL) [id === 'can' ? K : I, RAMP.copper, RAMP.steel, RAMP.gold].forEach((r, l) => { o[l ? id + l : id] = p => { TOOL[id](p, r); if (l >= 2) p.px(id === 'can' ? 7 : 12, id === 'can' ? 9 : 2, Y[4]); }; });
  const tint = { turnip: V, potato: W, cauliflower: K, tomato: R, corn: Y, pumpkin: O, cranberry: R, winterroot: RAMP.glass, radish: R, strawberry: R, wheat: Y, melon: G, eggplant: V, yam: O, frostberry: RAMP.glass, cabbage: RAMP.teal };
  for (const id in CROPS) {
    const r = tint[id];
    o[id + '_seed'] = p => { p.rect(3, 2, 10, 12, C[3]).rect(3, 2, 10, 2, r[2]).rect(3, 12, 10, 2, r[2]).rect(12, 4, 1, 8, C[1]).blob(8, 8, 3, 3, r).rect(8, 4, 1, 2, G[2]); };
    o[id + '_jar'] = p => { p.rect(3, 5, 10, 9, r[2]).rect(3, 5, 2, 9, r[4]).rect(12, 5, 1, 9, r[1]).rect(4, 2, 8, 2, Y[2]).rect(4, 2, 8, 1, Y[4]).rect(5, 8, 6, 4, C[4]).rect(7, 9, 2, 2, r[1]); };
  }
  return o;
})();
const Art = { tree: [], pine: [], sapling: [], weed: [], crop: {}, fence: {}, icon: {}, url: {} };
function buildArt() {
  buildSouthArt();
  for (let s = 0; s < 4; s++) { Art.tree[s] = [0, 1, 2].map(v => treeArt(s, v)); Art.pine[s] = [0, 1, 2].map(v => pineArt(s, v)); Art.sapling[s] = saplingArt(s); Art.weed[s] = [0, 1, 2].map(v => weedArt(s, v)); }
  Art.rock = [0, 1].map(rockArt); Art.twig = [0, 1].map(twigArt); Art.hen = [0, 1, 2].map(v => [0, 1, 2].map(f => henArt(v, f)));
  for (const id in CROPS) Art.crop[id] = [0, 1, 2, 3, 4, 5].map(n => cropArt(id, n));
  const homes = (...c) => [0, 1, 2].map(l => [0, 1, 2, 3].map(s => [houseArt(s, 0, l, ...c), houseArt(s, 1, l, ...c)])); Art.homes = [homes(), homes(RAMP.steel, RAMP.red), homes(RAMP.green, RAMP.orange), homes(RAMP.purple, RAMP.green)]; Art.coop = [0, 1, 2, 3].map(s => [coopArt(s, 0), coopArt(s, 1)]);
  Art.ruin = ruinArt(); Art.stallBack = stallArt(true); Art.stall = stallArt(false); Art.bin = binArt(); Art.sign = signArt(); Art.bridge = [bridgeArt(false), bridgeArt(true)];
  Art.chest = chestArt(); Art.jar = [0, 1, 2].map(jarArt); Art.press = [0, 1, 2].map(pressArt); Art.cow = [0, 1, 2].map(v => [0, 1, 2, 3, 4, 5].map(f => cowArt(v, f))); Art.goat = [0, 1, 2].map(v => [0, 1, 2, 3, 4, 5].map(f => goatArt(v, f))); Art.sheep = [0, 1, 2].map(v => [0, 1, 2, 3, 4, 5].map(f => sheepArt(v, f)));
  Art.barn = [0, 1, 2, 3].map(s => [barnArt(s, 0), barnArt(s, 1)]); Art.barnRuin = barnRuinArt(); Art.belt = [0, 1, 2, 3].map(beltArt); Art.sprinkler2 = sprinklerPlus(RAMP.straw, 0); Art.sprinkler3 = sprinklerPlus(RAMP.steel, 1); Art.tower = towerArt(); Art.harvester = [0, 1].flatMap(l => [0, 1].map(f => harvesterArt(f, l))); Art.planter = [0, 1].flatMap(l => [0, 1].map(f => planterArt(f, l)));
  Art.windmill = windmillArt(); Art.blades = bladesArt(); Art.wheel = wheelArt(); Art.wheelFrame = wheelFrame(); Art.solar = solarArt();
  Art.clouds = cloudArt(); Art.treeShade = treeShadeArt(); Art.puff = paint(9, 11, p => p.blob(4.5, 6, 3.6, 3, RAMP.cream));
  Art.drop = paint(9, 11, p => p.blob(4.5, 6.6, 3.2, 3.4, RAMP.white).rect(4, 1, 1, 3, RAMP.white[3]).rect(3, 3, 3, 1, RAMP.white[3]).px(3, 5, '#ffffff')); Art.sprinkler = sprinklerArt(); Art.egg = paint(10, 10, p => p.blob(5, 5, 3, 3.6, RAMP.brownegg));
  Art.elaras = [STAND, STAND + 1, STAND + 2].map(f => drawPerson(ELARA, 'down', f)); Art.elara = Art.elaras[0];
  for (const f of FENCES) { const has = (x, y) => FENCES.some(q => q.x === x && q.y === y), k = [has(f.x - 1, f.y), has(f.x + 1, f.y), has(f.x, f.y - 1)].map(Number); f.k = k.join(''); if (!Art.fence[f.k]) Art.fence[f.k] = fenceArt(...k); }
  Object.assign(Art.icon, { sprinkler: Art.sprinkler, chest: Art.chest, jar: Art.jar[0], press: Art.press[0], belt: Art.belt[0], sprinkler2: Art.sprinkler2, sprinkler3: Art.sprinkler3, tower: Art.tower, harvester: Art.harvester[2], planter: Art.planter[2], windmill: Art.windmill, waterwheel: Art.wheel, solar: Art.solar, hen: Art.hen[0][0], cow: Art.cow[0][0], goat: Art.goat[0][0], sheep: Art.sheep[0][0], coop: Art.coop[0][0], barn: Art.barn[0][0], elara: Art.elara });
  for (const id in ICON) Art.icon[id] = paint(16, 16, ICON[id]);
  for (const id in Art.icon) Art.url[id] = Art.icon[id].toDataURL();
  buildVillageArt(); buildMineArt(); buildKitchenArt();
}
