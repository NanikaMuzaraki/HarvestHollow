// Art for the story: the bus, the stop, the hives, the tea cart, the tripod, the Lantern Hall (outside and in), and the new icons.
Object.assign(HAIR, { white: ['#c4cad8', '#f1f3f7'], lilac: ['#a184c6', '#d3bfe9'], honey: ['#c9853c', '#f0bd72'], wine: ['#74283e', '#a84a5e'] });
Object.assign(HOUSE_LOOK, { lodge: { roof: RAMP.red, wall: RAMP.straw, door: RAMP.green, chimney: 1, flowers: 1, awning: RAMP.green, sign: 'lantern' }, hall: { roof: RAMP.teal, wall: RAMP.white, door: RAMP.red, chimney: 0, flowers: 1, sign: 'lantern' }, hall0: { roof: RAMP.iron, wall: RAMP.rock, door: RAMP.wood, sign: 'lantern' }, school: { roof: RAMP.green, wall: RAMP.orange, door: RAMP.teal, sign: 'book' }, station: { roof: RAMP.pine, wall: RAMP.red, door: RAMP.green, chimney: 1, awning: RAMP.green, sign: 'bus' } });
Object.assign(PROP_ART, {
  busstop: [32, 34, p => { const W = RAMP.wood; p.rect(4, 6, 2, 27, RAMP.iron[2]).rect(4, 6, 1, 27, RAMP.iron[4]).box(0, 0, 14, 11, RAMP.teal).rect(3, 3, 8, 4, RAMP.white[4]).rect(4, 7, 2, 1, INK).rect(8, 7, 2, 1, INK).rect(4, 4, 6, 1, RAMP.glass[2]); p.rect(13, 21, 18, 3, W[3]).rect(13, 24, 18, 1, W[1]).rect(15, 25, 2, 7, RAMP.iron[1]).rect(27, 25, 2, 7, RAMP.iron[1]).rect(13, 14, 18, 3, W[2]); }],
  hives: [32, 26, p => { for (const x of [1, 17]) { p.rect(x + 2, 21, 2, 5, RAMP.wood[1]).rect(x + 10, 21, 2, 5, RAMP.wood[1]); p.box(x, 5, 14, 8, RAMP.white).box(x, 13, 14, 8, RAMP.straw).rect(x - 1, 2, 16, 4, RAMP.teal[2]).rect(x - 1, 2, 16, 1, RAMP.teal[4]).rect(x + 4, 18, 6, 2, INK); } p.px(15, 9, '#ffd24a').px(16, 9, INK).px(30, 1, '#ffd24a').px(31, 1, INK).px(9, 0, '#ffd24a').px(10, 0, INK); }],
  teacart: [32, 36, p => { const W = RAMP.wood; for (let x = 0; x < 32; x += 4) p.rect(x, 1, 4, 6, (x >> 2) % 2 ? RAMP.purple[3] : RAMP.gold[3]).rect(x, 7, 4, 1, (x >> 2) % 2 ? RAMP.purple[1] : RAMP.gold[1]); p.rect(2, 8, 2, 12, W[1]).rect(28, 8, 2, 12, W[1]).box(1, 20, 30, 9, W).rect(3, 23, 26, 3, RAMP.teal[2]).rect(3, 23, 26, 1, RAMP.teal[3]); p.blob(10, 16, 4.6, 4, RAMP.copper).rect(14, 14, 3, 1, RAMP.copper[3]).rect(8, 11, 3, 1, RAMP.copper[1]); for (const [x, c] of [[17, 'red'], [21, 'green'], [25, 'orange']]) p.rect(x, 15, 3, 5, RAMP[c][2]).rect(x, 14, 3, 1, RAMP.cream[3]); p.blob(8, 31, 4, 4, W).blob(24, 31, 4, 4, W).px(8, 31, RAMP.gold[3]).px(24, 31, RAMP.gold[3]); }],
  tripod: [16, 30, p => { p.line(8, 10, 2, 29, RAMP.wood[2], 1).line(8, 10, 14, 29, RAMP.wood[2], 1).line(8, 10, 8, 27, RAMP.wood[3], 1).box(4, 3, 9, 7, RAMP.gold).rect(12, 5, 3, 3, RAMP.iron[2]).rect(14, 5, 1, 3, RAMP.glass[3]); }]
});
// Furniture for the hall and the lodge. c: 'on' when the light burns
Object.assign(FURN, {
  greatlantern: { w: 2, h: 2, size: [36, 64], frames: 3, glow: [18, 26, 120], art: (p, c, f) => {
    const I = RAMP.gold, B = RAMP.iron, on = c === 'on', whole = c !== 'broken'; p.box(3, 52, 30, 11, RAMP.rock).rect(6, 48, 24, 5, RAMP.rock[3]);
    if (!whole) { p.line(8, 47, 28, 34, I[1], 2).line(8, 47, 12, 26, I[1], 2).line(28, 34, 26, 24, I[0], 2).rect(12, 25, 15, 3, I[1]).rect(15, 44, 3, 3, RAMP.glass[2]).rect(23, 45, 4, 2, RAMP.glass[3]).px(29, 47, RAMP.glass[3]); return; }
    p.rect(16, 0, 4, 4, I[2]).blob(18, 8, 8, 5, I).rect(6, 12, 24, 4, I[2]).rect(6, 12, 24, 1, I[4]).rect(8, 16, 20, 28, on ? '#ffdf8e' : '#5c86a0').rect(10, 17, 16, 26, on ? '#fff0ba' : '#79a8ba'); if (on) flame(p, 11, 42, 14, 21, f); else p.rect(16, 30, 4, 13, RAMP.cream[3]).rect(17, 27, 1, 3, INK).line(11, 32, 16, 20, '#c0e6da');
    for (const x of [7, 17, 27]) p.rect(x, 15, 2, 30, I[1]).rect(x, 15, 1, 30, I[3]); p.rect(5, 44, 26, 4, I[2]).rect(5, 44, 26, 1, I[4]).rect(5, 47, 26, 1, I[0]);
  } },
  hooks: { size: [44, 22], art: (p, c) => { p.rect(0, 0, 44, 3, RAMP.wood[2]).rect(0, 0, 44, 1, RAMP.wood[4]); const on = c === 'on'; [2, 13, 24, 35].forEach((x, i) => { p.rect(x + 3, 3, 1, 3, RAMP.iron[3]); if (c === 'bare') return; const K = [RAMP.red, RAMP.teal, RAMP.purple, RAMP.green][i]; p.rect(x + 1, 6, 5, 2, K[2]).rect(x, 8, 7, 8, on ? '#ffd98a' : '#4c6878').rect(x + 2, 10, 3, 5, on ? '#fffbe6' : '#6d90a0').rect(x, 8, 1, 8, K[1]).rect(x + 6, 8, 1, 8, K[1]).rect(x, 16, 7, 2, K[2]); }); p.rect(1, 20, 42, 1, RAMP.gold[2]); } },
  longtable: { w: 4, h: 1, size: [64, 28], art: p => { const W = RAMP.wood; for (const x of [3, 30, 58]) p.rect(x, 15, 3, 12, W[1]); p.box(0, 6, 64, 11, W).rect(0, 6, 64, 1, W[4]).rect(6, 6, 52, 10, RAMP.cream[3]).rect(6, 15, 52, 1, RAMP.cream[1]).rect(6, 10, 52, 1, RAMP.red[3]); setTable(p, 6, 8, 'stew'); setTable(p, 38, 8, 'tea'); p.blob(31, 8, 5, 3, ['#8a4a22', '#b87032', '#dc9a48', '#f4c46e']); } }
});
LOOKS_AT.longtable = ['Look at the table', ['Room for everybody, and a bit over. Agnes has left a note: "Wipe your feet".']];
const busArt = f => paint(92, 52, p => {
  const R = RAMP.red, C = RAMP.cream; p.rect(6, 6, 78, 34, R[2]).rect(8, 4, 74, 3, C[3]).rect(8, 4, 74, 1, C[4]).rect(4, 9, 3, 29, R[2]).rect(6, 24, 78, 3, C[3]).rect(6, 26, 78, 1, C[1]).rect(6, 36, 78, 4, R[1]).rect(84, 12, 2, 27, R[1]);
  for (const x of [22, 36, 50, 64]) p.box(x, 10, 12, 12, RAMP.iron).rect(x + 1, 11, 10, 10, '#a8dbe0').line(x + 2, 18, x + 7, 12, '#e4f6f4'); p.rect(5, 10, 13, 13, RAMP.iron[1]).rect(5, 11, 12, 11, '#b8e4e6').line(7, 19, 13, 12, '#f0fbfa'); p.rect(20, 9, 1, 29, R[0]); p.box(76, 10, 7, 28, RAMP.teal).rect(77, 12, 5, 11, '#a8dbe0');
  p.rect(3, 29, 4, 5, '#fff2b8').rect(3, 29, 1, 5, '#ffffff').rect(2, 37, 84, 3, RAMP.iron[2]).rect(2, 37, 84, 1, RAMP.iron[4]); p.box(24, 0, 20, 5, RAMP.wood).box(48, 1, 14, 4, RAMP.teal).rect(28, 29, 40, 4, C[4]).rect(31, 30, 34, 1, R[1]).rect(31, 32, 22, 1, R[1]);
  for (const x of [20, 70]) { p.blob(x, 42, 8, 8, ['#17131c', '#241e2c', '#342c3e', '#453b50']).blob(x, 42, 4, 4, RAMP.iron); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + f * .8; p.px(x + Math.cos(a) * 3, 42 + Math.sin(a) * 3, INK); } }
});
const buildSouth0 = buildSouthArt;
buildSouthArt = function () {
  buildSouth0(); const ic = (id, f) => { Art.icon[id] = paint(16, 16, f); Art.url[id] = Art.icon[id].toDataURL(); };
  ic('honey', p => p.box(4, 6, 9, 9, ['#8a4a18', '#c87a20', '#f0a830', '#ffd468', '#fff0b0']).rect(3, 3, 11, 3, RAMP.red[2]).rect(3, 3, 11, 1, RAMP.red[3]).rect(6, 9, 5, 3, RAMP.cream[4]));
  ic('spice_tea', p => p.blob(7, 11, 5.4, 4, RAMP.teal).rect(3, 7, 9, 3, RAMP.teal[3]).rect(4, 8, 7, 1, '#a8501e').rect(12, 9, 2, 4, RAMP.teal[2]).rect(5, 2, 1, 3, '#dcdfe2').rect(8, 1, 1, 4, '#dcdfe2').rect(2, 14, 11, 1, RAMP.gold[3]));
  ic('lantern', p => p.rect(7, 0, 2, 2, RAMP.gold[2]).rect(4, 2, 8, 2, RAMP.gold[2]).rect(4, 2, 8, 1, RAMP.gold[4]).rect(4, 4, 8, 8, '#ffd98a').rect(6, 6, 4, 6, '#ff9a3a').rect(7, 8, 2, 4, '#fff8dc').rect(4, 4, 1, 8, RAMP.gold[1]).rect(11, 4, 1, 8, RAMP.gold[1]).rect(3, 12, 10, 2, RAMP.gold[2]));
  Art.bus = [0, 1].map(busArt); Goose.init();
};
// Boards over the door and windows of the hall, until it is mended
function boardUp() { for (const s of Art.vhouse.hall0) for (const c of s) { const g = c.getContext('2d'), w = c.width, h = c.height, a = paint(w, h, p => { const W = RAMP.wood; for (const [x, y, l, d] of [[w / 2 - 12, h - 26, 24, 3], [w / 2 - 12, h - 15, 24, -3], [8, h - 25, 20, 3], [8, h - 17, 20, -2], [w - 28, h - 24, 20, -3], [w - 28, h - 17, 20, 2]]) { p.line(x, y, x + l, y + d, W[1], 4).line(x, y, x + l, y + d, W[2], 3).line(x, y, x + l, y + d, W[3]); } for (const [x, y] of [[20, 12], [21, 13], [70, 18], [71, 19], [52, 9]]) p.rect(x, y + 32, 5, 2, '#241c2c'); for (let i = 0; i < 26; i++) p.rect(6 + hash2(i, 1, 50) * (w - 14), h - 5 - hash2(i, 2, 50) * 26 * (i % 3 ? .3 : 1), 2, 2, RAMP.leaf[1 + i % 3]); }); g.drawImage(a, 0, 0); } }
const hallArt = () => hallStage() - (Cut.dim ? 1 : 0) < 2 ? 'hall0' : 'hall';
const hallLit = () => S && hallStage() === 3 && !Cut.dim;
