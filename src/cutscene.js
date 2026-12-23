// Cutscenes: the bus on the first morning, the talks of the story, and the last lantern. While one plays nobody can walk, and alone the clock stands still.
// A scene is a list of steps, done in order:
//   { say: [who, mood, text] }   { ask: [[what you say, who, mood, answer], ...], then: i => ... }   { name: 1 } asks for your name
//   { walk: { who: [x, y, dir] }, go: 1 } tiles; with go the next step starts at once   { join: 1 } waits until everybody has arrived
//   { wait: seconds }   { card: text } words on black   { fade: 0 or 1 }   { run: f }
// Actors are drawn from Cut.cast; 'you' is the farmer of this screen.
const CUT_SPEED = 76, BUS_Y = 19 * 16 + 10;                     // BUS_Y: where the wheels of the bus stand
const Cut = {
  on: false, steps: [], i: 0, cur: null, cast: {}, bus: null, cam: null, black: 0, blackTo: 0, hide: false, crowd: false, dim: false, sky: 0, next: '', t: 0, shown: 0, text: '', then: null,
  play(steps, over) { Object.assign(this, { on: true, steps, i: 0, cur: null, cast: {}, bus: null, cam: null, hide: false, crowd: false, dim: false, sky: 0, over }); In.keys.clear(); In.down = false; UI.close(); document.body.classList.add('cutscene'); $('#cut').hidden = false; this.box(''); },
  stop() { if (!this.on) return; const f = this.over; Object.assign(this, { on: false, steps: [], cur: null, cast: {}, bus: null, cam: null, hide: false, crowd: false, dim: false, black: 0, blackTo: 0, over: null, goose: 0, table: 0, skippable: false, hour: 0 }); if (P) delete P.to; document.body.classList.remove('cutscene'); $('#cut').hidden = true; $('#cut').innerHTML = ''; $('#cutfade').style.opacity = 0; In.keys.clear(); if (f) f(); View.camera(P.x, P.y, 0); UI.dirty = true; },
  who(id) { return id === 'you' ? P : this.cast[id]; },
  put(id, x, y, dir) { this.cast[id] = { x: x * TILE + 8, y: y * TILE + 12, dir, walk: false, step: 0 }; },
  // ---- the box with words ----
  face(id, mood) { return id === 'you' ? `<figure class="frame"><img src="${youURL(cleanWear(P.wear, P.look), mood)}" alt=""><figcaption>${esc(P.name)}</figcaption></figure>` : portrait(id, mood, (VILLAGERS[id] || OTHERS[id]).name); },
  box(html) { $('#cut').innerHTML = (html ? `<div class="talk">${html}</div>` : '') + (this.skippable ? `<button class="skip" data-cut="skip">Skip <kbd>Esc</kbd></button>` : ''); },
  say(id, mood, text) { this.text = text; this.shown = 0; this.box(`${this.face(id, mood)}<div class="bubble" data-cut="next"><p class="words"><span></span><i></i></p><p class="go">${Pad.key('a', 'E')} go on</p></div>`); },
  type(dt) { if (this.shown >= this.text.length) return; const was = Math.floor(this.shown); this.shown = Math.min(this.text.length, this.shown + dt * 48); const n = Math.floor(this.shown), s = $('#cut .words span'); if (n !== was && s) { s.textContent = this.text.slice(0, n); $('#cut .words i').textContent = this.text.slice(n); if (n % 4 === 0) Snd.play('talk'); } if (this.shown >= this.text.length) { const b = $('#cut .bubble'); if (b) b.classList.add('done'); } },
  // E, Space, Enter, a click or the A button
  press() {
    const c = this.cur; if (!this.on || !c || !(c.say || c.reply)) return; if (this.shown < this.text.length) { this.shown = this.text.length - .01; return; } Snd.play('click'); this.done();
  },
  pick(i) { const c = this.cur, a = c && c.ask && !c.reply && c.ask[i]; if (!a) return; Snd.play('click'); if (c.then) c.then(i); c.reply = a; if (a[1]) this.say(a[1], a[2], a[3]); else this.done(); },
  key(e) {
    if (!this.on) return false; if (e.code === 'Escape') { if (this.skippable) this.skip(); return true; } const c = this.cur;
    if (c && c.ask && !c.reply) { const l = [...document.querySelectorAll('#cut .answers button')], k = l.indexOf(document.activeElement); if (['ArrowDown', 'KeyS', 'ArrowRight', 'KeyD'].includes(e.code)) l[(k + 1) % l.length].focus(); else if (['ArrowUp', 'KeyW', 'ArrowLeft', 'KeyA'].includes(e.code)) l[(k + l.length - 1) % l.length].focus(); else if (['Enter', 'Space', 'KeyE'].includes(e.code) && !e.repeat) this.pick(Math.max(0, k)); return true; }
    if (['KeyE', 'Space', 'Enter'].includes(e.code) && !e.repeat) this.press(); return true;
  },
  pad(hit, dir) { const c = this.cur; if (c && c.ask && !c.reply) { const d = dir.down || dir.right ? 1 : dir.up || dir.left ? -1 : 0, l = [...document.querySelectorAll('#cut .answers button')]; if (d && d !== this.padDir) l[(l.indexOf(document.activeElement) + d + l.length) % l.length].focus(); this.padDir = d; if (hit('a') || hit('x')) this.pick(Math.max(0, l.indexOf(document.activeElement))); } else if (c && c.name) { if (hit('a') || hit('x')) this.named(); } else if (hit('a') || hit('x')) this.press(); if (hit('start') && this.skippable) this.skip(); },
  click(e) { const b = e.target.closest('[data-cut]'); if (!b) return; const d = b.dataset.cut; if (d === 'skip') this.skip(); else if (d === 'next') this.press(); else if (d === 'name') this.named(); else this.pick(+d); },
  named() { const f = $('#cutname'); if (!f) return; setFarmerName(f.value); this.done(); },
  skip() { this.stop(); },
  done() { this.cur = null; this.box(''); },
  // ---- running ----
  begin(s) {
    this.cur = s; this.t = 0;
    if (s.say) this.say(...s.say);
    if (s.ask) { this.box(`${this.face('you')}<div class="bubble"><div class="answers">${s.ask.map((a, i) => `<button class="btn" data-cut="${i}">${esc(a[0])}</button>`).join('')}</div></div>`); $('#cut .answers button').focus(); }
    if (s.name) { this.box(`${this.face('you')}<div class="bubble"><p class="words">What is your name?</p><div class="row"><input id="cutname" maxlength="14" value="${esc(P.name === 'Farmer' ? '' : P.name)}" placeholder="Farmer" aria-label="Your name" autocomplete="off"><button class="btn" data-cut="name">That is me</button></div></div>`); $('#cutname').focus(); }
    if (s.card) $('#cut').innerHTML = `<p class="card">${esc(s.card)}</p>` + (this.skippable ? `<button class="skip" data-cut="skip">Skip <kbd>Esc</kbd></button>` : '');
    if (s.walk) for (const id in s.walk) { const a = this.who(id); if (a) a.to = s.walk[id]; }
    if ('fade' in s) this.blackTo = s.fade; if (s.run) s.run();
  },
  moving() { return ['you', ...Object.keys(this.cast)].some(id => { const a = this.who(id); return a && a.to; }); },
  over_(s) { return s.say || s.name ? false : s.ask ? false : s.wait ? this.t >= s.wait : s.card ? this.t >= (s.for || 3.4) : s.join || (s.walk && !s.go) ? !this.moving() : 'fade' in s ? Math.abs(this.black - this.blackTo) < .02 : s.bus ? !this.bus || !this.bus.to : true; },
  update(dt) {
    if (!this.on) { if (this.next && !UI.panel) { const n = this.next; this.next = ''; if (!Mine.floor) this[n](); } return; }
    this.t += dt; this.black += clamp(this.blackTo - this.black, -dt * 1.6, dt * 1.6); $('#cutfade').style.opacity = this.black; if (this.sky) this.sky += dt;
    let you = false;
    for (const id of ['you', ...Object.keys(this.cast)]) {
      const a = this.who(id); if (!a || !a.to) { if (a && id !== 'you') a.walk = false; continue; }
      const [tx, ty, dir] = a.to, x = tx * TILE + 8, y = ty * TILE + 12, dx = x - a.x, dy = y - a.y, d = Math.hypot(dx, dy), v = CUT_SPEED * dt;
      if (d <= v) { a.x = x; a.y = y; if (dir) a.dir = dir; delete a.to; if (id !== 'you') a.walk = false; continue; }
      a.x += dx / d * v; a.y += dy / d * v; a.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up'; if (id === 'you') you = true; else { a.walk = true; a.step += dt * STRIDE; }
    }
    Me.walking = you; Me.step = you ? Me.step + dt * STRIDE : 0; Me.dx = Me.dy = 0; Me.swing = 0;
    const b = this.bus; if (b && b.to !== undefined && b.to !== null) { const d = b.to - b.x, v = clamp(Math.abs(d) * 1.4, 14, 150) * dt; if (Math.abs(d) <= v) { b.x = b.to; b.to = null; } else { b.x += Math.sign(d) * v; b.roll += v; if (Math.floor(b.roll / 14) !== Math.floor((b.roll - v) / 14)) FX.make('puff', b.x + (d < 0 ? 34 : -34), BUS_Y - 3, '#cfc6cf'); } }
    this.type(dt); let n = 0; while (this.on && n++ < 20) { if (this.cur) { if (!this.over_(this.cur)) break; this.done(); } if (!this.on) break; if (this.i >= this.steps.length) { this.stop(); break; } this.begin(this.steps[this.i++]); }
  },
  // ---- drawn in the world ----
  draw(g, put, time) {
    const V = View;
    for (const id in this.cast) { const a = this.cast[id], who = V.folk[id] || (V.folk[id] = { wear: cleanWear((VILLAGERS[id] || OTHERS[id]).wear), look: 0 }); put(a.y, () => V.person(who, a.dir, a.step, a.walk, a.x, a.y, '', 0, time, id.length)); }
    if (this.table) for (const x of [70, 74, 78]) put(17 * TILE + 14, () => { const t = furnArt('longtable', '', 0); g.fillStyle = 'rgba(30,24,50,.24)'; g.fillRect(x * TILE - 4, 17 * TILE + 12, t.width, 4); g.drawImage(t, x * TILE - 4, 17 * TILE + 15 - t.height); });
    if (this.goose) { const a = this.cast.gus; if (a) { const back = { left: 15, right: -15, up: 0, down: 0 }[a.dir], x = a.x + (back || 13), y = a.y + (a.dir === 'up' ? 6 : 1); put(y, () => { const hop = a.walk ? Math.abs(Math.sin(time * 13)) * 1.6 : 0; g.fillStyle = 'rgba(30,24,50,.24)'; g.fillRect(x - 5, y - 1, 10, 2); g.save(); g.translate(V.snap(x), V.snap(y - hop)); if (a.dir === 'left') g.scale(-1, 1); g.drawImage(Art.goose, -9, -17); g.restore(); }); } }
    const b = this.bus; if (b) put(BUS_Y, () => { const bump = b.to != null ? Math.round(Math.sin(b.roll * .35) * .7) : 0; g.fillStyle = 'rgba(30,24,50,.28)'; g.fillRect(b.x - 42, BUS_Y - 3, 84, 5); g.save(); g.translate(V.snap(b.x), BUS_Y + bump); if (b.flip) g.scale(-1, 1); g.drawImage(Art.bus[Math.floor(b.roll / 5) % 2], -45, -50); g.restore(); });
    if (this.sky) for (let i = 0; i < 46; i++) { const t = this.sky - i * .16; if (t < 0) continue; const h = PLACE.hall, x = (h.x + 3.5) * 16 + (hash2(i, 1, 71) - .5) * 210 + Math.sin(t * .8 + i) * 7, y = (h.y + 6 + hash2(i, 2, 71) * 6) * 16 - t * (9 + hash2(i, 3, 71) * 9), s = i % 3 ? 3 : 4; put(9e8, () => { g.globalAlpha = clamp(t, 0, 1); g.fillStyle = 'rgba(255,190,90,.25)'; g.fillRect(x - s, y - s, s * 3, s * 3 + 1); g.fillStyle = i % 4 ? '#ffd98a' : '#ffb0a0'; g.fillRect(x, y, s, s + 1); g.fillStyle = '#fff8dc'; g.fillRect(x + 1, y + 1, s - 2, s - 1); g.globalAlpha = 1; }); }
  },

  // ==== the first morning ====
  intro() {
    const T = TILE, me = P; me.x = 57 * T; me.y = 20 * T + 12; me.dir = 'down'; this.skippable = true;
    this.play([
      { card: 'Three days ago a letter came, in blue ink.', for: 3.2 }, ...LETTER.map(t => ({ say: ['wren', 'calm', t] })), { card: 'So you packed one suitcase, and took the bus that only runs on Tuesdays.', for: 3.8 },
      { run: () => { this.bus = { x: 88 * T, to: null, roll: 0, flip: 0 }; this.cam = 'bus'; View.camera(this.bus.x, 19 * T, 0); } }, { fade: 0 }, { run: () => { this.bus.to = 57 * T; } }, { bus: 1 }, { wait: .5 },
      { run: () => { Snd.play('door'); this.put('gus', 52, 19.4, 'right'); this.goose = 1; me.x = 59 * T + 8; me.y = 20 * T + 1; this.hide = false; this.cam = null; } }, { walk: { you: [58, 19.6, 'left'] } }, { wait: .3 },
      { walk: { gus: [56.2, 19.6, 'right'] } }, { say: ['gus', 'happy', 'There you are! I said to Marjorie, that will be the one. Nobody else ever gets off here.'] }, { say: ['gus', 'calm', 'I am Gus. I do the post, and I keep the lodge. This is Marjorie. She is a goose. She does the complaining.'] },
      { name: 1 }, { run: () => { this.cur = null; this.steps.splice(this.i, 0, { say: ['gus', 'happy', `${P.name}! Wren's own grandchild. She talked about you so much that I feel I ought to have sent you birthday cards.`] }); } },
      { run: () => { this.bus.flip = 1; this.bus.to = 100 * T; } }, { say: ['gus', 'calm', 'And there goes the bus. That is you settled, then! Come on, it is not far. I will walk you.'] },
      { ask: [['Lead the way, Gus.', 'gus', 'happy', 'Right you are! Mind the goose, she cuts corners.'], ['Did you know my grandmother well?', 'gus', 'sad', 'Thirty years of blue envelopes. I still look for them in the bag, of a morning. ...Come on, love. This way.']] },
      { run: () => { this.bus = null; } }, { walk: { gus: [27, 19, 'left'], you: [29, 19, 'left'] }, go: 1 },
      { say: ['gus', 'calm', 'Behind us, that is Hollow Village. There are seventeen of us now. It used to be a lot more, before the hall went dark.'] },
      { say: ['gus', 'calm', 'There is an old stall along here. Elara sells seeds from eight in the morning. Be nice to her, and she will be nice to your turnips.'] },
      { say: ['gus', 'surprised', 'Oh, and there is a man with a tripod about. Lovely coat. If he asks to measure anything, tell him that Marjorie has not finished with him.'] },
      { join: 1 }, { run: () => { this.put('hazel', 22, 10, 'down'); this.put('finn', 25, 10, 'left'); } }, { walk: { gus: [23, 19, 'up'], you: [24, 19, 'up'] } }, { walk: { gus: [22, 12, 'up'], you: [24, 12, 'up'] } },
      { say: ['finn', 'happy', 'You are HERE! I fixed the roof! Most of it! Do not lean on anything on the left side!'] }, { say: ['hazel', 'calm', 'Hush, Finn. Let them look at it first.'] }, { wait: .9 },
      { say: ['hazel', 'happy', 'Welcome home. I am Hazel. Your grandmother and I sat on that step for forty years, and disagreed about everything.'] },
      { say: ['hazel', 'calm', 'It has all grown wild. She would say that it is only resting. There are tools in your bag, and ten turnip seeds. It is how she started.'] },
      { ask: [['It is perfect.', 'hazel', 'happy', 'It is a ruin, dear. But I like the way you said that.'], ['What was she keeping, in the village hall?', 'hazel', 'surprised', '...So she did write to you about that. Come and find me at the board in the square. Not today. Today you plant something.']] },
      { say: ['finn', 'calm', 'So: the hoe goes in the ground, the seeds go in the hole, and the water goes on top. I have done it wrong in every other order.'] },
      { say: ['gus', 'happy', 'We will leave you to it. If you need anything, just shout. Marjorie will hear. Marjorie hears everything.'] },
      { walk: { gus: [23, 18, 'down'], hazel: [22, 17, 'down'], finn: [24, 17, 'down'] }, go: 1 }, { wait: 1.6 }, { fade: 1 }, { run: () => { this.cast = {}; } }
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
      { say: ['agnes', 'calm', 'Go on, love. We have got you.'] }, { say: ['silas', 'sad', 'Let the old girl shine.'] }, { say: ['elara', 'happy', 'I closed the stall early. I have not done that in eighteen years.'] }, { say: ['ash', 'calm', 'Slowly. It knows the way.'] }, { wait: .8 },
      { run: () => { this.dim = false; this.sky = .01; Snd.play('lantern'); } }, { wait: 2.6 }, { say: ['theo', 'surprised', '...You can see it on the river. All the way down. Mum, look. You can see it from the river.'] }, { say: ['agnes', 'happy', 'I see it, my boy. I see it.'] },
      { run: () => { Snd.play('piano'); } }, { say: ['vesper', 'happy', '"Leave a light on, leave a light. Someone\'s walking home tonight..." Jasper, that is your note, darling.'] }, { say: ['jasper', 'happy', '...LA!'] }, { wait: .8 },
      { run: () => { Snd.play('bell'); } }, { say: ['bram', 'calm', 'Eight o\'clock. She strikes again. I had forgotten what that sounds like from down here.'] }, { say: ['thorne', 'surprised', 'So it burns.'] }, { say: ['hazel', 'calm', 'It does. You are welcome to stand by it. It is for whoever may be lost. It says so in the charter.'] }, { say: ['thorne', 'sad', '...My grandmother had one like it, in her window. I had forgotten. I will tell them that the valley is occupied. Good night, farmer.'] },
      { say: ['cassian', 'happy', 'I believe that was a surveyor being told, very politely, that he is out of a job. May I stay?'] }, { say: ['poppy', 'happy', 'There are seventeen hooks and there are TWENTY-TWO of us! Finn! We need more hooks!'] }, { say: ['finn', 'happy', 'I ALREADY MADE THEM! One has the farmer\'s name on it! I made that one the FIRST DAY!'] },
      { say: ['rowan', 'calm', 'There was a paper inside the frame. Folded small. It is for you.'] }, { wait: .5 },
      { say: ['wren', 'happy', '"If you are reading this one, then you have lit it. I knew you would. You never could leave a dark room alone."'] }, { say: ['wren', 'calm', '"A light is not a thing that you keep, my dear. It is a thing that you pass on. I only ever forgot that part."'] }, { say: ['wren', 'happy', '"Now go and eat something. Not my bread. Love, always. Wren."'] },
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
      { say: ['idris', 'happy', 'Nobody speaks before they have tasted! ...Now speak! No, taste again!'] }, { say: ['silas', 'happy', 'I have eaten in eleven harbours, lad, and I tell you: pass the bread.'] }, { say: ['kai', 'happy', 'There is my name! K, A, I! I wrote that! That is ME!'] }, { say: ['nia', 'happy', 'Do not cry on the table, you big baby, it is not varnished yet. ...I am not crying. It is dust.'] },
      { say: ['lavinia', 'calm', 'Cassian. There are elbows on this table. There is a goose on this table.'] }, { say: ['cassian', 'calm', 'Yes, mother.'] }, { say: ['lavinia', 'happy', 'It is the best table that I ever sat at. Give the goose a chair.'] },
      { say: ['rowan', 'calm', 'I want to say something.'] }, { say: ['tobin', 'surprised', 'He wants to SAY something! Everybody! Shh!'] }, { say: ['rowan', 'happy', '...Good soup.'] }, { wait: .5 },
      { say: ['imani', 'happy', 'Clara, you are laughing with your mouth full. I am going to write to Mother about it. She will be so happy.'] }, { say: ['clara', 'happy', 'Write that I had three helpings.'] },
      { run: () => { Snd.play('bell'); } }, { say: ['bram', 'calm', 'Nine o\'clock. It went slowly after all.'] },
      { say: ['hazel', 'calm', 'I have brought the book. I meant to read out the new names. But I cannot, my glasses are all wet. You do it, farmer.'] }, { say: ['hazel', 'happy', 'And there is a line left at the bottom, where I used to write only the date. Today I should like to put: "Everybody came."'] },
      { run: () => { this.sky = .01; Snd.play('lantern'); } }, { wait: 1.6 }, { say: ['agnes', 'happy', 'She would have been so proud of you, love. And she would have brought that terrible bread.'] }, { say: ['ash', 'surprised', '...Somebody is coming down the road. With a lantern. I do not know them.'] }, { say: ['gus', 'happy', 'Then move up, everybody. We have five chairs.'] },
      { wait: 1.6 }, { fade: 1 }, { card: 'The Long Table', for: 3 }, { card: 'There is always one more place. And there is still a farm to run.', for: 4 }, { run: () => { this.cast = {}; this.crowd = false; this.table = 0; this.hour = 0; Object.assign(me, back); delete me.to; View.camera(me.x, me.y, 0); } }, { fade: 0 }
    ], () => { this.goose = 0; this.table = 0; Object.assign(me, back); delete me.to; });
  }
};
Hook.cut = name => { Co.tell('cut', name); Cut.next = name; };
