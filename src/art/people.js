// 20 x 30, boots just above the bottom row. Frames: 0 to 7 a walk cycle, then standing, breathing out, blinking, winding up a swing and striking
const POSE = [
  ...[0, 1, 2, 1, 0, -1, -2, -1].map((leg, i) => ({ leg, hu: i % 4 ? 0 : 1, tu: i % 4 ? 0 : 1 })),
  { leg: 0, hu: 0, tu: 0 }, { leg: 0, hu: -1, tu: 0 }, { leg: 0, hu: 0, tu: 0, blink: 1 }, { leg: 0, hu: 1, tu: 1 }, { leg: 0, hu: -1, tu: -1 }
];
const STAND = 8, FRAMES = POSE.length;
const LOOKS = [{ tag: '#e8754a' }, { tag: '#5cb3a4' }, { tag: '#f7da7d' }, { tag: '#ecc0dc' }];   // the colour that marks each farmer in lists
// Colours for the choices in src/data/cosmetics.js. Shirts and tints are ramps from paint.js with the same name
const PANTS = {
  denim: ['#26405c', '#34597a', '#4a7a9b', '#74a3b8'], green: ['#2c5a4a', '#3b7a5c', '#58a072', '#8ac48c'], plum: ['#5b3a5e', '#7d5080', '#a372a0', '#c99dc0'], brown: ['#6b4a34', '#8f6644', '#b98a5c', '#d9b27e'],
  red: ['#6b1f30', '#8f2f34', '#b63c35', '#dc6a50'], black: ['#2b2735', '#3a3646', '#514d60', '#7b778b'], rose: ['#8d4468', '#b4607f', '#d98499', '#f2b3ba'], cream: ['#8f7566', '#b39a80', '#dcc9a4', '#f3e6c6']
};
const HAIR = { brown: ['#6b3a2c', '#8f5a40'], black: ['#2d2436', '#4d4260'], blond: ['#d9a04a', '#f2cb74'], auburn: ['#a3432b', '#cc6a44'], grey: ['#9693a1', '#c6c3cb'], pink: ['#d06a92', '#f0a0b8'], blue: ['#3f6fa8', '#6fa3d0'], mint: ['#4fa58c', '#8fd6b8'] };
const SKIN = { peach: ['#d99a72', '#f3c49a'], deep: ['#8a5640', '#ad7452'], fair: ['#e0a585', '#fbd6b4'], tan: ['#b87a54', '#d99f74'], dark: ['#5c382e', '#7d5040'], warm: ['#c98a66', '#eab894'] };
const WEAR_COLOUR = { hair: id => HAIR[id][0], eyes: id => IRIS[id][1], skin: id => SKIN[id][1], shirt: id => RAMP[id][2], pants: id => PANTS[id][2], tint: id => RAMP[id][2] };
const HATS = {
  straw: (p, T, y) => { const H = RAMP.straw; p.rect(1, y, 18, 2, H[2]).rect(2, y, 16, 1, H[3]).rect(2, y + 2, 16, 1, H[1]).rect(5, y - 4, 10, 4, H[2]).rect(6, y - 5, 8, 1, H[3]).rect(5, y - 4, 4, 2, H[3]).rect(13, y - 4, 2, 3, H[1]).rect(5, y - 1, 10, 1, T[2]); },
  cap: (p, T, y, dir) => { const side = dir === 'left' || dir === 'right', w = side ? 10 : 11; p.rect(5, y - 3, w, 4, T[2]).rect(6, y - 4, w - 2, 1, T[3]).rect(6, y - 3, 3, 1, T[3]).rect(4 + w, y - 2, 1, 3, T[1]); if (side) p.rect(13, y + 1, 5, 1, T[1]).rect(5, y + 1, 8, 1, T[2]); else if (dir === 'down') p.rect(4, y + 1, 13, 1, T[1]).rect(5, y, 11, 1, T[3]); else p.rect(5, y + 1, 11, 1, T[1]).rect(9, y, 3, 1, T[0]); },
  beanie: (p, T, y) => { p.rect(5, y - 3, 11, 3, T[2]).rect(6, y - 4, 9, 1, T[3]).rect(14, y - 3, 2, 3, T[1]).rect(4, y, 13, 2, T[3]); for (let x = 5; x < 17; x += 2) p.rect(x, y, 1, 2, T[1]); p.rect(9, y - 5, 3, 2, '#fffbe6'); },
  bow: (p, T, y, dir) => { const x = dir === 'up' ? 4 : dir === 'down' ? 11 : 5; p.rect(x, y - 4, 2, 4, T[2]).rect(x + 4, y - 4, 2, 4, T[2]).rect(x, y - 4, 2, 1, T[3]).rect(x + 4, y - 4, 2, 1, T[3]).rect(x + 2, y - 3, 2, 2, T[1]); },
  flowers: (p, T, y) => { p.rect(4, y, 13, 1, RAMP.green[1]); [4, 7, 10, 13].forEach((x, i) => { const c = i % 2 ? '#fffbe6' : T[3]; p.rect(x, y - 1, 3, 1, c).rect(x + 1, y - 2, 1, 3, c).px(x + 1, y - 1, i % 2 ? '#e4b851' : '#fff2b8'); }); },
  cat: (p, T, y, dir) => { const side = dir === 'left' || dir === 'right'; for (const x of side ? [7, 11] : [5, 13]) { p.rect(x, y - 3, 3, 3, T[2]).px(x + 1, y - 4, T[2]); if (dir !== 'up') p.rect(x + 1, y - 2, 1, 2, '#f9c2c4'); } p.rect(5, y, side ? 10 : 11, 1, T[1]); },
  frog: (p, T, y, dir) => { const G = RAMP.green; p.rect(4, y - 2, 13, 4, G[2]).rect(5, y - 3, 11, 1, G[3]).rect(4, y + 1, 13, 1, G[1]); for (const x of dir === 'left' || dir === 'right' ? [11] : [4, 13]) { p.rect(x, y - 5, 4, 3, G[3]); if (dir !== 'up') p.rect(x + 1, y - 4, 2, 2, '#fffbe6').px(x + 2, y - 4, '#2a1d2e').px(x + 2, y - 3, '#2a1d2e'); } },
  wizard: (p, T, y) => { p.rect(2, y, 16, 2, T[1]).rect(2, y, 16, 1, T[2]).rect(5, y - 3, 10, 3, T[2]).rect(7, y - 5, 6, 2, T[2]).rect(5, y - 2, 2, 1, T[3]).rect(7, y - 4, 2, 2, T[3]).rect(13, y - 3, 2, 2, T[1]).rect(5, y - 1, 10, 1, '#e4b851').rect(9, y - 1, 2, 1, '#fff2b8'); },
  crown: (p, T, y) => { const G = RAMP.straw; p.rect(5, y - 2, 11, 3, G[2]).rect(5, y - 2, 11, 1, G[3]).rect(5, y, 11, 1, G[1]); for (const x of [5, 10, 15]) p.rect(x, y - 4, 1, 2, G[3]); p.rect(10, y - 1, 1, 1, T[2]).px(7, y - 1, '#fffbe6').px(13, y - 1, '#fffbe6'); }
};
const ELARA = { shirt: RAMP.cream, bib: ['#2a5a48', '#3a7a5a', '#5a9e74', '#8cc494'], hair: '#8f3f2e', hairLight: '#bd6440', skin: ['#c98a66', '#eab894'], scarf: RAMP.orange, nohat: 1 };
function drawPerson(o, dir, f) {
  const q = POSE[f] || POSE[STAND], leg = q.leg, step = Math.sign(leg), up = q.hu, eye = q.blink ? 1 : 2, ey = q.blink ? 12 : 11;
  const p = new Paint(20, 30), side = dir === 'left' || dir === 'right', back = dir === 'up';
  const [sd, sk] = o.skin, B = o.bib, boot = '#4a2f33', T = 16 - q.tu;
  if (side) {
    const a = [0, 2, 3][Math.abs(leg)] * step, lift = Math.abs(leg) === 1 ? 1 : 0;
    p.rect(8 - a, 23, 3, 4 - lift, B[0]).rect(8 - a, 26 - lift, 4, 2, boot).rect(8 + a, 23, 3, 4, B[1]).rect(8 + a, 26, 4, 2, '#5e3c3c');
    p.rect(7, T, 7, 8, B[2]).rect(7, T, 7, 2, o.shirt[2]).rect(7, T + 7, 7, 1, B[1]).rect(7, T + 2, 1, 5, B[1]).rect(12, T + 1, 1, 2, B[3]);
    p.rect(9 + step, T + 1, 3, 5, o.shirt[1]).rect(9 + step, T + 1, 2, 4, o.shirt[3]).rect(9 + leg, T + 5, 3, 2, sk);
    p.rect(6, 7 - up, 9, 9, sk).rect(6, 15 - up, 9, 1, sd).rect(15, 11 - up, 1, 2, sk).rect(12, ey - up, 1, eye, INK).px(13, 14 - up, '#e58a78');
    p.rect(5, 7 - up, 4, 7, o.hair).rect(5, 7 - up, 9, 2, o.hair).rect(9, 9 - up, 1, 2, o.hair);
  } else {
    const l = Math.max(0, leg), r = Math.max(0, -leg);
    p.rect(7, 23, 3, 4 - l, B[1]).rect(11, 23, 3, 4 - r, B[1]).rect(7, 26 - l, 3, 2, boot).rect(11, 26 - r, 3, 2, boot);
    p.rect(6, T, 9, 8, B[2]).rect(6, T + 7, 9, 1, B[1]);
    if (back) p.rect(6, T, 9, 3, o.shirt[2]).rect(8, T, 1, 3, B[3]).rect(12, T, 1, 3, B[3]);
    else p.rect(6, T, 9, 2, o.shirt[2]).rect(7, T, 1, 3, B[3]).rect(13, T, 1, 3, B[3]).rect(9, T + 3, 3, 2, B[3]);
    p.rect(4, T + 1 + step, 2, 5, o.shirt[2]).rect(4, T + 5 + step, 2, 2, sk).rect(15, T + 1 - step, 2, 5, o.shirt[1]).rect(15, T + 5 - step, 2, 2, sk);
    p.rect(5, 7 - up, 11, 9, back ? o.hair : sk);
    if (!back) p.rect(5, 15 - up, 11, 1, sd).rect(5, 7 - up, 11, 2, o.hair).rect(5, 8 - up, 1, 5, o.hair).rect(15, 8 - up, 1, 5, o.hair).rect(6, 9 - up, 2, 1, o.hair).rect(8, ey - up, 1, eye, INK).rect(12, ey - up, 1, eye, INK).px(7, 14 - up, '#e58a78').px(13, 14 - up, '#e58a78');
    p.px(5, 15 - up, null).px(15, 15 - up, null);
  }
  if (o.nohat) {
    p.rect(5, 4, 11, 4, o.hair).rect(6, 3, 9, 1, o.hair).rect(7, 4, 5, 1, o.hairLight).rect(4, 6, 13, 2, o.scarf[2]).rect(4, 6, 13, 1, o.scarf[3]);
    if (!side) p.rect(3, 9, 2, 6, o.hair).rect(16, 9, 2, 6, o.hair).px(3, 13, o.scarf[2]).px(17, 13, o.scarf[2]);
  } else {
    const y = 6 - up, h = o.hair, T2 = o.tint, w = side ? 10 : 11;
    if (o.extra === 'freckles' && !back) for (const [x, v] of side ? [[11, 14], [13, 13]] : [[6, 13], [8, 14], [12, 14], [14, 13]]) p.px(x, v - up, '#a0573f');
    if (o.extra === 'beard' && !back) { if (side) p.rect(9, 13 - up, 6, 3, h).rect(12, 13 - up, 2, 1, o.hairLight); else p.rect(5, 13 - up, 11, 2, h).rect(6, 15 - up, 9, 2, h).rect(9, 13 - up, 3, 1, sk); }
    if (o.extra === 'glasses' && !back) { const c = o.skin[1] === SKIN.dark?.[1] || o.skin[1] === SKIN.deep?.[1] ? '#e4b851' : '#51363a'; for (const x of side ? [12] : [8, 12]) p.rect(x - 1, 10 - up, 3, 1, c).rect(x - 1, 13 - up, 3, 1, c).rect(x - 1, 11 - up, 1, 2, c).rect(x + 1, 11 - up, 1, 2, c); if (side) p.rect(9, 11 - up, 2, 1, c); else p.px(10, 11 - up, c).px(6, 11 - up, c).px(14, 11 - up, c); }
    if (o.extra === 'scarf') { p.rect(side ? 6 : 5, 15 - up, side ? 9 : 11, 2, T2[2]).rect(side ? 6 : 5, 15 - up, side ? 9 : 11, 1, T2[3]); p.rect(side ? 5 : 12, 17 - up, 2, back ? 3 : 4, T2[1]); }
    if (o.extra === 'pack') { const L = RAMP.wood; if (back) p.rect(6, T, 9, 7, L[1]).rect(6, T, 9, 3, L[2]).rect(7, T, 7, 1, L[3]).rect(10, T + 3, 1, 2, '#e4b851'); else if (side) p.rect(3, T, 4, 7, L[1]).rect(3, T, 4, 3, L[2]); else p.rect(6, T, 1, 5, L[1]).rect(14, T, 1, 5, L[1]); }
    if (o.style === 'long') { if (back) p.rect(4, 8 - up, 13, 10, h).rect(6, 9 - up, 1, 8, o.hairLight); else if (side) p.rect(4, 8 - up, 4, 10, h).rect(5, 9 - up, 1, 7, o.hairLight); else p.rect(4, 8 - up, 2, 10, h).rect(15, 8 - up, 2, 10, h); }
    if (o.style === 'tails') for (const x of side ? [4] : [2, 16]) p.rect(x, 10 - up, 3, 6, h).rect(x + 1, 16 - up, 1, 1, h).rect(x, 10 - up, 3, 1, T2[2]).rect(x + 1, 12 - up, 1, 3, o.hairLight);
    if (o.style === 'curly') { if (side) p.rect(4, 7 - up, 4, 8, h).rect(3, 9 - up, 1, 4, h).px(5, 9 - up, o.hairLight).px(6, 12 - up, o.hairLight); else { p.rect(4, 7 - up, 2, 8, h).rect(15, 7 - up, 2, 8, h).rect(3, 9 - up, 1, 4, h).rect(17, 9 - up, 1, 4, h).px(4, 10 - up, o.hairLight).px(16, 12 - up, o.hairLight); if (back) p.px(8, 10 - up, o.hairLight).px(12, 12 - up, o.hairLight).px(9, 14 - up, o.hairLight); } }
    const bare = ['none', 'bow', 'flowers', 'cat', 'crown', 'petals', 'leaves'].includes(o.hat);
    if (o.style === 'wavy') { if (back) p.rect(4, 8 - up, 13, 7, h).rect(5, 15 - up, 3, 2, h).rect(10, 15 - up, 3, 2, h).rect(15, 14 - up, 2, 2, h).rect(6, 9 - up, 1, 5, o.hairLight).rect(12, 10 - up, 1, 4, o.hairLight); else if (side) p.rect(4, 8 - up, 4, 7, h).rect(3, 11 - up, 2, 4, h).rect(4, 15 - up, 2, 2, h).rect(5, 9 - up, 1, 4, o.hairLight); else p.rect(4, 8 - up, 2, 7, h).rect(15, 8 - up, 2, 7, h).rect(3, 11 - up, 2, 4, h).rect(16, 11 - up, 2, 4, h).px(4, 15 - up, h).px(16, 15 - up, h).px(4, 10 - up, o.hairLight).px(17, 12 - up, o.hairLight); }
    if (o.style === 'ponytail') { if (back) p.rect(9, 9 - up, 3, 11, h).rect(8, 11 - up, 5, 6, h).rect(9, 9 - up, 3, 1, T2[2]).rect(10, 11 - up, 1, 7, o.hairLight); else if (side) p.rect(2, 9 - up, 3, 8, h).rect(3, 17 - up, 1, 2, h).rect(3, 8 - up, 2, 2, T2[2]).rect(3, 11 - up, 1, 5, o.hairLight); else p.rect(16, 11 - up, 2, 6, h).px(16, 17 - up, h).px(17, 13 - up, o.hairLight); }
    if (o.style === 'crop') { if (back) p.rect(5, 13 - up, 11, 3, o.skin[1]).rect(5, 15 - up, 11, 1, o.skin[0]).px(5, 15 - up, null).px(15, 15 - up, null); else if (side) p.rect(6, 11 - up, 3, 3, o.skin[1]).px(5, 11 - up, null).px(5, 12 - up, null).px(5, 13 - up, null); else p.rect(5, 10 - up, 1, 4, o.skin[1]).rect(15, 10 - up, 1, 4, o.skin[1]).rect(6, 9 - up, 2, 1, o.skin[1]); }
    if (o.style === 'messy') { if (back) for (const x of [5, 8, 11, 14]) p.rect(x, 15 - up, 2, 1 + x % 2, h); else if (side) p.rect(4, 9 - up, 2, 2, h).rect(4, 13 - up, 3, 2, h).rect(11, 9 - up, 2, 1, h); else p.rect(4, 9 - up, 1, 2, h).rect(16, 11 - up, 1, 2, h).px(4, 13 - up, h).px(16, 8 - up, h).rect(10, 9 - up, 2, 1, h).px(13, 9 - up, h); }
    if (o.style === 'coils') { if (side) p.rect(4, 7 - up, 4, 5, h).px(5, 8 - up, o.hairLight).px(6, 10 - up, o.hairLight); else { p.rect(4, 7 - up, 1, 5, h).rect(16, 7 - up, 1, 5, h); if (back) for (let i = 0; i < 9; i++) p.px(6 + i, 9 - up + i * 3 % 5, o.hairLight); } }
    if (o.style === 'bun' && !bare && !(!side && !back)) p.rect(side ? 3 : 8, 12 - up, side ? 3 : 5, 4, h).rect(side ? 3 : 9, 13 - up, 1, 2, o.hairLight);
    if (['none', 'bow', 'flowers', 'cat', 'crown', 'petals', 'leaves'].includes(o.hat)) { p.rect(5, 4 - up, w, 4, h).rect(6, 3 - up, w - 2, 1, h).rect(7, 4 - up, 4, 1, o.hairLight); if (o.style === 'curly') p.rect(4, 5 - up, w + 2, 2, h).px(8, 2 - up, h).px(12, 2 - up, h); if (o.style === 'messy') { p.rect(4, 4 - up, 1, 2, h).rect(4 + w, 3 - up, 2, 2, h); for (const x of [6, 9, 13]) p.rect(x, 2 - up, 2, 1, h).px(x + 1, 1 - up + (x === 9 ? 0 : 1), h); } if (o.style === 'coils') { p.rect(4, 4 - up, w + 2, 3, h); for (let i = 0; i < 4; i++) p.rect(6 + i * 2.4, 2 - up, 2, 1, h); for (let i = 0; i < 6; i++) p.px(6 + i * 1.8, 3 - up + (i % 2) * 2, o.hairLight); } if (o.style === 'bun') { const x = side ? 6 : 8; p.rect(x, 1 - up, 5, 3, h).rect(x + 1, 0, 3, 1, h).px(x + 1, 1 - up, o.hairLight).rect(x, 3 - up, 5, 1, T2[2]); } }
    if (HATS[o.hat]) HATS[o.hat](p, T2, y, dir);
  }
  p.outline(); if (dir === 'left') p.mirror(); return p.canvas();
}
// Pictures of a farmer in an outfit, made the first time someone wears it: { down: [every frame], up, left, right }
const DRESSED = new Map(), WEAR_URL = new Map();
const wearKey = w => Object.values(w).join();
const outfitArt = w => ({ shirt: RAMP[w.shirt], bib: PANTS[w.pants], hair: HAIR[w.hair][0], hairLight: HAIR[w.hair][1], skin: SKIN[w.skin], tint: RAMP[w.tint], hat: w.hat, style: w.style, extra: w.extra });
function personArt(wear, look) {
  const w = cleanWear(wear, look), k = wearKey(w); let r = DRESSED.get(k);
  if (!r) { if (DRESSED.size > 60) DRESSED.clear(); const o = outfitArt(w); r = {}; for (const d of ['down', 'up', 'left', 'right']) r[d] = Array.from({ length: FRAMES }, (_, f) => drawPerson(o, d, f)); DRESSED.set(k, r); }
  return r;
}
function wearURL(w, dir = 'down') { const k = wearKey(w) + dir; if (!WEAR_URL.has(k)) { if (WEAR_URL.size > 400) WEAR_URL.clear(); WEAR_URL.set(k, drawPerson(outfitArt(w), dir, STAND).toDataURL()); } return WEAR_URL.get(k); }
