// Small helpers. Files are plain scripts that share one global scope, so the game also runs straight from disk.
const TILE = 16;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => 1 - (1 - clamp(t, 0, 1)) ** 3;                // fast start, soft landing
const bounce = t => { t = clamp(t, 0, 1); return 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2; };   // overshoots a little, then settles
const pick = (list, r = Math.random) => list[Math.floor(r() * list.length)];
const mulberry = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const hash2 = (x, y, s = 0) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(s + 1, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const noise2 = (x, y, s = 0) => {
  const xi = Math.floor(x), yi = Math.floor(y); let u = x - xi, v = y - yi; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  return lerp(lerp(hash2(xi, yi, s), hash2(xi + 1, yi, s), u), lerp(hash2(xi, yi + 1, s), hash2(xi + 1, yi + 1, s), u), v);
};
const fmt = n => Math.round(n).toLocaleString('en-US');

// The rules in src/systems never touch the page. They report through these hooks, which the UI fills in (tests leave them empty).
const Hook = { toast() {}, gain() {}, sfx() {}, fx() {}, goal() {} };
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
