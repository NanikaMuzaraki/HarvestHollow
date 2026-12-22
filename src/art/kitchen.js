// Phase 7 art: the new crops' icons, dishes, festival hats and bunting. The new crops' plants are in CROP_LOOK (src/art/nature.js),
// the farmhouse levels in houseArt (src/art/things.js)
Object.assign(HATS, {
  petals: (p, T, y) => { const B = RAMP.blossom; p.rect(4, y, 13, 1, RAMP.green[1]); [4, 7, 10, 13].forEach((x, i) => { const c = B[i % 2 ? 3 : 2]; p.rect(x, y - 1, 3, 1, c).rect(x + 1, y - 2, 1, 3, c).px(x + 1, y - 1, RAMP.straw[4]); }); },
  leaves: (p, T, y) => { const L = RAMP.leafAutumn; p.rect(4, y, 13, 1, RAMP.wood[1]); [4, 7, 10, 13].forEach((x, i) => p.rect(x, y - 2, 3, 2, L[2 + i % 3]).px(x + 1, y - 3, L[3]).px(x + 2, y - 2, L[1])); },
  sailor: (p, T, y) => { const N = RAMP.white; p.rect(5, y - 3, 11, 4, N[3]).rect(6, y - 4, 9, 1, N[4]).rect(5, y - 1, 11, 1, '#3a4f7a').rect(4, y + 1, 13, 1, N[2]).px(10, y - 3, '#cc4a3a'); },
  snowcap: (p, T, y) => { p.rect(5, y - 3, 11, 3, '#cc4a3a').rect(6, y - 5, 9, 2, '#f5f4ec').rect(7, y - 6, 7, 1, '#cc4a3a').rect(9, y - 8, 3, 2, '#ffffff').rect(4, y, 13, 2, '#f5f4ec'); for (let x = 5; x < 17; x += 3) p.px(x, y, '#e8754a'); }
});
const KITCHEN_ICONS = (() => {
  const { red: R, green: G, white: N, straw: Y, purple: V, orange: O, glass: Q, teal: K, leaf: F } = RAMP, o = {};
  o.radish = p => p.blob(8, 10, 4.6, 4.4, R).rect(8, 14, 1, 2, N[3]).px(6, 9, R[4]).frond(8, 6, 5, 2, G).frond(8, 6, 11, 2, G);
  o.strawberry = p => { p.blob(8, 9.5, 5, 5, R); for (const [x, y] of [[6, 8], [9, 9], [7, 11], [10, 12], [8, 7]]) p.px(x, y, Y[4]); p.frond(8, 5, 5, 3, G).frond(8, 5, 11, 3, G); };
  o.wheat = p => { for (const x of [5, 8, 11]) { p.line(8, 14, x, 5, Y[1]); p.rect(x - 1, 2, 2, 5, Y[3]).px(x, 2, Y[4]).px(x - 1, 5, Y[2]); } p.rect(6, 11, 5, 1, R[2]); };
  o.melon = p => { p.blob(8, 9, 6.4, 5.4, G); for (const x of [5, 8, 11]) p.line(x, 5, x, 13, G[1]); p.rect(8, 3, 1, 2, F[1]); };
  o.eggplant = p => p.blob(8, 10, 4.4, 5, V).rect(6, 3, 5, 2, G[2]).rect(8, 1, 1, 2, G[1]).px(6, 8, V[4]);
  o.yam = p => p.blob(8, 9, 6.4, 3.8, O).px(5, 9, O[1]).px(10, 8, O[1]).px(12, 10, O[1]).rect(1, 9, 2, 1, RAMP.wood[1]);
  o.frostberry = p => p.blob(5, 10, 3, 3, Q).blob(11, 10, 3, 3, Q).blob(8, 6, 3, 3, Q).frond(8, 4, 12, 2, K);
  o.cabbage = p => p.blob(8, 9, 6.4, 5.6, K).blob(8, 9, 4, 3.6, G).line(8, 6, 8, 12, K[4]).frond(4, 13, 1, 9, K).frond(12, 13, 15, 9, K);
  const dish = (shape, a, b) => p => {
    const A = RAMP[a], B = RAMP[b], W = RAMP.wood, C = RAMP.cream;
    if (shape === 'plate') { p.blob(8, 10, 7, 4, N).blob(8, 9, 4.4, 2.6, A).px(7, 8, B[3]).px(10, 9, B[2]); }
    else if (shape === 'bowl') { p.blob(8, 10, 6.6, 4.8, W).blob(8, 8, 5.6, 2, A).px(6, 8, B[3]).px(10, 8, B[3]).px(8, 7, B[4]); }
    else if (shape === 'loaf') { p.blob(8, 9.5, 6.6, 4.4, A); for (const x of [5, 8, 11]) p.line(x - 1, 8, x + 1, 6, B[4]); }
    else if (shape === 'pie') { p.rect(1, 10, 14, 3, W[2]).rect(1, 12, 14, 1, W[1]); p.blob(8, 9, 6.4, 3, A); for (let x = 2; x < 15; x += 2) p.px(x, 7 + (x % 4 ? 1 : 0), B[3]); }
    else { p.box(3, 6, 10, 8, C).rect(3, 9, 10, 1, A[2]).rect(3, 5, 10, 2, A[3]).rect(3, 5, 10, 1, A[4]).blob(8, 3, 1.8, 1.8, B); }
  };
  for (const [id, d] of Object.entries(DISHES)) o[id] = dish(...d.look);
  return o;
})();
// Little flags on a string, hung between the lamps of the square on a festival
const buntingArt = w => paint(w, 18, p => {
  const sag = x => Math.round(Math.sin(x / w * Math.PI) * 7), cols = [RAMP.red, RAMP.straw, RAMP.teal, RAMP.blossom, RAMP.green];
  for (let x = 0; x < w; x++) p.px(x, 2 + sag(x), RAMP.wood[1]);
  for (let x = 6, i = 0; x < w - 8; x += 11, i++) { const c = cols[i % cols.length], y = 3 + sag(x + 3); for (let j = 0; j < 6; j++) p.rect(x + j / 2, y + j, 7 - j, 1, j ? c[2] : c[3]); }
}, '#2a1d2e');
function buildKitchenArt() {
  for (const id in KITCHEN_ICONS) { Art.icon[id] = paint(16, 16, KITCHEN_ICONS[id]); Art.url[id] = Art.icon[id].toDataURL(); }
  Art.bunting = [buntingArt(13 * 16), buntingArt(13 * 16)];
}
