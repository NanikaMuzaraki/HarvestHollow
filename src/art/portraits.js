// Portraits: a 64 x 72 bust of every villager, shown when you talk to them. Each one is painted from the shared parts below by its line in BUST,
// with four expressions: calm, happy, sad, surprised. portraitURL(id, mood) paints one the first time it is asked for, then keeps it.
const PW = 64, PH = 72, PX = 32;                                  // PX: the middle of the face
const MOODS = ['calm', 'happy', 'sad', 'surprised'];
// Five tones each, dark to light
const FLESH = {
  fair: ['#a8604f', '#d6957a', '#f3c3a0', '#fcdcc0', '#fff0dc'], peach: ['#a05a44', '#cf8c68', '#eeb78f', '#f9d0ab', '#ffe6cb'], warm: ['#8c4f3c', '#ba7a58', '#dfa67e', '#efc09a', '#fbdab8'],
  tan: ['#74402f', '#a0654a', '#c98a64', '#dda27a', '#efbf99'], deep: ['#4f2b26', '#75452f', '#9b6444', '#b57c58', '#cf9b77'], dark: ['#38201f', '#573329', '#784a37', '#926048', '#b07f62']
};
const LOCKS = {
  grey: ['#5d5a6b', '#85828f', '#aeabb5', '#d0ced4', '#f0eff2'], black: ['#17131f', '#282233', '#3c3549', '#574e69', '#7f7596'], pink: ['#7f3658', '#b04f78', '#d87598', '#f0a0b8', '#ffd0dc'],
  auburn: ['#581f22', '#87342a', '#b04c32', '#d0714a', '#f0a070'], blond: ['#855026', '#b87c34', '#dca54a', '#f2cb74', '#fff0b4'], brown: ['#321b1c', '#50302a', '#714637', '#94614a', '#bd8a6c'],
  umber: ['#160d12', '#27171b', '#3b2424', '#553530', '#7c5444'], blue: ['#1c2347', '#2d3d6e', '#446099', '#6b8dc0', '#a5c6e4'], red: ['#5e1f22', '#8f3b2b', '#bd5c39', '#de8450', '#f8b680'], white: ['#8587a0', '#b2b5c6', '#d8dae2', '#f1f0ee', '#ffffff'], mint: ['#1f5a52', '#357e6c', '#4fa58c', '#8fd6b8', '#c8f2dc']
};
const EYES = { brown: ['#3c1f1c', '#7a4a2c', '#b07a44'], green: ['#1d4034', '#3f8050', '#8cc46a'], blue: ['#1e3358', '#3f70a8', '#8cc0e4'], grey: ['#363a4c', '#6c7590', '#aab4c8'], violet: ['#34205a', '#6f4aa0', '#b48cdc'], amber: ['#5a3012', '#b06c22', '#efb44c'], teal: ['#123f48', '#2c8088', '#74ccc0'] };
// hair: hairline (cut), sides (how far down beside the face), back ([half width, how far down]), curl. jaw: 2 pointed to 4 square. bg: the wall behind them
const BUST = {
  hazel: { skin: 'fair', hair: 'grey', eyes: 'grey', jaw: 2.4, cut: 'part', sides: 35, back: [15, 40], bun: 1, old: 1, glasses: '#8a5a2b', top: 'shawl', cloth: 'purple', under: 'cream', brooch: '#f7d36a', bg: ['#4b3a5c', '#6a5176'] },
  rowan: { skin: 'deep', hair: 'black', eyes: 'amber', jaw: 4, wide: 1, cut: 'crop', sides: 30, back: [13, 30], beard: 'full', top: 'apron', cloth: 'orange', under: 'wood', band: 'red', brow: 2, bg: ['#5a2a24', '#85402c'] },
  mira: { skin: 'peach', hair: 'pink', eyes: 'green', jaw: 2.2, cut: 'bangs', sides: 60, back: [18, 62], freckles: 1, lash: 1, top: 'collar', cloth: 'green', under: 'cream', crown: 1, bg: ['#3a6a4c', '#5c9460'] },
  theo: { skin: 'tan', hair: 'auburn', eyes: 'teal', jaw: 3, cut: 'messy', sides: 36, back: [15.5, 40], curl: 1, beard: 'short', top: 'jumper', cloth: 'teal', under: 'cream', beanie: 'teal', bg: ['#26566a', '#3f8090'] },
  finn: { skin: 'fair', hair: 'blond', eyes: 'blue', jaw: 3, cut: 'messy', sides: 33, back: [14, 33], cap: 'red', patch: 1, freckles: 1, top: 'overall', cloth: 'red', under: 'straw', bg: ['#6d5230', '#957444'] },
  clara: { skin: 'dark', hair: 'umber', eyes: 'brown', jaw: 2.4, cut: 'part', sides: 48, back: [20, 50], curl: 1, lash: 1, glasses: '#d6a83c', top: 'coat', cloth: 'white', under: 'teal', stetho: 1, drops: '#f7d36a', bg: ['#3a6a78', '#5c98a0'] },
  luna: { skin: 'warm', hair: 'blue', eyes: 'violet', jaw: 2.1, cut: 'fringe', sides: 62, back: [17, 70], lash: 1, top: 'shawl', cloth: 'purple', under: 'iron', drops: '#fff2b8', moon: 1, bg: ['#22244a', '#383a6c'] },
  jasper: { skin: 'tan', hair: 'black', eyes: 'green', jaw: 2.7, cut: 'swept', sides: 40, back: [15, 46], top: 'vest', cloth: 'red', under: 'white', drops: '#f7d36a', bg: ['#6a3a2c', '#955838'] },
  agnes: { skin: 'peach', hair: 'auburn', eyes: 'brown', jaw: 3, wide: 1, cut: 'part', sides: 34, back: [14, 34], bun: 1, old: .5, flour: 1, kerchief: 'straw', top: 'apron', cloth: 'blossom', under: 'cream', bg: ['#8a5a40', '#b47c54'] },
  silas: { skin: 'warm', hair: 'white', eyes: 'blue', jaw: 3.4, wide: 1, cut: 'crop', sides: 36, back: [15, 38], old: 1, beard: 'long', captain: 1, top: 'jumper', cloth: 'steel', under: 'white', brow: 1, bg: ['#2d4a5c', '#4a7484'] },
  elara: { skin: 'warm', hair: 'red', eyes: 'green', jaw: 2.5, cut: 'part', sides: 62, back: [16, 62], braid: 1, lash: 1, freckles: 1, kerchief: 'red', top: 'overall', cloth: 'cream', under: 'green', bg: ['#4f7a44', '#7ba65a'] }
};
function drawBust(o, mood) {
  const p = new Paint(PW, PH), F = FLESH[o.skin], H = LOCKS[o.hair], C = RAMP[o.cloth], U = RAMP[o.under], cy = 29, W = 12.6 + (o.wide ? 1 : 0), shut = mood === 'surprised' ? 1 : 0;
  const T = (r, i) => r[clamp(Math.round(i), 0, r.length - 1)];
  // How wide the face is at a height: a round skull, then a jaw that narrows to the chin
  const half = y => { if (y < 13 || y > 47) return 0; if (y < cy) return W * Math.sqrt(1 - ((cy - y) / 17) ** 2); const t = (y - cy) / 18.5; return Math.max(0, W * (1 - .42 * t ** 1.6) * (1 - t ** (o.jaw * 2.2)) ** .5); };
  // One hair pixel. Strands run away from the crown on the skull and hang down below it; every strand has its own tone, and a band of light crosses them
  const hairTone = (x, y, dark = 0) => {
    const dx = x - 30, dy = y - 11, r = Math.hypot(dx, dy); let s, sh;
    if (o.curl) { const u = x * .85 + Math.sin(y * .75) * 1.5, v = y * .8 + Math.sin(x * .8) * 1.5; s = Math.sin(u) * Math.cos(v) * 1.35; sh = 0; }
    else if (y < 27) { s = (hash2(Math.floor((Math.atan2(dx, dy + 5) + 4) * 11), 1, 5) - .5) * 2.4; sh = r > 7.5 && r < 10.5 ? 1 : 0; }
    else { s = (hash2(Math.floor(x + Math.sin(y / 6 + x * .1) * 1.4), 2, 5) - .5) * 2.4; sh = y > 40 && y < 44 ? .7 : 0; }
    return T(H, 2.1 + s * .8 + sh - (x > 43 ? .8 : 0) + (x < 22 ? .3 : 0) - dark);
  };
  const edge = (x, y) => o.curl ? 1.6 * Math.sin(Math.atan2(y - cy, x - PX) * 13) : 0;
  // ---- behind the head ----
  const [bw, bd] = o.back;
  if (o.bun) for (let y = 1; y < 15; y++) for (let x = 22; x < 43; x++) { const u = (x - 32) / 8.5, v = (y - 8) / 6.5, d = u * u + v * v; if (d < 1) p.px(x, y, T(H, 2.4 + (hash2(Math.floor(x * .6 + Math.sin(y * .7) * 2), 3, 5) - .5) * 2 - u - v * .6)); }
  for (let y = 12; y < Math.min(PH, bd); y++) for (let x = 6; x < 58; x++) { const w = y < cy ? bw * Math.sqrt(Math.max(0, 1 - ((cy - y) / 18.5) ** 2)) : bw - Math.max(0, y - bd + 5) * .7; if (Math.abs(x + .5 - PX) < w + edge(x, y)) p.px(x, y, hairTone(x, y, 1)); }
  // ---- neck and clothes ----
  const nk = o.wide ? 7 : 5.5; for (let y = 42; y < 58; y++) for (let x = Math.floor(PX - nk); x < PX + nk; x++) p.px(x, y, y < 50 ? F[1] : x > PX + 2 ? F[1] : F[2]); for (let i = 0; i < 9; i++) p.px(28 + i, 50 + (i > 2 && i < 6 ? 1 : 0), F[0]);
  const sw = o.wide ? 27 : 23.5, shoulder = x => 55 + Math.max(0, Math.abs(x + .5 - PX) - 7) ** 1.7 / (o.wide ? 26 : 20);
  const fold = (x, y) => (hash2(Math.floor((x + (y - 55) * (x < PX ? -.35 : .35)) / 3), 7, 9) - .5) * .9;
  for (let x = Math.ceil(PX - sw); x < PX + sw; x++) for (let y = Math.floor(shoulder(x)); y < PH; y++) if (y >= 52) p.px(x, y, T(C, 2.2 + fold(x, y) - (x > PX + 11 ? 1 : 0) + (y < shoulder(x) + 2 && x < PX + 8 ? 1 : 0)));
  const vee = (deep, r, i = 2.4) => { for (let y = 53; y < 53 + deep; y++) { const w = (53 + deep - y) * .62; for (let x = Math.ceil(PX - w); x < PX + w; x++) p.px(x, y, T(r, i + fold(x, y) * .5 - (x > PX + 3 ? .6 : 0))); } };
  if (o.top === 'shawl') { vee(11, F, 2); for (let i = 0; i < 18; i++) { p.rect(PX - 1 - i * .62 - 3, 70 - i, 4, 2, T(C, 3.4 - (i % 3 ? 0 : 1))); p.rect(PX + i * .62, 70 - i, 4, 2, T(C, 2 - (i % 3 ? 0 : 1))); } for (let x = 12; x < 52; x += 3) p.px(x, 66 + (x % 2), C[4]); p.rect(24, 52, 3, 2, F[1]); }
  if (o.top === 'apron') { vee(5, F, 2); for (let y = 61; y < PH; y++) for (let x = 20; x < 45; x++) p.px(x, y, T(U, 2.2 + fold(x, y) * .6 - (x > 39 ? .8 : 0) + (y === 61 ? 1 : 0))); for (let i = 0; i < 8; i++) p.rect(20 - i * .3, 60 - i, 3, 1, U[2]).rect(42 + i * .3, 60 - i, 3, 1, U[1]); p.rect(22, 63, 21, 1, U[1]); }
  if (o.top === 'collar') { vee(7, F, 2); for (let i = 0; i < 7; i++) p.rect(24 - i, 53 + i, 8 - i + (i > 3 ? 1 : 0), 1, U[i > 5 ? 1 : 3]).rect(33 + i, 53 + i, 8, 1, U[i > 5 ? 1 : 2]); p.rect(31, 59, 3, 3, RAMP.red[2]).rect(27, 60, 4, 2, RAMP.red[3]).rect(34, 60, 4, 2, RAMP.red[2]); }
  if (o.top === 'jumper') { for (let y = 50; y < 57; y++) for (let x = 22; x < 43; x++) if (Math.abs(x + .5 - PX) < 9 + (y - 50) * .25) p.px(x, y, T(C, (x % 3 ? 2.9 : 1.6) - (x > 37 ? .9 : 0) - (y === 56 ? 1 : 0))); for (let y = 62; y < PH; y += 4) for (let x = 12; x < 53; x++) if ((x + y) % 4 < 2) p.px(x, y, U[x > 43 ? 1 : 2]); }
  if (o.top === 'overall') { vee(6, F, 2); for (const s of [-1, 1]) for (let y = 55; y < 66; y++) p.rect(PX + s * (12 - (y - 55) * .22) - 2, y, 4, 1, U[s < 0 ? 3 : 1]); for (let y = 65; y < PH; y++) for (let x = 20; x < 45; x++) p.px(x, y, T(U, 2.1 + fold(x, y) * .6 - (x > 39 ? .8 : 0) + (y === 65 ? 1 : 0))); p.rect(21, 66, 3, 3, RAMP.gold[3]).rect(41, 66, 3, 3, RAMP.gold[2]); }
  if (o.top === 'coat') { vee(17, U); vee(6, F, 2); for (let i = 0; i < 17; i++) p.rect(PX - 12 + i * .6, 53 + i, 4, 1, C[4]).px(PX - 8 + i * .6, 53 + i, C[1]).rect(PX + 8 - i * .6, 53 + i, 4, 1, C[3]).px(PX + 7 - i * .6, 53 + i, C[0]); }
  if (o.top === 'vest') { for (let y = 54; y < PH; y++) { const w = 4 + (71 - y) * .3; for (let x = Math.ceil(PX - w); x < PX + w; x++) p.px(x, y, T(U, 3 + fold(x, y) - (x > PX + 3 ? 1 : 0))); } vee(8, F, 2); for (let i = 0; i < 7; i++) p.rect(24 - i * .5, 52 + i, 4, 1, U[4]).rect(37 + i * .5, 52 + i, 4, 1, U[2]); for (let y = 64; y < PH; y += 4) p.px(PX, y, RAMP.gold[2]); for (let i = 0; i < 40; i++) p.rect(12 + i, 55 + i * .55, 1, 3, RAMP.wood[i % 6 ? 2 : 1]); }
  if (o.brooch) p.blob(32.5, 62.5, 2.6, 2.6, RAMP.gold).px(32, 62, RAMP.purple[3]);
  if (o.stetho) { for (let i = 0; i < 16; i++) p.rect(20 + i * .3, 54 + i, 2, 1, '#33384c').rect(43 - i * .3, 54 + i, 2, 1, '#22283a'); p.blob(25, 69.5, 2.5, 2.4, RAMP.iron); }
  // ---- ears and face ----
  for (const s of [-1, 1]) { const ex = PX + s * (W + .4); p.blob(ex, 33, 2.6, 4, s < 0 ? [F[1], F[2], F[3]] : [F[0], F[1], F[2]]).px(ex, 33, F[0]); if (o.drops) p.rect(ex - 1, 37, 2, 3, o.drops).px(ex, 40, '#a8701f'); }
  for (let y = 13; y < 48; y++) { const w = half(y); for (let x = Math.ceil(PX - w - .5); x < PX + w - .5; x++) {
    const u = (x + .5 - PX) / w, low = (y - 40) / 8; let t = 2.35;
    if (u > .52 + (y < 30 ? .1 : 0)) t -= .9; if (u > .84) t -= .8; if (low > 0 && Math.abs(u) + low > 1.05) t -= .9; if (u < -.9) t -= .6; if (y < 21) t -= .5;
    if ((x - 25) ** 2 / 16 + (y - 37) ** 2 / 6 < 1) t += .75; if (Math.abs(x - 29) < 5 && y > 21 && y < 25) t += .7; p.px(x, y, T(F, t));
  } }
  // cheeks, nose
  const blush = mood === 'happy' ? .5 : .28, mix = (a, b, k) => '#' + hexRGB(a).map((v, i) => Math.round(lerp(v, hexRGB(b)[i], k)).toString(16).padStart(2, '0')).join('');
  for (const x0 of [23, 41]) for (let y = 36; y < 41; y++) for (let x = x0 - 3; x < x0 + 4; x++) if ((x - x0) ** 2 / 10 + (y - 38) ** 2 / 5 < 1) { const c = p.get(x, y); if (c) p.px(x, y, mix(c, '#e0605a', blush * (o.old === 1 ? .7 : 1))); }
  p.rect(33, 31, 1, 5, F[1]).px(32, 36, F[3]).px(31, 36, F[3]).px(31, 35, F[4]).px(34, 37, F[1]).px(30, 38, F[1]).px(33, 38, F[0]).px(31, 38, F[1]).px(32, 38, F[1]).px(34, 36, F[1]);
  if (o.freckles) for (const [x, y] of [[21, 36], [24, 37], [26, 36], [23, 39], [38, 36], [41, 37], [43, 36], [40, 39], [30, 34]]) p.px(x, y, mix(F[1], '#a0503a', .4));
  if (o.old) { const c = F[1]; p.line(20, 37, 22, 38, c).line(43, 37, 41, 38, c); if (o.old === 1) p.line(27, 40, 25, 43, c).line(37, 40, 39, 43, c).line(27, 22, 36, 22, c).px(18, 31, c).px(45, 31, c); }
  // ---- eyes ----
  const E = EYES[o.eyes], lid = mix(H[0], '#1c1220', .55);
  for (const s of [-1, 1]) {
    const x = PX + s * 7 - 3, up = shut ? 1 : 0, drop = mood === 'sad' ? 1 : 0, y = 30 - up;
    p.rect(x, y + 1, 7, 5 + up, '#fdf8f0').rect(x, y + 1, 7, 1, '#c9c0cc').px(x + (s < 0 ? 0 : 6), y + 5 + up, F[2]).px(x + (s < 0 ? 6 : 0), y + 5 + up, F[2]).px(x + (s < 0 ? 0 : 6), y + 1, F[1]);
    const ix = x + (s < 0 ? 2 : 1); p.rect(ix, y + 1, 4, 5, E[1]).rect(ix, y + 1, 4, 1, E[0]).rect(ix + 1, y + 2, 2, 3, '#17101c').rect(ix, y + 5, 4, 1, E[2]).px(ix, y + 4, E[2]).px(ix + 3, y + 4, E[2]).rect(ix + 1, y + 2, 1, 2, '#ffffff').px(ix + 3, y + 4, '#ffffff');
    p.rect(x, y, 7, 1, lid).px(x + (s < 0 ? -1 : 7), y + 1, lid); if (drop) { const out = s < 0 ? x : x + 4; p.rect(out, y, 3, 1, F[1]).rect(out, y + 1, 3, 1, lid).rect(ix + 1, y + 3, 1, 2, '#ffffff').px(s < 0 ? x + 1 : x + 5, y + 6, '#cfe8f4'); }
    if (o.lash) p.px(x + (s < 0 ? -2 : 8), y, lid).px(x + (s < 0 ? -1 : 7), y, lid).px(x + (s < 0 ? 0 : 6), y - 1, lid);
    p.rect(x + 1, y + 6 + up, 5, 1, F[1]);
    if (mood === 'happy') p.rect(x, y + 5, 7, 1, F[2]).rect(x + 1, y + 5, 5, 1, lid).rect(x + 1, y + 6, 5, 1, F[3]);
    // brows
    const by = 25 - (shut ? 2 : 0) - (mood === 'happy' ? 1 : 0), th = 1 + (o.brow ? 1 : 0), inn = mood === 'sad' ? -3 : o.brow === 2 && mood === 'calm' ? 1 : 0;
    for (let i = 0; i < 8; i++) { const k = s < 0 ? i / 7 : 1 - i / 7, arch = Math.round(Math.sin(k * Math.PI) * -1 + inn * k + (mood === 'sad' ? 2 : 0)); p.rect(x - (s < 0 ? 1 : 0) + i, by + arch, 1, th + (k > .4 ? 1 : 0), H[o.hair === 'white' || o.hair === 'grey' ? 2 : 1]); }
  }
  // ---- beard, mouth ----
  const beard = (y0, y1, grow) => { for (let y = y0; y < y1; y++) for (let x = 14; x < 51; x++) { const w = y < 47 ? half(y) + grow : Math.max(0, half(46) + 5 - (y - 46) * (o.beard === 'long' ? .55 : 1.6)), a = Math.abs(x + .5 - PX); if (a > w) continue; if (y < 43 && a < 10 - (y - y0) * .9 && !(y > 38 && a < 7)) continue; const s = (hash2(Math.floor(x + Math.sin(y * .5) * 1.2), 4, 5) - .5) * 2.2; p.px(x, y, T(H, 2 + s * .8 + (x < 28 ? .4 : 0) - (x > 40 ? .9 : 0) - (y > 45 && y < 47 ? .3 : 0))); } };
  if (o.beard === 'full') beard(33, 54, 1); if (o.beard === 'long') beard(33, 64, 2);
  if (o.beard === 'short') { for (let y = 36; y < 48; y++) for (let x = 17; x < 48; x++) { const a = Math.abs(x + .5 - PX), w = half(y); if (a < w && (a > w - 3.2 || y > 44 || (y === 40 && a < 6) || (y === 39 && a < 4))) p.px(x, y, T(H, 1.6 + (hash2(x, y, 8) - .5) * 1.6 - (x > 41 ? .6 : 0))); } }
  const my = 42, lip = mix(F[0], '#a02c3c', .4), inside = '#5c1c28', soft = mix(F[2], '#d05a5a', .45);
  if (o.beard && o.beard !== 'short') p.rect(27, my - 1, 11, 3, mix(F[1], '#b0504a', .3));
  if (mood === 'calm') p.rect(29, my, 7, 1, lip).px(28, my - (o.brow === 2 ? 0 : 1), lip).px(36, my - (o.brow === 2 ? 0 : 1), lip).rect(30, my + 1, 5, 1, soft);
  if (mood === 'happy') p.rect(27, my - 2, 11, 1, lip).rect(28, my - 1, 9, 2, '#fffaf2').rect(28, my + 1, 9, 1, inside).rect(29, my + 2, 7, 1, '#c8505a').rect(30, my + 3, 5, 1, lip).px(26, my - 3, lip).px(38, my - 3, lip);
  if (mood === 'sad') p.rect(29, my, 7, 1, lip).px(28, my + 1, lip).px(36, my + 1, lip).rect(30, my + 1, 5, 1, soft);
  if (mood === 'surprised') p.rect(30, my - 1, 5, 5, inside).rect(31, my - 2, 3, 1, lip).rect(31, my + 4, 3, 1, soft).rect(31, my + 2, 3, 2, '#c8505a').px(30, my - 1, lip).px(34, my - 1, lip);
  // ---- hair in front ----
  const line = x => { const d = Math.abs(x - 28), z = hash2(Math.floor(x / 3), 6, 5); return { part: 15 + d * .62 + z, bangs: 23 + z * 3 - (Math.abs(x - 27) < 2 ? 3 : 0), fringe: 25.5 + (x % 4 === 0 ? -2 : 0), messy: 19 + z * 6, crop: 17.5 + (Math.abs(x + .5 - PX) > 10 ? 4 : 0) + z, swept: 16 + Math.max(0, x - 21) * .42 + z * 1.5 }[o.cut]; };
  for (let y = 8; y < Math.min(PH, o.sides); y++) for (let x = 10; x < 55; x++) {
    const u = (x + .5 - PX) / (W + 3.2 + edge(x, y) * .6), v = (y - 28) / (o.cut === 'crop' ? 17 : 19.2), a = Math.abs(x + .5 - PX), cap = v < 0 ? u * u + v * v < 1 : Math.abs(u) < 1;
    if (!cap) continue; const lock = a > W - 1.4 - (y > 48 ? -(y - 48) * .1 : 0) && y >= 21 && (o.sides < 45 || !o.braid || y < 46); if (y >= line(x) && !lock) continue;
    p.px(x, y, hairTone(x, y, y > line(x) - 1.5 && !lock ? .8 : 0));
  }
  for (let x = 20; x < 45; x++) { const y = Math.ceil(line(x)); const c = p.get(x, y); if (c && F.includes(c)) p.px(x, y, F[1]); }                       // the hair's shadow on the forehead
  if (o.braid) for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { p.blob(PX + s * (15.5 - i * .3), 44 + i * 4, 3.6 - i * .15, 3, [H[1], H[2], H[3], H[4]]); if (i === 5) p.rect(PX + s * 14 - 2, 66, 5, 2, RAMP.red[3]); }
  // ---- things they wear ----
  if (o.glasses) for (const s of [-1, 1]) { const x = PX + s * 7; for (let a = 0; a < 40; a++) p.px(x + Math.cos(a / 6.366) * 5.3, 33 + Math.sin(a / 6.366) * 4.9, o.glasses); p.px(x - 3, 30, '#ffffff').px(x + s * 6, 32, o.glasses).px(PX, 32, o.glasses).px(PX - 1, 32, o.glasses); }
  if (o.patch) p.rect(20, 40, 6, 3, '#f0cfa0').rect(22, 40, 2, 3, '#dcae7c');
  if (o.flour) p.rect(41, 40, 3, 1, '#fff6ea').px(42, 41, '#fff6ea').px(43, 39, '#fff6ea');
  if (o.moon) p.blob(32, 21, 3, 3, RAMP.gold).blob(33.6, 20.4, 2.4, 2.4, [H[1], H[2]]);
  if (o.band) for (let x = 17; x < 48; x++) { const y = 17 + Math.round(((x - PX) / 9) ** 2 * .5); p.rect(x, y, 1, 4, T(RAMP[o.band], x < 26 ? 3 : x > 40 ? 1 : 2)).px(x, y + 3, RAMP[o.band][1]); }
  const dome = (r, y1, ry, rx = W + 4.2, stripes = 0) => { for (let y = y1 - ry; y <= y1; y++) for (let x = 10; x < 55; x++) { const u = (x + .5 - PX) / rx, v = (y1 - y) / ry; if (u * u + v * v < 1) p.px(x, y, T(r, 2.4 - u * 1.3 + v * .7 - (stripes && x % 4 === 0 ? 1 : 0))); } };
  if (o.beanie) { const B = RAMP[o.beanie]; dome(B, 19, 15, W + 4, 1); for (let x = 15; x < 50; x++) p.rect(x, 17, 1, 5, T(B, (x % 3 ? 3 : 1.6) - (x > 42 ? 1 : 0))); p.blob(32, 4.5, 4, 3.6, RAMP.cream); }
  if (o.cap) { const B = RAMP[o.cap]; dome(B, 18, 13); for (let i = 0; i < 38; i++) p.rect(11 + i, 17 + Math.round(Math.sin(i / 37 * Math.PI) * -1) + 1, 1, 3, T(B, i < 12 ? 3 : i > 28 ? 1 : 2)); p.rect(11, 20, 38, 1, B[0]); p.box(28, 9, 8, 6, RAMP.cream).rect(30, 11, 4, 2, RAMP.wood[2]); }
  if (o.captain) { const B = ['#1b2740', '#2b3a5c', '#3f5480', '#5d78a8', '#90a8d0']; dome(B, 14, 9, W + 6.5); p.rect(17, 13, 31, 4, B[1]).rect(17, 13, 31, 1, RAMP.gold[3]); for (let x = 16; x < 49; x++) p.rect(x, 17, 1, 3 - (Math.abs(x - 32) > 12 ? 1 : 0), x < 30 ? '#3a3646' : '#1c1824'); p.blob(32, 11, 3, 3, RAMP.gold); }
  if (o.kerchief) { const K = RAMP[o.kerchief]; for (let y = 8; y < 21; y++) for (let x = 14; x < 51; x++) { const u = (x + .5 - PX) / (W + 3.8), v = (y - 28) / 20, low = 12.5 + ((x - PX) / 8) ** 2 * 1.7; if (u * u + v * v < 1 && y < low + 3) p.px(x, y, (x + y * 2) % 7 === 0 && (y + x) % 3 === 0 ? K[4] : T(K, 2.5 - u - (y > low + 1 ? 1 : 0))); } }
  if (o.crown) { for (let x = 16; x < 49; x++) p.rect(x, 15 + Math.round(((x - PX) / 9) ** 2), 1, 2, RAMP.green[x % 3 ? 2 : 1]); [[18, 18, 1], [24, 14, 0], [31, 12, 2], [38, 14, 0], [45, 18, 1]].forEach(([x, y, k]) => { const c = [RAMP.white, RAMP.straw, RAMP.blossom][k]; for (const [a, b] of [[0, -3], [3, -1], [2, 2], [-2, 2], [-3, -1]]) p.blob(x + a * .8, y + b * .8, 2, 2, [c[2], c[3], c[4]]); p.rect(x - 1, y - 1, 2, 2, k === 1 ? RAMP.red[3] : RAMP.gold[2]); }); }
  p.outline('#22161f');
  // the wall behind: lit from the top left, with a soft halo round the head
  for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) if (!p.get(x, y)) { const d = Math.hypot(x - 26, (y - 28) * .9), k = clamp(1.15 - d / 42, 0, 1); p.px(x, y, mix(o.bg[0], o.bg[1], Math.round(k * 5) / 5)); }
  return p.canvas();
}
const BUST_URL = new Map();
function portraitURL(id, mood = 'calm') { const k = id + mood; if (!BUST_URL.has(k)) BUST_URL.set(k, drawBust(BUST[id], MOODS.includes(mood) ? mood : 'calm').toDataURL()); return BUST_URL.get(k); }
// The picture in its wooden frame, with a name plate
const portrait = (id, mood, name) => `<figure class="frame"><img class="px" src="${portraitURL(id, mood)}" alt="${esc(name)}"><figcaption>${esc(name)}</figcaption></figure>`;
