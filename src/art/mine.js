// The forest and the mine: cave floors and walls, ore rocks, monsters, the mine entrance, the furnace, and icons for ore, bars, gems,
// weapons and forage. buildMineArt() is called from buildArt().
const MINE_LOOK = [
  { floor: ['#4a3a30', '#5b483b', '#6b5646', '#7c6553'], wall: ['#221a20', '#33262b', '#4a3a38', '#65524a'], rock: RAMP.rock },
  { floor: ['#33404f', '#3e4d5e', '#4a5b6d', '#596c80'], wall: ['#161c27', '#212a38', '#33425a', '#4e6684'], rock: ['#3c4a5c', '#56687e', '#7f94a8', '#aec2cf', '#dcecef'] },
  { floor: ['#4a2a2a', '#5a3330', '#6b3d36', '#7d4a3e'], wall: ['#1e1113', '#30191b', '#4a2726', '#6d3a30'], rock: ['#4a3036', '#6b4246', '#8f5a52', '#b47e6a', '#dcae8e'] }
];
const ORE_COLOR = { copper: RAMP.copper, iron: RAMP.steel, gold: RAMP.gold, quartz: RAMP.white, jade: RAMP.green, ruby: RAMP.red };
function mineGroundArt(f) {
  const W = f.W * TILE, H = f.H * TILE, c = mkCanvas(W, H), g = c.getContext('2d'), im = g.createImageData(W, H), d = im.data, L = MINE_LOOK[f.tier];
  const fl = L.floor.map(hexRGB), wl = L.wall.map(hexRGB), open = (x, y) => x >= 0 && y >= 0 && x < f.W && y < f.H && f.open[y * f.W + x];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const tx = x >> 4, ty = y >> 4, ly = y & 15, n = noise2(x / 7, y / 7, f.floor) * .6 + hash2(x, y, 9) * .4; let k;
    if (open(tx, ty)) { k = fl[n > .72 ? 3 : n > .5 ? 2 : n > .3 ? 1 : 0]; if (!open(tx, ty - 1) && ly < 3) k = fl[0]; if (hash2(x >> 1, y >> 1, f.floor) > .985) k = fl[3]; }
    else if (open(tx, ty + 1) && ly >= 5) k = ly === 15 ? wl[0] : (x + (ly > 10 ? 2 : 0)) % 6 === 0 ? wl[1] : wl[n > .56 ? 3 : 2];
    else k = wl[n > .62 ? 1 : 0];
    const i = (y * W + x) * 4; d[i] = k[0]; d[i + 1] = k[1]; d[i + 2] = k[2]; d[i + 3] = 255;
  }
  g.putImageData(im, 0, 0); return c;
}
// A mine rock: plain, with coloured ore in it, or a gem showing through
const mrockArt = (tier, type) => paint(16, 16, p => {
  const r = MINE_LOOK[tier].rock; p.blob(6, 10, 5, 4, r).blob(10, 8, 5, 5.4, r).line(9, 6, 11, 9, r[1]);
  if (type === 'stone') return; const t = MINE_TIERS[tier], c = ORE_COLOR[type === 'gem' ? t.gem : type];
  if (type === 'gem') { p.rect(8, 5, 3, 2, c[3]).rect(7, 7, 5, 2, c[2]).rect(8, 9, 3, 1, c[1]).px(8, 5, c[4]).px(7, 7, c[4]).px(5, 10, c[3]).px(12, 11, c[3]); return; }
  for (const [x, y] of [[5.5, 9.5], [10.5, 6.5], [9.5, 11]]) p.blob(x, y, 1.6, 1.4, [c[1], c[2], c[3], c[4]]);
});
const MON_TINT = { slime: [RAMP.green, RAMP.glass, RAMP.orange], bat: [RAMP.purple, RAMP.steel, RAMP.red], crab: [RAMP.rock, MINE_LOOK[1].rock, MINE_LOOK[2].rock], wisp: [RAMP.orange, RAMP.orange, RAMP.straw] };
const monArt = (kind, tier, f) => {
  const c = MON_TINT[kind][tier], eye = (p, x, y) => p.rect(x, y, 2, 2, '#fffbe6').px(x + 1, y + 1, INK);
  if (kind === 'slime') return paint(16, 15, p => { if (f) p.blob(8, 8, 5, 6.5, c); else p.blob(8, 10, 7, 4.6, c); p.px(5, f ? 5 : 8, c[4]).px(6, f ? 4 : 7, c[4]); eye(p, 5, f ? 7 : 9); eye(p, 9, f ? 7 : 9); });
  if (kind === 'bat') return paint(18, 12, p => { const y = f ? 2 : 7; p.line(9, 6, 1, y, c[1], 2).line(9, 6, 17, y, c[1], 2).line(3, y + 1, 6, y + 3, c[2]).line(15, y + 1, 12, y + 3, c[2]).blob(9, 6, 3, 3.4, c).px(8, 5, '#f8a868').px(10, 5, '#f8a868').px(7, 2, c[2]).px(11, 2, c[2]); });
  if (kind === 'crab') return paint(18, 16, p => { for (let i = 0; i < 3; i++) { p.line(5 - i, 11, 1 + (f ? 1 : 0) - i, 14, c[1]); p.line(13 + i, 11, 17 - (f ? 1 : 0) + i, 14, c[1]); } p.blob(9, 9, 7, 5, c).line(8, 6, 11, 9, c[1]); eye(p, 6, 10); eye(p, 10, 10); });
  return paint(14, 18, p => { const K = c; p.blob(7, 11, 5, 5.4, K).blob(7, 7 - f, 3.4, 4.4, K).px(7, 1 + f, K[4]).blob(7, 12, 2.6, 3, [K[3], K[4], '#fff4c0']); p.px(5, 11, INK).px(9, 11, INK); }, null);
};
const caveArt = () => paint(84, 80, p => {
  const R = RAMP.rock, W = RAMP.wood, G = RAMP.green;
  p.blob(42, 46, 41, 34, R).blob(20, 52, 18, 22, R).blob(64, 52, 18, 22, R).blob(42, 30, 26, 22, R);
  for (const [x, y] of [[18, 36], [30, 24], [56, 28], [66, 42], [40, 18], [12, 56]]) p.line(x, y, x + 5, y + 3, R[1]);
  for (const [x, y] of [[26, 20], [52, 16], [70, 34], [10, 44]]) p.blob(x, y, 5, 3, G);
  p.rect(28, 50, 28, 30, '#120c12'); p.blob(42, 50, 14, 10, ['#120c12', '#120c12', '#1c1420', '#1c1420']);
  p.rect(26, 46, 4, 34, W[1]).rect(26, 46, 1, 34, W[3]).rect(54, 46, 4, 34, W[1]).rect(54, 46, 1, 34, W[3]).rect(24, 42, 36, 5, W[2]).rect(24, 42, 36, 1, W[4]).rect(24, 46, 36, 1, W[0]);
  p.rect(36, 60, 2, 20, W[2]).rect(46, 60, 2, 20, W[2]); for (let y = 63; y < 80; y += 4) p.rect(36, y, 12, 1, W[3]);
  p.rect(40, 34, 4, 6, RAMP.iron[1]).blob(42, 36, 3, 3, ['#f7a83f', '#ffd36d', '#fff2b8']);
});
const furnaceArt = f => paint(18, 24, p => {
  const R = RAMP.rock; p.box(2, 5, 14, 17, R).rect(5, 0, 5, 6, R[2]).rect(5, 0, 5, 1, R[3]); for (let y = 8; y < 22; y += 4) p.rect(2, y, 14, 1, R[1]);
  p.rect(5, 13, 8, 8, '#1a1018').blob(9, 14, 4, 2.2, ['#1a1018']); if (f) p.rect(6, 16, 6, 5, f === 1 ? '#e27e2c' : '#f7a83f').rect(7, 18, 4, 3, '#ffd36d').px(8 + (f - 1), 15, '#fff2b8');
});
const ladderUpArt = () => paint(16, 30, p => { const W = RAMP.wood; p.rect(3, 0, 2, 30, W[1]).rect(11, 0, 2, 30, W[1]).rect(3, 0, 1, 30, W[3]).rect(11, 0, 1, 30, W[3]); for (let y = 3; y < 30; y += 5) p.rect(3, y, 10, 2, W[2]).rect(3, y, 10, 1, W[4]); });
const holeArt = () => paint(16, 16, p => { p.blob(8, 9, 7, 5.6, ['#060408', '#0d0a10', '#1a1218', '#2a2026']).blob(8, 10, 5, 4, ['#000000']); const W = RAMP.wood; p.rect(4, 6, 2, 9, W[2]).rect(10, 6, 2, 9, W[2]); for (let y = 8; y < 15; y += 3) p.rect(4, y, 8, 1, W[3]); }, null);
const chestOpenArt = () => paint(18, 20, p => { const W = RAMP.wood; p.rect(1, 8, 16, 10, W[2]).rect(1, 17, 16, 1, W[1]).rect(2, 8, 14, 3, '#1a1018').rect(1, 0, 16, 5, W[3]).rect(1, 4, 16, 1, W[1]); [3, 13].forEach(x => p.rect(x, 0, 2, 18, RAMP.iron[2])); });
const MINE_ICONS = (() => {
  const { wood: W, iron: I, straw: Y, red: R, green: G, white: N, cream: C, purple: V, orange: O, rock, blossom: B, leaf: F } = RAMP, o = {};
  const ore = c => p => { p.blob(8, 9, 6, 5, rock); for (const [x, y] of [[5, 8], [6, 8], [9, 6], [10, 7], [8, 11], [11, 10]]) p.px(x, y, c[3]); p.px(6, 9, c[1]).px(10, 6, c[4]); };
  const bar = c => p => { p.rect(2, 8, 12, 5, c[2]).rect(4, 6, 8, 2, c[3]).rect(2, 12, 12, 1, c[1]).rect(4, 6, 8, 1, c[4]).rect(13, 8, 1, 5, c[1]).px(5, 9, c[4]).px(6, 9, c[4]); };
  const gem = c => p => { p.rect(5, 4, 6, 2, c[3]).rect(3, 6, 10, 2, c[2]); for (let i = 0; i < 6; i++) p.rect(3 + i, 8 + i, 10 - i * 2, 1, c[i < 2 ? 2 : 1]); p.px(6, 5, c[4]).px(5, 7, c[4]).px(7, 9, c[3]); };
  Object.assign(o, { copper_ore: ore(RAMP.copper), iron_ore: ore(RAMP.steel), gold_ore: ore(RAMP.gold), copper_bar: bar(RAMP.copper), iron_bar: bar(RAMP.steel), gold_bar: bar(RAMP.gold), quartz: gem(N), jade: gem(G), ruby: gem(R) });
  o.starstone = p => { p.blob(8, 8, 5, 5, ['#6b3c79', '#985a9f', '#c588bd', '#ecc0dc', '#ffffff']); for (const [x, y] of [[8, 1], [8, 15], [1, 8], [15, 8]]) p.px(x, y, Y[4]); p.px(6, 6, '#ffffff').px(7, 5, '#ffffff'); };
  o.slime = p => p.blob(8, 10, 6, 4, RAMP.green).px(6, 8, RAMP.green[4]).blob(11, 6, 2, 2, RAMP.green);
  o.wing = p => { p.line(2, 4, 13, 9, V[1], 2).line(3, 6, 6, 12, V[2]).line(6, 7, 9, 13, V[2]).line(9, 8, 12, 13, V[2]); p.line(2, 4, 13, 9, V[3]); };
  const blade = (c, w) => p => { p.line(3, 13, 6, 10, W[1], 2).rect(4, 9, 5, 2, I[1]).line(6, 9, 13, 2, c[2], w).line(7, 9, 13, 3, c[4]).px(13, 2, c[4]); };
  o.sword = blade(W, 2); o.iron_sword = blade(RAMP.steel, 2);
  o.hammer = p => { p.line(3, 14, 9, 6, W[1], 2).line(3, 13, 9, 5, W[3]); p.rect(6, 1, 9, 6, I[2]).rect(6, 1, 9, 1, I[4]).rect(6, 6, 9, 1, I[0]).rect(14, 1, 1, 6, I[1]); };
  o.furnace = p => { p.box(3, 4, 10, 11, rock).rect(5, 1, 4, 3, rock[2]).rect(5, 9, 6, 5, '#1a1018').rect(6, 11, 4, 3, O[3]); };
  o.leek = p => { p.rect(7, 7, 2, 7, N[3]).rect(7, 12, 2, 2, N[4]).frond(8, 8, 3, 2, G).frond(8, 8, 13, 2, G).frond(8, 8, 8, 1, G); };
  const flower = (c, n) => p => { p.line(8, 14, 8, 8, G[1]).frond(8, 13, 4, 11, G); for (let i = 0; i < n; i++) { const a = i / n * 6.283; p.blob(8 + Math.cos(a) * 3, 6 + Math.sin(a) * 3, 2, 2, c); } p.blob(8, 6, 1.4, 1.4, Y); };
  o.primrose = flower(Y, 5); o.chamomile = p => { flower(N, 6)(p); p.px(3, 11, N[4]).px(12, 10, N[4]); };
  o.morel = p => { p.rect(7, 10, 3, 4, C[3]); p.blob(8.5, 6, 3.6, 5, W); for (const [x, y] of [[7, 4], [9, 6], [7, 8], [10, 3]]) p.px(x, y, W[0]); };
  o.raspberry = p => { for (const [x, y] of [[6, 8], [10, 8], [8, 11], [8, 6], [6, 11], [10, 11]]) p.blob(x, y, 2, 2, R); p.frond(8, 5, 4, 2, G).frond(8, 5, 12, 2, G); };
  o.fern = p => { p.line(9, 14, 9, 8, G[1], 2); p.blob(8, 6, 4, 3.6, G); p.blob(8, 6, 2, 1.8, G.slice(0, 2)); p.px(9, 6, G[4]); };
  o.hazelnut = p => { p.blob(8, 10, 4.6, 4, W).px(6, 9, W[4]); p.blob(8, 6, 5, 2.4, G).line(8, 4, 10, 1, W[1]); };
  o.chanterelle = p => { p.rect(7, 9, 3, 5, O[3]).rect(7, 9, 1, 5, O[4]); p.blob(8.5, 7, 6, 2.6, O); p.rect(3, 6, 2, 1, O[4]); };
  o.crabapple = p => { p.blob(6, 10, 3.6, 3.6, R).blob(11, 9, 3.2, 3.2, ['#9e3034', '#cc4a3a', '#e4b851', '#f7da7d']).line(7, 6, 9, 3, W[1]).frond(9, 4, 13, 3, G); };
  o.pinecone = p => { p.blob(8, 8, 4.4, 6, W); for (let y = 4; y < 14; y += 2) for (let x = 5 + (y % 4 ? 1 : 0); x < 12; x += 2) p.px(x, y, W[0]); p.rect(8, 1, 1, 2, W[1]); };
  o.holly = p => { p.frond(8, 9, 2, 5, F).frond(8, 9, 14, 5, F).frond(8, 9, 4, 13, F).frond(8, 9, 13, 13, F); p.blob(7, 8, 1.8, 1.8, R).blob(10, 8, 1.8, 1.8, R).blob(8.5, 10.5, 1.8, 1.8, R); };
  o.snowdrop = p => { p.line(7, 14, 8, 5, G[1]).line(8, 5, 10, 6, G[1]).frond(7, 13, 3, 9, G); p.blob(10, 9, 2.4, 3, N).px(10, 11, G[3]).px(9, 8, '#ffffff'); };
  return o;
})();
function buildMineArt() {
  Art.mrock = [0, 1, 2].map(t => Object.fromEntries(Object.keys(MINE_ROCKS).map(type => [type, mrockArt(t, type)])));
  Art.mon = Object.fromEntries(Object.keys(MONSTERS).map(k => [k, [0, 1, 2].map(t => [0, 1].map(f => monArt(k, t, f)))]));
  Art.cave = caveArt(); Art.furnace = [0, 1, 2].map(furnaceArt); Art.ladderUp = ladderUpArt(); Art.hole = holeArt(); Art.chestOpen = chestOpenArt();
  for (const id in MINE_ICONS) Art.icon[id] = paint(16, 16, MINE_ICONS[id]);
  for (const id in MINE_ICONS) Art.url[id] = Art.icon[id].toDataURL();
}
