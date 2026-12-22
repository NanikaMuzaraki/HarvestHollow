// Hollow Village: its buildings, the board, the fountain, the dock and lamps, fish, and the villagers' faces. Called from buildArt().
// A building on a footprint of w by h tiles is drawn from 30 pixels above it. o: roof and wall colours, and what makes it this building
const vhouseArt = (w, h, o, season, lit) => paint(w * 16 + 4, h * 16 + 30, p => {
  const W = w * 16 + 4, B = h * 16 + 28, wall = o.wall, top = 30 + (h > 4 ? 22 : 14), dx = W >> 1, Wd = RAMP.wood;
  plank(p, 5, top, W - 10, B - top - 3, wall); p.rect(5, top, 3, B - top - 3, wall[1]).rect(W - 8, top, 3, B - top - 3, wall[0]).rect(5, top, W - 10, 3, wall[0]);
  for (let x = 4; x < W - 4; x += 8) p.box(x, B - 4, Math.min(8, W - 4 - x), 4, RAMP.rock);
  if (o.chimney) p.box(W - 26, 2, 9, 20, RAMP.rock).rect(W - 28, 1, 13, 3, RAMP.rock[3]);
  roof(p, 9, top + 2, 10, W - 11, 7, o.roof); if (season === 3) snowCap(p, 4, W - 4, 7, w * 7);
  p.rect(dx - 8, B - 27, 16, 23, Wd[0]).rect(dx - 6, B - 25, 12, 21, o.door[2]).rect(dx - 6, B - 25, 12, 1, o.door[3]).rect(dx, B - 25, 1, 21, o.door[1]).rect(dx + 3, B - 15, 2, 2, RAMP.straw[3]);
  p.rect(dx - 10, B - 4, 20, 3, Wd[3]).rect(dx - 10, B - 2, 20, 1, Wd[1]);
  windowAt(p, 12, B - 24, 12, 10, lit); windowAt(p, W - 24, B - 24, 12, 10, lit);
  p.box(dx - 11, top - 4, 22, 12, Wd).rect(dx - 9, top - 2, 18, 8, RAMP.cream[3]);                          // the sign: a picture goes on it after
  if (o.awning) for (let x = 10; x < W - 10; x += 4) p.rect(x, top + 8, 4, 5, (x >> 2) % 2 ? o.awning[3] : RAMP.white[3]).rect(x, top + 12, 4, 1, (x >> 2) % 2 ? o.awning[1] : RAMP.white[1]);
  if (o.flowers) for (const x of [10, W - 26]) { p.box(x, B - 12, 16, 4, Wd); for (let i = 1; i < 15; i += 3) p.rect(x + i, B - 15, 2, 3, i % 2 ? RAMP.blossom[3] : RAMP.straw[3]).px(x + i, B - 12, RAMP.green[2]); }
  if (o.logs) for (let i = 0; i < 3; i++) p.blob(W - 9 - i * 4, B - 5 - (i === 1 ? 4 : 0), 3, 3, RAMP.wood);
  if (o.anvil) p.rect(2, B - 9, 10, 3, RAMP.iron[2]).rect(4, B - 6, 6, 5, RAMP.iron[1]).rect(2, B - 9, 10, 1, RAMP.iron[4]);
  if (o.net) for (let y = top + 4; y < B - 8; y += 3) for (let x = W - 14; x < W - 6; x += 3) p.px(x + (y % 2), y, RAMP.cream[2]);
  if (o.cross) p.rect(dx - 2, top - 21, 4, 12, RAMP.red[2]).rect(dx - 6, top - 17, 12, 4, RAMP.red[2]).rect(dx - 2, top - 21, 4, 1, RAMP.red[3]);
});
const HOUSE_LOOK = {
  hazel: { roof: RAMP.purple, wall: RAMP.cream, door: RAMP.green, flowers: 1, sign: 'hazel' },
  clinic: { roof: RAMP.white, wall: RAMP.white, door: RAMP.red, cross: 1, sign: 'tonic' },
  flowers: { roof: RAMP.blossom, wall: RAMP.cream, door: RAMP.teal, flowers: 1, awning: RAMP.blossom, sign: 'tomato_seed' },
  lumber: { roof: RAMP.green, wall: RAMP.wood, door: RAMP.straw, logs: 1, chimney: 1, sign: 'wood' },
  forge: { roof: RAMP.rock, wall: RAMP.red, door: RAMP.iron, chimney: 1, anvil: 1, sign: 'pickaxe' },
  tackle: { roof: RAMP.teal, wall: RAMP.straw, door: RAMP.teal, net: 1, awning: RAMP.teal, sign: 'rod' }
};
const boardArt = () => paint(34, 34, p => {
  const W = RAMP.wood; p.rect(4, 14, 3, 19, W[1]).rect(27, 14, 3, 19, W[1]).box(1, 4, 32, 20, W).rect(1, 2, 32, 3, RAMP.red[2]).rect(1, 2, 32, 1, RAMP.red[3]);
  for (const [x, y, r] of [[4, 7, 0], [13, 8, 1], [22, 6, 2]]) { p.rect(x, y, 8, 11, RAMP.cream[4 - (r & 1)]).px(x + 3, y, RAMP.red[3]); for (let j = 2; j < 9; j += 2) p.rect(x + 1, y + j, 6 - (j % 4 ? 2 : 0), 1, RAMP.cream[1]); }
});
const fountainArt = f => paint(36, 40, p => {
  const R = RAMP.rock, K = ['#2f7d97', '#3b90a4', '#4ba3ae', '#84c0c6', '#c0e6da'];
  p.blob(18, 30, 17, 8, R).blob(18, 29, 14, 6, K).rect(15, 10, 6, 18, R[2]).rect(15, 10, 2, 18, R[3]).blob(18, 11, 7, 3, R).blob(18, 10, 5, 2, K);
  for (let i = 0; i < 4; i++) { const y = 4 + ((i * 3 + f * 2) % 7); p.px(14 - (y >> 1), 8 + y, K[4]).px(22 + (y >> 1), 8 + y, K[4]); }
  p.rect(17, 3, 2, 6, K[4]);
});
const dockArt = () => paint(34, 36, p => { const W = RAMP.wood; for (let y = 0; y < 30; y += 4) p.box(1, y, 32, 4, W); for (const x of [1, 29]) p.rect(x, 0, 4, 36, W[1]).rect(x, 0, 1, 36, W[3]); });
const lampArt = lit => paint(10, 32, p => { const I = RAMP.iron; p.rect(4, 8, 2, 22, I[1]).rect(2, 29, 6, 2, I[2]).box(1, 1, 8, 8, I).rect(2, 3, 6, 5, lit ? '#ffe48a' : RAMP.glass[2]).rect(3, 0, 4, 1, I[3]); });
// Fish: a body, a tail and a fin in their own colours
const FISH_LOOK = {
  minnow: ['#7f8ba0', '#b1bcc6', 9], carp: ['#a3432b', '#d06a2c', 12], perch: ['#4f7a3a', '#98cb52', 11], sunfish: ['#e4b851', '#5cb3a4', 10], trout: ['#86a8c8', '#e8754a', 12],
  bass: ['#2f6b42', '#79b44d', 13], catfish: ['#5c4038', '#a87650', 13], pike: ['#3a7a37', '#cfe97f', 14], eel: ['#3a3646', '#7b778b', 15], icefish: ['#b0ced8', '#ffffff', 11], goldfish: ['#e27e2c', '#ffd36d', 12]
};
const fishIcon = id => p => {
  const [a, b, l] = FISH_LOOK[id], x0 = 8 - (l >> 1), eel = id === 'eel';
  for (let i = 0; i < l; i++) { const h = eel ? 1.5 : Math.sin((i + 1) / (l + 1) * Math.PI) * (l / 4.2); p.rect(x0 + i, Math.round(8 - h), 1, Math.max(1, Math.round(h * 2)), i > l * .6 ? b : a).px(x0 + i, Math.round(8 - h), b); }
  p.rect(x0 - 3, 5, 3, 2, b).rect(x0 - 3, 9, 3, 2, b).rect(x0 - 1, 7, 2, 2, a).px(x0 + l - 3, 7, INK).px(x0 + l - 3, 6, '#ffffff');
  if (id === 'catfish') p.line(x0 + l, 8, x0 + l + 2, 11, '#3a2530'); if (id === 'goldfish' || id === 'sunfish') p.px(x0 + 4, 6, '#ffffff');
};
function buildVillageArt() {
  Art.vhouse = {}; for (const h in HOUSE_LOOK) { const r = PLACE[h]; Art.vhouse[h] = [0, 1, 2, 3].map(s => [0, 1].map(l => vhouseArt(r.w, r.h, HOUSE_LOOK[h], s, l))); }
  Art.board = boardArt(); Art.fountain = [0, 1, 2].map(fountainArt); Art.dock = dockArt(); Art.lamp = [lampArt(0), lampArt(1)];
  for (const id in FISH_LOOK) Art.icon[id] = paint(16, 16, fishIcon(id));
  Art.icon.rod = paint(16, 16, p => p.line(2, 14, 13, 2, RAMP.wood[2], 1).line(3, 14, 13, 3, RAMP.wood[1]).rect(3, 11, 3, 3, RAMP.iron[2]).line(13, 2, 14, 9, '#fffbe6').rect(13, 9, 2, 2, RAMP.red[2]));
  Art.icon.tonic = paint(16, 16, p => p.box(5, 6, 6, 8, RAMP.green).rect(6, 3, 4, 3, RAMP.glass[3]).rect(6, 2, 4, 1, RAMP.wood[2]).rect(6, 8, 2, 4, RAMP.green[4]));
  for (const id in VILLAGERS) { const w = cleanWear(VILLAGERS[id].wear); Art.icon['v_' + id] = personArt(w, 0).down[STAND]; }
  for (const id of [...Object.keys(FISH_LOOK), 'rod', 'tonic', ...Object.keys(VILLAGERS).map(v => 'v_' + v)]) Art.url[id] = Art.icon[id].toDataURL();
  // A small picture on each shop sign
  for (const h in HOUSE_LOOK) { const a = Art.icon[HOUSE_LOOK[h].sign] || Art.icon['v_' + h]; if (!a) continue; const r = PLACE[h], top = 30 + (r.h > 4 ? 22 : 14), dx = (r.w * 16 + 4) >> 1; for (const s of Art.vhouse[h]) for (const c of s) c.getContext('2d').drawImage(a, 0, 0, a.width, Math.min(a.height, 16), dx - 6, top - 3, 12, 12 * Math.min(a.height, 16) / a.width); }
}
