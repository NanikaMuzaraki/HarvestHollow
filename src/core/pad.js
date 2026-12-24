// Game controllers (Xbox, PlayStation, Switch Pro and others the browser maps the standard way).
// The moment a controller is touched, the page switches to controller mode: buttons show as controller buttons and menus are
// walked by moving a highlight. A key press or a mouse move switches back.
//   Walk: left stick or d-pad. A: use what you hold. X: interact. Y: eat. LB / RB: choose item. Start: menu. Back: bag.
//   In menus: stick or d-pad moves the highlight, A chooses, X moves one item, B closes, LB / RB change the page.
const PAD_B = { a: 0, b: 1, x: 2, y: 3, lb: 4, rb: 5, back: 8, start: 9, up: 12, down: 13, left: 14, right: 15 };
const PAD_MOVE = { PadUp: [0, -1], PadDown: [0, 1], PadLeft: [-1, 0], PadRight: [1, 0] };
Object.assign(MOVE_KEYS, PAD_MOVE);
// What each button is called on the controller that is in use. PlayStation pads use shapes
const PAD_NAMES = {
  xbox: { a: 'A', b: 'B', x: 'X', y: 'Y', lb: 'LB', rb: 'RB', start: 'Menu', back: 'View' },
  ps: { a: '✕', b: '○', x: '□', y: '△', lb: 'L1', rb: 'R1', start: 'Options', back: 'Share' },
  nin: { a: 'B', b: 'A', x: 'Y', y: 'X', lb: 'L', rb: 'R', start: '+', back: '−' }
};
const BOOK_TABS = ['bag', 'craft', 'journal', 'story', 'map', 'machines', 'wear', 'friends', 'settings'];
const Pad = {
  active: false, kind: 'xbox', prev: [], dir: '', wait: 0, space: false,
  init() {
    const off = () => { if (this.active) { this.active = false; document.body.classList.remove('pad'); UI.dirty = true; UI.hudHTML = {}; } };
    addEventListener('keydown', off, true); addEventListener('mousemove', e => { if (Math.abs(e.movementX) + Math.abs(e.movementY) > 2) { off(); document.body.classList.remove('keys'); } }); addEventListener('pointerdown', e => { if (e.pointerType !== '') off(); }, true);
  },
  on(g) {
    const id = g.id.toLowerCase(); this.kind = /054c|playstation|dualshock|dualsense/.test(id) ? 'ps' : /057e|nintendo|switch|joy-con/.test(id) ? 'nin' : 'xbox';
    if (!this.active) { this.active = true; document.body.classList.add('pad'); document.body.dataset.pad = this.kind; UI.dirty = true; UI.hudHTML = {}; In.seen = false; }
  },
  name(k) { return PAD_NAMES[this.kind][k]; },
  // A button picture for the interface: the controller button in controller mode, otherwise the key
  key(padKey, keyText) { return this.active ? `<kbd class="pb pb-${padKey}">${this.name(padKey)}</kbd>` : `<kbd>${keyText}</kbd>`; },
  poll(dt) {
    const g = navigator.getGamepads ? [...navigator.getGamepads()].find(q => q && q.connected) : null;
    if (!g) { this.release(); return; }
    const b = g.buttons.map(q => q.pressed || q.value > .5), lx = g.axes[0] || 0, ly = g.axes[1] || 0, dz = .42;
    const dir = { up: b[PAD_B.up] || ly < -dz, down: b[PAD_B.down] || ly > dz, left: b[PAD_B.left] || lx < -dz, right: b[PAD_B.right] || lx > dz };
    if (b.some(Boolean) || Math.abs(lx) > dz || Math.abs(ly) > dz) this.on(g);
    const was = this.prev, hit = k => b[PAD_B[k]] && !was[PAD_B[k]]; this.prev = b;
    if (!this.active) return;
    if (Cut.on) { this.release(); return Cut.pad(hit, dir); }
    const menu = UI.panel || !Game.on || Me.inBed();
    if (menu) { this.release(); this.menu(dt, dir, hit); return; }
    // ---- playing ----
    for (const [k, d] of Object.entries({ PadUp: 'up', PadDown: 'down', PadLeft: 'left', PadRight: 'right' })) if (dir[d]) In.keys.add(k); else In.keys.delete(k);
    if (b[PAD_B.a] && !Fish.busy()) { In.keys.add('Space'); this.space = true; } else if (this.space) { In.keys.delete('Space'); this.space = false; }
    if (hit('a')) Me.key('Space'); if (hit('x')) Me.key('KeyE'); if (hit('y')) Me.key('KeyF');
    if (hit('b') && Fish.busy()) Fish.cancel();
    if (hit('lb')) Me.select((P.sel + HOTBAR - 1) % HOTBAR); if (hit('rb')) Me.select((P.sel + 1) % HOTBAR);
    if (hit('start')) UI.book('settings'); else if (hit('back')) UI.book('bag');
  },
  release() { for (const k in PAD_MOVE) In.keys.delete(k); if (this.space) { In.keys.delete('Space'); this.space = false; } },
  // ---- menus: a highlight that moves to the nearest button in the direction pushed ----
  scope() { return UI.panel ? $('#panel') : !Game.on ? $('#title') : $('#bedbar'); },
  items() { const s = this.scope(); return s ? [...s.querySelectorAll('button:not(:disabled), input, select')].filter(e => e.offsetParent && !e.closest('[hidden]')) : []; },
  menu(dt, dir, hit) {
    const list = this.items(), cur = list.includes(document.activeElement) ? document.activeElement : null;
    const d = dir.up ? 'up' : dir.down ? 'down' : dir.left ? 'left' : dir.right ? 'right' : '';
    if (!d) { this.dir = ''; this.wait = 0; } else if (d !== this.dir) { this.dir = d; this.wait = .38; this.step(d, list, cur); } else if ((this.wait -= dt) <= 0) { this.wait = .11; this.step(d, list, cur); }
    const el = cur || null;
    if (hit('a')) { if (el) el.click(); else if (list[0]) list[0].focus(); }
    if (hit('x') && el) el.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true }));
    if (hit('b') || (hit('start') && UI.panel)) { if (UI.panel) UI.key({ code: 'Escape' }); }
    else if (hit('start') && Game.on && !UI.panel) UI.book('settings');
    if (UI.panel === 'book' && (hit('lb') || hit('rb'))) { const i = BOOK_TABS.indexOf(UI.tab), n = (i + (hit('rb') ? 1 : BOOK_TABS.length - 1)) % BOOK_TABS.length; UI.book(BOOK_TABS[n]); setTimeout(() => this.first(), 0); }
    if (!cur && list.length) { if (UI.panel) this.first(); else list[0].focus(); }
  },
  // ---- menus with the keyboard alone: arrows or WASD move the same highlight, Enter or Space chooses, X moves one item,
  // Q and R change the page. Returns true when the key was used
  keyNav(e) {
    if (!(UI.panel || !Game.on || Me.inBed())) return false;
    const d = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' }[e.code];
    const list = this.items(), cur = list.includes(document.activeElement) ? document.activeElement : null, show = () => document.body.classList.add('keys');
    if (cur && cur.type === 'range' && (e.code === 'ArrowLeft' || e.code === 'ArrowRight')) return false;   // the slider moves itself
    if (d) { show(); if (cur) this.step(d, list, cur); else if (UI.panel) this.first(); else if (list[0]) list[0].focus(); return true; }
    if (e.code === 'Enter' || e.code === 'Space') { if (e.repeat) return true; if (cur) { show(); cur.click(); return true; } if (list.length) { show(); if (UI.panel) this.first(); else list[0].focus(); return true; } return false; }
    if (e.code === 'KeyX' && cur) { cur.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true })); return true; }
    if (UI.panel === 'book' && Game.on && (e.code === 'KeyQ' || e.code === 'KeyR')) { const i = BOOK_TABS.indexOf(UI.tab); UI.book(BOOK_TABS[(i + (e.code === 'KeyR' ? 1 : BOOK_TABS.length - 1)) % BOOK_TABS.length]); if (document.body.classList.contains('keys')) this.first(); return true; }
    return false;
  },
  first() { const f = this.scope() && (this.scope().querySelector('.scroll button:not(:disabled), .slot') || this.items()[0]); if (f) f.focus(); },
  step(d, list, cur) {
    if (!list.length) return; if (!cur) return list[0].focus();
    const r = cur.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2; let best = null, score = Infinity;
    for (const e of list) {
      if (e === cur) continue; const q = e.getBoundingClientRect(), x = q.left + q.width / 2, y = q.top + q.height / 2, dx = x - cx, dy = y - cy;
      const along = { up: -dy, down: dy, left: -dx, right: dx }[d], side = d === 'up' || d === 'down' ? Math.abs(dx) : Math.abs(dy);
      if (along < 4) continue; const s = along + side * 2.2; if (s < score) { score = s; best = e; }
    }
    if (best) { best.focus(); best.scrollIntoView({ block: 'nearest' }); Snd.play('click'); }
  }
};
