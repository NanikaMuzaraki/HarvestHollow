// The mine on the player's own screen: which floor you are on, your health, the monsters, digging and fighting, and drawing it all.
// What you find goes through run() (src/systems/mine.js). Monsters are your own: a friend on the same floor fights their own.
const Mine = {
  floor: 0, map: null, back: null, ground: null, mons: [], hits: new Map(), gone: new Map(), hp: MAX_HP, inv: 0, flash: 0,
  // ---- going in and out ----
  canGo: floor => Number.isInteger(floor) && floor >= 1 && floor <= MINE_BOTTOM && floor <= (S.deep || 0) + 1,
  enter(floor) {
    if (!this.canGo(floor)) return;
    if (!this.floor) this.back = { x: P.x, y: P.y, dir: P.dir };
    run('mine', floor); this.floor = floor; this.map = mineFloor(floor); this.hits.clear(); this.gone.clear(); this.ground = mineGroundArt(this.map);
    this.mons = this.map.mons.map((m, i) => ({ kind: m.kind, i, x: m.x * TILE + 8, y: m.y * TILE + 12, hp: monHp(m.kind, floor), vx: 0, vy: 0, t: i * .37, hurt: 0, awake: !MONSTERS[m.kind].hide, dead: 0, left: false }));
    const s = this.map.start; P.x = s % MINE_W * TILE + 8; P.y = (Math.floor(s / MINE_W) + 1) * TILE + 12; P.dir = 'down';
    FX.list = []; In.down = false; View.camera(P.x, P.y, 0); Snd.play('ladder'); UI.dirty = true;
  },
  leave() {
    if (!this.floor) return; this.reset(); const d = PLACE.cave.door; Object.assign(P, { x: d[0] * TILE + 8, y: d[1] * TILE + 12, dir: 'down' });
    FX.list = []; View.camera(P.x, P.y, 0); Snd.play('ladder'); UI.dirty = true;
  },
  reset() { this.floor = 0; this.map = null; this.mons = []; this.ground = null; },
  // ---- the floor ----
  rockShown(k) { const g = this.gone.get(k); return rockLeft(this.map, k) && !(g && performance.now() - g < 1500); },
  solid(x, y) {
    const f = this.map; if (!f || x < 0 || y < 0 || x >= f.W || y >= f.H) return true; const k = y * f.W + x;
    return !f.open[k] || k === f.start || k === f.chest || this.rockShown(k);
  },
  ladderDown() { return ladderOpen(this.map); },
  // What E (or Space with nothing useful in hand) does at a tile
  at(x, y) {
    const f = this.map, k = y * f.W + x; if (x < 0 || y < 0 || x >= f.W || y >= f.H) return null;
    if (k === f.start) return { text: 'Climb up to the forest', act: 'mine', go: () => this.leave() };
    if (k === this.ladderDown() && !this.rockShown(k)) return { text: `Climb down to floor ${this.floor + 1}`, act: 'mine', go: () => this.enter(this.floor + 1) };
    if (k === f.chest) return S.chests[this.floor] ? { text: 'The chest is empty' } : { text: 'Open the chest', act: 'mine', go: () => { run('mchest', this.floor); Snd.play('harvest'); } };
    return null;
  },
  target(mouse) {
    const f = (mouse && Me.pointed()) || Me.facing(), a = this.at(f.x, f.y); if (a) return { ...a, x: f.x, y: f.y };
    const t = Me.tile(); for (const [dx, dy] of [[0, 0], [0, -1], [-1, 0], [1, 0], [0, 1]]) { const b = this.at(t.x + dx, t.y + dy); if (b && b.go) return { ...b, x: t.x + dx, y: t.y + dy }; }
    return null;
  },
  // ---- using what you hold ----
  use(mouse, fresh) {
    const t = (mouse && Me.pointed()) || Me.facing(), s = held(), kind = s && ITEMS[s.id].kind;
    if (kind === 'weapon') return Me.swingWith(s.id, t, WEAPONS[s.id].speed);
    if (s && s.id === 'pickaxe' && (this.rockShown(t.y * MINE_W + t.x) || this.monNear(t, 14))) {
      if (P.energy <= 0) { if (fresh) { UI.toast('You are too tired. Eat something', 'bad'); Snd.play('no'); } return; }
      return Me.swingWith('pickaxe', t, 1);
    }
    if (!fresh) return; const a = this.at(t.x, t.y); if (a && a.go) return a.go();
    if (kind === 'tool' || kind === 'rod') UI.toast(s.id === 'pickaxe' ? 'Face a rock to break it' : 'That is no use down here');
  },
  monNear(t, r) { const x = t.x * TILE + 8, y = t.y * TILE + 10; return this.mons.some(m => !m.dead && Math.hypot(m.x - x, m.y - y) < r); },
  // The moment a swing lands
  hit(tool, t) {
    if (!this.floor) return;
    if (WEAPONS[tool]) return this.strike(WEAPONS[tool].dmg + Math.floor(Math.random() * 3), WEAPONS[tool].reach);
    if (tool !== 'pickaxe') return;
    this.strike(2, 14, t);
    const k = t.y * MINE_W + t.x; if (!this.rockShown(k)) return;
    const type = this.map.rocks.get(k), n = (this.hits.get(k) || 0) + 1 + toolLevel('pickaxe'), broke = n >= MINE_ROCKS[type].hp;
    this.hits.set(k, n); run('mhit', this.floor, k, broke); FX.make('stone', t.x, t.y, { big: broke });
    if (broke) { this.gone.set(k, performance.now()); this.hits.delete(k); Snd.play('crack'); if (this.map.ladders.has(k)) { Snd.play('goal'); UI.toast('A way down!', 'good'); } } else Snd.play('pick');
  },
  // Hits the monsters in front of you (or around tile t)
  strike(dmg, reach, t) {
    const d = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[P.dir], x = t ? t.x * TILE + 8 : P.x + d[0] * 12, y = t ? t.y * TILE + 10 : P.y - 6 + d[1] * 12;
    for (const m of this.mons) {
      if (m.dead || Math.hypot(m.x - x, m.y - 6 - y) > reach) continue;
      if (!m.awake) { m.awake = true; m.t = 0; }
      m.hp -= dmg; m.hurt = .25; const a = Math.atan2(m.y - P.y, m.x - P.x); m.vx = Math.cos(a) * 150; m.vy = Math.sin(a) * 150; Snd.play('thud');
      if (m.hp <= 0) { m.dead = 1; FX.make('stone', Math.floor(m.x / TILE), Math.floor(m.y / TILE)); FX.list.push({ ring: 1, x: m.x, y: m.y - 4, t: 0, life: .5 }); run('mloot', m.kind, this.floor); Snd.play('pop'); }
    }
  },
  hurt(n, fromX, fromY) {
    if (this.inv > 0 || !this.floor) return; this.hp = Math.max(0, this.hp - n); this.inv = 1; this.flash = .3; View.shake(1.4, P.x, P.y); Snd.play('hurt'); UI.dirty = true;
    const a = Math.atan2(P.y - fromY, P.x - fromX); for (let i = 0; i < 6; i++) { const nx = P.x + Math.cos(a) * 3, ny = P.y + Math.sin(a) * 3; if (Me.blocked(nx, ny)) break; P.x = nx; P.y = ny; }
    if (this.hp <= 0) { run('faint'); this.leave(); this.hp = MAX_HP / 2; }
  },
  heal(n) { this.hp = Math.min(MAX_HP, this.hp + n); UI.dirty = true; },
  // ---- the monsters move, every frame ----
  update(dt) {
    if (!this.floor || !Game.on) return; if (UI.panel && Net.status !== 'in') return;
    this.inv = Math.max(0, this.inv - dt); this.flash = Math.max(0, this.flash - dt); const f = this.map;
    const wall = (x, y, fly) => { const tx = Math.floor(x / TILE), ty = Math.floor((y - 3) / TILE); if (tx < 0 || ty < 0 || tx >= f.W || ty >= f.H) return true; const k = ty * f.W + tx; return !f.open[k] || (!fly && (this.rockShown(k) || k === f.start || k === f.chest)); };
    for (const m of this.mons) {
      if (m.dead) continue; const d = MONSTERS[m.kind], dx = P.x - m.x, dy = P.y - m.y, dist = Math.hypot(dx, dy), sp = d.speed * (1 + this.floor / 60);
      m.hurt = Math.max(0, m.hurt - dt); m.t += dt;
      if (!m.awake) { if (dist < 26) { m.awake = true; m.t = 0; Snd.play('rock'); } continue; }
      let mx = 0, my = 0;
      if (m.kind === 'slime') { const p = m.t % 1.2; if (p > .8 && dist < 150) { mx = dx / dist * sp * 2.6; my = dy / dist * sp * 2.6; } }
      else if (m.kind === 'bat') { if (dist < 170) { const w = Math.sin(m.t * 5) * .8; mx = (dx / dist + w * dy / dist) * sp; my = (dy / dist - w * dx / dist) * sp; } else { mx = Math.cos(m.t) * 12; my = Math.sin(m.t * 1.3) * 12; } }
      else if (dist < 140) { mx = dx / dist * sp; my = dy / dist * sp; }
      if (m.hurt) { mx = 0; my = 0; }
      const nx = m.x + (mx + m.vx) * dt, ny = m.y + (my + m.vy) * dt, ghost = m.kind === 'wisp', fly = !!d.fly;
      if (ghost ? nx > 8 && nx < f.W * TILE - 8 : !wall(nx, m.y, fly)) m.x = nx; if (ghost ? ny > 12 && ny < f.H * TILE - 4 : !wall(m.x, ny, fly)) m.y = ny;
      m.vx *= Math.exp(-dt * 8); m.vy *= Math.exp(-dt * 8); if (Math.abs(mx) > 1) m.left = mx < 0;
      if (dist < 12 && !m.hurt && this.inv <= 0) { this.hurt(monDmg(m.kind, this.floor), m.x, m.y); m.vx = -dx / (dist || 1) * 110; m.vy = -dy / (dist || 1) * 110; m.t = 0; }
    }
  },
  // ---- drawing ----
  draw(time) {
    const V = View, g = V.g, z = V.zoom, cx = V.cx, cy = V.cy, W = V.w, H = V.h, f = this.map, T = this.tier = f.tier, mw = f.W;
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#0d0a10'; g.fillRect(0, 0, V.cv.width, V.cv.height);
    g.setTransform(z, 0, 0, z, -cx * z, -cy * z); g.imageSmoothingEnabled = false; g.drawImage(this.ground, 0, 0);
    const L = [], put = (y, fn) => L.push([y, fn]), xy = k => [k % mw * TILE, Math.floor(k / mw) * TILE];
    const lad = this.ladderDown(); if (lad >= 0 && !this.rockShown(lad)) { const [X, Y] = xy(lad); g.drawImage(Art.hole, X, Y); }
    { const [X, Y] = xy(f.start); put(Y + 14, () => g.drawImage(Art.ladderUp, X, Y - 14)); }
    if (f.chest >= 0) { const [X, Y] = xy(f.chest); put(Y + 13, () => g.drawImage(S.chests[this.floor] ? Art.chestOpen : Art.chest, X - 1, Y - 5)); }
    for (const [k, type] of f.rocks) if (this.rockShown(k)) {
      const [X, Y] = xy(k); if (X + 16 < cx || X > cx + W || Y + 16 < cy || Y > cy + H) continue;
      const n = this.hits.get(k), sh = n ? Math.round(Math.sin(time * 40) * .6) : 0; put(Y + 13, () => g.drawImage(Art.mrock[T][type], X + sh, Y));
    }
    for (const m of this.mons) if (!m.dead) put(m.y, () => {
      const X = V.snap(m.x), Y = V.snap(m.y), fr = Math.floor(time * (m.kind === 'bat' ? 10 : 4) + m.i) % 2;
      if (!m.awake) return g.drawImage(Art.mrock[T].stone, Math.round(m.x - 8), Math.round(m.y - 12));
      const art = Art.mon[m.kind][T][m.kind === 'slime' ? (m.t % 1.2 > .8 ? 1 : 0) : fr], hop = m.kind === 'slime' && m.t % 1.2 > .8 ? Math.sin((m.t % 1.2 - .8) / .4 * Math.PI) * 6 : m.kind === 'bat' || m.kind === 'wisp' ? 8 + Math.sin(time * 4 + m.i) * 2 : 0;
      g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(X - 5, Y - 1, 10, 2);
      g.save(); g.translate(X, Y - hop); if (m.left) g.scale(-1, 1); if (m.hurt) g.globalAlpha = .55 + Math.sin(time * 60) * .3; g.drawImage(art, -art.width / 2, -art.height); g.restore();
    });
    if (!(this.inv > 0 && Math.floor(time * 16) % 2)) put(P.y, () => V.person(P, P.dir, Me.step, Me.walking, P.x, P.y, Me.tool, Me.swing, time));
    for (const m of Co.mates.values()) { const p = S.farmers[m.pid]; if (p && m.seen && m.z === this.floor) put(m.y, () => V.person(p, m.dir, m.step, m.walk, m.x, m.y, m.tool, m.swing, time, p.look + 1)); }
    for (const p of FX.list) if (p.pop) put(p.y + 20, () => { const u = p.t / p.life, a = Art.icon[p.pop]; if (a) { g.globalAlpha = u > .7 ? (1 - u) / .3 : 1; g.drawImage(a, V.snap(p.x - 8), V.snap(p.y - 10 - bounce(Math.min(1, u * 2.2)) * 16 - u * 6)); g.globalAlpha = 1; } });
      else if (p.ring) put(p.y, () => { const u = p.t / p.life, r = 3 + ease(u) * 9; g.strokeStyle = `rgba(255,240,200,${(1 - u) * .8})`; g.lineWidth = 1; g.beginPath(); g.ellipse(p.x, p.y, r, r * .6, 0, 0, 7); g.stroke(); });
      else if (p.puff) put(p.y - 1, () => { const u = p.t / p.life, r = .8 + u * 2.2; g.fillStyle = p.c; g.globalAlpha = (1 - u) * .7; g.fillRect(V.snap(p.x - r), V.snap(p.y - u * 3 - r * .6), r * 2, r * 1.2); g.globalAlpha = 1; });
      else if (p.c) put(p.y + 6, () => { g.fillStyle = p.c; g.fillRect(V.snap(p.x), V.snap(p.y - p.z), p.s, p.s); });
    L.sort((a, b) => a[0] - b[0]); for (const l of L) l[1]();
    // the dark: only what is near a light can be seen
    const d = V.dg; d.setTransform(z, 0, 0, z, 0, 0); d.globalCompositeOperation = 'source-over'; d.fillStyle = ['rgb(86,74,96)', 'rgb(70,82,112)', 'rgb(104,66,72)'][T]; d.fillRect(0, 0, W, H);
    d.globalCompositeOperation = 'lighter';
    const glow = (x, y, r, a, c = '255,214,160') => { x -= cx; y -= cy; const q = d.createRadialGradient(x, y, 4, x, y, r); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(1, `rgba(${c},0)`); d.fillStyle = q; d.fillRect(x - r, y - r, r * 2, r * 2); };
    glow(P.x, P.y - 10, 112 + Math.sin(time * 9) * 2, .95); for (const m of Co.mates.values()) if (m.z === this.floor) glow(m.x, m.y - 10, 80, .8);
    { const [X, Y] = xy(f.start); glow(X + 8, Y + 2, 46, .6, '190,220,255'); }
    for (const m of this.mons) if (!m.dead && m.kind === 'wisp') glow(m.x, m.y - 12, 40, .7, '255,140,80');
    for (const [k, type] of f.rocks) if (type === 'gem' && this.rockShown(k)) { const [X, Y] = xy(k); glow(X + 8, Y + 8, 22, .35 + Math.sin(time * 3 + k) * .1, '200,230,255'); }
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'multiply'; g.drawImage(V.dark, 0, 0); g.globalCompositeOperation = 'source-over';
    if (this.flash) { g.fillStyle = `rgba(200,40,40,${this.flash})`; g.fillRect(0, 0, V.cv.width, V.cv.height); }
  }
};
