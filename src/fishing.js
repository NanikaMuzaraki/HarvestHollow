// Fishing, on your own screen: cast, wait for a bite, then stop a marker that runs along the line in its bright part, three times.
// Two misses and the fish gets away. Only the result goes to the farm, as the command "fish" (src/net/commands.js).
const Fish = {
  on: false, phase: '', t: 0, x: 0, y: 0, fish: '', pos: 0, dir: 1, zone: [0, 0], hits: 0, miss: 0, centred: 0, wait: 0, flash: '',
  busy() { return this.on && this.phase !== 'done'; },
  // The first water within three tiles the way you face
  spot() { const t = Me.tile(), d = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[P.dir]; for (let i = 1; i <= 3; i++) { const x = t.x + d[0] * i, y = t.y + d[1] * i; if (isWater(x, y)) return { x, y }; if (solidAt(x, y)) return null; } return null; },
  cast() {
    if (P.energy <= 0) { UI.toast('You are too tired to fish', 'bad'); return Snd.play('no'); }
    const w = this.spot(); if (!w) { UI.toast('Face the water to cast'); return Snd.play('no'); }
    Object.assign(this, { on: true, phase: 'cast', t: 0, x: w.x, y: w.y, fish: '', hits: 0, miss: 0, centred: 0, flash: '' }); Snd.play('cast');
  },
  stop(id = '', q = 0) { run('fish', this.x, this.y, id, q); this.phase = 'done'; this.t = 0; },
  press() {
    if (this.phase === 'wait') { this.flash = 'Too soon'; Snd.play('no'); return this.stop(); }
    if (this.phase === 'bite') { const f = FISH[this.fish], w = f.zone + fishLevel() * 1.5; this.phase = 'reel'; this.speed = f.speed; this.width = w; this.pos = 0; this.dir = 1; this.place(); Snd.play('click'); return; }
    if (this.phase !== 'reel') return;
    const [a, b] = this.zone, inside = this.pos >= a && this.pos <= b;
    if (inside) { this.hits++; if (Math.abs(this.pos - (a + b) / 2) < (b - a) / 4) this.centred++; Snd.play('plop'); this.place(); }
    else { this.miss++; Snd.play('no'); }
    if (this.hits >= 3) { this.flash = ITEMS[this.fish].name; this.stop(this.fish, (this.miss ? 0 : 1) + (this.centred >= 3 ? 1 : 0)); }
    else if (this.miss >= 2) { this.flash = 'It got away'; this.stop(); }
  },
  place() { const w = this.width; let a; do a = 4 + Math.random() * (92 - w); while (Math.abs(a + w / 2 - this.pos) < 18); this.zone = [a, a + w]; this.speed *= 1.08; },
  cancel() { if (this.on && this.phase !== 'done') { this.flash = ''; this.stop(); } this.on = false; },
  update(dt) {
    if (!this.on) return; if (UI.panel || Me.inBed()) return this.cancel();
    this.t += dt;
    if (this.phase === 'cast' && this.t > .45) { this.phase = 'wait'; this.t = 0; this.wait = 1.2 + Math.random() * 3.6 - fishLevel() * .12; Snd.play('plop'); FX.make('drop', this.x, this.y); }
    else if (this.phase === 'wait' && this.t > this.wait) { this.phase = 'bite'; this.t = 0; this.fish = rollFish(this.x, this.y); Snd.play('bite'); }
    else if (this.phase === 'bite' && this.t > 1.1) { this.flash = 'It got away'; this.stop(); }
    else if (this.phase === 'reel') { this.pos += this.dir * this.speed * dt; if (this.pos > 100) { this.pos = 100; this.dir = -1; } if (this.pos < 0) { this.pos = 0; this.dir = 1; } }
    else if (this.phase === 'done' && this.t > .9) this.on = false;
  },
  // The line, the float, and over your head the "!" or the bar. Drawn in the scene, after the sky
  draw(g, time) {
    if (!this.on) return; const d = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[P.dir], gx = P.x + d[0] * 5 + (d[1] ? 5 : 0), gy = P.y - 13, bend = this.phase === 'reel' || this.phase === 'bite' ? Math.sin(time * 14) * 1.5 : 0;
    const hx = gx + d[0] * 12 + (d[1] ? 3 : 0), hy = gy - 12 + d[1] * 4 + bend, bx = this.x * TILE + 8, by = this.y * TILE + 9;
    const u = this.phase === 'cast' ? ease(this.t / .45) : 1, fx = lerp(hx, bx, u), fy = lerp(hy, by, u) - Math.sin(u * Math.PI) * 18 + (this.phase === 'wait' ? Math.sin(time * 3) * .6 : this.phase === 'bite' ? 1.5 + Math.sin(time * 30) : 0);
    g.strokeStyle = 'rgba(255,251,230,.8)'; g.lineWidth = .5; g.beginPath(); g.moveTo(hx, hy); g.quadraticCurveTo((hx + fx) / 2, Math.max(hy, fy) + 6, fx, fy); g.stroke();
    g.strokeStyle = '#5a3730'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(gx, gy); g.lineTo(hx, hy); g.stroke(); g.strokeStyle = '#b57d4b'; g.lineWidth = .7; g.beginPath(); g.moveTo(gx, gy - .4); g.lineTo(hx, hy - .4); g.stroke(); if (this.phase !== 'done') { g.fillStyle = '#cc4a3a'; g.fillRect(View.snap(fx - 1.5), View.snap(fy - 2), 3, 2); g.fillStyle = '#fffbe6'; g.fillRect(View.snap(fx - 1.5), View.snap(fy), 3, 1); }
    const X = View.snap(P.x), Y = View.snap(P.y - 40);
    if (this.phase === 'bite') { g.fillStyle = INK; g.fillRect(X - 4, Y - 10, 9, 14); g.fillStyle = '#f7da7d'; g.fillRect(X - 3, Y - 9, 7, 12); g.fillStyle = INK; g.fillRect(X - 1, Y - 7, 3, 6); g.fillRect(X - 1, Y, 3, 2); }
    if (this.phase === 'reel') {
      const W = 60, L = X - W / 2; g.fillStyle = INK; g.fillRect(L - 2, Y - 2, W + 4, 10); g.fillStyle = '#3a3646'; g.fillRect(L - 1, Y - 1, W + 2, 8);
      g.fillStyle = '#5cb3a4'; g.fillRect(L + this.zone[0] / 100 * W, Y - 1, (this.zone[1] - this.zone[0]) / 100 * W, 8); g.fillStyle = '#9adbbf'; g.fillRect(L + (this.zone[0] + (this.zone[1] - this.zone[0]) / 4) / 100 * W, Y + 1, (this.zone[1] - this.zone[0]) / 200 * W, 4);
      g.fillStyle = '#fffbe6'; g.fillRect(View.snap(L + this.pos / 100 * W - 1), Y - 3, 2, 12);
      for (let i = 0; i < 3; i++) { g.fillStyle = INK; g.fillRect(X - 9 + i * 7, Y + 10, 5, 5); g.fillStyle = i < this.hits ? '#f7da7d' : '#3a3646'; g.fillRect(X - 8 + i * 7, Y + 11, 3, 3); }
      for (let i = 0; i < this.miss; i++) { g.fillStyle = '#cc4a3a'; g.fillRect(L + W + 4, Y + i * 4, 3, 3); }
    }
    if (this.phase === 'done' && this.flash) { g.font = '8px "Pixelify Sans", monospace'; g.textAlign = 'center'; g.globalAlpha = 1 - clamp(this.t - .5, 0, .4) / .4; g.fillStyle = INK; g.fillText(this.flash, X + .5, Y - 4 - this.t * 6 + .5); g.fillStyle = '#fffbe6'; g.fillText(this.flash, X, Y - 4 - this.t * 6); g.globalAlpha = 1; g.textAlign = 'start'; }
  }
};
