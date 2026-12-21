// 20 x 30, boots just above the bottom row. frame: 0 and 2 standing, 1 and 3 steps
const LOOKS = [
  { shirt: RAMP.red, bib: ['#26405c', '#34597a', '#4a7a9b', '#74a3b8'], hair: '#6b3a2c', skin: ['#d99a72', '#f3c49a'], band: '#cc4a3a', tag: '#e8754a' },
  { shirt: RAMP.straw, bib: ['#2c5a4a', '#3b7a5c', '#58a072', '#8ac48c'], hair: '#2d2436', skin: ['#8a5640', '#ad7452'], band: '#338789', tag: '#5cb3a4' },
  { shirt: RAMP.teal, bib: ['#5b3a5e', '#7d5080', '#a372a0', '#c99dc0'], hair: '#d9a04a', skin: ['#e0a585', '#fbd6b4'], band: '#b85425', tag: '#f7da7d' },
  { shirt: RAMP.purple, bib: ['#6b4a34', '#8f6644', '#b98a5c', '#d9b27e'], hair: '#a3432b', skin: ['#b87a54', '#d99f74'], band: '#985a9f', tag: '#ecc0dc' }
];
const ELARA = { shirt: RAMP.cream, bib: ['#2a5a48', '#3a7a5a', '#5a9e74', '#8cc494'], hair: '#8f3f2e', hairLight: '#bd6440', skin: ['#c98a66', '#eab894'], scarf: RAMP.red, nohat: 1 };
function drawPerson(o, dir, f) {
  const p = new Paint(20, 30), step = f === 1 ? 1 : f === 3 ? -1 : 0, up = step ? 1 : 0, side = dir === 'left' || dir === 'right', back = dir === 'up';
  const [sd, sk] = o.skin, B = o.bib, H = RAMP.straw, boot = '#4a2f33', T = 16 - up;
  if (side) {
    const a = step * 3; p.rect(8 - a, 23, 3, 4, B[0]).rect(8 - a, 26, 4, 2, boot).rect(8 + a, 23, 3, 4, B[1]).rect(8 + a, 26, 4, 2, '#5e3c3c');
    p.rect(7, T, 7, 8, B[2]).rect(7, T, 7, 2, o.shirt[2]).rect(7, T + 7, 7, 1, B[1]).rect(7, T + 2, 1, 5, B[1]).rect(12, T + 1, 1, 2, B[3]);
    p.rect(9 + step, T + 1, 3, 5, o.shirt[1]).rect(9 + step, T + 1, 2, 4, o.shirt[3]).rect(9 + step * 2, T + 5, 3, 2, sk);
    p.rect(6, 7 - up, 9, 9, sk).rect(6, 15 - up, 9, 1, sd).rect(15, 11 - up, 1, 2, sk).rect(12, 11 - up, 1, 2, INK).px(13, 14 - up, '#e58a78');
    p.rect(5, 7 - up, 4, 7, o.hair).rect(5, 7 - up, 9, 2, o.hair).rect(9, 9 - up, 1, 2, o.hair);
  } else {
    p.rect(7, 23, 3, step > 0 ? 3 : 4, B[1]).rect(11, 23, 3, step < 0 ? 3 : 4, B[1]).rect(7, step > 0 ? 25 : 26, 3, 2, boot).rect(11, step < 0 ? 25 : 26, 3, 2, boot);
    p.rect(6, T, 9, 8, B[2]).rect(6, T + 7, 9, 1, B[1]);
    if (back) p.rect(6, T, 9, 3, o.shirt[2]).rect(8, T, 1, 3, B[3]).rect(12, T, 1, 3, B[3]);
    else p.rect(6, T, 9, 2, o.shirt[2]).rect(7, T, 1, 3, B[3]).rect(13, T, 1, 3, B[3]).rect(9, T + 3, 3, 2, B[3]);
    p.rect(4, T + 1 + step, 2, 5, o.shirt[2]).rect(4, T + 5 + step, 2, 2, sk).rect(15, T + 1 - step, 2, 5, o.shirt[1]).rect(15, T + 5 - step, 2, 2, sk);
    p.rect(5, 7 - up, 11, 9, back ? o.hair : sk);
    if (!back) p.rect(5, 15 - up, 11, 1, sd).rect(5, 7 - up, 11, 2, o.hair).rect(5, 8 - up, 1, 5, o.hair).rect(15, 8 - up, 1, 5, o.hair).rect(6, 9 - up, 2, 1, o.hair).rect(8, 11 - up, 1, 2, INK).rect(12, 11 - up, 1, 2, INK).px(7, 14 - up, '#e58a78').px(13, 14 - up, '#e58a78');
    p.px(5, 15 - up, null).px(15, 15 - up, null);
  }
  if (o.nohat) {
    p.rect(5, 4, 11, 4, o.hair).rect(6, 3, 9, 1, o.hair).rect(7, 4, 5, 1, o.hairLight).rect(4, 6, 13, 2, o.scarf[2]).rect(4, 6, 13, 1, o.scarf[3]);
    if (!side) p.rect(3, 9, 2, 6, o.hair).rect(16, 9, 2, 6, o.hair).px(3, 13, o.scarf[2]).px(17, 13, o.scarf[2]);
  } else {
    const y = 6 - up; p.rect(1, y, 18, 2, H[2]).rect(2, y, 16, 1, H[3]).rect(2, y + 2, 16, 1, H[1]).rect(5, y - 4, 10, 4, H[2]).rect(6, y - 5, 8, 1, H[3]).rect(5, y - 4, 4, 2, H[3]).rect(13, y - 4, 2, 3, H[1]).rect(5, y - 1, 10, 1, o.band);
  }
  p.outline(); if (dir === 'left') p.mirror(); return p.canvas();
}
