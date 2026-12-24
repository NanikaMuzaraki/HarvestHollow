const GROUND = [
  { g: ['#4f8f45', '#63a44a', '#78b652', '#94c860'], w: ['#2c5f41', '#376f45', '#42804a', '#4c8f4e'], fl: ['#fff0e8', '#f9c2c4', '#f7da7d'] },
  { g: ['#3f8542', '#519844', '#66a94a', '#83bb55'], w: ['#24573e', '#2e6641', '#387645', '#438548'], fl: ['#f7da7d', '#e8754a', '#fff0e8'] },
  { g: ['#93803a', '#aa913f', '#c0a349', '#d3b95d'], w: ['#5c4f35', '#6f5c38', '#806a3c', '#917a42'], fl: ['#d06a2c', '#a3432b', '#fbca5d'] },
  { g: ['#c3d9e0', '#d5e6ea', '#e6f1f2', '#f6fbfb'], w: ['#7f9fae', '#93b1bd', '#a8c3cc', '#bdd3da'], fl: ['#ffffff', '#b0ced8', '#ffffff'] }
];
const SOIL = [['#6a4334', '#87573e', '#9d6a49', '#b58158'], ['#3c2a31', '#51363a', '#643f40', '#785049']];
// The road over the pass: a pale line at the edge, dashes in the middle, the bay where the bus stops, the crossing to the station door, and the cattle grid where the valley ends
function tarmacAt(x, y, n, T, tar, stone) {
  const X = x / TILE, Y = y / TILE, g = PLACE.grid, soft = T(x, y - 3) !== TARMAC || T(x, y + 3) !== TARMAC || T(x - 3, y) !== TARMAC || T(x + 3, y) !== TARMAC, flat = X > 114 && X < g.x;
  if (X >= g.x && X < g.x + 1) return x % 4 < 2 ? stone[3] : tar[0];
  if (X >= 120.5 && X < 122.5 && Y > 14.1 && Y < 17.9 && y % 8 < 4) return tar[4];
  if (X > 123.6 && X < 130.4 && Y > 16.1 && Y < 17.9 && (X < 123.72 || X > 130.28 || Y < 16.22 || Y > 17.78)) return tar[5];
  if (flat && Math.abs(Y - 16) < .06 && !(X > 120 && X < 131) && x % 20 < 11) return tar[4];
  if (T(x, y - 1) !== TARMAC || T(x, y + 1) !== TARMAC || T(x - 1, y) !== TARMAC || T(x + 1, y) !== TARMAC) return stone[flat ? 1 : 2]; if (soft && !flat) return stone[T(x, y - 3) !== TARMAC ? 4 : 3];
  return tar[n > .68 ? 3 : n > .38 ? 2 : 1];
}
// The whole ground as one picture, drawn once per season. Tile edges are wobbled with noise, so nothing looks square
function groundArt(season) {
  const W = MW * TILE, H = OUT_H * TILE, c = mkCanvas(W, H), g = c.getContext('2d'), im = g.createImageData(W, H), d = im.data, q = GROUND[season], rgb = l => l.map(hexRGB), snow = season === 3;
  const grass = rgb(q.g), woods = rgb(q.w), bank = rgb(['#5c4038', '#7d5a45']), stone = rgb(snow ? ['#8f8a9a', '#a9a5b3', '#c6c3cb', '#d8d5dc', '#eceaee'] : ['#6d6a7c', '#857f8c', '#a39c9e', '#b8b0ac', '#cdc4bc']);
  const foam = hexRGB(snow ? '#d0e4ec' : '#8fd0cb'), road = rgb(snow ? ['#a99a94', '#bfb2ab', '#d2c8c1', '#e4ddd8'] : ['#b08a5c', '#c49d6b', '#d3af7b', '#e2c391']), wet = rgb(snow ? ['#5c93ad', '#6fa6bb', '#86b9c8'] : ['#2f7d97', '#3b90a4', '#4ba3ae']), tar = rgb(snow ? ['#5f6478', '#8088a0', '#8f97ad', '#a9b2c4', '#e8eef2', '#d8b45c'] : ['#3a3848', '#4d4b5e', '#575568', '#66647a', '#e6e3d8', '#e0b04a']);
  const T0 = (x, y) => TERRAIN[at(clamp(Math.floor(x / TILE), 0, MW - 1), clamp(Math.floor(y / TILE), 0, OUT_H - 1))], cc = PLACE.circle;
  // What people have built has straight edges, and the turning circle is round to the pixel
  const T = (x, y) => { const t = T0(x, y); if (x < VW * TILE || y < 11 * TILE || y > 22 * TILE) return t; const u = (x / TILE - cc.x) / cc.rx, v = (y / TILE - cc.y) / cc.ry, r = u * u + v * v; if (x < 115 * TILE) { if (r < 1) return r < .1 ? GRASS : TARMAC; if (t === TARMAC && !(u > 0 && y >= 14 * TILE && y < 18 * TILE)) return y >= 19 * TILE ? ROAD : GRASS; } return t; };
  const built = t => t === PAVE || t === TARMAC;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const wx = x + (noise2(x / 6, y / 6, 1) - .5) * 8, wy = y + (noise2(x / 6, y / 6, 2) - .5) * 8, own = x > VW * TILE ? T(x, y) : -1, t = own >= 0 && (built(own) || built(T(wx, wy))) ? own : T(wx, wy), n = noise2(x / 44, y / 44, 3) * .55 + noise2(x / 9, y / 9, 4) * .45 + ((x + y) & 1 ? .012 : -.012); let k;
    if (t === WATER) k = T(wx, wy - 3) !== WATER ? bank[1] : T(wx, wy - 6) !== WATER ? bank[0] : T(wx, wy - 9) !== WATER ? (n > .45 ? foam : wet[2]) : T(wx, wy + 4) !== WATER ? wet[2] : wet[n > .66 ? 2 : n > .34 ? 1 : 0];
    else if (t === TARMAC) k = tarmacAt(x, y, n, T, tar, stone);
    else if (t === PAVE && x > VW * TILE && T(x, y - 4) === TARMAC) k = T(x, y - 1) === TARMAC ? stone[4] : T(x, y - 3) === TARMAC ? stone[3] : stone[0];                    // the kerb
    else if (t === PAVE && Math.abs(Math.hypot((x - 78 * TILE) / 1.25, y - 16.4 * TILE) - 42) < 3.2) { const a = Math.floor(Math.atan2(y - 16.4 * TILE, x - 78 * TILE) * 9); k = stone[(a & 1) ? 4 : 0]; }   // a ring of pale stones round the fountain
    else if (t === PAVE && (T(x - 5, y) !== PAVE || T(x + 5, y) !== PAVE || T(x, y + 5) !== PAVE || T(x, y - 5) !== PAVE) && T(x, y) === PAVE) k = stone[(x + y) % 10 < 1 ? 1 : 3];
    else if (t === PAVE) { const bx = Math.floor(x / 4), by = Math.floor(y / 3), ox = (x + (by & 1) * 2) % 4, oy = y % 3, h = hash2(Math.floor((x + (by & 1) * 2) / 4), by, 31); k = T(own >= 0 ? x : wx, own >= 0 ? y : wy - 1.6) !== PAVE ? stone[0] : ox === 0 || oy === 0 ? stone[1] : stone[h > .8 ? 4 : h > .45 ? 3 : 2]; }
    else if (t === ROAD) k = T(wx, wy - 1.6) !== ROAD ? road[0] : road[n > .66 ? 3 : n > .4 ? 2 : 1];
    else if (t === WOODS) k = woods[clamp(Math.floor(n * 5 - .6), 0, 3)];
    else {
      const under = T(wx, wy + 2), ty = Math.floor(y / TILE);
      k = under === ROAD || under === PAVE || under === WATER ? grass[0] : grass[clamp(Math.floor(n * 5 - .5), 0, 3)];
      if (ty > 7 && inYard(Math.floor(x / TILE), ty) && noise2(x / 13, y / 13, 12) > .64) k = road[n > .5 ? 2 : 1];
    }
    const i = (y * W + x) * 4; d[i] = k[0]; d[i + 1] = k[1]; d[i + 2] = k[2]; d[i + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  const dot = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  for (let y = 0; y < H; y += 6) for (let x = 0; x < W; x += 6) {      // pebbles and cart tracks on the roads, moss between the paving, leaves of clover
    const r = hash2(x, y, 121), px = x + Math.floor(hash2(x, y, 122) * 5), py = y + Math.floor(hash2(x, y, 123) * 5), t = T(px, py), rgbs = c => `rgb(${c})`;
    if (t === TARMAC) { if (r < .05) dot(px, py, 2, 1, rgbs(tar[0])); else if (r > .97 && T(px + 6, py + 3) === TARMAC) { dot(px, py, 3, 1, rgbs(tar[0])); dot(px + 3, py + 1, 3, 1, rgbs(tar[0])); } }
    else if (t === ROAD && T(px, py - 4) === ROAD && T(px, py + 4) === ROAD) { if (r < .07) { dot(px, py, 3, 2, rgbs(stone[2])); dot(px, py, 2, 1, rgbs(stone[4])); dot(px, py + 2, 3, 1, rgbs(road[0])); } else if (r < .2) dot(px, py, 4 + r * 20, 1, rgbs(road[r < .13 ? 0 : 3])); }
    else if (t === PAVE && r < .05 && !snow) { dot(px, py, 3, 1, q.g[1]); dot(px + 1, py - 1, 1, 1, q.g[2]); }
    else if (t === GRASS && r > .93 && T(px, py + 4) === GRASS && !snow) { dot(px, py, 2, 2, q.g[3]); dot(px + 3, py, 2, 2, q.g[3]); dot(px + 1, py + 2, 2, 2, q.g[3]); dot(px + 2, py + 1, 1, 1, q.g[0]); }
  }
  if (!snow) for (let i = 0; i < 90; i++) {                             // drifts of flowers on the village lawns
    const cx = (57 + hash2(i, 1, 130) * 42) * TILE, cy = (5 + hash2(i, 2, 130) * 49) * TILE, c = q.fl[i % 3], n = 5 + Math.floor(hash2(i, 3, 130) * 7);
    for (let j = 0; j < n; j++) { const x = Math.round(cx + (hash2(i, j, 131) - .5) * 30), y = Math.round(cy + (hash2(i, j, 132) - .5) * 15); if (T(x, y) !== GRASS || T(x + 3, y + 4) !== GRASS || T(x, y - 4) !== GRASS) continue; dot(x + 1, y + 2, 1, 3, q.g[0]); dot(x, y + 1, 3, 1, c); dot(x + 1, y, 1, 3, c); dot(x + 1, y + 1, 1, 1, '#fffbe6'); }
  }
  for (let y = 0; y < H; y += 8) for (let x = 0; x < W; x += 8) {
    const r = hash2(x, y, 21), px = x + Math.floor(hash2(x, y, 22) * 6), py = y + Math.floor(hash2(x, y, 23) * 6);
    if (T(px, py) !== GRASS || T(px, py + 5) !== GRASS || T(px, py - 5) !== GRASS) continue;
    if (r < .2) { dot(px, py, 1, 3, q.g[0]); dot(px + 2, py + 1, 1, 2, q.g[0]); dot(px + 1, py - 1, 1, 3, q.g[3]); }
    else if (r > .9 && noise2(x / 60, y / 60, 24) > .48) { const f = q.fl[Math.floor(hash2(x, y, 25) * 3)]; dot(px + 1, py + 2, 1, 2, q.g[0]); dot(px, py + 1, 3, 1, f); dot(px + 1, py, 1, 3, f); dot(px + 1, py + 1, 1, 1, snow ? '#dcecef' : '#fffbe6'); }
  }
  return c;
}
function soilArt(mask, wet) {                                    // mask: 1 up, 2 right, 4 down, 8 left is soil too
  const c = mkCanvas(16, 16), g = c.getContext('2d'), C = SOIL[wet];
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const l = mask & 8 ? 99 : x - 1, r = mask & 2 ? 99 : 14 - x, u = mask & 1 ? 99 : y - 1, d = mask & 4 ? 99 : 14 - y, side = Math.min(l, r), end = Math.min(u, d), row = y % 5;
    if (Math.min(side, end) < 0 || side + end < 2) continue;
    g.fillStyle = Math.min(side, u) < 1 || side + end < 3 ? C[0] : d < 1 ? C[3] : hash2(x, y, 40 + mask) > .95 ? C[3] : C[row === 4 ? 0 : row === 0 ? 3 : row === 3 ? 1 : 2]; g.fillRect(x, y, 1, 1);
  }
  return c;
}
// The colour the whole scene is multiplied with, by time of day
const SKY = [[360, 255, 214, 190], [450, 255, 250, 240], [960, 255, 250, 238], [1080, 255, 214, 168], [1170, 214, 142, 142], [1260, 104, 98, 158], [1380, 66, 70, 128], [1560, 54, 58, 112]];
// Shadows of clouds, a picture that repeats without a seam, in two steps with a dotted edge; and the shadow under a tree's crown
function cloudArt(n = 384) { const c = mkCanvas(n, n), g = c.getContext('2d'), im = g.createImageData(n, n), w = 6.2832 / n; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const v = Math.sin(x * w + 1.4 * Math.sin(y * w * 2 + 1)) + Math.sin(y * w * 2 + 1.7 * Math.sin(x * w + 2)) * .8 + Math.sin((x * 3 + y * 2) * w + Math.sin(y * w * 3)) * .35 + Math.sin((y * 5 - x * 4) * w) * .16 + ((x + y) & 1 ? .05 : -.05), a = v > 1.15 ? 58 : v > .82 ? 34 : 0; if (a) im.data.set([40, 60, 120, a], (y * n + x) * 4); } g.putImageData(im, 0, 0); return c; }
const treeShadeArt = () => { const c = mkCanvas(42, 15), g = c.getContext('2d'); g.fillStyle = 'rgba(30,24,60,.2)'; for (let y = 0; y < 15; y++) for (let x = 0; x < 42; x++) { const r = Math.hypot((x - 20.5) / 20, (y - 7) / 7); if (r < .82 || r < 1 && (x + y) & 1) g.fillRect(x, y, 1, 1); } return c; };
function skyAt(m) { let i = 1; while (i < SKY.length - 1 && SKY[i][0] < m) i++; const a = SKY[i - 1], b = SKY[i], t = clamp((m - a[0]) / (b[0] - a[0]), 0, 1); return [1, 2, 3].map(k => lerp(a[k], b[k], t)); }

const FX = {
  list: [], shaken: {},
  make(kind, x, y, o) {
    if (kind === 'pop') { if (o && Art.icon[o.id]) this.list.push({ pop: o.id, x: x * TILE + 8, y: y * TILE + 8, t: 0, life: .75 }); return; }
    if (kind === 'puff') { this.list.push({ puff: 1, x, y, c: o, t: 0, life: .4 }); return; }
    if (kind === 'drop') this.list.push({ ring: 1, x: x * TILE + 8, y: y * TILE + 9, t: 0, life: .5 });
    if (kind === 'fell') View.shake(1.6, x * TILE, y * TILE); if (kind === 'stone' && o && o.big) View.shake(1, x * TILE, y * TILE);
    if (kind === 'fell') { this.list.push({ fell: 1, x: x * TILE + 8, y: y * TILE + 13, v: (o && o.v) % 3 || 0, t: 0, life: .9, dir: P.x > x * TILE + 8 ? -1 : 1 }); kind = 'chop'; }
    const c = { dirt: SOIL[0], leaf: GROUND[seasonOf()].g, drop: ['#84c0c6', '#c0e6da', '#4ba3ae'], wood: RAMP.wood, stone: RAMP.rock, chop: RAMP.wood }[kind]; if (!c) return;
    if (kind === 'chop') this.shaken[at(x, y)] = performance.now();
    for (let i = 0; i < 9; i++) this.list.push({ x: x * TILE + 4 + Math.random() * 8, y: y * TILE + 12, z: 2, vx: (Math.random() - .5) * 60, vy: (Math.random() - .5) * 24, vz: 40 + Math.random() * 50, c: pick(c), t: 0, life: .35 + Math.random() * .25, s: Math.random() < .4 ? 2 : 1 });
  },
  update(dt) {
    for (const p of this.list) { p.t += dt; if (p.fell || p.pop || p.ring || p.puff) continue; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vz -= 260 * dt; if (p.z < 0) { p.z = 0; p.vx = p.vy = 0; } }
    this.list = this.list.filter(p => p.t < p.life);
  }
};

const View = {
  zoom: 3, css: 3, w: 0, h: 0, folk: {}, cx: 0, cy: 0, fx: 0, fy: 0, lx: 0, ly: 0, kick: 0, ground: null, season: -1, soil: [], seen: {},
  init(canvas) {
    this.cv = canvas; this.g = canvas.getContext('2d'); this.dark = mkCanvas(1, 1); this.dg = this.dark.getContext('2d');
    for (let m = 0; m < 16; m++) this.soil[m] = [soilArt(m, 0), soilArt(m, 1)];
    this.size(); addEventListener('resize', () => this.size());
  },
  size() {
    const r = devicePixelRatio || 1, W = innerWidth * r, H = innerHeight * r; this.base = Math.max(2, Math.round(Math.min(W / 440, H / 250)), Math.ceil(W / (MW * TILE)), Math.ceil(H / (OUT_H * TILE)));
    this.zoom = 0; this.setZoom(this.want || this.base);
  },
  // The canvas has every screen pixel, and art pixels are drawn zoom times as big. So the camera and anything that moves can stop between
  // two art pixels (in steps of one screen pixel) and glide, while every art pixel stays a sharp square
  setZoom(z) {
    z = Math.max(this.base, z); if (z === this.zoom) return false; const r = devicePixelRatio || 1, W = innerWidth * r, H = innerHeight * r; this.zoom = z;
    this.w = Math.ceil(W / z); this.h = Math.ceil(H / z); this.css = z / r;
    this.cv.width = this.dark.width = this.w * z; this.cv.height = this.dark.height = this.h * z; this.cv.style.width = this.w * this.css + 'px'; this.cv.style.height = this.h * this.css + 'px'; return true;
  },
  // Indoors the picture is drawn bigger, so a small room fills more of the screen: up to two steps closer, and the whole room still in view
  roomZoom(r) { const d = devicePixelRatio || 1; return clamp(Math.floor(Math.min(innerWidth * d / ((r.w + 2) * TILE), innerHeight * d / ((r.h + 5) * TILE))), this.base, this.base + 2); },
  toTile(mx, my) { return { x: Math.floor((mx / this.css + this.cx) / TILE), y: Math.floor((my / this.css + this.cy) / TILE) }; },
  screen(x, y) { return [(x - this.cx) * this.css, (y - this.cy) * this.css]; },
  snap(v) { return Math.round(v * this.zoom) / this.zoom; },     // the nearest screen pixel, in art pixels
  // Follows a point smoothly, looking a little ahead of where the farmer walks. A kick shakes it for a moment (a tree falling, a rock breaking)
  camera(x, y, dt, ax = 0, ay = 0) {
    const k = dt ? 1 - Math.exp(-dt * 3) : 1; this.lx = lerp(this.lx, ax * 18, k); this.ly = lerp(this.ly, ay * 12, k);
    const bw = (Mine.floor ? MINE_W : MW) * TILE, bh = (Mine.floor ? MINE_H : OUT_H) * TILE, fit = (v, room) => room < 0 ? room / 2 : clamp(v, 0, room);   // a cave smaller than the screen sits in the middle
    const rn = Mine.floor ? '' : roomName(Math.floor(x / TILE), Math.floor((y - 3) / TILE));      // indoors the room is the whole world
    this.want = rn ? this.roomZoom(roomPlan(rn)) : this.base; const jump = this.setZoom(this.want);
    let tx = fit(x + this.lx - this.w / 2, bw - this.w), ty = fit(y + this.ly - 10 - this.h / 2, bh - this.h);
    if (rn) { const r = roomPlan(rn), X = r.ox * TILE - 16, Y = r.oy * TILE - 24, w = (r.w + 2) * TILE, h = (r.h + 5) * TILE; tx = X + fit(x - X - this.w / 2, w - this.w); ty = Y + fit(y - Y - this.h / 2, h - this.h); }
    const t = dt && !jump ? 1 - Math.exp(-dt * 7) : 1;                                     // a new zoom: straight there, behind the door's fade
    this.fx = lerp(this.fx, tx, t); this.fy = lerp(this.fy, ty, t); this.kick = Math.max(0, this.kick - (dt || 1) * 9);
    const sh = this.kick > .05 ? Math.sin(performance.now() / 22) * this.kick : 0;
    this.cx = this.snap(this.fx + sh); this.cy = this.snap(this.fy + sh * .5);
  },
  black() { if (Door.fade > 0) { const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = `rgba(23,18,31,${Math.min(1, Door.fade * 1.2)})`; g.fillRect(0, 0, this.cv.width, this.cv.height); } },   // going through a door
  shake(n, x, y) { if (!Game.on || Math.hypot(x - P.x, y - P.y) < 150) this.kick = Math.max(this.kick, n); },
  // A farmer. step counts walk frames; standing still they breathe and blink, each on their own beat (k)
  person(who, dir, step, walking, x, y, tool, swing, time, k = 0) {
    const g = this.g, X = this.snap(x), Y = this.snap(y), behind = dir === 'up', t = swing ? 1 - swing / SWING : 0, art = Art.icon[toolArt(tool, who)] || Art.icon[tool];
    const turn = u => tool === 'can' ? lerp(0, .75, ease(u)) : u < .32 ? lerp(-.2, -1.65, ease(u / .32)) : u < .55 ? lerp(-1.65, 1.3, ((u - .32) / .23) ** 2) : lerp(1.3, 1.05, ease((u - .55) / .45));
    const drawTool = () => {
      if (!swing || !art) return; const a = turn(t), at = (b, alpha) => { g.save(); g.globalAlpha = alpha; g.translate(X + { left: -6, right: 6, up: 5, down: 5 }[dir], Y - 9 - (behind ? 4 : 0)); if (dir === 'left') g.scale(-1, 1); g.rotate(b); g.drawImage(art, -3, -14); g.restore(); };
      if (tool !== 'can' && t > .34 && t < .62) for (const back of [.5, .25]) at(turn(Math.max(.32, t - .06 * (back > .3 ? 1 : 2))), back * .5);  // a smear behind the fast part
      at(a, 1);
    };
    const beat = time + k * 1.7, f = swing ? (t < .32 ? STAND + 3 : t < .7 ? STAND + 4 : STAND) : walking ? Math.floor(step) % 8 : beat % 4.3 < .13 ? STAND + 2 : beat % 1.8 < .9 ? STAND : STAND + 1;
    g.fillStyle = 'rgba(30,24,50,.28)'; g.fillRect(X - 6, Y - 1, 12, 3); g.fillRect(X - 4, Y - 2, 8, 5);
    if (behind) drawTool(); g.drawImage(personArt(who.wear, who.look)[dir][f], X - 10, Y - 28); if (!behind) drawTool();
  },
  draw(time) {
    if (Cut.on && Cut.ride) return Cut.drawRide(this.g, time);
    if (Game.on && Mine.floor) return Mine.draw(time);
    if (Game.on && roomHere()) { drawRoom(time); return this.black(); }
    const g = this.g, s = seasonOf(), cx = this.cx, cy = this.cy, W = this.w, H = this.h; if (this.season !== s) { this.season = s; this.ground = groundArt(s); }
    const x0 = Math.max(0, Math.floor(cx / TILE) - 1), y0 = Math.max(0, Math.floor(cy / TILE) - 1), x1 = Math.min(MW - 1, x0 + Math.ceil(W / TILE) + 2), y1 = Math.min(OUT_H - 1, y0 + Math.ceil(H / TILE) + 4), night = S.min >= 1110 || S.min < 370, lit = night ? 1 : 0;
    const z = this.zoom, gx = Math.floor(cx), gy = Math.floor(cy), gw = Math.min(W + 2, MW * TILE - gx), gh = Math.min(H + 2, OUT_H * TILE - gy);
    g.setTransform(z, 0, 0, z, -cx * z, -cy * z); g.imageSmoothingEnabled = false; g.drawImage(this.ground, gx, gy, gw, gh, gx, gy, gw, gh);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (TERRAIN[at(x, y)] === WATER && TERRAIN[at(x, y - 1)] === WATER) {      // glints that open and close
        const h = hash2(x, y, 60), t = (time * .35 + h * 7) % 3;
        if (h < .55 && t < 1.4) { const w = Math.round(Math.sin(t / 1.4 * Math.PI) * 7); g.fillStyle = s === 3 ? '#dcecef' : '#8fd0cb'; g.fillRect(x * 16 + 8 - (w >> 1) + Math.round(h * 9 - 4), y * 16 + 3 + Math.floor(h * 20) % 11, w, 1); }
      }
      const q = soilAt(x, y);
      if (q) g.drawImage(this.soil[(soilAt(x, y - 1) ? 1 : 0) | (soilAt(x + 1, y) ? 2 : 0) | (soilAt(x, y + 1) ? 4 : 0) | (soilAt(x - 1, y) ? 8 : 0)][q.wet ? 1 : 0], x * 16, y * 16);
      const b = S.objs[at(x, y)]; if (b && b.t === 'belt') { g.save(); g.translate(x * 16 + 8, y * 16 + 8); g.rotate((b.d - 1) * Math.PI / 2); g.drawImage(Art.belt[Math.floor(time * 8) % 4], -8, -8); g.restore(); }
    }
    g.drawImage(Art.bridge[S.bridge ? 1 : 0], PLACE.bridge.x * 16 - 2, PLACE.bridge.y * 16 - 4); g.drawImage(Art.vbridge, PLACE.vbridge.x * 16 - 2, PLACE.vbridge.y * 16 - 4); g.drawImage(Art.dock, PLACE.dock.x * 16 - 1, PLACE.dock.y * 16 - 4);
    g.fillStyle = 'rgba(30,24,50,.2)'; for (const h of VILLAGE_HOUSES) { const r = PLACE[h], X = (r.x + r.w) * 16, Y = (r.y + r.h) * 16; g.fillRect(r.x * 16 + 2, Y, r.w * 16 + 4, 3); for (let i = 0; i < 9; i++) g.fillRect(X + i, Y - 46 + i * 4, 1, 47 - i * 4); }   // the buildings' shadows on the ground
    if (Game.on) this.marks(g);
    for (const k in S.soil) {                                     // a crop that was just planted or has grown springs up
      const c = S.soil[k].crop, v = c ? c.id + (c.dead ? 5 : cropStage(c)) : '', was = this.seen[k];
      if (!was || was.v !== v) this.seen[k] = { v, t: this.warm && v ? time : -9 };
    }

    // ---- everything that stands up, back to front ----
    const L = [], put = (y, f) => L.push([y, f]), meX = Game.on ? P.x : -99, meY = Game.on ? P.y : -99, on = powerMap(), slide = ease(clamp(minuteCarry / 10 * 1.6, 0, 1));
    const img = (a, x, y, base) => { if (x + a.width > cx && x < cx + W && y + a.height > cy && y < cy + H) put(base, () => g.drawImage(a, Math.round(x), Math.round(y))); };
    const shade = (x, y, w) => { g.fillStyle = 'rgba(30,24,50,.24)'; g.fillRect(x - w, y - 1, w * 2, 3); g.fillRect(x - w + 3, y - 2, w * 2 - 6, 5); };
    const sway = (k, a = 1) => Math.round(Math.sin(time * 1.3 + k) * .5 * a);
    const sunny = S.weather === 'sun' && !night;                 // shadows of trees go round with the sun
    const treeAt = (a, x, y, foot, k) => {
      if (x < cx - 30 || x > cx + W + 30 || y < cy - 10 || y > cy + H + 60) return;
      put(y, () => {
        const ago = performance.now() - (FX.shaken[k] || -999), sh = ago < 220 ? Math.round(Math.sin(ago / 18) * 1.5) : 0;
        if (sunny) { const l = Math.round((clamp((S.min - 360) / 780, 0, 1) * 2 - 1) * 20); g.drawImage(Art.treeShade, Math.round(x - 21 + l), Math.round(y - 5 - Math.abs(l) * .12)); } shade(x, y, 11); if (k >= 0 && meY < y - 4 && meY > y - 46 && Math.abs(meX - x) < 17) g.globalAlpha = .45; g.drawImage(a, Math.round(x - a.width / 2) + sh, Math.round(y - foot)); g.globalAlpha = 1;
      });
    };
    for (const t of SCENERY) { const pine = t.kind === 'pine'; treeAt(Art[t.kind][s][t.v], t.x * 16 + 8 + t.ox, t.y * 16 + 14 + t.oy, pine ? 56 : 52, -1); }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const k = at(x, y), o = S.objs[k], q = S.soil[k], X = x * 16, Y = y * 16;
      if (q && q.crop) {
        const c = q.crop, st = c.dead ? 5 : cropStage(c), u = (time - this.seen[k].t) / .45, a = Art.crop[c.id][st], dx = st > 2 && st < 5 ? sway(x * 1.7 + y) : 0;
        if (u < 1) { if (X + 16 > cx && X < cx + W) put(Y + 12, () => { const sy = bounce(u), sx = 2 - sy; g.save(); g.translate(X + 8, Y + 12); g.scale(sx, sy); g.drawImage(a, -8, -24); g.restore(); }); }
        else img(a, X + dx, Y - 12, Y + 12);
        if (ripe(c) && (time * .6 + hash2(x, y, 3) * 5) % 5 < .35) put(Y + 13, () => { g.fillStyle = '#fffbe6'; g.fillRect(X + 11, Y - 4, 1, 3); g.fillRect(X + 10, Y - 3, 3, 1); });
      }
      if (!o) continue;
      if (o.t === 'tree') { if (o.age < 9) img(Art.sapling[s], X, Y - 9 + (o.age < 4 ? 2 : 0), Y + 13); else treeAt(Art.tree[s][o.v], X + 8, Y + 14, 52, k); }
      else if (o.t === 'rock') img(Art.rock[o.v], X, Y, Y + 13); else if (o.t === 'twig') img(Art.twig[o.v], X, Y, Y + 1); else if (o.t === 'weed') { const near = Game.on && Me.walking && Math.abs(meX - X - 8) < 11 && Math.abs(meY - Y - 10) < 10; img(Art.weed[s][o.v], X + (near ? Math.round(Math.sin(time * 26)) : 0), Y - 1, Y + 12); }
      else if (o.t === 'forage') { const a = Art.icon[o.id]; if (a) img(a, X, Y - 3, Y + 9); }
      else if (o.t === 'egg') img(Art.egg, X + 3, Y + 4, Y + 8); else if (o.t === 'chest') img(Art.chest, X - 1, Y - 5, Y + 13);
      else if (MACHINES[o.t] && MACHINES[o.t].water) {               // sprinklers spray at dawn
        const d = MACHINES[o.t], big = Math.max(...d.water.map(([a]) => a)), live = d.needs !== 'power' || on.has(k);
        if (o.t === 'tower') img(Art.tower, X - 1, Y - 24, Y + 13); else img(Art[o.t], X, Y - 3, Y + 13);
        if (S.min < 400 && Game.on && live) put(Y + 14, () => { g.fillStyle = '#c0e6da'; const R = big * 16 + 4, n = 10 + big * 6, top = o.t === 'tower' ? 20 : 2; for (let i = 0; i < n; i++) { const a = i * (6.283 / n) * 2.1 + time * 5, r = (i * 5 + time * 40) % R; g.fillRect(Math.round(X + 8 + Math.cos(a) * r), Math.round(Y + 2 - top * (1 - r / R) + Math.sin(a) * r * .8), 1, 1); } });
      }
      else if (o.t === 'belt') { if (o.item && Art.icon[o.item.id]) { const f = o.item.from || [0, 0], it = o.item; put(Y + 9, () => { const ix = X + f[0] * 16 * (1 - slide), iy = Y + f[1] * 16 * (1 - slide); g.fillStyle = 'rgba(30,24,50,.3)'; g.fillRect(this.snap(ix + 4), this.snap(iy + 10), 8, 2); g.drawImage(Art.icon[it.id], this.snap(ix), this.snap(iy - 3)); }); } }
      else if (o.t === 'harvester' || o.t === 'planter') {
        const st = machineState(k, on), lit = st !== 'nopower', f = st === 'working' ? Math.floor(time * 3) % 2 : 0; img(Art[o.t][(lit ? 2 : 0) + f], X - 2, Y - (o.t === 'harvester' ? 12 : 8), Y + 13);
        if (st !== 'working') put(Y + 40, () => this.sign(g, st, X + 8, Y - 16 + Math.round(Math.sin(time * 2 + x))));
      }
      else if (o.t === 'windmill') { img(Art.windmill, X - 3, Y - 20, Y + 13); put(Y + 13.5, () => { g.save(); g.translate(X + 8, Y - 15); g.rotate(time * 1.4 + x); g.drawImage(Art.blades, -17, -17); g.restore(); }); }
      else if (o.t === 'waterwheel') { const turn = sourceOn(k); put(Y + 13, () => { g.drawImage(Art.wheelFrame, X - 6, Y - 16); g.save(); g.translate(X + 8, Y - 3); g.rotate(turn ? time * 1.1 : 0); g.drawImage(Art.wheel, -13, -13); g.restore(); }); }
      else if (o.t === 'solar') img(Art.solar, X - 2, Y - 3, Y + 13); else if (MACHINES[o.t] && MACHINES[o.t].minutes) {
        const st = machineState(k), busy = st === 'working'; img(Art[o.t][busy ? 1 + Math.floor(time * 2) % 2 : 0], X - 1, Y - 8, Y + 13); put(Y + 40, () => this.bubble(g, o, st, X + 8, Y - 12 + (busy ? 0 : Math.round(Math.sin(time * 2 + x)))));
      }
    }
    for (const f of FENCES) img(Art.fence[f.k], f.x * 16, f.y * 16 - 10, f.y * 16 + 13);
    const C = PLACE.coop, K = PLACE.stall, N = PLACE.bin, B = PLACE.barn;
    img(S.barn.built ? Art.barn[s][lit] : Art.barnRuin, B.x * 16 - 2, B.y * 16 - 33, B.y * 16 + 46);
    HOME_AT.forEach((Q, i) => { if (homeStands(i)) img(Art.homes[i][homeLv(i)][s][lit], Q.x * 16 - 2, Q.y * 16 - 32, Q.y * 16 + 62); }); img(S.coop.built ? Art.coop[s][lit] : Art.ruin, C.x * 16 - 2, C.y * 16 - 17, C.y * 16 + 46); img(Art.bin, N.x * 16 - 1, N.y * 16 - 9, N.y * 16 + 14);
    img(Art.stallBack, K.x * 16 - 4, K.y * 16 - 41, K.y * 16 + 1); if (shopOpen()) img(Art.elaras[time % 5.1 < .14 ? 2 : time % 2 < 1 ? 0 : 1], K.x * 16 + 14, K.y * 16 - 22, K.y * 16 + 2); img(Art.stall, K.x * 16 - 4, K.y * 16 - 41, K.y * 16 + 14);
    for (const q of [PLACE.bridgeSign, PLACE.roadSign, PLACE.villageSign, PLACE.forestSign, PLACE.southSign, PLACE.stationSign]) img(Art.sign, q.x * 16 - 1, q.y * 16 - 7, q.y * 16 + 13);
    const Cv = PLACE.cave; img(Art.cave, Cv.x * 16 - 2, Cv.y * 16 - 32, (Cv.y + Cv.h) * 16);
    // ---- Hollow Village ----
    for (const h of VILLAGE_HOUSES) { const r = PLACE[h], a = Art.vhouse[h === 'hall' ? hallArt() : h][s][h === 'hall' && hallStage() < 2 ? 0 : lit]; img(a, r.x * 16 - 2, (r.y + r.h) * 16 - a.height, (r.y + r.h) * 16); }
    if (festivalToday()) { const L = PLACE.lamps; img(Art.bunting[0], L[0].x * 16 + 8, L[0].y * 16 - 26, L[0].y * 16 + 15); img(Art.bunting[1], L[2].x * 16 + 8, L[2].y * 16 - 26, L[2].y * 16 + 15); }
    const F = PLACE.fountain, Bd = PLACE.board; img(Art.fountain[Math.floor(time * 6) % 3], F.x * 16 - 10, F.y * 16 - 22, F.y * 16 + 30); img(Art.board, Bd.x * 16 - 1, Bd.y * 16 - 18, Bd.y * 16 + 14);
    if (S.requests.length) put(Bd.y * 16 + 15, () => { g.fillStyle = '#cc4a3a'; g.fillRect(Bd.x * 16 + 26, Bd.y * 16 - 22 + Math.round(Math.sin(time * 3)), 3, 3); });
    for (const q of [...PLACE.lamps, ...PLACE.stationLamps]) img(Art.lamp[lit], q.x * 16 + 3, q.y * 16 - 17, q.y * 16 + 14);
    drawSouth(g, put, img, time, s, lit); Bus.daily(g, put, time); let vi = 0;
    for (const id in VILLAGERS) {
      const i = vi++, p = villagerAt(id); if (!arrived(id) || Cut.crowd || p.inside || p.x < cx - 20 || p.x > cx + W + 20 || p.y < cy - 10 || p.y > cy + H + 40) continue;
      const who = this.folk[id] || (this.folk[id] = { wear: cleanWear(VILLAGERS[id].wear), look: 0 });
      const job = busyWith(id, p), tool = job && job !== 'song' ? job : '';
      put(p.y, () => { this.person(who, p.dir, time * 5.5, !!p.walk, p.x, p.y, tool, tool ? swingOf(tool, time, i * .7) : 0, time, i * 1.3); if (Game.on) overHead(g, id, p, time, i); });
      if (id === 'gus' && !Cut.on) { Goose.follow(Goose.w, p, time, null); Goose.draw(Goose.w, g, put, time); }        // Marjorie
      if (id === 'lavinia' && !p.walk) put(p.y - 1, () => g.drawImage(Art.cat[Math.floor(time * .8) % 2], Math.round(p.x) + 9, Math.round(p.y) - 12));      // Duchess
    }
    if (cowsOut()) S.barn.cows.forEach((c, i) => {                // walk, or graze and chew, now and then swish the tail
      const p = cowPos(i), b = time * .7 + i * 2.3, f = p.walk ? 1 + Math.floor(time * 6) % 2 : b % 6 < 4.2 ? 3 + Math.floor(time * 2.5 + i) % 2 : b % 6 < 4.6 ? 5 : 0;
      put(p.y, () => {
        const X = this.snap(p.x), Y = this.snap(p.y - (p.walk ? Math.abs(Math.sin(time * 6 * Math.PI / 2)) * .8 : 0)); g.fillStyle = 'rgba(30,24,50,.24)'; g.fillRect(p.x - 11, p.y - 1, 22, 3);
        g.save(); g.translate(X, Y); if (p.left) g.scale(-1, 1); g.drawImage(Art[BARN_KINDS[c.kind] ? c.kind : 'cow'][c.v][f], -15, -22); g.restore();
        if (c.milk) g.drawImage(c.kind === 'sheep' ? Art.puff : Art.drop, this.snap(p.x + (p.left ? 3 : -10)), this.snap(p.y - 29 + Math.sin(time * 3 + i) * 1.2));
      });
    });
    if (hensOut()) S.coop.hens.forEach((h, i) => {
      const p = henPos(i), f = p.walk ? Math.floor(time * 9) % 2 : Math.sin(time * 2.2 + i * 2) > .4 ? 2 : 0, X = Math.round(p.x), Y = Math.round(p.y);
      put(p.y, () => { const hop = p.walk ? Math.abs(Math.sin(time * 14 + i)) * 1.5 : 0; g.fillStyle = 'rgba(30,24,50,.24)'; g.fillRect(X - 5, Y - 1, 10, 2); g.save(); g.translate(this.snap(p.x), this.snap(p.y - hop)); if (p.left) g.scale(-1, 1); g.drawImage(Art.hen[h.v][f], -9, -17); g.restore(); });
    });
    if (Game.on) {
      if (Cut.on) Cut.draw(g, put, time);
      if (!Me.inBed() && !(Cut.on && Cut.hide)) put(P.y, () => this.person(P, P.dir, Me.step, Me.walking, P.x, P.y, Me.tool, Me.swing, time));
      for (const m of Co.mates.values()) { const f = S.farmers[m.pid]; if (f && m.seen && !m.z && !(m.pid in S.beds)) put(m.y, () => this.person(f, m.dir, m.step, m.walk, m.x, m.y, m.tool, m.swing, time, f.look + 1)); }
    }
    for (const p of FX.list) if (p.fell) put(p.y, () => { const t = p.t / p.life; g.save(); g.globalAlpha = t > .75 ? (1 - t) * 4 : 1; g.translate(p.x, p.y); g.rotate(p.dir * Math.min(1, t * 1.35) ** 2.6 * 1.5); g.drawImage(Art.tree[s][p.v], -20, -52); g.restore(); });
      else if (p.pop) put(p.y + 20, () => { const u = p.t / p.life, a = Art.icon[p.pop]; if (!a) return; g.globalAlpha = u > .7 ? (1 - u) / .3 : 1; g.drawImage(a, this.snap(p.x - 8), this.snap(p.y - 10 - bounce(Math.min(1, u * 2.2)) * 16 - u * 6)); g.globalAlpha = 1; });
      else if (p.ring) put(p.y - 8, () => { const u = p.t / p.life, r = 2 + ease(u) * 7; g.strokeStyle = `rgba(192,230,234,${(1 - u) * .8})`; g.lineWidth = 1; g.beginPath(); g.ellipse(p.x, p.y, r, r * .55, 0, 0, 7); g.stroke(); });
      else if (p.puff) put(p.y - 1, () => { const u = p.t / p.life, r = .8 + u * 2.2; g.fillStyle = p.c; g.globalAlpha = (1 - u) * .7; g.fillRect(this.snap(p.x - r), this.snap(p.y - u * 3 - r * .6), r * 2, r * 1.2); g.globalAlpha = 1; });
      else put(p.y + 6, () => { g.fillStyle = p.c; g.fillRect(this.snap(p.x), this.snap(p.y - p.z), p.s, p.s); });
    L.sort((a, b) => a[0] - b[0]); for (const l of L) l[1]();
    this.warm = true; this.sky(g, time, s, night);
    this.black();
    if (Game.on && Fish.on) { g.setTransform(z, 0, 0, z, -cx * z, -cy * z); Fish.draw(g, time); g.setTransform(1, 0, 0, 1, 0, 0); }
  },
  // Small sign over a machine: how far along it is, what is ready, or that it is switched off
  bubble(g, o, st, x, y) {
    if (st === 'working') { g.fillStyle = INK; g.fillRect(x - 7, y, 14, 4); g.fillStyle = '#f7da7d'; g.fillRect(x - 6, y + 1, Math.round(12 * (1 - o.left / (o.total || MACHINES[o.t].minutes))), 2); return; }
    if (st === 'waiting') return;
    g.fillStyle = INK; g.fillRect(x - 9, y - 15, 18, 18); g.fillRect(x - 1, y + 3, 3, 2); g.fillStyle = st === 'blocked' ? '#f8a868' : st === 'off' ? '#9693a1' : '#fffbe6'; g.fillRect(x - 8, y - 14, 16, 16);
    if (o.out) g.drawImage(Art.icon[o.out.id], x - 8, y - 14); else { g.fillStyle = INK; g.fillRect(x - 4, y - 10, 3, 8); g.fillRect(x + 1, y - 10, 3, 8); }
  },
  sign(g, st, x, y) {                                            // over a harvester or planter: no power, full, or out of seeds
    g.fillStyle = INK; g.fillRect(x - 9, y - 15, 18, 18); g.fillRect(x - 1, y + 3, 3, 2); g.fillStyle = st === 'nopower' ? '#fff2b8' : st === 'blocked' ? '#f8a868' : '#c6c3cb'; g.fillRect(x - 8, y - 14, 16, 16);
    if (st === 'nopower') g.drawImage(Art.icon.bolt, x - 8, y - 14); else { g.fillStyle = INK; g.fillRect(x - 4, y - 10, 3, 8); g.fillRect(x + 1, y - 10, 3, 8); }
  },
  marks(g) {                                                     // the tile you are about to work on, and what a sprinkler reaches
    if (UI.panel || Cut.on || Me.inBed()) return; const s = held(), kind = s && ITEMS[s.id].kind, near = Me.pointed(), t = near || Me.facing(), soil = soilAt(t.x, t.y), o = objAt(t.x, t.y);
    const box = (x, y, c) => { g.fillStyle = c; for (const [a, b, w, h] of [[0, 0, 5, 1], [0, 0, 1, 5], [11, 0, 5, 1], [15, 0, 1, 5], [0, 15, 5, 1], [0, 11, 1, 5], [11, 15, 5, 1], [15, 11, 1, 5]]) g.fillRect(x * 16 + a, y * 16 + b, w, h); };
    // What a machine reaches: water in teal, its work area in gold, a power source's reach in lilac
    const offs = (id, q) => { const d = MACHINES[id]; return !d ? null : d.water ? [d.water, 'rgba(92,179,164,.45)'] : d.reach ? [d.reach(q ? q.lv || 0 : 0), d.power ? 'rgba(197,168,232,.4)' : 'rgba(247,218,125,.4)'] : null; };
    const cover = (x, y, ok, id, q) => { const r = offs(id, q); if (!r) return; g.fillStyle = ok ? r[1] : 'rgba(204,74,58,.3)'; for (const [dx, dy] of r[0]) g.fillRect((x + dx) * 16 + 1, (y + dy) * 16 + 1, 14, 14); };
    if (s && MACHINES[s.id] && MACHINES[s.id].water) for (const k in S.objs) if (MACHINES[S.objs[k].t] && MACHINES[S.objs[k].t].water) cover(k % MW, Math.floor(k / MW), true, S.objs[k].t);
    if (o && MACHINES[o.t]) cover(t.x, t.y, true, o.t, o);
    if (kind === 'place') {
      const ok = canPlace(t.x, t.y, s.id), a = Art.icon[s.id]; cover(t.x, t.y, ok, s.id);
      if (ok) { g.globalAlpha = .6; if (s.id === 'belt') { g.save(); g.translate(t.x * 16 + 8, t.y * 16 + 8); g.rotate((DIR_OF[P.dir] - 1) * Math.PI / 2); g.drawImage(Art.belt[0], -8, -8); g.restore(); } else g.drawImage(a, t.x * 16 + 8 - (a.width >> 1), t.y * 16 + 15 - a.height); g.globalAlpha = 1; }
      box(t.x, t.y, ok ? '#fffbe6' : '#cc4a3a');
    }
    else if (kind === 'tool' ? toolWorks(s.id, t.x, t.y) : kind === 'seed' && soil && !soil.crop) { box(t.x, t.y, '#fffbe6'); if (kind === 'tool' && !isWater(t.x, t.y)) for (const q of toolArea(s.id, t.x, t.y, P.dir).slice(1)) box(q.x, q.y, 'rgba(255,251,230,.45)'); } else if (near) box(t.x, t.y, 'rgba(255,251,230,.35)');
  },
  sky(g, time, s, night) {
    const W = this.w, H = this.h, d = this.dg, z = this.zoom, wrap = (v, m) => (v % m + m) % m; g.setTransform(z, 0, 0, z, 0, 0); d.setTransform(z, 0, 0, z, 0, 0);
    if (S.weather === 'sun' && !night) {                         // petals, pollen, leaves or glitter in the air
      g.fillStyle = ['#f9c2c4', '#fff2b8', '#d06a2c', '#ffffff'][s];
      for (let i = 0; i < (s === 2 ? 14 : 7); i++) g.fillRect(Math.round(wrap(hash2(i, 1, 70) * 900 + time * (8 + i % 4 * 3) - this.cx, W + 20) - 10), Math.round(wrap(hash2(i, 2, 70) * 700 + time * (7 + i % 3 * 4) + Math.sin(time + i) * 6 - this.cy, H + 20) - 10), 2, Math.sin(time * 3 + i) > 0 ? 2 : 1);
    }
    if (S.weather === 'rain') {
      g.fillStyle = 'rgba(192,230,234,.55)'; for (let i = 0; i < W * H / 750; i++) g.fillRect(Math.round(wrap(hash2(i, 1, 80) * 2000 - time * 90 - this.cx, W)), Math.round(wrap(hash2(i, 2, 80) * 2000 + time * 420 - this.cy, H)), 1, 6);
      g.fillStyle = 'rgba(220,240,240,.6)'; for (let i = 0; i < W * H / 3500; i++) { const n = Math.floor(time * 5 + hash2(i, 9, 81)); g.fillRect(Math.round(wrap(hash2(i, n, 82) * W * 3 - this.cx, W)), Math.round(wrap(hash2(i, n, 83) * H * 3 - this.cy, H)), 3, 1); }
    }
    if (S.weather === 'snow') { g.fillStyle = '#ffffff'; for (let i = 0; i < W * H / 900; i++) { const z = i % 3 ? 1 : 2; g.fillRect(Math.round(wrap(hash2(i, 1, 90) * 2000 + Math.sin(time * .7 + i) * 14 - this.cx, W)), Math.round(wrap(hash2(i, 2, 90) * 2000 + time * (18 + i % 5 * 6) - this.cy, H)), z, z); } }
    const m = { rain: [.74, .8, .9], snow: [.88, .92, 1], sun: [1, 1, 1] }[S.weather] || [1, 1, 1], k = skyAt(S.min).map((v, i) => Math.round(v * m[i] * (1 - Cut.dawn * [.52, .42, .14][i]))), clear = S.weather === 'sun' && !night; if (Math.min(...k) > 248 && !clear) return;
    if (clear) {                                                  // long soft beams, early and late
      const low = Math.max(1 - Math.abs(S.min - 450) / 100, 1 - Math.abs(S.min - 1030) / 90, 0), dir = S.min < 720 ? 1 : -1; if (low > 0) { g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) { const w = 16 + hash2(i, 3, 95) * 34, X = wrap(hash2(i, 4, 95) * 900 - this.cx * .8 + time * 1.5, W + 260) - 130, q = g.createLinearGradient(0, 0, 0, H * .95), a = low * (.09 + .05 * Math.sin(time * .5 + i * 2)); q.addColorStop(0, `rgba(255,214,140,${a})`); q.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(X, 0); g.lineTo(X + w, 0); g.lineTo(X + w * 1.7 - dir * H * .5, H); g.lineTo(X - dir * H * .5, H); g.fill(); } g.globalCompositeOperation = 'source-over'; }
    }
    d.globalCompositeOperation = 'source-over'; d.fillStyle = `rgb(${k})`; d.fillRect(0, 0, W, H);
    if (clear) { const c = Art.clouds, n = c.width, ox = -wrap(this.cx + time * 5, n), oy = -wrap(this.cy + time * 2, n); d.imageSmoothingEnabled = false; for (let y = oy; y < H; y += n) for (let x = ox; x < W; x += n) d.drawImage(c, this.snap(x), this.snap(y)); }     // clouds pass over the land
    if (night) {
      d.globalCompositeOperation = 'lighter';
      const glow = (x, y, r, a) => { x -= this.cx; y -= this.cy; if (x < -r || y < -r || x > W + r || y > H + r) return; const q = d.createRadialGradient(x, y, 2, x, y, r); q.addColorStop(0, `rgba(255,190,110,${a})`); q.addColorStop(1, 'rgba(255,150,80,0)'); d.fillStyle = q; d.fillRect(x - r, y - r, r * 2, r * 2); };
      const c = PLACE.coop; HOME_AT.forEach((h, i) => { if (!homeStands(i)) return; glow(h.x * 16 + 17, h.y * 16 + 46, 46, .8); glow(h.x * 16 + 71, h.y * 16 + 46, 58, .85); glow(h.x * 16 + 40, h.y * 16 + 50, 50, .8); }); if (S.coop.built) glow(c.x * 16 + 38, c.y * 16 + 40, 44, .7); const b = PLACE.barn; if (S.barn.built) { glow(b.x * 16 + 14, b.y * 16 + 26, 34, .6); glow(b.x * 16 + 65, b.y * 16 + 26, 34, .6); glow(b.x * 16 + 40, b.y * 16, 30, .55); }
      if (hallLit()) { const q = PLACE.hall; glow((q.x + 3.5) * 16, (q.y + 4) * 16, 170, 1); }
      for (const h of VILLAGE_HOUSES) { if (h === 'hall' && !hallLit()) continue; const r = PLACE[h]; glow(r.x * 16 + 16, (r.y + r.h) * 16 - 16, 30, .6); glow((r.x + r.w) * 16 - 18, (r.y + r.h) * 16 - 16, 30, .6); }
      for (const q of [...PLACE.lamps, ...PLACE.stationLamps]) glow(q.x * 16 + 8, q.y * 16 - 10, 46, .75); for (const x of [115, 132]) glow(x * 16, 20 * 16, 40, .6); if (Bus.at) glow(Bus.at.x + (Bus.at.flip ? 40 : -40), Bus.at.y - 12, 60, .7);
      if (Game.on) { if (!Me.inBed()) glow(P.x, P.y - 10, 58, .55); for (const q of Co.mates.values()) if (!q.z && !(q.pid in S.beds)) glow(q.x, q.y - 10, 58, .55); }
      for (const o in S.objs) if (S.objs[o].in) glow(o % MW * 16 + 8, Math.floor(o / MW) * 16 + 6, 26, .6);
    }
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'multiply'; g.drawImage(this.dark, 0, 0); g.globalCompositeOperation = 'source-over';
  }
};
