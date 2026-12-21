// The local farmer: walking, aiming, swinging. Everything that changes the farm goes through run() in src/net/commands.js.
const SWING = .32, SPEED = 82;
const Me = {
  walking: false, step: 0, swing: 0, tool: '', swingId: 0, aim: null, hit: true, wait: 0,
  tile: () => ({ x: Math.floor(P.x / TILE), y: Math.floor((P.y - 3) / TILE) }),
  facing() { const t = this.tile(), d = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[P.dir]; return { x: t.x + d[0], y: t.y + d[1] }; },
  // The tile under the mouse if it is within reach, otherwise null
  pointed() { if (!In.seen) return null; const m = View.toTile(In.mx, In.my), t = this.tile(); return Math.max(Math.abs(m.x - t.x), Math.abs(m.y - t.y)) <= 1 ? m : null; },
  turnTo(x, y) { const dx = x - P.x, dy = y - (P.y - 3); if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return; P.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up'; },
  blocked(x, y) { for (const [dx, dy] of [[-4, -5], [4, -5], [-4, 0], [4, 0]]) if (solidAt(Math.floor((x + dx) / TILE), Math.floor((y + dy) / TILE))) return true; return false; },
  inBed: () => myPid in S.beds,
  update(dt) {
    this.swing = Math.max(0, this.swing - dt); this.wait = Math.max(0, this.wait - dt);
    if (!this.hit && this.swing < SWING * .45) { this.hit = true; run('swing', this.tool, this.aim.x, this.aim.y); }
    let dx = 0, dy = 0; const free = !UI.panel && !this.inBed() && !this.swing;
    if (free) for (const k of In.keys) if (MOVE_KEYS[k]) { dx += MOVE_KEYS[k][0]; dy += MOVE_KEYS[k][1]; }
    dx = Math.sign(dx); dy = Math.sign(dy); this.walking = !!(dx || dy);
    if (this.walking) {
      const v = SPEED * dt * (dx && dy ? .74 : 1) * (P.energy <= 0 ? .6 : 1), stuck = this.blocked(P.x, P.y);
      if (dx && (stuck || !this.blocked(P.x + dx * v, P.y))) P.x += dx * v; if (dy && (stuck || !this.blocked(P.x, P.y + dy * v))) P.y += dy * v;
      P.x = clamp(P.x, 6, MW * TILE - 6); P.y = clamp(P.y, 8, MH * TILE - 4);
      if (dx && !(dy && (P.dir === 'up' || P.dir === 'down'))) P.dir = dx > 0 ? 'right' : 'left'; else if (dy) P.dir = dy > 0 ? 'down' : 'up'; this.step += dt * 7;
    } else this.step = 0;
    if (free && !this.wait) { if (In.down) this.use(true); else if (In.keys.has('Space')) this.use(false); }
  },
  key(code) {
    if (/^Digit\d$/.test(code)) return this.select((+code[5] + 9) % 10);
    if (code === 'Space') this.use(false, true); else if (code === 'KeyE') this.interact(false); else if (code === 'KeyF') { if (held() && ITEMS[held().id].eat) run('eat', P.sel); else UI.toast('Hold something to eat first'); }
  },
  select(i) { if (P.sel !== i) { P.sel = i; UI.dirty = true; Snd.play('click'); } },
  use(mouse, fresh) {
    if (this.swing || this.inBed()) return; if (mouse) this.turnTo(In.mx / View.css + View.cx, In.my / View.css + View.cy);
    const t = (mouse && this.pointed()) || this.facing(), s = held(), kind = s && ITEMS[s.id].kind, a = interactAt(t.x, t.y), soil = soilAt(t.x, t.y);
    if (a && soil) return this.act(t, a);                                                 // ripe and withered crops, whatever is in hand
    if (kind === 'tool' && toolWorks(s.id, t.x, t.y)) {
      if (P.energy <= 0) { if (fresh) { UI.toast('You are too tired. Eat something or go to bed', 'bad'); Snd.play('no'); } return; }
      Object.assign(this, { tool: s.id, swing: SWING, hit: false, aim: t }); this.swingId++;
      if (Co.guest()) { this.hit = true; run('swing', s.id, t.x, t.y); }                    // sent early, so the answer is back when the tool lands
      return;
    }
    if (kind === 'seed' && soil && !soil.crop) { this.wait = .14; return run('plant', P.sel, t.x, t.y); }
    if (kind === 'place' && fresh && canPlace(t.x, t.y)) return run('place', P.sel, t.x, t.y);
    if (fresh && a && (mouse || a.low)) this.act(t, a);
  },
  // What E would do now
  target(mouse) {
    const f = (mouse && this.pointed()) || this.facing(), a = interactAt(f.x, f.y); if (a) return { ...a, x: f.x, y: f.y };
    if (hensOut()) for (let i = 0; i < S.coop.hens.length; i++) { const h = henPos(i); if (Math.hypot(h.x - P.x, h.y - P.y) < 22) return { text: `Pet ${S.coop.hens[i].name}`, act: 'pet', k: i }; }
    const t = this.tile(); for (const [dx, dy] of [[0, 0], [0, -1], [-1, 0], [1, 0], [0, 1], [-1, -1], [1, -1]]) { const b = interactAt(t.x + dx, t.y + dy); if (b && !b.low && b.act) return { ...b, x: t.x + dx, y: t.y + dy }; }
    return null;
  },
  interact(mouse) { if (this.inBed() || this.swing) return; const a = this.target(mouse); if (a) { if (a.act !== 'pet') this.turnTo(a.x * TILE + 8, a.y * TILE + 8); this.act(a, a); } },
  act(t, a) {
    if (typeof a.act === 'function') run('touch', t.x, t.y, P.sel); else if (a.act === 'pet') run('pet', a.k); else if (a.act === 'trough') run('trough'); else if (a.act) UI.open(a.act, a.k);
  }
};
