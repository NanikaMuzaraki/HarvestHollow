const SEASON_LEAF = ['leaf', 'leafSummer', 'leafAutumn', 'leafWinter'];
// 40 x 56, trunk foot at (20, 53)
const treeArt = (season, v) => paint(40, 56, p => {
  const r = RAMP[season === 0 && v === 2 ? 'blossom' : SEASON_LEAF[season]], b = RAMP.bark;
  p.rect(17, 32, 6, 20, b[1]).rect(17, 32, 2, 20, b[3]).rect(19, 32, 2, 20, b[2]).rect(15, 50, 10, 2, b[1]).rect(15, 50, 3, 1, b[3]).rect(17, 32, 6, 4, b[0]).px(20, 43, b[0]).px(20, 44, b[0]);
  const L = [[[20, 24, 16, 12], [9, 26, 8, 7], [31, 27, 8, 7], [13, 15, 9, 8], [27, 14, 9, 8], [20, 9, 9, 7]], [[20, 25, 15, 11], [12, 19, 10, 9], [29, 20, 9, 9], [20, 11, 11, 9]], [[12, 25, 11, 9], [29, 25, 10, 9], [20, 18, 14, 11], [15, 10, 8, 7], [26, 11, 8, 7]]][v];
  L.forEach(a => p.blob(...a, r));
  if (season === 1 && v === 1) [[11, 22], [25, 16], [30, 25], [18, 28]].forEach(([x, y]) => p.rect(x, y, 2, 2, '#e8754a').px(x, y, '#f8a868'));
});
const pineArt = (season, v) => paint(36, 60, p => {
  const r = RAMP.pine, b = RAMP.bark, h = [0, 4, 8][v]; p.rect(16, 46, 5, 11, b[1]).rect(16, 46, 2, 11, b[2]);
  for (const [top, bot, w] of [[24 + h, 50, 15], [13 + h, 37, 12], [3 + h, 24, 8]]) for (let y = top; y <= bot; y++) {
    const t = (y - top) / (bot - top), half = Math.round(1 + t * w);
    for (let x = -half; x <= half; x++) {
      if (y === bot && (x + 40) % 4 < 2) continue;
      const l = clamp(Math.floor(2.4 - x / half * 1.2 - t * 1.4 + ((x + y) & 1 ? .3 : 0)), 0, 4);
      p.px(18 + x, y, season === 3 && t < .45 && x < half * .5 ? RAMP.leafWinter[clamp(l + 1, 0, 4)] : r[l]);
    }
  }
});
const saplingArt = season => paint(16, 24, p => { const r = RAMP[SEASON_LEAF[season]]; p.rect(7, 14, 2, 8, RAMP.bark[2]); p.blob(8, 11, 5, 5, r).blob(8, 7, 3.4, 3.4, r); });
const rockArt = v => paint(16, 16, p => { const r = RAMP.rock; if (v) p.blob(8, 9, 6.6, 5, r).blob(11, 11, 3.5, 3, r); else p.blob(6, 10, 5, 4, r).blob(10, 8, 5, 5.4, r).line(9, 6, 11, 9, r[1]); });
const twigArt = v => paint(16, 16, p => { const w = RAMP.wood; if (v) p.line(3, 12, 12, 5, w[1], 2).line(3, 11, 12, 4, w[2]).line(8, 8, 11, 11, w[1], 2); else p.line(3, 5, 13, 11, w[1], 2).line(3, 4, 13, 10, w[3]).line(7, 7, 6, 11, w[1], 2); });
const weedArt = (season, v) => paint(16, 16, p => {
  const r = RAMP[['green', 'green', 'straw', 'leafWinter'][season]], tips = [[[3, 6], [7, 3], [12, 5], [13, 9]], [[2, 8], [5, 4], [10, 3], [13, 7]], [[4, 5], [8, 4], [12, 7], [2, 10]]][v];
  tips.forEach(([x, y]) => p.line(8, 14, x, y, r[1], 2).line(8, 13, x, y, r[3])); if (season < 2 && v === 1) p.rect(4, 3, 2, 2, '#f9c2c4').rect(10, 2, 2, 2, '#fff0e8');
}, '#2b3b35');
const CROP_LOOK = {
  turnip: { r: RAMP.green, bulb: RAMP.purple }, potato: { r: RAMP.leaf }, cauliflower: { r: RAMP.teal }, tomato: { r: RAMP.leaf, fruit: RAMP.red },
  corn: { r: RAMP.green }, pumpkin: { r: RAMP.leaf }, cranberry: { r: RAMP.leafSummer, fruit: RAMP.red }, winterroot: { r: RAMP.teal, bulb: RAMP.white },
  radish: { as: 'turnip', r: RAMP.green, bulb: RAMP.red }, strawberry: { as: 'cranberry', r: RAMP.leaf, fruit: RAMP.red }, wheat: { r: RAMP.green },
  melon: { as: 'pumpkin', r: RAMP.leaf, ripe: RAMP.green }, eggplant: { as: 'tomato', r: RAMP.leaf, fruit: RAMP.purple }, yam: { as: 'potato', r: RAMP.leafSummer },
  frostberry: { as: 'cranberry', r: RAMP.teal, fruit: RAMP.glass }, cabbage: { as: 'cauliflower', r: RAMP.teal, head: RAMP.green }
};
// 16 x 28, standing on the soil at row 24. stage 5 is withered
const cropArt = (id, stage) => paint(16, 28, p => {
  const c = CROP_LOOK[id], k = c.as || id, G = 24, dead = stage === 5, r = dead ? ['#4a3a38', '#6b5448', '#8a6f58', '#a88d6c', '#c2aa84'] : c.r;
  if (stage === 0) { [[4, 20], [10, 19], [7, 23], [12, 23]].forEach(([x, y]) => p.rect(x, y, 2, 1, '#e8cf9a')); return; }
  if (stage === 1) { p.rect(7, G - 4, 2, 4, r[2]).frond(8, G - 3, 4, G - 6, r).frond(8, G - 3, 12, G - 6, r); return; }
  if (dead) { p.line(8, G, 7, G - 8, r[1], 2).frond(7, G - 5, 3, G - 3, r).frond(8, G - 7, 12, G - 4, r); return; }
  const big = stage - 1, ripe4 = stage === 4;                    // big: 1, 2, 3
  if (k === 'turnip' || k === 'winterroot') {
    if (ripe4) p.blob(8, G - 3, 5, 4, c.bulb).rect(5, G - 1, 6, 1, RAMP.white[3]);
    const b = ripe4 ? G - 6 : G - 2, h = 4 + big * 2; p.frond(8, b, 8, b - h, r).frond(7, b, 3, b - h + 2, r).frond(8, b, 13, b - h + 2, r); if (big > 1) p.frond(7, b, 1, b - 2, r).frond(8, b, 14, b - 2, r);
  } else if (k === 'potato') {
    p.blob(8, G - 3 - big, 3 + big, 2 + big, r).blob(4, G - 3, 2 + big * .6, 2 + big * .4, r).blob(12, G - 3, 2 + big * .6, 2 + big * .4, r);
    if (stage >= 3) [[5, G - 8], [10, G - 9], [12, G - 5]].forEach(([x, y]) => p.rect(x, y, 2, 2, '#fff0e8').px(x, y + 1, '#f7da7d'));
    if (ripe4) p.blob(4, G - 1, 3, 2.4, RAMP.wood).blob(11, G - 1, 3.4, 2.4, RAMP.wood);
  } else if (k === 'cauliflower') {
    const h = 2 + big * 2; p.frond(7, G - 2, 1, G - h - 1, r).frond(8, G - 2, 14, G - h - 1, r).frond(7, G - 3, 4, G - h - 4, r).frond(8, G - 3, 11, G - h - 4, r);
    if (stage === 3) p.blob(8, G - 5, 3, 3, RAMP.cream);
    if (ripe4) p.blob(8, G - 6, 5.4, 5, c.head || RAMP.cream).blob(5, G - 8, 2.6, 2.4, c.head || RAMP.cream).blob(11, G - 7, 2.6, 2.4, c.head || RAMP.cream).frond(5, G - 1, 1, G - 6, r).frond(10, G - 1, 14, G - 6, r).frond(7, G, 8, G - 3, r);
  } else if (k === 'tomato') {
    const h = 5 + big * 4; p.rect(7, G - h - 1, 2, h + 1, RAMP.wood[2]); for (let i = 0; i < big + 1; i++) p.blob(5 + (i % 2) * 6, G - 3 - i * 4, 4, 3, r); if (big > 1) p.blob(8, G - h, 4, 3, r);
    if (stage === 3) p.rect(4, G - 6, 2, 2, r[4]).rect(11, G - 9, 2, 2, r[4]);
    if (ripe4) [[4, G - 4], [11, G - 7], [5, G - 11], [11, G - 13]].forEach(([x, y]) => p.blob(x, y, 2.4, 2.4, c.fruit));
  } else if (k === 'corn') {
    const h = 6 + big * 5; p.rect(7, G - h, 2, h, r[2]).rect(7, G - h, 1, h, r[3]);
    for (let i = 0; i < big + 1; i++) { const y = G - 3 - i * 4; p.frond(7, y, 2, y - 3, r).frond(8, y - 2, 13, y - 5, r); }
    if (big > 1) p.line(8, G - h, 6, G - h - 2, RAMP.straw[2]).line(8, G - h, 10, G - h - 2, RAMP.straw[3]);
    if (ripe4) p.blob(4.5, G - 9, 2, 4, RAMP.straw).blob(11.5, G - 12, 2, 4, RAMP.straw).frond(5, G - 5, 3, G - 8, r).frond(11, G - 8, 13, G - 11, r);
  } else if (k === 'pumpkin') {
    p.line(2, G - 2, 13, G - 3, r[1], 2); [[3, G - 4], [12, G - 5], [8, G - 5 - big]].slice(0, big + 1).forEach(([x, y]) => p.blob(x, y, 2.4 + big * .5, 2 + big * .5, r));
    if (stage === 3) p.blob(9, G - 2, 3, 2.6, RAMP.green);
    if (ripe4) p.blob(8, G - 5, 7, 5.6, c.ripe || RAMP.orange).rect(5, G - 8, 1, 7, (c.ripe || RAMP.orange)[1]).rect(10, G - 9, 1, 8, (c.ripe || RAMP.orange)[1]).rect(7, G - 12, 2, 3, r[1]).frond(9, G - 10, 13, G - 11, r);
  } else if (k === 'wheat') {
    const h = 4 + big * 4, col = ripe4 ? RAMP.straw : r;
    for (const x of [3, 6, 9, 12]) { const tx = x + (x < 8 ? -1 : 1), top = G - h - (x % 2) * 2; p.line(x, G, tx, top, col[1]); if (big > 1) p.rect(tx - 1, top - 3, 2, 4, col[3]).px(tx - 1, top - 4, col[4]); }
  } else {
    p.blob(8, G - 3 - big, 4 + big, 2.4 + big, r).blob(4, G - 3, 3, 2.6, r).blob(12, G - 3, 3, 2.6, r);
    if (stage === 3) [[5, G - 5], [10, G - 7]].forEach(([x, y]) => p.rect(x, y, 2, 2, '#f9c2c4'));
    if (ripe4) [[4, G - 4], [8, G - 5], [12, G - 4], [6, G - 8], [10, G - 8]].forEach(([x, y]) => p.blob(x, y, 1.9, 1.9, c.fruit));
  }
}, '#2b2a2f');
const HEN = [RAMP.white, RAMP.brownegg, RAMP.iron];
const henArt = (v, f) => paint(18, 18, p => {                    // facing right. f: 0 stand, 1 step, 2 peck
  const r = HEN[v], hy = f === 2 ? 5 : 0; p.rect(7, 14, 1, 3, '#e4943a').rect(f === 1 ? 12 : 10, 14, 1, 3, '#e4943a');
  p.blob(8, 10, 6, 4.6, r).rect(2, 5, 3, 5, r[2]).rect(2, 4, 2, 3, r[3]).blob(7, 10, 3.4, 2.4, r.slice(0, 4));
  p.blob(13, 6 + hy, 3, 3.4, r).rect(12, 1 + hy, 3, 2, '#cc4a3a').rect(16, 6 + hy, 1, 1, '#e4943a').px(14, 5 + hy, INK).rect(14, 8 + hy, 1, 2, '#cc4a3a');
});
