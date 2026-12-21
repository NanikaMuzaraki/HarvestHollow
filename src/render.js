const GROUND = [
  { g: ['#4f8f45', '#63a44a', '#78b652', '#94c860'], w: ['#2c5f41', '#376f45', '#42804a', '#4c8f4e'], fl: ['#fff0e8', '#f9c2c4', '#f7da7d'] },
  { g: ['#3f8542', '#519844', '#66a94a', '#83bb55'], w: ['#24573e', '#2e6641', '#387645', '#438548'], fl: ['#f7da7d', '#e8754a', '#fff0e8'] },
  { g: ['#93803a', '#aa913f', '#c0a349', '#d3b95d'], w: ['#5c4f35', '#6f5c38', '#806a3c', '#917a42'], fl: ['#d06a2c', '#a3432b', '#fbca5d'] },
  { g: ['#c3d9e0', '#d5e6ea', '#e6f1f2', '#f6fbfb'], w: ['#7f9fae', '#93b1bd', '#a8c3cc', '#bdd3da'], fl: ['#ffffff', '#b0ced8', '#ffffff'] }
];
const SOIL = [['#6a4334', '#87573e', '#9d6a49', '#b58158'], ['#3c2a31', '#51363a', '#643f40', '#785049']];
// The whole ground as one picture, drawn once per season. Tile edges are wobbled with noise, so nothing looks square
function groundArt(season) {
  const W = MW * TILE, H = MH * TILE, c = mkCanvas(W, H), g = c.getContext('2d'), im = g.createImageData(W, H), d = im.data, q = GROUND[season], rgb = l => l.map(hexRGB), snow = season === 3;
  const grass = rgb(q.g), woods = rgb(q.w), bank = rgb(['#5c4038', '#7d5a45']);
  const road = rgb(snow ? ['#a99a94', '#bfb2ab', '#d2c8c1', '#e4ddd8'] : ['#b08a5c', '#c49d6b', '#d3af7b', '#e2c391']), wet = rgb(snow ? ['#5c93ad', '#6fa6bb', '#86b9c8'] : ['#2f7d97', '#3b90a4', '#4ba3ae']);
  const T = (x, y) => TERRAIN[at(clamp(Math.floor(x / TILE), 0, MW - 1), clamp(Math.floor(y / TILE), 0, MH - 1))];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const wx = x + (noise2(x / 6, y / 6, 1) - .5) * 8, wy = y + (noise2(x / 6, y / 6, 2) - .5) * 8, t = T(wx, wy), n = noise2(x / 44, y / 44, 3) * .55 + noise2(x / 9, y / 9, 4) * .45 + ((x + y) & 1 ? .04 : -.04); let k;
    if (t === WATER) k = T(wx, wy - 3) !== WATER ? bank[1] : T(wx, wy - 6) !== WATER ? bank[0] : wet[n > .62 ? 2 : n > .36 ? 1 : 0];
    else if (t === ROAD) k = T(wx, wy - 1.6) !== ROAD ? road[0] : road[n > .66 ? 3 : n > .4 ? 2 : 1];
    else if (t === WOODS) k = woods[clamp(Math.floor(n * 5 - .6), 0, 3)];
    else {
      const under = T(wx, wy + 2), ty = Math.floor(y / TILE);
      k = under === ROAD || under === WATER ? grass[0] : grass[clamp(Math.floor(n * 5 - .5), 0, 3)];
      if (ty > 7 && inYard(Math.floor(x / TILE), ty) && noise2(x / 13, y / 13, 12) > .64) k = road[n > .5 ? 2 : 1];
    }
    const i = (y * W + x) * 4; d[i] = k[0]; d[i + 1] = k[1]; d[i + 2] = k[2]; d[i + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  const dot = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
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
function skyAt(m) { let i = 1; while (i < SKY.length - 1 && SKY[i][0] < m) i++; const a = SKY[i - 1], b = SKY[i], t = clamp((m - a[0]) / (b[0] - a[0]), 0, 1); return [1, 2, 3].map(k => lerp(a[k], b[k], t)); }

const FX = {
  list: [], shaken: {},
  make(kind, x, y, o) {
    if (kind === 'fell') { this.list.push({ fell: 1, x: x * TILE + 8, y: y * TILE + 13, v: (o && o.v) % 3 || 0, t: 0, life: .9, dir: P.x > x * TILE + 8 ? -1 : 1 }); kind = 'chop'; }
    const c = { dirt: SOIL[0], leaf: GROUND[seasonOf()].g, drop: ['#84c0c6', '#c0e6da', '#4ba3ae'], wood: RAMP.wood, stone: RAMP.rock, chop: RAMP.wood }[kind]; if (!c) return;
    if (kind === 'chop') this.shaken[at(x, y)] = performance.now();
    for (let i = 0; i < 9; i++) this.list.push({ x: x * TILE + 4 + Math.random() * 8, y: y * TILE + 12, z: 2, vx: (Math.random() - .5) * 60, vy: (Math.random() - .5) * 24, vz: 40 + Math.random() * 50, c: pick(c), t: 0, life: .35 + Math.random() * .25, s: Math.random() < .4 ? 2 : 1 });
  },
  update(dt) {
    for (const p of this.list) { p.t += dt; if (p.fell) continue; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vz -= 260 * dt; if (p.z < 0) { p.z = 0; p.vx = p.vy = 0; } }
    this.list = this.list.filter(p => p.t < p.life);
  }
};

const View = {
  zoom: 3, css: 3, w: 0, h: 0, cx: 0, cy: 0, fx: 0, fy: 0, ground: null, season: -1, soil: [],
  init(canvas) {
    this.cv = canvas; this.g = canvas.getContext('2d'); this.dark = mkCanvas(1, 1); this.dg = this.dark.getContext('2d');
    for (let m = 0; m < 16; m++) this.soil[m] = [soilArt(m, 0), soilArt(m, 1)];
    this.size(); addEventListener('resize', () => this.size());
  },
  size() {
    const r = devicePixelRatio || 1, W = innerWidth * r, H = innerHeight * r; this.zoom = Math.max(2, Math.round(Math.min(W / 440, H / 250)), Math.ceil(W / (MW * TILE)), Math.ceil(H / (MH * TILE)));
    this.w = Math.ceil(W / this.zoom); this.h = Math.ceil(H / this.zoom); this.css = this.zoom / r;
    this.cv.width = this.dark.width = this.w; this.cv.height = this.dark.height = this.h; this.cv.style.width = this.w * this.css + 'px'; this.cv.style.height = this.h * this.css + 'px';
  },
  toTile(mx, my) { return { x: Math.floor((mx / this.css + this.cx) / TILE), y: Math.floor((my / this.css + this.cy) / TILE) }; },
  screen(x, y) { return [(x - this.cx) * this.css, (y - this.cy) * this.css]; },
  camera(x, y, dt) {
    const tx = clamp(x - this.w / 2, 0, MW * TILE - this.w), ty = clamp(y - 10 - this.h / 2, 0, MH * TILE - this.h), t = dt ? 1 - Math.exp(-dt * 9) : 1;
    this.fx = lerp(this.fx, tx, t); this.fy = lerp(this.fy, ty, t); this.cx = Math.round(this.fx); this.cy = Math.round(this.fy);
  },
  person(look, dir, step, walking, x, y, tool, swing) {
    const g = this.g, X = Math.round(x), Y = Math.round(y), behind = dir === 'up';
    const drawTool = () => {
      if (!swing || !Art.icon[tool]) return; const t = Math.min(1, (1 - swing / SWING) * 1.7), a = tool === 'can' ? .5 : lerp(-1.3, 1.1, t * t);
      g.save(); g.translate(X + { left: -6, right: 6, up: 5, down: 5 }[dir], Y - 9 - (behind ? 4 : 0)); if (dir === 'left') g.scale(-1, 1); g.rotate(a); g.drawImage(Art.icon[tool], -3, -14); g.restore();
    };
    g.fillStyle = 'rgba(30,24,50,.28)'; g.fillRect(X - 6, Y - 1, 12, 3); g.fillRect(X - 4, Y - 2, 8, 5);
    if (behind) drawTool(); g.drawImage(Art.people[look & 3][dir][walking ? Math.floor(step) % 4 : 0], X - 10, Y - 28); if (!behind) drawTool();
  },
  draw(time) {
    const g = this.g, s = seasonOf(), cx = this.cx, cy = this.cy, W = this.w, H = this.h; if (this.season !== s) { this.season = s; this.ground = groundArt(s); }
    const x0 = Math.max(0, Math.floor(cx / TILE) - 1), y0 = Math.max(0, Math.floor(cy / TILE) - 1), x1 = Math.min(MW - 1, x0 + Math.ceil(W / TILE) + 2), y1 = Math.min(MH - 1, y0 + Math.ceil(H / TILE) + 4), night = S.min >= 1110 || S.min < 370, lit = night ? 1 : 0;
    g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; g.translate(-cx, -cy); g.drawImage(this.ground, cx, cy, W, H, cx, cy, W, H);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (TERRAIN[at(x, y)] === WATER && TERRAIN[at(x, y - 1)] === WATER) {      // glints that open and close
        const h = hash2(x, y, 60), t = (time * .35 + h * 7) % 3;
        if (h < .55 && t < 1.4) { const w = Math.round(Math.sin(t / 1.4 * Math.PI) * 7); g.fillStyle = s === 3 ? '#dcecef' : '#8fd0cb'; g.fillRect(x * 16 + 8 - (w >> 1) + Math.round(h * 9 - 4), y * 16 + 3 + Math.floor(h * 20) % 11, w, 1); }
      }
      const q = soilAt(x, y);
      if (q) g.drawImage(this.soil[(soilAt(x, y - 1) ? 1 : 0) | (soilAt(x + 1, y) ? 2 : 0) | (soilAt(x, y + 1) ? 4 : 0) | (soilAt(x - 1, y) ? 8 : 0)][q.wet ? 1 : 0], x * 16, y * 16);
    }
    g.drawImage(Art.bridge[S.bridge ? 1 : 0], PLACE.bridge.x * 16 - 2, PLACE.bridge.y * 16 - 4);
    if (Game.on) this.marks(g);

    // ---- everything that stands up, back to front ----
    const L = [], put = (y, f) => L.push([y, f]), meX = Game.on ? P.x : -99, meY = Game.on ? P.y : -99;
    const img = (a, x, y, base) => { if (x + a.width > cx && x < cx + W && y + a.height > cy && y < cy + H) put(base, () => g.drawImage(a, Math.round(x), Math.round(y))); };
    const shade = (x, y, w) => { g.fillStyle = 'rgba(30,24,50,.24)'; g.fillRect(x - w, y - 1, w * 2, 3); g.fillRect(x - w + 3, y - 2, w * 2 - 6, 5); };
    const sway = (k, a = 1) => Math.round(Math.sin(time * 1.3 + k) * .5 * a);
    const treeAt = (a, x, y, foot, k) => {
      if (x < cx - 30 || x > cx + W + 30 || y < cy - 10 || y > cy + H + 60) return;
      put(y, () => {
        const ago = performance.now() - (FX.shaken[k] || -999), sh = ago < 220 ? Math.round(Math.sin(ago / 18) * 1.5) : 0;
        shade(x, y, 11); if (k >= 0 && meY < y - 4 && meY > y - 46 && Math.abs(meX - x) < 17) g.globalAlpha = .45; g.drawImage(a, Math.round(x - a.width / 2) + sh, Math.round(y - foot)); g.globalAlpha = 1;
      });
    };
    for (const t of SCENERY) { const pine = t.kind === 'pine'; treeAt(Art[t.kind][s][t.v], t.x * 16 + 8 + t.ox, t.y * 16 + 14 + t.oy, pine ? 56 : 52, -1); }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const k = at(x, y), o = S.objs[k], q = S.soil[k], X = x * 16, Y = y * 16;
      if (q && q.crop) {
        const c = q.crop, st = c.dead ? 5 : cropStage(c); img(Art.crop[c.id][st], X + (st > 2 && st < 5 ? sway(x * 1.7 + y) : 0), Y - 12, Y + 12);
        if (ripe(c) && (time * .6 + hash2(x, y, 3) * 5) % 5 < .35) put(Y + 13, () => { g.fillStyle = '#fffbe6'; g.fillRect(X + 11, Y - 4, 1, 3); g.fillRect(X + 10, Y - 3, 3, 1); });
      }
      if (!o) continue;
      if (o.t === 'tree') { if (o.age < 9) img(Art.sapling[s], X, Y - 9 + (o.age < 4 ? 2 : 0), Y + 13); else treeAt(Art.tree[s][o.v], X + 8, Y + 14, 52, k); }
      else if (o.t === 'rock') img(Art.rock[o.v], X, Y, Y + 13); else if (o.t === 'twig') img(Art.twig[o.v], X, Y, Y + 1); else if (o.t === 'weed') img(Art.weed[s][o.v], X, Y - 1, Y + 12);
      else if (o.t === 'egg') img(Art.egg, X + 3, Y + 4, Y + 8); else if (o.t === 'chest') img(Art.chest, X - 1, Y - 5, Y + 13);
      else if (o.t === 'sprinkler') {
        img(Art.sprinkler, X, Y - 3, Y + 13);
        if (S.min < 400 && Game.on) put(Y + 14, () => { g.fillStyle = '#c0e6da'; for (let i = 0; i < 14; i++) { const a = i * .45 + time * 5, r = (i * 5 + time * 40) % 20; g.fillRect(Math.round(X + 8 + Math.cos(a) * r), Math.round(Y + 2 + Math.sin(a) * r * .8), 1, 1); } });
      } else if (o.t === 'jar') {
        const st = machineState(k), busy = st === 'working'; img(Art.jar[busy ? 1 + Math.floor(time * 2) % 2 : 0], X - 1, Y - 8, Y + 13); put(Y + 40, () => this.bubble(g, o, st, X + 8, Y - 12 + (busy ? 0 : Math.round(Math.sin(time * 2 + x)))));
      }
    }
    for (const f of FENCES) img(Art.fence[f.k], f.x * 16, f.y * 16 - 10, f.y * 16 + 13);
    const Q = PLACE.house, C = PLACE.coop, K = PLACE.stall, N = PLACE.bin;
    img(Art.house[s][lit], Q.x * 16 - 2, Q.y * 16 - 32, Q.y * 16 + 62); img(S.coop.built ? Art.coop[s][lit] : Art.ruin, C.x * 16 - 2, C.y * 16 - 17, C.y * 16 + 46); img(Art.bin, N.x * 16 - 1, N.y * 16 - 9, N.y * 16 + 14);
    img(Art.stallBack, K.x * 16 - 4, K.y * 16 - 41, K.y * 16 + 1); if (shopOpen()) img(Art.elara, K.x * 16 + 14, K.y * 16 - 22 + (Math.sin(time * 2) > .6 ? 1 : 0), K.y * 16 + 2); img(Art.stall, K.x * 16 - 4, K.y * 16 - 41, K.y * 16 + 14);
    for (const q of [PLACE.bridgeSign, PLACE.roadSign]) img(Art.sign, q.x * 16 - 1, q.y * 16 - 7, q.y * 16 + 13);
    if (hensOut()) S.coop.hens.forEach((h, i) => {
      const p = henPos(i), f = p.walk ? Math.floor(time * 9) % 2 : Math.sin(time * 2.2 + i * 2) > .4 ? 2 : 0, X = Math.round(p.x), Y = Math.round(p.y);
      put(p.y, () => { g.fillStyle = 'rgba(30,24,50,.24)'; g.fillRect(X - 5, Y - 1, 10, 2); g.save(); g.translate(X, Y); if (p.left) g.scale(-1, 1); g.drawImage(Art.hen[h.v][f], -9, -17); g.restore(); });
    });
    if (Game.on) {
      if (!Me.inBed()) put(P.y, () => this.person(P.look, P.dir, Me.step, Me.walking, P.x, P.y, Me.tool, Me.swing));
      for (const m of Co.mates.values()) { const f = S.farmers[m.pid]; if (f && m.seen && !(m.pid in S.beds)) put(m.y, () => this.person(f.look, m.dir, m.step, m.walk, m.x, m.y, m.tool, m.swing)); }
    }
    for (const p of FX.list) if (p.fell) put(p.y, () => { const t = p.t / p.life; g.save(); g.globalAlpha = t > .75 ? (1 - t) * 4 : 1; g.translate(p.x, p.y); g.rotate(p.dir * Math.min(1, t * 1.35) ** 2.6 * 1.5); g.drawImage(Art.tree[s][p.v], -20, -52); g.restore(); });
      else put(p.y + 6, () => { g.fillStyle = p.c; g.fillRect(Math.round(p.x), Math.round(p.y - p.z), p.s, p.s); });
    L.sort((a, b) => a[0] - b[0]); for (const l of L) l[1]();
    this.sky(g, time, s, night);
  },
  // Small sign over a machine: how far along it is, what is ready, or that it is switched off
  bubble(g, o, st, x, y) {
    if (st === 'working') { g.fillStyle = INK; g.fillRect(x - 7, y, 14, 4); g.fillStyle = '#f7da7d'; g.fillRect(x - 6, y + 1, Math.round(12 * (1 - o.left / MACHINES[o.t].minutes)), 2); return; }
    if (st === 'waiting') return;
    g.fillStyle = INK; g.fillRect(x - 9, y - 15, 18, 18); g.fillRect(x - 1, y + 3, 3, 2); g.fillStyle = st === 'blocked' ? '#f8a868' : st === 'off' ? '#9693a1' : '#fffbe6'; g.fillRect(x - 8, y - 14, 16, 16);
    if (o.out) g.drawImage(Art.icon[o.out.id], x - 8, y - 14); else { g.fillStyle = INK; g.fillRect(x - 4, y - 10, 3, 8); g.fillRect(x + 1, y - 10, 3, 8); }
  },
  marks(g) {                                                     // the tile you are about to work on, and what a sprinkler reaches
    if (UI.panel || Me.inBed()) return; const s = held(), kind = s && ITEMS[s.id].kind, near = Me.pointed(), t = near || Me.facing(), soil = soilAt(t.x, t.y), o = objAt(t.x, t.y);
    const box = (x, y, c) => { g.fillStyle = c; for (const [a, b, w, h] of [[0, 0, 5, 1], [0, 0, 1, 5], [11, 0, 5, 1], [15, 0, 1, 5], [0, 15, 5, 1], [0, 11, 1, 5], [11, 15, 5, 1], [15, 11, 1, 5]]) g.fillRect(x * 16 + a, y * 16 + b, w, h); };
    const cover = (x, y, ok) => { g.fillStyle = ok ? 'rgba(92,179,164,.45)' : 'rgba(204,74,58,.3)'; for (const [dx, dy] of MACHINES.sprinkler.water) g.fillRect((x + dx) * 16 + 1, (y + dy) * 16 + 1, 14, 14); };
    if (s && s.id === 'sprinkler') for (const k in S.objs) if (S.objs[k].t === 'sprinkler') cover(k % MW, Math.floor(k / MW), true);
    if (o && o.t === 'sprinkler') cover(t.x, t.y, true);
    if (kind === 'place') { const ok = canPlace(t.x, t.y), a = Art.icon[s.id]; if (s.id === 'sprinkler') cover(t.x, t.y, ok); if (ok) { g.globalAlpha = .6; g.drawImage(a, t.x * 16 + 8 - (a.width >> 1), t.y * 16 + 15 - a.height); g.globalAlpha = 1; } box(t.x, t.y, ok ? '#fffbe6' : '#cc4a3a'); }
    else if (kind === 'tool' ? toolWorks(s.id, t.x, t.y) : kind === 'seed' && soil && !soil.crop) box(t.x, t.y, '#fffbe6'); else if (near) box(t.x, t.y, 'rgba(255,251,230,.35)');
  },
  sky(g, time, s, night) {
    const W = this.w, H = this.h, d = this.dg, wrap = (v, m) => (v % m + m) % m; g.setTransform(1, 0, 0, 1, 0, 0);
    if (S.weather === 'sun' && !night) {                         // petals, pollen, leaves or glitter in the air
      g.fillStyle = ['#f9c2c4', '#fff2b8', '#d06a2c', '#ffffff'][s];
      for (let i = 0; i < (s === 2 ? 14 : 7); i++) g.fillRect(Math.round(wrap(hash2(i, 1, 70) * 900 + time * (8 + i % 4 * 3) - this.cx, W + 20) - 10), Math.round(wrap(hash2(i, 2, 70) * 700 + time * (7 + i % 3 * 4) + Math.sin(time + i) * 6 - this.cy, H + 20) - 10), 2, Math.sin(time * 3 + i) > 0 ? 2 : 1);
    }
    if (S.weather === 'rain') {
      g.fillStyle = 'rgba(192,230,234,.55)'; for (let i = 0; i < W * H / 750; i++) g.fillRect(Math.round(wrap(hash2(i, 1, 80) * 2000 - time * 90 - this.cx, W)), Math.round(wrap(hash2(i, 2, 80) * 2000 + time * 420 - this.cy, H)), 1, 6);
      g.fillStyle = 'rgba(220,240,240,.6)'; for (let i = 0; i < W * H / 3500; i++) { const n = Math.floor(time * 5 + hash2(i, 9, 81)); g.fillRect(Math.round(wrap(hash2(i, n, 82) * W * 3 - this.cx, W)), Math.round(wrap(hash2(i, n, 83) * H * 3 - this.cy, H)), 3, 1); }
    }
    if (S.weather === 'snow') { g.fillStyle = '#ffffff'; for (let i = 0; i < W * H / 900; i++) { const z = i % 3 ? 1 : 2; g.fillRect(Math.round(wrap(hash2(i, 1, 90) * 2000 + Math.sin(time * .7 + i) * 14 - this.cx, W)), Math.round(wrap(hash2(i, 2, 90) * 2000 + time * (18 + i % 5 * 6) - this.cy, H)), z, z); } }
    const m = { rain: [.74, .8, .9], snow: [.88, .92, 1], sun: [1, 1, 1] }[S.weather] || [1, 1, 1], k = skyAt(S.min).map((v, i) => Math.round(v * m[i])); if (Math.min(...k) > 248) return;
    d.globalCompositeOperation = 'source-over'; d.fillStyle = `rgb(${k})`; d.fillRect(0, 0, W, H);
    if (night) {
      d.globalCompositeOperation = 'lighter';
      const glow = (x, y, r, a) => { x -= this.cx; y -= this.cy; if (x < -r || y < -r || x > W + r || y > H + r) return; const q = d.createRadialGradient(x, y, 2, x, y, r); q.addColorStop(0, `rgba(255,190,110,${a})`); q.addColorStop(1, 'rgba(255,150,80,0)'); d.fillStyle = q; d.fillRect(x - r, y - r, r * 2, r * 2); };
      const h = PLACE.house, c = PLACE.coop; glow(h.x * 16 + 17, h.y * 16 + 46, 46, .8); glow(h.x * 16 + 71, h.y * 16 + 46, 58, .85); glow(h.x * 16 + 40, h.y * 16 + 50, 50, .8); if (S.coop.built) glow(c.x * 16 + 38, c.y * 16 + 40, 44, .7);
      if (Game.on) { if (!Me.inBed()) glow(P.x, P.y - 10, 58, .55); for (const q of Co.mates.values()) if (!(q.pid in S.beds)) glow(q.x, q.y - 10, 58, .55); }
      for (const o in S.objs) if (S.objs[o].in) glow(o % MW * 16 + 8, Math.floor(o / MW) * 16 + 6, 26, .6);
    }
    g.globalCompositeOperation = 'multiply'; g.drawImage(this.dark, 0, 0); g.globalCompositeOperation = 'source-over';
  }
};
