// Cutscenes: the bus on the first morning, the talks of the story, and the last lantern. While one plays nobody can walk, and alone the clock stands still.
// A scene is a list of steps, done in order:
//   { say: [who, mood, text] }   { ask: [[what you say, who, mood, answer], ...], then: i => ... }
//   { walk: { who: [x, y, dir] }, go: 1 } tiles; with go the next step starts at once   { join: 1 } waits until everybody has arrived
//   { wait: seconds }   { card: text } words on black   { fade: 0 or 1 }   { run: f }   { page: [paragraphs] } a letter on paper   { bus: distance } drives there (src/world/station.js)
//   { feel: [who, '!' or '?' or 'heart' or 'dots' or 'note'] } a small sign over somebody's head   { pan: [x, y, seconds] } moves the view slowly
// Actors are drawn from Cut.cast; 'you' is the farmer of this screen.
const CUT_SPEED = 76;
const Cut = {
  on: false, steps: [], i: 0, cur: null, cast: {}, bus: null, cam: null, black: 0, blackTo: 0, hide: false, crowd: false, dim: false, sky: 0, next: '', t: 0, shown: 0, text: '', then: null, ride: 0, feels: [], bag: 0, glide: null, reach: 0, dawn: 0,
  play(steps, over) { Goose.c.on = false; Object.assign(this, { on: true, steps, i: 0, cur: null, cast: {}, bus: null, cam: null, hide: false, crowd: false, dim: false, sky: 0, dawn: 0, ride: 0, feels: [], bag: 0, glide: null, over }); In.keys.clear(); In.down = false; UI.close(); document.body.classList.add('cutscene'); $('#cut').hidden = false; this.box(''); },
  stop() { if (!this.on) return; const f = this.over; Object.assign(this, { on: false, steps: [], cur: null, cast: {}, bus: null, cam: null, hide: false, crowd: false, dim: false, black: 0, blackTo: 0, over: null, goose: 0, gooseTo: null, table: 0, skippable: false, hour: 0, dawn: 0, ride: 0, feels: [], bag: 0, glide: null }); this.place(''); if (P) delete P.to; document.body.classList.remove('cutscene'); $('#cut').hidden = true; $('#cut').innerHTML = ''; $('#cutfade').style.opacity = 0; In.keys.clear(); if (f) f(); View.camera(P.x, P.y, 0); UI.dirty = true; },
  who(id) { return id === 'you' ? P : id === 'goose' ? { x: Goose.c.x, y: Goose.c.y + 14 } : this.cast[id]; },
  put(id, x, y, dir) { this.cast[id] = { x: x * TILE + 8, y: y * TILE + 12, dir, walk: false, step: 0 }; },
  // ---- the box with words ----
  // The farmer has no portrait: when you answer or speak, the box simply runs the full width
  face(id, mood) { return id === 'you' ? '' : portrait(id, mood, (VILLAGERS[id] || OTHERS[id]).name); },
  box(html) { $('#cut').innerHTML = (html ? `<div class="talk${html.startsWith('<div class="bubble') ? ' solo' : ''}">${html}</div>` : '') + (this.skippable ? `<button class="skip" data-cut="skip">Skip <kbd>Esc</kbd></button>` : ''); },
  say(id, mood, text) { this.text = text; this.shown = 0; this.box(`${this.face(id, mood)}<div class="bubble" data-cut="next">${id === 'you' ? `<p class="who">${esc(P.name)}</p>` : ''}<p class="words"><span></span><i></i></p><p class="go">${Pad.key('a', 'E')} go on</p></div>`); },
  type(dt) { if (this.shown >= this.text.length) return; const was = Math.floor(this.shown); this.shown = Math.min(this.text.length, this.shown + dt * 48); const n = Math.floor(this.shown), s = $('#cut .words span'); if (n !== was && s) { s.textContent = this.text.slice(0, n); $('#cut .words i').textContent = this.text.slice(n); if (n % 4 === 0) Snd.play('talk'); } if (this.shown >= this.text.length) { const b = $('#cut .bubble'); if (b) b.classList.add('done'); } },
  // The name of the place, in a corner, for a few seconds
  place(name, when = '') { const el = $('#place'); clearTimeout(this.placeOff); el.classList.toggle('on', !!name); if (name) { el.innerHTML = `<b>${esc(name)}</b><span>${esc(when)}</span>`; this.placeOff = setTimeout(() => el.classList.remove('on'), 4200); } },
  // E, Space, Enter, a click or the A button
  press() {
    const c = this.cur; if (!this.on || !c || !(c.say || c.reply || c.page)) return; if (c.page) { if (this.t > .5) { Snd.play('click'); this.done(); } return; } if (this.shown < this.text.length) { this.shown = this.text.length - .01; return; } Snd.play('click'); this.done();
  },
  pick(i) { const c = this.cur, a = c && c.ask && !c.reply && c.ask[i]; if (!a) return; Snd.play('click'); if (c.then) c.then(i); c.reply = a; if (a[1]) this.say(a[1], a[2], a[3]); else this.done(); },
  key(e) {
    if (!this.on) return false; if (e.code === 'Escape') { if (this.skippable) this.skip(); return true; } const c = this.cur;
    if (c && c.ask && !c.reply) { const l = [...document.querySelectorAll('#cut .answers button')], k = l.indexOf(document.activeElement); if (['ArrowDown', 'KeyS', 'ArrowRight', 'KeyD'].includes(e.code)) l[(k + 1) % l.length].focus(); else if (['ArrowUp', 'KeyW', 'ArrowLeft', 'KeyA'].includes(e.code)) l[(k + l.length - 1) % l.length].focus(); else if (['Enter', 'Space', 'KeyE'].includes(e.code) && !e.repeat) this.pick(Math.max(0, k)); return true; }
    if (['KeyE', 'Space', 'Enter'].includes(e.code) && !e.repeat) this.press(); return true;
  },
  pad(hit, dir) { const c = this.cur; if (c && c.ask && !c.reply) { const d = dir.down || dir.right ? 1 : dir.up || dir.left ? -1 : 0, l = [...document.querySelectorAll('#cut .answers button')]; if (d && d !== this.padDir) l[(l.indexOf(document.activeElement) + d + l.length) % l.length].focus(); this.padDir = d; if (hit('a') || hit('x')) this.pick(Math.max(0, l.indexOf(document.activeElement))); } else if (hit('a') || hit('x')) this.press(); if (hit('start') && this.skippable) this.skip(); },
  click(e) { const b = e.target.closest('[data-cut]'); if (!b) return; const d = b.dataset.cut; if (d === 'skip') this.skip(); else if (d === 'next') this.press(); else this.pick(+d); },
  skip() { this.stop(); },
  done() { this.cur = null; this.box(''); },
  // ---- running ----
  begin(s) {
    this.cur = s; this.t = 0;
    if (s.say) this.say(...s.say);
    if (s.ask) { this.box(`${this.face('you')}<div class="bubble"><div class="answers">${s.ask.map((a, i) => `<button class="btn" data-cut="${i}">${esc(a[0])}</button>`).join('')}</div></div>`); $('#cut .answers button').focus(); }
    if (s.page) { $('#cut').innerHTML = `<div class="letter" data-cut="next">${s.page.map((t, i) => `<p style="animation-delay:${.3 + i * .9}s">${esc(t)}</p>`).join('')}<p class="go" style="animation-delay:${.6 + s.page.length * .9}s">${Pad.key('a', 'E')} fold it up again</p></div>` + (this.skippable ? `<button class="skip" data-cut="skip">Skip <kbd>Esc</kbd></button>` : ''); Snd.play('rustle'); }
    if (s.feel) { this.feels.push({ who: s.feel[0], what: s.feel[1], t: 0 }); Snd.play('talk'); }
    if (s.pan) { const from = this.cam && this.cam.x !== undefined ? this.cam : { x: P.x, y: P.y }; this.glide = { a: { ...from }, b: { x: s.pan[0] * TILE, y: s.pan[1] * TILE }, t: 0, for: s.pan[2] }; this.cam = { ...from }; }
    if ('bus' in s && this.bus) this.bus.to = s.bus;
    if (s.card) $('#cut').innerHTML = `<p class="card">${esc(s.card)}</p>` + (this.skippable ? `<button class="skip" data-cut="skip">Skip <kbd>Esc</kbd></button>` : '');
    if (s.walk) for (const id in s.walk) { const a = this.who(id); if (a) a.to = s.walk[id]; }
    if ('fade' in s) this.blackTo = s.fade; if (s.run) s.run();
  },
  moving() { return ['you', ...Object.keys(this.cast)].some(id => { const a = this.who(id); return a && a.to; }); },
  over_(s) { return s.say || s.page ? false : s.ask ? false : s.wait ? this.t >= s.wait : s.card ? this.t >= (s.for || 3.4) : s.join || (s.walk && !s.go) ? !this.moving() : 'fade' in s ? Math.abs(this.black - this.blackTo) < .02 : s.go ? true : 'bus' in s ? !this.bus || this.bus.d >= s.bus : s.pan ? !this.glide : true; },
  update(dt) {
    if (!this.on) { if (this.next && !UI.panel) { const n = this.next; this.next = ''; if (!Mine.floor) this[n](); } return; }
    this.t += dt; this.black += clamp(this.blackTo - this.black, -dt * 1.6, dt * 1.6); $('#cutfade').style.opacity = this.black; if (this.sky) this.sky += dt; this.dawn = Math.max(0, this.dawn - dt * .008);
    let you = false;
    for (const id of ['you', ...Object.keys(this.cast)]) {
      const a = this.who(id); if (!a || !a.to) { if (a && id !== 'you') a.walk = false; continue; }
      const [tx, ty, dir] = a.to, x = tx * TILE + 8, y = ty * TILE + 12, dx = x - a.x, dy = y - a.y, d = Math.hypot(dx, dy), v = CUT_SPEED * dt;
      if (d <= v) { a.x = x; a.y = y; if (dir) a.dir = dir; delete a.to; if (id !== 'you') a.walk = false; continue; }
      a.x += dx / d * v; a.y += dy / d * v; a.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up'; if (id === 'you') you = true; else { a.walk = true; a.step += dt * STRIDE; }
    }
    Me.walking = you; Me.step = you ? Me.step + dt * STRIDE : 0; Me.dx = Me.dy = 0; Me.swing = 0;
    const b = this.bus; if (b) { const left = (b.to || 0) - b.d; b.v = left <= 0 ? 0 : Math.min(b.v + dt * 60, 130, Math.sqrt(left * 90) + 5); b.d = Math.min(b.d + b.v * dt, Math.max(b.d, b.to || 0)); Object.assign(b, Bus.point(b.d)); }      // gathers speed, and brakes in time
    if (this.glide) { const q = this.glide; q.t += dt; const u = clamp(q.t / q.for, 0, 1), k = u * u * (3 - 2 * u); this.cam = { x: lerp(q.a.x, q.b.x, k), y: lerp(q.a.y, q.b.y, k) }; if (u >= 1) this.glide = null; }
    for (const f of this.feels) f.t += dt; this.feels = this.feels.filter(f => f.t < 1.5); if (this.ride) this.ride += dt;
    this.type(dt); let n = 0; while (this.on && n++ < 20) { if (this.cur) { if (!this.over_(this.cur)) break; this.done(); } if (!this.on) break; if (this.i >= this.steps.length) { this.stop(); break; } this.begin(this.steps[this.i++]); }
  },
  // ---- drawn in the world ----
  draw(g, put, time) {
    const V = View;
    for (const id in this.cast) { const a = this.cast[id], who = V.folk[id] || (V.folk[id] = { wear: cleanWear((VILLAGERS[id] || OTHERS[id]).wear), look: 0 }); put(a.y, () => V.person(who, a.dir, a.step, a.walk, a.x, a.y, '', 0, time, id.length)); }
    if (this.table) for (const x of [70, 74, 78]) put(17 * TILE + 14, () => { const t = furnArt('longtable', '', 0); g.fillStyle = 'rgba(30,24,50,.24)'; g.fillRect(x * TILE - 4, 17 * TILE + 12, t.width, 4); g.drawImage(t, x * TILE - 4, 17 * TILE + 15 - t.height); });
    if (this.goose) { const a = this.cast.gus; if (a) { Goose.follow(Goose.c, a, time, this.gooseTo); Goose.draw(Goose.c, g, put, time); } }
    if (this.bag) { const at = this.bag === 1 ? P : null, x = at ? P.x + ({ left: 7, right: -7, up: 9, down: -9 }[P.dir]) : this.bag.x, y = at ? P.y + (P.dir === 'up' ? -1 : 1) : this.bag.y; put(y, () => { const hop = at && Me.walking ? Math.abs(Math.sin(Me.step * Math.PI / 4)) : 0; g.drawImage(Art.suitcase, V.snap(x - 8), V.snap(y - (at ? 14 : 12) - hop)); }); }      // your one suitcase
    for (const f of this.feels) { const a = this.who(f.who); if (a) put(9e8, () => this.feeling(g, a, f)); }
    if (this.sky) for (let i = 0; i < 46; i++) { const t = this.sky - i * .16; if (t < 0) continue; const h = PLACE.hall, x = (h.x + 3.5) * 16 + (hash2(i, 1, 71) - .5) * 210 + Math.sin(t * .8 + i) * 7, y = (h.y + 6 + hash2(i, 2, 71) * 6) * 16 - t * (9 + hash2(i, 3, 71) * 9), s = i % 3 ? 3 : 4; put(9e8, () => { g.globalAlpha = clamp(t, 0, 1); g.fillStyle = 'rgba(255,190,90,.25)'; g.fillRect(x - s, y - s, s * 3, s * 3 + 1); g.fillStyle = i % 4 ? '#ffd98a' : '#ffb0a0'; g.fillRect(x, y, s, s + 1); g.fillStyle = '#fff8dc'; g.fillRect(x + 1, y + 1, s - 2, s - 1); g.globalAlpha = 1; }); }
  },

  // A small sign over somebody's head
  feeling(g, a, f) {
    const V = View, up = ease(Math.min(1, f.t * 5)), x = V.snap(a.x), y = V.snap(a.y - 30 - up * 4), k = f.what; g.globalAlpha = f.t > 1.25 ? (1.5 - f.t) * 4 : 1; g.fillStyle = INK; g.fillRect(x - 7, y - 11, 14, 13); g.fillRect(x - 1, y + 2, 3, 2); g.fillStyle = '#fffbe6'; g.fillRect(x - 6, y - 10, 12, 11);
    const r = (c, ...l) => { g.fillStyle = c; for (const [p, q, w, h] of l) g.fillRect(x + p, y + q, w, h); };
    if (k === '!') r('#cc4a3a', [-1, -9, 2, 5], [-1, -3, 2, 2]); else if (k === '?') r('#3f6fa8', [-2, -9, 4, 2], [1, -8, 2, 3], [-1, -6, 2, 2], [-1, -2, 2, 2]); else if (k === 'heart') r('#cc4a3a', [-4, -8, 3, 3], [1, -8, 3, 3], [-4, -7, 8, 3], [-3, -4, 6, 1], [-2, -3, 4, 1], [-1, -2, 2, 1]);
    else if (k === 'note') r('#3a7a37', [-3, -3, 3, 2], [-1, -9, 1, 7], [-1, -9, 5, 2], [3, -8, 1, 5], [1, -4, 3, 2]); else r(INK, ...[0, 1, 2].filter(i => f.t * 4 > i).map(i => [-4 + i * 3, -5, 2, 2])); g.globalAlpha = 1;
  },
  // The bus on its way over the pass, before the sun is up: sky, mountains, hills, trees and the road, each moving at its own speed
  drawRide(g, time) {
    const V = View, W = V.w, H = V.h, z = V.zoom, t = this.ride, road = Math.round(H * .74), s = t * 66, wrap = (v, m) => (v % m + m) % m; g.setTransform(z, 0, 0, z, 0, 0); g.imageSmoothingEnabled = false;
    const dawn = clamp(t / 26, 0, 1), sky = ['#2c2a5c', '#46397a', '#75508f', '#a96a94', '#d98a8c', '#f2b284', '#fbd99a'], n = sky.length, day = ['#5b7fb8', '#7fa3cc', '#a6c0d6', '#cfd3d4', '#f0d9c0', '#f9d9a4', '#ffe9b4'], top = sky.map((c, i) => hexMix(c, day[i], dawn * .7));
    for (let y = 0; y < road; y += 2) { const u = clamp(y / (road * .86), 0, 1) * (n - 1), i = Math.min(n - 2, Math.floor(u)); g.fillStyle = hexMix(top[i], top[i + 1], u - i); g.fillRect(0, y, W, 2); }   // one smooth sweep from night blue down to the warm edge, two pixels a step
    for (let i = 0; i < 40; i++) { const a = (1 - dawn) * (.4 + .6 * Math.abs(Math.sin(time * 1.3 + i))) * (hash2(i, 5, 60) + .2); g.fillStyle = `rgba(255,251,230,${clamp(a, 0, 1)})`; g.fillRect(Math.floor(hash2(i, 1, 60) * W), Math.floor(hash2(i, 2, 60) * road * .4), 1, 1); }
    const sx = Math.round(W * .7), sy = Math.round(road * (.86 - dawn * .3)); for (const [r, c] of [[34, 'rgba(255,214,140,.16)'], [24, 'rgba(255,220,150,.24)'], [13, '#fff0b8']]) { g.fillStyle = c; for (let y = -r; y <= r; y++) { const w = Math.round(Math.sqrt(r * r - y * y)); g.fillRect(sx - w, sy + y, w * 2, 1); } }
    for (let i = 0; i < 6; i++) { const w = 40 + hash2(i, 3, 61) * 50, x = wrap(hash2(i, 1, 61) * 900 - s * .04, W + 120) - 100, y = Math.round(road * (.1 + hash2(i, 2, 61) * .34)); g.fillStyle = 'rgba(255,226,206,.45)'; g.fillRect(Math.round(x), y, w, 3); g.fillRect(Math.round(x) + 9, y - 3, w * .55, 3); g.fillStyle = 'rgba(190,130,160,.35)'; g.fillRect(Math.round(x) + 4, y + 3, w - 12, 2); }
    const ridge = (k, base, high, step, c, lit, seed) => { const o = s * k; for (let x = 0; x < W; x++) { const u = Math.floor(x + o), h = Math.round((noise2(u / step, 3, seed) * .72 + noise2(u / step * 2.7, 9, seed) * .28) * high), y = base - h; g.fillStyle = c; g.fillRect(x, y, 1, road - y); if (lit) { g.fillStyle = lit; g.fillRect(x, y, 1, noise2((u + 1) / step, 3, seed) < noise2(u / step, 3, seed) ? 3 : 1); } } };
    ridge(.05, Math.round(road * .94), road * .62, 46, '#6a5a8c', '#c99aa6', 4); ridge(.12, Math.round(road * .98), road * .42, 60, '#4c5480', '#8f86a8', 5); ridge(.26, road, road * .3, 74, '#355a62', '#5b8a72', 6);
    for (const [k, gap, seed, foot, size] of [[.55, 23, 7, -3, .72], [1, 41, 8, 4, 1]]) for (let i = Math.floor(s * k / gap) - 2; i * gap - s * k < W + 50; i++) { const q = hash2(i, 1, seed); if (q < .24) continue; const a = q < .75 ? Art.pine[0][i & 1] : Art.tree[0][(i & 1) + (q > .9 ? 1 : 0)], x = Math.round(i * gap - s * k + q * 14), y = road + foot, w = Math.round(a.width * size), h = Math.round(a.height * size); if (size < 1) g.globalAlpha = .82; g.drawImage(a, 0, 0, a.width, a.height, x - (w >> 1), y - h + 4, w, h); g.globalAlpha = 1; }
    g.fillStyle = '#4f8a4a'; g.fillRect(0, road, W, H - road); g.fillStyle = '#3b7244'; g.fillRect(0, road, W, 2); g.fillStyle = '#cbbfa8'; g.fillRect(0, road + 9, W, 2); g.fillStyle = '#4d4b5e'; g.fillRect(0, road + 11, W, 25); g.fillStyle = '#3a3848'; g.fillRect(0, road + 35, W, 2); g.fillStyle = '#e6e3d8'; for (let x = -wrap(s, 30); x < W; x += 30) g.fillRect(Math.round(x), road + 21, 14, 1);
    for (let i = Math.floor(s / 96) - 1; i * 96 - s < W; i++) { const x = Math.round(i * 96 - s); g.fillStyle = INK; g.fillRect(x - 1, road - 5, 4, 13); g.fillStyle = '#f0ece0'; g.fillRect(x, road - 4, 2, 11); g.fillStyle = '#cc4a3a'; g.fillRect(x, road - 2, 2, 2); }
    { const a0 = Math.round(road * .3), a1 = Math.round(road * .62); for (let y = a0; y < a1; y++) { g.fillStyle = `rgba(52,34,104,${.42 * (1 - dawn) * (y - a0) / (a1 - a0)})`; g.fillRect(0, y, W, 1); } g.fillStyle = `rgba(52,34,104,${.42 * (1 - dawn)})`; g.fillRect(0, a1, W, H); }   // the night shade fades in, no hard edge // still half dark down here
    // the bus, with you at the second window
    const bx = Math.round(W * .5 + Math.sin(t * .4) * 5), by = road + 31, bump = Math.sin(t * 9) > .72 ? 1 : 0; g.fillStyle = 'rgba(20,16,40,.4)'; g.fillRect(bx - 43, by - 2, 86, 5); g.save(); g.translate(bx, by - bump); g.scale(-1, 1); g.drawImage(Art.bus[Math.floor(s / 5) % 2], -45, -50);
    g.fillStyle = 'rgba(255,226,150,.42)'; for (const x of [22, 36, 50, 64]) g.fillRect(-45 + x + 2, -50 + 12, 10, 10); g.restore();
    { const a = personArt(P.wear, P.look).right[t % 4 < .14 ? STAND + 2 : STAND], x = bx - 5, y = by - 50 + 12 - bump; g.save(); g.beginPath(); g.rect(x, y, 10, 10); g.clip(); g.drawImage(a, x - 6, y - 4); g.restore(); }
    { const q = g.createLinearGradient(bx + 42, 0, bx + 130, 0); q.addColorStop(0, `rgba(255,240,170,${.5 * (1 - dawn * .7)})`); q.addColorStop(1, 'rgba(255,240,170,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(bx + 42, by - 20); g.lineTo(bx + 130, by - 26); g.lineTo(bx + 130, by + 4); g.lineTo(bx + 42, by - 15); g.fill(); }
    for (let i = 0; i < 5; i++) { const u = (t * 1.6 + i / 5) % 1; g.fillStyle = `rgba(214,206,220,${.45 * (1 - u)})`; g.fillRect(Math.round(bx - 46 - u * 26), Math.round(by - 7 - u * 5), 2 + u * 3, 2 + u * 3); }
    for (let i = Math.floor(s * 1.7 / 58) - 1; i * 58 - s * 1.7 < W + 20; i++) { const x = Math.round(i * 58 - s * 1.7 + hash2(i, 1, 63) * 30), a = hash2(i, 2, 63) > .5 ? Art.weed[0][i & 1] : Art.prop.bush[0]; g.drawImage(a, x, H - 14 - Math.round(hash2(i, 3, 63) * 8)); }
  },

  // ==== the first morning: the bus ride, the station, a look at the village, and home ====
  intro() {
    const T = TILE, me = P, stand = (x, y, dir) => { Object.assign(me, { x: x * T + 8, y: y * T + 12, dir }); delete me.to; }; this.skippable = true;
    const cut = (f, ...name) => [{ fade: 1 }, { run: () => { this.feels = []; f(); View.camera((this.cam || me).x, (this.cam || me).y, 0); if (name.length) this.place(...name); } }, { fade: 0 }];
    this.play([
      { card: 'Three days ago a letter came, in blue ink. So you packed one suitcase, and took the bus that only runs on Tuesdays.', for: 4.2 },
      { run: () => { this.ride = .01; this.place('Over the pass', 'Tuesday, before sunrise'); Snd.play('night'); } }, { fade: 0 }, { wait: 3.2 }, { page: LETTER.map(t => t.replace(/^"|"$/g, '')) }, { wait: 1.6 },
      // ---- the station ----
      ...cut(() => { this.ride = 0; this.hide = true; this.cam = { x: 116 * T, y: 11 * T }; this.bus = { d: 0, v: 90, to: 0 }; this.dawn = 1; this.put('gus', 124.4, 19, 'right'); this.goose = 1; }, 'Hollow Valley Station', 'The end of the line, 6 in the morning'),
      { bus: Bus.stop, go: 1 }, { pan: [124, 16.6, 4.4] }, { bus: Bus.stop }, { feel: ['gus', '!'] }, { wait: .7 },
      { run: () => { Snd.play('door'); stand(128.4, 17.6, 'down'); this.hide = false; this.bag = 1; } }, { walk: { you: [127.6, 19, 'down'] } }, { wait: .5 }, { run: () => { me.dir = 'left'; } }, { feel: ['you', 'dots'] }, { wait: 1.1 },
      { walk: { gus: [125.4, 19, 'right'] } }, { say: ['gus', 'happy', `There you are! I said to Marjorie, that will be the one. Nobody else ever gets off here.`] },
      { bus: Bus.end, go: 1 }, { say: ['gus', 'calm', `I'm Gus. I do the post, and I keep the lodge. And this, this is Marjorie.`] },
      // Marjorie comes to have a look at you
      { run: () => { this.gooseTo = { x: me.x - 14, y: me.y + 3, face: 1 }; } }, { wait: 1.7 }, { run: () => Goose.honk(Goose.c) }, { feel: ['goose', '!'] }, { wait: .9 },
      { say: ['gus', 'happy', `She's a goose. She does the complaining. Hold still, love. She's deciding whether you're allowed in the valley.`] },
      { ask: [['Hello, Marjorie.', 'gus', 'happy', 'Ooh, that was her nice honk! You should have heard the one she gave the man from Greywater.'], ['Hold very still.', 'gus', 'happy', 'Good instinct. She respects a person who knows their place. Her place is in front.']] },
      { run: () => Goose.honk(Goose.c) }, { feel: ['goose', 'heart'] }, { wait: .7 }, { run: () => { this.gooseTo = null; } }, { wait: 1 },
      { say: ['gus', 'happy', `And you are ${me.name}! Wren's own grandchild. She talked about you so much that I feel I ought to have sent you birthday cards.`] },
      { ask: [['Lead the way, Gus.', 'gus', 'happy', 'Right you are! Mind the goose, she cuts corners.'], ['Did you know my grandmother well?', 'gus', 'sad', 'Thirty years of blue envelopes. I still look for them in the bag, of a morning. ...Come on, love. This way.']] },
      { walk: { gus: [116, 19, 'left'], you: [118.2, 19, 'left'] }, go: 1 }, { wait: 1.5 },
      // ---- through the village ----
      ...cut(() => { this.bus = null; this.cam = null; this.dawn = .55; this.put('gus', 88, 19, 'left'); stand(90.2, 19, 'left'); }, 'Hollow Village', 'Still asleep'),
      { walk: { gus: [76.4, 17.6, 'up'], you: [78.6, 17.9, 'left'] }, go: 1 }, { wait: .6 }, { say: ['gus', 'calm', 'This is all of it. There are seventeen of us now. It used to be a lot more, before the hall went dark.'] }, { join: 1 },
      { run: () => { me.dir = 'up'; } }, { pan: [74.5, 10.5, 1.8] }, { feel: ['you', '?'] }, { say: ['gus', 'sad', 'That\'s the one, up there, with the boards. Your grandmother kept the light in it. I\'ll let Hazel tell you. She does it better, and she would never forgive me.'] },
      // ---- home ----
      ...cut(() => { this.cam = null; this.dawn = .2; this.put('gus', 33, 19, 'left'); stand(35.2, 19, 'left'); this.put('hazel', 22, 10, 'down'); this.put('finn', 25, 10, 'left'); }, 'Hollow Farm', 'Home'),
      { walk: { gus: [23, 19, 'up'], you: [24, 19, 'up'] } }, { walk: { gus: [22, 12, 'up'], you: [24, 12, 'up'] } }, { feel: ['finn', '!'] },
      { say: ['finn', 'happy', 'You are HERE! I fixed the roof! Most of it! Don\'t lean on anything on the left side!'] }, { run: () => { this.bag = { x: 25 * T + 4, y: 12 * T + 12 }; } }, { say: ['hazel', 'calm', 'Hush, Finn. Let them look at it first.'] }, { feel: ['you', 'heart'] }, { wait: 1.2 },
      { say: ['hazel', 'happy', 'Welcome home. I am Hazel. Your grandmother and I sat on that step for forty years, and disagreed about everything.'] },
      { say: ['hazel', 'calm', 'It has all grown wild. She would say that it\'s only resting. There are tools in your bag, and ten turnip seeds. It\'s how she started.'] },
      { ask: [['It\'s perfect.', 'hazel', 'happy', 'It\'s a ruin, dear. But I like the way you said that.'], ['What was she keeping, in the village hall?', 'hazel', 'surprised', '...So she did write to you about that. Come and find me at the board in the square. Not today. Today you plant something.']] },
      { say: ['finn', 'calm', 'So: the hoe goes in the ground, the seeds go in the hole, and the water goes on top. I\'ve done it wrong in every other order.'] },
      { say: ['gus', 'happy', 'Elara sells more seeds at her stall by the road, from eight. And if you need anything, just shout. Marjorie will hear. Marjorie hears everything.'] },
      { run: () => { me.dir = 'down'; } }, { walk: { gus: [23, 18, 'down'], hazel: [22, 17, 'down'], finn: [25.2, 17, 'down'] }, go: 1 }, { wait: 2 }, { fade: 1 }, { run: () => { this.cast = {}; } }
    ], () => { me.x = PLACE.start.x * T + 16; me.y = PLACE.start.y * T + 10; me.dir = 'down'; delete me.to; this.goose = 0; this.skippable = false; Snd.play('morning'); UI.toast('Welcome to Harvest Hollow', 'good'); });
    this.hide = true; this.black = this.blackTo = 1; $('#cutfade').style.opacity = 1;
  },
  // ==== a part of the story, told where you stand ====
  tale() { const n = S.story, p = storyPart(); if (!p || !storyReady(p)) return; this.skippable = false; this.play([...p.lines.map(l => ({ say: l })), { ask: p.ask, then: a => run('tale', n, a) }]); },
  // ==== the last lantern ====
  finale() {
    const T = TILE, h = PLACE.hall, dx = h.door[0], spots = [[-3, 2], [-2, 3], [-1, 4], [1, 4], [2, 3], [3, 2], [4, 3], [-4, 3], [-3, 4], [3, 4], [-2, 5], [0, 5.4], [2, 5], [4, 5], [-4, 5], [5, 4], [1, 6], [-5, 3], [-5, 4.4], [5, 5.4], [-1, 5.6]], me = P, back = { x: P.x, y: P.y, dir: P.dir }; this.skippable = false;
    const ids = ['hazel', 'agnes', 'silas', 'theo', 'mira', 'rowan', 'finn', 'clara', 'luna', 'jasper', 'vesper', 'kai', 'poppy', 'noor', 'ash', 'gus', 'cassian', 'elara', 'bram', 'nia', 'imani'];
    this.play([
      { fade: 1 }, { run: () => { this.crowd = true; this.dim = true; this.hour = 1215; this.goose = 1; ids.forEach((id, i) => { const [a, b] = spots[i]; this.put(id, dx + a, 12 + b, 'up'); }); me.x = dx * T + 8; me.y = 18 * T; me.dir = 'up'; View.camera(me.x, 14 * T, 0); this.cam = { x: (h.x + 3.5) * T, y: 14.4 * T }; Snd.play('bell'); } }, { card: 'That evening, everybody came.', for: 2.8 }, { fade: 0 }, { walk: { you: [dx, 13, 'up'] } }, { wait: .6 },
      { say: ['agnes', 'calm', 'Go on, love. We\'ve got you.'] }, { say: ['silas', 'sad', 'Let the old girl shine.'] }, { say: ['elara', 'happy', 'I closed the stall early. I haven\'t done that in eighteen years.'] }, { say: ['ash', 'calm', 'Slowly. It knows the way.'] }, { wait: .8 },
      { run: () => { this.dim = false; this.sky = .01; Snd.play('lantern'); } }, { wait: 2.6 }, { say: ['theo', 'surprised', '...You can see it on the river. All the way down. Mum, look. You can see it from the river.'] }, { say: ['agnes', 'happy', 'I see it, my boy. I see it.'] },
      { run: () => { Snd.play('piano'); } }, { say: ['vesper', 'happy', '"Leave a light on, leave a light. Someone\'s walking home tonight..." Jasper, that\'s your note, darling.'] }, { say: ['jasper', 'happy', '...LA!'] }, { wait: .8 },
      { run: () => { Snd.play('bell'); } }, { say: ['bram', 'calm', 'Eight o\'clock. She strikes again. I had forgotten what that sounds like from down here.'] }, { say: ['thorne', 'surprised', 'So it burns.'] }, { say: ['hazel', 'calm', 'It does. You\'re welcome to stand by it. It\'s for whoever may be lost. It says so in the charter.'] }, { say: ['thorne', 'sad', '...My grandmother had one like it, in her window. I had forgotten. I will tell them that the valley is occupied. Good night, farmer.'] },
      { say: ['cassian', 'happy', 'I believe that was a surveyor being told, very politely, that he is out of a job. May I stay?'] }, { say: ['poppy', 'happy', 'There are seventeen hooks and there are TWENTY-TWO of us! Finn! We need more hooks!'] }, { say: ['finn', 'happy', 'I ALREADY MADE THEM! One has the farmer\'s name on it! I made that one the FIRST DAY!'] },
      { say: ['rowan', 'calm', 'There was a paper inside the frame. Folded small. It\'s for you.'] }, { wait: .5 },
      { say: ['wren', 'happy', '"If you\'re reading this one, then you have lit it. I knew you would. You never could leave a dark room alone."'] }, { say: ['wren', 'calm', '"A light isn\'t a thing that you keep, my dear. It\'s a thing that you pass on. I only ever forgot that part."'] }, { say: ['wren', 'happy', '"Now go and eat something. Not my bread. Love, always. Wren."'] },
      { wait: 1.4 }, { fade: 1 }, { card: 'The Last Lantern', for: 3 }, { card: 'The light in the hall never went out again. And far away, people looked up and saw it.', for: 4 }, { run: () => { this.cast = {}; this.crowd = false; this.hour = 0; Object.assign(me, back); delete me.to; View.camera(me.x, me.y, 0); } }, { fade: 0 }
    ], () => { this.goose = 0; Object.assign(me, back); delete me.to; });
  },
  // ==== the supper at the long table, after the last part ====
  feast() {
    const T = TILE, me = P, back = { x: P.x, y: P.y, dir: P.dir }; this.skippable = false;
    const above = ['jasper', 'vesper', 'agnes', 'silas', 'clara'], below = ['mira', 'finn', 'nia', 'kai', 'hazel', 'bram', 'noor', 'theo', 'lavinia', 'cassian'], behind = ['imani', 'poppy', 'ash', 'luna', 'gus', 'rowan', 'tobin', 'idris', 'elara'];
    this.play([
      { fade: 1 }, { run: () => { this.crowd = true; this.hour = 1200; this.goose = 1; this.table = 1; above.forEach((id, i) => this.put(id, 72.1 + i * 1.02, 15.9, 'down')); below.forEach((id, i) => this.put(id, 69.6 + i * 1.1 + (i > 4 ? 1.2 : 0), 18, 'up')); behind.forEach((id, i) => this.put(id, 69.9 + i * 1.18, 19.3, 'up')); me.x = 75 * T; me.y = 21 * T; me.dir = 'up'; View.camera(me.x, 17 * T, 0); this.cam = { x: 75 * T, y: 16.6 * T }; Snd.play('bell'); } },
      { card: 'That evening, the table was laid for thirty.', for: 3 }, { fade: 0 }, { walk: { you: [74.75, 18, 'up'] } }, { wait: .6 },
      { say: ['idris', 'happy', 'Nobody speaks before they have tasted! ...Now speak! No, taste again!'] }, { say: ['silas', 'happy', 'I have eaten in eleven harbours, lad, and I tell you: pass the bread.'] }, { say: ['kai', 'happy', 'There\'s my name! K, A, I! I wrote that! That is ME!'] }, { say: ['nia', 'happy', 'Don\'t cry on the table, you big baby, it isn\'t varnished yet. ...I\'m not crying. It\'s dust.'] },
      { say: ['lavinia', 'calm', 'Cassian. There are elbows on this table. There is a goose on this table.'] }, { say: ['cassian', 'calm', 'Yes, mother.'] }, { say: ['lavinia', 'happy', 'It is the best table that I ever sat at. Give the goose a chair.'] },
      { say: ['rowan', 'calm', 'I want to say something.'] }, { say: ['tobin', 'surprised', 'He wants to SAY something! Everybody! Shh!'] }, { say: ['rowan', 'happy', '...Good soup.'] }, { wait: .5 },
      { say: ['imani', 'happy', 'Clara, you\'re laughing with your mouth full. I\'m going to write to Mother about it. She\'ll be so happy.'] }, { say: ['clara', 'happy', 'Write that I had three helpings.'] },
      { run: () => { Snd.play('bell'); } }, { say: ['bram', 'calm', 'Nine o\'clock. It went slowly after all.'] },
      { say: ['hazel', 'calm', 'I\'ve brought the book. I meant to read out the new names. But I can\'t, my glasses are all wet. You do it, farmer.'] }, { say: ['hazel', 'happy', 'And there\'s a line left at the bottom, where I used to write only the date. Today I should like to put: "Everybody came."'] },
      { run: () => { this.sky = .01; Snd.play('lantern'); } }, { wait: 1.6 }, { say: ['agnes', 'happy', 'She would have been so proud of you, love. And she would have brought that terrible bread.'] }, { say: ['ash', 'surprised', '...Somebody is coming down the road. With a lantern. I do not know them.'] }, { say: ['gus', 'happy', 'Then move up, everybody. We have five chairs.'] },
      { wait: 1.6 }, { fade: 1 }, { card: 'The Long Table', for: 3 }, { card: 'There\'s always one more place. And there\'s still a farm to run.', for: 4 }, { run: () => { this.cast = {}; this.crowd = false; this.table = 0; this.hour = 0; Object.assign(me, back); delete me.to; View.camera(me.x, me.y, 0); } }, { fade: 0 }
    ], () => { this.goose = 0; this.table = 0; Object.assign(me, back); delete me.to; });
  }
};
Hook.cut = name => { Co.tell('cut', name); Cut.next = name; };
