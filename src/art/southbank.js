// Phase 8 art: the things that stand about in the village (PROPS in src/world/map.js), the pavilion, the long bridge, ducks, the cat, and new icons.
Object.assign(HOUSE_LOOK, {
  inn: { roof: RAMP.orange, wall: RAMP.cream, door: RAMP.red, chimney: 1, awning: RAMP.red, sign: 'inn_stew' },
  library: { roof: RAMP.iron, wall: RAMP.rock, door: RAMP.purple, flowers: 1, sign: 'book' },
  bakery: { roof: RAMP.straw, wall: RAMP.blossom, door: RAMP.steel, chimney: 1, awning: RAMP.straw, sign: 'honey_bun' },
  cottage: { roof: RAMP.steel, wall: RAMP.white, door: RAMP.steel, net: 1, sign: 'pendant' }
});
const posy = (p, x, y, c) => p.rect(x, y + 1, 1, 4, RAMP.green[2]).rect(x - 1, y, 3, 2, c[3]).px(x, y - 1, c[4]).px(x, y, RAMP.gold[3]);
// Every prop: [width, height] of the picture, how far its foot is below the top, and how to paint it. s: the season
const PROP_ART = {
  bench: [32, 20, (p) => { const W = RAMP.wood; p.rect(1, 3, 30, 3, W[3]).rect(1, 6, 30, 1, W[1]).rect(1, 8, 30, 3, W[2]).rect(0, 12, 32, 3, W[3]).rect(0, 15, 32, 1, W[1]); for (const x of [2, 27]) p.rect(x, 2, 3, 17, RAMP.iron[1]).rect(x, 2, 1, 17, RAMP.iron[3]); }],
  bed: [32, 18, (p, s) => { p.box(0, 9, 32, 8, RAMP.wood).rect(1, 8, 30, 2, SOIL[0][1]); const c = [[RAMP.blossom, RAMP.straw], [RAMP.red, RAMP.orange], [RAMP.orange, RAMP.purple], [RAMP.white, RAMP.glass]][s]; for (let i = 0; i < 7; i++) posy(p, 3 + i * 4 + (i % 2), 4 + (i * 5) % 3, c[i % 2]); }],
  table: [32, 24, p => { const W = RAMP.wood; p.rect(3, 16, 26, 3, W[2]).rect(3, 19, 26, 1, W[1]); p.box(1, 6, 30, 7, W).rect(1, 6, 30, 1, W[4]).rect(5, 13, 3, 9, W[1]).rect(24, 13, 3, 9, W[1]).rect(8, 4, 3, 4, RAMP.copper[3]).rect(18, 3, 4, 5, RAMP.cream[3]).px(22, 5, RAMP.cream[2]).rect(12, 6, 5, 2, RAMP.white[4]); }],
  barrel: [16, 20, p => { const W = RAMP.wood; p.rect(3, 3, 10, 15, W[2]).rect(2, 6, 12, 9, W[2]).rect(4, 3, 3, 15, W[3]).rect(12, 6, 2, 9, W[1]).rect(2, 6, 12, 1, RAMP.iron[2]).rect(2, 14, 12, 1, RAMP.iron[2]).rect(4, 2, 8, 2, W[4]); }],
  crates: [32, 24, p => { const W = RAMP.wood; p.box(0, 10, 15, 13, W).line(1, 21, 13, 11, W[1]).box(16, 12, 14, 11, W); p.box(6, 1, 13, 10, W); for (let i = 0; i < 4; i++) p.blob(18 + i * 3.3, 12, 2, 2, i % 2 ? RAMP.red : RAMP.orange); }],
  cart: [40, 32, p => { const W = RAMP.wood; for (let x = 2; x < 34; x += 4) p.rect(x, 2, 4, 5, (x >> 2) % 2 ? RAMP.teal[3] : RAMP.white[4]).rect(x, 7, 4, 1, (x >> 2) % 2 ? RAMP.teal[1] : RAMP.white[1]); p.rect(4, 8, 2, 9, W[1]).rect(30, 8, 2, 9, W[1]).box(2, 16, 32, 8, W).rect(34, 18, 6, 2, W[1]); for (let i = 0; i < 7; i++) p.blob(6 + i * 4, 15, 2.2, 2, [RAMP.red, RAMP.green, RAMP.orange, RAMP.purple][i % 4]); p.blob(9, 26, 4.5, 4.5, RAMP.wood).blob(27, 26, 4.5, 4.5, RAMP.wood).rect(8, 25, 2, 2, RAMP.iron[3]).rect(26, 25, 2, 2, RAMP.iron[3]); }],
  wash: [48, 28, p => { const W = RAMP.wood; p.rect(1, 3, 2, 24, W[2]).rect(45, 3, 2, 24, W[2]); for (let x = 3; x < 45; x++) p.px(x, 4 + Math.round(Math.sin(x / 45 * Math.PI) * 2), RAMP.cream[3]); p.rect(7, 6, 9, 11, RAMP.white[3]).rect(14, 6, 2, 11, RAMP.white[1]).rect(19, 6, 10, 7, RAMP.red[2]).rect(17, 6, 14, 3, RAMP.red[3]).rect(34, 6, 3, 10, RAMP.teal[2]).rect(38, 6, 3, 10, RAMP.teal[1]).rect(34, 5, 7, 3, RAMP.teal[3]); }],
  patch: [48, 32, (p, s) => { p.rect(1, 2, 46, 29, SOIL[0][1]); for (let y = 4; y < 30; y += 9) p.rect(2, y, 44, 5, SOIL[0][2]).rect(2, y + 5, 44, 1, SOIL[0][0]); if (s < 3) for (let y = 0; y < 3; y++) for (let i = 0; i < 5; i++) p.blob(7 + i * 8.5, 4 + y * 9, 3, 2.6, s === 2 ? RAMP.orange : RAMP.leaf); }],
  logs: [32, 20, p => { for (const [x, y] of [[5, 15], [14, 15], [23, 15], [9.5, 8], [18.5, 8], [14, 2.6]]) p.blob(x, y, 4.6, 4, RAMP.wood).px(x, y, RAMP.wood[1]).px(x - 1, y, RAMP.wood[0]); }],
  hay: [32, 20, p => { p.box(1, 6, 18, 13, RAMP.straw).box(15, 9, 16, 10, RAMP.straw); for (const x of [6, 13, 20, 26]) p.rect(x, 7 + (x > 15 ? 3 : 0), 1, 10, RAMP.wood[2]); }],
  rack: [32, 26, p => { const W = RAMP.wood; p.rect(1, 3, 2, 22, W[2]).rect(29, 3, 2, 22, W[2]).rect(0, 4, 32, 2, W[3]); for (let i = 0; i < 4; i++) { const x = 6 + i * 6; p.blob(x, 12, 2, 5, [RAMP.steel, RAMP.iron][i % 2]).rect(x - 2, 17, 4, 2, RAMP.steel[2]).px(x, 8, INK); } }],
  boat: [48, 22, p => { const W = RAMP.wood; for (let y = 0; y < 13; y++) p.rect(2 + y * .7, 7 + y, 44 - y * 1.4, 1, y < 2 ? RAMP.steel[3] : y < 5 ? RAMP.steel[2] : y > 10 ? W[1] : W[2]); p.rect(8, 9, 32, 2, W[0]).rect(14, 8, 3, 3, W[3]).rect(29, 8, 3, 3, W[3]).line(20, 3, 40, 9, W[3], 2); }],
  well: [32, 38, p => { p.blob(16, 29, 14, 8, RAMP.rock).blob(16, 27, 10, 4.5, ['#1c3c50', '#2d5a72', '#4c8ba0']); p.rect(4, 10, 3, 18, RAMP.wood[1]).rect(25, 10, 3, 18, RAMP.wood[1]); for (let y = 0; y < 9; y++) p.rect(10 - y, 2 + y, 12 + y * 2, 1, RAMP.red[y % 3 ? 2 : 1]); p.rect(15, 11, 1, 9, RAMP.cream[2]).box(13, 19, 6, 5, RAMP.wood); }],
  pavilion: [84, 84, (p, s) => { const W = RAMP.wood; for (let y = 60; y < 80; y += 4) p.box(3, y, 78, 4, W); for (const x of [6, 28, 52, 74]) p.rect(x, 26, 4, 50, RAMP.white[2]).rect(x, 26, 1, 50, RAMP.white[4]).rect(x + 3, 26, 1, 50, RAMP.white[0]); for (const [a, b] of [[10, 28], [56, 74]]) { p.rect(a, 62, b - a, 2, RAMP.white[3]).rect(a, 70, b - a, 1, RAMP.white[1]); for (let x = a + 3; x < b; x += 4) p.rect(x, 63, 1, 8, RAMP.white[2]); } for (let y = 0; y < 27; y++) p.rect(39 - y * 1.45, 3 + y, 6 + y * 2.9, 1, y % 5 === 4 ? RAMP.teal[1] : RAMP.teal[y < 9 ? 3 : 2]); if (s === 3) snowCap(p, 8, 76, 6, 20); p.rect(1, 29, 82, 2, RAMP.white[4]).rect(1, 31, 82, 1, RAMP.white[1]).blob(42, 3, 3, 3, RAMP.gold); }, 78]
};
const longBridge = h => paint(36, h, p => { const W = RAMP.wood; for (let y = 2; y < h - 4; y += 5) p.box(3, y, 30, 5, W); for (const x of [1, 32]) { p.rect(x, 0, 3, h - 2, W[1]).rect(x, 0, 1, h - 2, W[3]); for (let y = 0; y < h - 6; y += 18) p.rect(x - 1, y, 5, 5, W[3]).rect(x - 1, y + 4, 5, 1, W[0]); } });
const duckArt = v => paint(16, 13, p => { const B = v ? RAMP.wood : RAMP.white; p.blob(7, 8.5, 5.6, 3.4, B).rect(1, 6, 3, 2, B[2]).blob(11, 4.4, 2.8, 2.8, v === 2 ? RAMP.green : B).rect(13, 5, 3, 1, RAMP.orange[3]).px(12, 4, INK).rect(5, 8, 5, 1, B[1]); });
const catArt = f => paint(20, 14, p => { const O = RAMP.orange; p.blob(9, 9, 7.6, 4, O).blob(14.6, 7.6, 3.4, 3, O).px(12, 4, O[2]).px(13, 4, O[2]).px(16, 4, O[2]).px(17, 4, O[2]).px(14, 8, INK).px(16, 8, INK); for (const x of [5, 8, 11]) p.rect(x, 5, 1, 3, O[1]); p.line(2, 10, f ? 1 : 3, f ? 6 : 13, O[1], 2); });
function buildSouthArt() {
  const ic = (id, f) => { Art.icon[id] = paint(16, 16, f); Art.url[id] = Art.icon[id].toDataURL(); };
  ic('inn_stew', p => p.blob(8, 10, 6.6, 4.8, RAMP.copper).blob(8, 8, 5.6, 2, RAMP.orange).px(6, 8, RAMP.green[3]).px(10, 8, RAMP.cream[4]).px(8, 7, RAMP.red[2]).rect(6, 2, 1, 2, '#dcdfe2').rect(9, 1, 1, 3, '#dcdfe2'));
  ic('honey_bun', p => p.blob(8, 9.5, 6.4, 5, ['#8a4a22', '#b87032', '#dc9a48', '#f4c46e', '#ffe6a4']).rect(5, 6, 6, 1, '#ffe6a4').rect(7, 9, 4, 1, '#a8602a').rect(6, 8, 1, 3, '#a8602a'));
  ic('bouquet', p => { p.line(6, 15, 8, 9, RAMP.green[2], 1).line(10, 15, 8, 9, RAMP.green[1], 1).rect(5, 10, 7, 3, RAMP.cream[3]).rect(6, 11, 5, 1, RAMP.red[2]); [[4, 6, 'blossom'], [8, 4, 'red'], [12, 6, 'blossom'], [6, 8, 'white'], [10, 8, 'purple']].forEach(([x, y, c]) => p.blob(x, y, 2.6, 2.4, RAMP[c]).px(x, y, RAMP.gold[3])); });
  ic('pendant', p => { p.line(3, 1, 8, 8, RAMP.gold[2]).line(13, 1, 8, 8, RAMP.gold[3]).blob(8, 11, 3.6, 4, RAMP.steel).px(7, 9, '#ffffff').rect(7, 7, 2, 1, RAMP.gold[3]); });
  ic('book', p => p.box(2, 3, 12, 10, RAMP.purple).rect(3, 11, 11, 2, RAMP.cream[3]).rect(3, 3, 2, 8, RAMP.purple[1]).rect(7, 5, 5, 1, RAMP.gold[3]).rect(8, 7, 3, 1, RAMP.gold[3]));
  Art.prop = {}; for (const k in PROP_ART) { const [w, h, f] = PROP_ART[k]; Art.prop[k] = [0, 1, 2, 3].map(s => paint(w + 2, h + 2, p => { const q = new Paint(w, h); f(q, s); q.d.forEach((c, i) => c && p.px(i % w + 1, Math.floor(i / w) + 1, c)); })); }
  Art.vbridge = longBridge(PLACE.vbridge.h * 16 + 8); Art.duck = [0, 1, 2].map(duckArt); Art.cat = [0, 1].map(catArt);
}
// ---- drawn every frame. put(y, f): draw f in the order of its foot, y ----
function drawSouth(g, put, img, time, s, lit) {
  const V = View;
  for (const q of PROPS) { if (q.t === 'archfoot') continue; if (q.t === 'arch') { img(Art.prop.arch[s], q.x * 16 - 5, (q.y + 1) * 16 - 60, (q.y + 1) * 16 - 2); continue; } const a = Art.prop[q.t][s], w = (q.w || 1) * 16, foot = (q.y + (q.h || 1)) * 16; img(a, q.x * 16 + (w - a.width) / 2, foot - a.height + (q.t === 'patch' ? 1 : 0), q.t === 'patch' ? q.y * 16 : foot - 2);
    if (q.t === 'postclock') put(foot - 1.9, () => { const x = V.snap(q.x * 16 + (w - a.width) / 2) + 10, y = V.snap(foot - a.height) + 10; g.fillStyle = INK; for (const [turn, long] of [[S.min / 60, 5.4], [S.min / 720, 3.2]]) for (let r = 0; r <= long; r += .5) g.fillRect(Math.round(x + Math.sin(turn * 6.2832) * r), Math.round(y - Math.cos(turn * 6.2832) * r), 1, 1); });      // it shows the real time
  }
  // ducks: slow circles on the lake, now and then one dips
  const L = PLACE.lake; if (s !== 3) for (let i = 0; i < 5; i++) {
    const a = time * (.09 + i * .013) * (i % 2 ? 1 : -1) + i * 1.9, x = (L.x + Math.cos(a) * L.rx * (.35 + i * .09)) * 16 + 8, y = (L.y + Math.sin(a) * L.ry * (.35 + i * .08)) * 16 + 8, left = (Math.sin(a) > 0) === !!(i % 2), dip = (time * .3 + i) % 3 < .3;
    put(y, () => { g.save(); g.translate(V.snap(x), V.snap(y + Math.sin(time * 2 + i) * .6)); if (left) g.scale(-1, 1); g.fillStyle = 'rgba(192,230,234,.5)'; g.fillRect(-8, 2, 14, 1); if (dip) g.rotate(.5); g.drawImage(Art.duck[i === 0 ? 0 : 1 + i % 2], -8, -10); g.restore(); });
  }
  drawTown(g, put, img, time, s, lit); const c = PLACE.cat; img(Art.cat[Math.floor(time * .8) % 2], c.x * 16, c.y * 16 + 1, c.y * 16 + 14);
  // smoke from the chimneys in the hours somebody is at the stove
  for (const [h, from, to] of [['bakery', 360, 1080], ['inn', 540, 1380], ['forge', 480, 1080], ['hazel', 420, 600], ['hazel', 960, 1200], ['lodge', 390, 1320], ['lumber', 960, 1260], ['cottage', 1020, 1290]]) if (S.min >= from && S.min < to) {
    const r = PLACE[h], x = (r.x + r.w) * 16 - 25, y = r.y * 16 - 40; put((r.y + r.h) * 16 + 1, () => { for (let i = 0; i < 5; i++) { const t = (time * .22 + i / 5) % 1; g.fillStyle = `rgba(226,223,230,${.55 * (1 - t)})`; const z = 3 + t * 6; g.fillRect(V.snap(x + Math.sin(t * 5 + i) * 3 + t * 6), V.snap(y - t * 30), z, z); } });
  }
}
// What a villager is busy with, and the little signs over their heads
const busyWith = (id, p) => p.walk ? '' : ((DOING[id] || {})[p.spot] || '');
function swingOf(job, time, k) { if (job === 'rod') return SWING * .1; const c = (time + k) % { hammer: 1.1, axe: 1.7, can: 2.6 }[job]; return c < SWING ? SWING - c : 0; }
function overHead(g, id, p, time, i) {
  const x = View.snap(p.x), y = View.snap(p.y - 36 + Math.sin(time * 2.5 + i) * 1.2), box = f => { g.fillStyle = INK; g.fillRect(x - 7, y - 9, 14, 11); g.fillRect(x - 1, y + 2, 3, 2); g.fillStyle = '#fffbe6'; g.fillRect(x - 6, y - 8, 12, 9); f(); };
  const heart = c => { g.fillStyle = c; g.fillRect(x - 3, y - 6, 2, 2); g.fillRect(x + 1, y - 6, 2, 2); g.fillRect(x - 3, y - 5, 6, 2); g.fillRect(x - 2, y - 3, 4, 1); g.fillRect(x - 1, y - 2, 2, 1); };
  if (storyHere(id) && storyReady(storyPart())) return box(() => g.drawImage(Art.icon.lantern, x - 5, y - 9, 10, 10));        // the story goes on with them
  if (nextScene(id)) return box(() => heart('#cc4a3a'));                              // they have something to tell you
  if (busyWith(id, p) === 'song') for (let n = 0; n < 3; n++) { const t = (time * .4 + n / 3) % 1, nx = x + 6 + Math.sin(t * 6 + n) * 5, ny = p.y - 24 - t * 22; g.globalAlpha = 1 - t; g.fillStyle = '#fff2b8'; g.fillRect(nx, ny, 2, 2); g.fillRect(nx + 1, ny - 4, 1, 5); g.fillRect(nx + 1, ny - 4, 3, 1); g.globalAlpha = 1; }
  else if (['square', 'inn', 'fest'].includes(p.spot) && !p.walk && hash2(Math.floor(time / 2.5), i, 44) < .3) box(() => { g.fillStyle = INK; const n = 1 + Math.floor(time * 3) % 3; for (let d = 0; d < n; d++) g.fillRect(x - 4 + d * 3, y - 4, 2, 2); });
}
