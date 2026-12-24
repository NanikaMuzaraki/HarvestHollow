// Marjorie, Gus's goose. She trails behind him with a waddle, catches up when she falls behind, and when he stands still she pecks,
// looks about and now and then honks. One Marjorie for the village (Goose.w) and one for the cutscenes (Goose.c); a cutscene can send hers somewhere (spot).
const gooseArt = f => paint(20, 20, p => {
  const W = RAMP.white, O = RAMP.orange[2];
  p.blob(8, 12.5, 7, 4.4, W).rect(1, 10, 2, 2, W[3]).rect(4, 12, 7, 1, W[1]);                                  // body, tail, wing line
  if (f === 3) p.rect(13, 9, 3, 6, W[3]).blob(16, 15, 2.5, 2.2, W).rect(18, 15, 2, 2, O).px(16, 14, INK);         // pecking: head down at the ground
  else if (f === 4) p.rect(12, 3, 3, 9, W[3]).blob(13.5, 3, 2.6, 2.4, W).rect(16, 2, 3, 1, O).rect(16, 4, 2, 1, O).px(14, 2, INK);   // honking: neck up, beak open
  else p.rect(12, 4, 3, 8, W[3]).blob(13.5, 4.5, 2.6, 2.4, W).rect(16, 4, 2, 2, O).px(14, 4, INK);
  if (f === 1) p.rect(5, 16, 1, 2, O).rect(11, 16, 1, 3, O).rect(12, 18, 1, 1, O);                               // legs: one step,
  else if (f === 2) p.rect(7, 16, 1, 3, O).rect(9, 16, 1, 2, O).rect(6, 18, 1, 1, O);                            // the other step,
  else p.rect(6, 16, 1, 3, O).rect(10, 16, 1, 3, O).rect(11, 18, 1, 1, O).rect(7, 18, 1, 1, O);                  // standing
});
const Goose = {
  w: null, c: null,
  make() { return { x: 0, y: 0, face: 1, walk: false, step: 0, act: '', actT: 0, next: 2, on: false, last: 0, loud: false }; },
  init() { Art.goose = [0, 1, 2, 3, 4].map(gooseArt); SOUNDS.honk = T => { T(470, 0, .11, .13, 'sawtooth', 390); T(420, .13, .17, .13, 'sawtooth', 300); }; this.w = this.make(); this.c = Object.assign(this.make(), { loud: true }); },
  // where she likes to be: a step behind whoever she follows ({ x, y, dir, walk })
  behind(a) { const o = { left: [16, 2], right: [-16, 2], up: [12, 8], down: [12, -6] }[a.dir] || [14, 1]; return { x: a.x + o[0], y: a.y + o[1] }; },
  honk(m) { m.act = 'honk'; m.actT = .6; m.next = 3 + Math.random() * 3; if (m.loud) Snd.play('honk'); },
  follow(m, a, time, spot) {
    const dt = clamp(time - m.last, 0, .1); m.last = time;
    const t = spot || this.behind(a); if (!m.on) { m.x = t.x; m.y = t.y; m.on = true; }
    const dx = t.x - m.x, dy = t.y - m.y, d = Math.hypot(dx, dy);
    if (d > 140) { m.x = t.x; m.y = t.y; return; }                                                          // left far behind: she takes a short cut
    if (d > 2) {
      const k = Math.min(1, Math.min(84, 24 + d * 3) * dt / d); m.x += dx * k; m.y += dy * k;                   // the further behind, the faster she hurries
      m.walk = true; m.step += dt * (7 + d * .06); if (Math.abs(dx) > 1) m.face = dx > 0 ? 1 : -1; m.act = ''; return;
    }
    m.walk = false; if (spot && spot.face) m.face = spot.face;
    if (m.act) { m.actT -= dt; if (m.actT <= 0) m.act = ''; return; }
    m.next -= dt; if (m.next > 0) return;
    const r = Math.random(); if (r < .14) return this.honk(m);
    if (r < .4 && !spot) { m.act = 'look'; m.actT = 1; m.face = -m.face; } else { m.act = 'peck'; m.actT = 1.2; }
    m.next = 2.5 + Math.random() * 4;
  },
  draw(m, g, put, time) {
    if (!m.on) return; const f = m.walk ? 1 + Math.floor(m.step) % 2 : m.act === 'honk' ? 4 : m.act === 'peck' && Math.floor(time * 5) % 2 ? 3 : 0;
    put(m.y, () => {
      g.fillStyle = 'rgba(30,24,50,.24)'; g.fillRect(Math.round(m.x) - 6, Math.round(m.y) - 1, 12, 2);
      g.save(); g.translate(View.snap(m.x), View.snap(m.y - (m.walk ? Math.abs(Math.sin(m.step * Math.PI)) : 0))); if (m.face < 0) g.scale(-1, 1);
      if (m.walk) g.rotate(Math.sin(m.step * Math.PI) * .12);                                                    // the waddle
      g.drawImage(Art.goose[f], -10, -19); g.restore();
    });
  }
};
