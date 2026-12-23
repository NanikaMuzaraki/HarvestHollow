// The local farmer: walking, aiming, swinging. Everything that changes the farm goes through run() in src/net/commands.js.
const SWING = .32, SPEED = 82, STRIDE = 14;                  // STRIDE: walk frames a second (eight make one cycle)
// A puff of dust (or snow) where a foot lands
function footfall(x, y) {
  if (Mine.floor) return FX.make('puff', x, y, MINE_LOOK[Mine.map.tier].floor[3]); if (y >= OUT_H * TILE) return;
  const t = TERRAIN[at(clamp(Math.floor(x / TILE), 0, MW - 1), clamp(Math.floor((y - 2) / TILE), 0, MH - 1))], s = seasonOf();
  FX.make('puff', x, y, s === 3 ? '#ffffff' : t === ROAD ? '#e2c391' : t === PAVE || t === TARMAC ? '#c6c3cb' : GROUND[s].g[3]);
}
const Me = {
  walking: false, step: 0, swing: 0, rate: 1, tool: '', swingId: 0, aim: null, hit: true, wait: 0, go: 0, dx: 0, dy: 0,
  tile: () => ({ x: Math.floor(P.x / TILE), y: Math.floor((P.y - 3) / TILE) }),
  facing() { const t = this.tile(), d = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[P.dir]; return { x: t.x + d[0], y: t.y + d[1] }; },
  // The tile under the mouse if it is within reach, otherwise null
  pointed() { if (!In.seen) return null; const m = View.toTile(In.mx, In.my), t = this.tile(); return Math.max(Math.abs(m.x - t.x), Math.abs(m.y - t.y)) <= 1 ? m : null; },
  turnTo(x, y) { const dx = x - P.x, dy = y - (P.y - 3); if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return; P.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up'; },
  blocked(x, y) { const solid = Mine.floor ? (a, b) => Mine.solid(a, b) : solidAt; for (const [dx, dy] of [[-4, -5], [4, -5], [-4, 0], [4, 0]]) if (solid(Math.floor((x + dx) / TILE), Math.floor((y + dy) / TILE))) return true; return false; },
  // Starts a swing that lands on its own (weapons, and every tool in the mine): Mine.hit decides what it does
  swingWith(id, t, rate = 1) { if (this.swing) return; Object.assign(this, { tool: id, swing: SWING, rate, hit: false, aim: t }); this.swingId++; if (WEAPONS[id]) Snd.play('swish'); },
  inBed: () => myPid in S.beds,
  update(dt) {
    this.swing = Math.max(0, this.swing - dt * this.rate); this.wait = Math.max(0, this.wait - dt);
    if (!this.hit && this.swing < SWING * .45) { this.hit = true; if (Mine.floor) Mine.hit(this.tool, this.aim); else if (ITEMS[this.tool].kind === 'tool') run('swing', this.tool, this.aim.x, this.aim.y, P.dir); }
    let dx = 0, dy = 0; const free = !UI.panel && !this.inBed() && !this.swing && !Fish.busy();
    if (free) for (const k of In.keys) if (MOVE_KEYS[k]) { dx += MOVE_KEYS[k][0]; dy += MOVE_KEYS[k][1]; }
    dx = Math.sign(dx); dy = Math.sign(dy); this.walking = !!(dx || dy); this.dx = dx; this.dy = dy;
    this.go = this.walking ? Math.min(1, this.go + dt * 9) : 0;     // gets up to speed in a few steps instead of at once
    if (this.walking) {
      const v = SPEED * dt * (dx && dy ? .74 : 1) * (P.energy <= 0 ? .6 : 1) * (.45 + .55 * this.go), stuck = this.blocked(P.x, P.y);
      if (dx && (stuck || !this.blocked(P.x + dx * v, P.y))) P.x += dx * v; if (dy && (stuck || !this.blocked(P.x, P.y + dy * v))) P.y += dy * v;
      P.x = clamp(P.x, 6, (Mine.floor ? MINE_W : MW) * TILE - 6); P.y = clamp(P.y, 8, (Mine.floor ? MINE_H : MH) * TILE - 4);
      if (dx && !(dy && (P.dir === 'up' || P.dir === 'down'))) P.dir = dx > 0 ? 'right' : 'left'; else if (dy) P.dir = dy > 0 ? 'down' : 'up';
      const was = Math.floor(this.step) % 4; this.step += dt * STRIDE * (P.energy <= 0 ? .7 : 1); if (was !== 2 && Math.floor(this.step) % 4 === 2) footfall(P.x + (Math.floor(this.step) % 8 < 4 ? 3 : -3), P.y);
    } else this.step = 0;
    if (free && !this.wait) { if (In.down) this.use(true); else if (In.keys.has('Space')) this.use(false); }
  },
  key(code) {
    if (/^Digit\d$/.test(code)) return this.select((+code[5] + 9) % 10);
    if (code === 'KeyQ' || code === 'KeyR') return this.select((P.sel + (code === 'KeyR' ? 1 : HOTBAR - 1)) % HOTBAR);   // the item before or after, without a mouse wheel
    if (Fish.busy()) { if (code === 'Space' || code === 'KeyE' || code === 'Enter') Fish.press(); return; }
    if (code === 'Space') this.use(false, true); else if (code === 'KeyE') this.interact(false); else if (code === 'KeyF') { const s = held(), e = s && ITEMS[s.id].eat; if (!e) return UI.toast('Hold something to eat first'); if (Mine.hp < MAX_HP) { Mine.heal(Math.round(e * 1.5)); run('eat', P.sel, 1); } else run('eat', P.sel); }
  },
  select(i) { if (P.sel !== i) { P.sel = i; UI.dirty = true; Snd.play('click'); } },
  use(mouse, fresh) {
    if (Fish.busy()) { if (fresh) Fish.press(); return; }
    if (this.swing || this.inBed()) return; if (mouse) this.turnTo(In.mx / View.css + View.cx, In.my / View.css + View.cy);
    if (Mine.floor) return Mine.use(mouse, fresh); if (roomHere()) { const s = held(); if (fresh && mouse) this.interact(true); else if (fresh && s && ITEMS[s.id].kind !== 'tool') this.interact(false); return; }
    if (held() && WEAPONS[held().id]) return this.swingWith(held().id, this.facing(), WEAPONS[held().id].speed);
    const t = (mouse && this.pointed()) || this.facing(), s = held(), kind = s && ITEMS[s.id].kind, a = interactAt(t.x, t.y), soil = soilAt(t.x, t.y);
    if (a && soil) return this.act(t, a);                                                 // ripe and withered crops, whatever is in hand
    if (kind === 'tool' && toolWorks(s.id, t.x, t.y)) {
      if (P.energy <= 0) { if (fresh) { UI.toast('You are too tired. Eat something or go to bed', 'bad'); Snd.play('no'); } return; }
      Object.assign(this, { tool: s.id, swing: SWING, hit: false, aim: t }); this.swingId++;
      if (Co.guest()) { this.hit = true; run('swing', s.id, t.x, t.y, P.dir); }                    // sent early, so the answer is back when the tool lands
      return;
    }
    if (kind === 'rod') { if (fresh) Fish.cast(); return; }
    if (kind === 'seed' && soil && !soil.crop) { this.wait = .14; return run('plant', P.sel, t.x, t.y); }
    if (kind === 'place' && fresh && canPlace(t.x, t.y, s.id)) return run('place', P.sel, t.x, t.y, P.dir);
    if (fresh && a && (mouse || a.low)) this.act(t, a);
  },
  // What E would do now
  target(mouse) {
    if (Mine.floor) return Mine.target(mouse);
    const f = (mouse && this.pointed()) || this.facing(), a = interactAt(f.x, f.y); if (a) return { ...a, x: f.x, y: f.y };
    for (const id of folkHere()) { const v = villagerAt(id); if (!v.asleep && Math.hypot(v.x - P.x, v.y - P.y) < 24) return { text: `Talk to ${VILLAGERS[id].name}`, act: 'villager', k: id, x: Math.floor(v.x / TILE), y: Math.floor(v.y / TILE) }; }
    if (hensOut()) for (let i = 0; i < S.coop.hens.length; i++) { const h = henPos(i); if (Math.hypot(h.x - P.x, h.y - P.y) < 22) return { text: `Pet ${S.coop.hens[i].name}`, act: 'pet', k: i }; }
    if (cowsOut()) for (let i = 0; i < S.barn.cows.length; i++) { const c = cowPos(i), w = S.barn.cows[i]; if (Math.hypot(c.x - P.x, c.y - P.y) < 26) return { text: `${w.milk ? w.kind === 'sheep' ? 'Shear' : 'Milk' : 'Pet'} ${w.name}`, act: 'tend', k: i }; }
    const t = this.tile(); for (const [dx, dy] of [[0, 0], [0, -1], [-1, 0], [1, 0], [0, 1], [-1, -1], [1, -1]]) { const b = interactAt(t.x + dx, t.y + dy); if (b && !b.low && b.act) return { ...b, x: t.x + dx, y: t.y + dy }; }
    return null;
  },
  interact(mouse) { if (this.inBed() || this.swing) return; const a = this.target(mouse); if (a) { if (a.act === 'tend') { const c = cowPos(a.k); this.turnTo(c.x, c.y); } else if (a.act === 'villager') { const v = villagerAt(a.k); this.turnTo(v.x, v.y); } else if (a.act !== 'pet') this.turnTo(a.x * TILE + 8, a.y * TILE + 8); this.act(a, a); } },
  act(t, a) {
    if (a.go) return a.go(); if (Mine.floor) return;
    if (typeof a.act === 'function') run('touch', t.x, t.y, P.sel); else if (a.act === 'pet') run('pet', a.k); else if (a.act === 'tend') run('tend', a.k); else if (a.act === 'villager') { run('talk', a.k); UI.open('villager', a.k); } else if (a.act) UI.open(a.act, a.k);
  }
};
