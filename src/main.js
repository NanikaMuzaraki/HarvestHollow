const Game = {
  on: false, last: 0, time: 0, stored: null, friendFarm: null, invite: '', sky: 0,
  boot() {
    buildArt(); const v = parseFloat(keep('harvest-hollow-volume')); if (v >= 0 && v <= 1) Snd.vol = v; const mv = parseFloat(keep('harvest-hollow-music')); if (mv >= 0 && mv <= 1) Music.vol = mv;
    View.init($('#game')); UI.init(); listen($('#game')); Pad.init(); this.invite = cleanCode(new URLSearchParams(location.search).get('room')); this.title();
    if (this.invite) { UI.open('friends'); this.fromRoom(new URLSearchParams(location.search)); }
    this.last = performance.now(); requestAnimationFrame(t => this.frame(t));
  },
  // Started from a Game Holder room: ?room=CODE&name=Ana&host=1. The host's own farm opens for everyone, the others walk in. A plain invite link has no host
  fromRoom(q) {
    if (!q.has('host')) return; farmerName = cleanName(q.get('name')) || farmerName;   // this name is only for the match, so it is not kept
    if (q.get('host') !== '1') return Co.join(this.invite);
    if (this.stored) this.load('farm'); else this.fresh(); P.name = farmerName; Co.open(this.invite);
  },
  title() { this.on = false; this.stored = storedSave('farm'); this.friendFarm = storedSave('friend'); if (this.stored) { S = this.stored; takeSeat(homePid); } else newGame(7, homePid, farmerName); S = JSON.parse(JSON.stringify(S)); S.min = 1000; S.weather = 'sun'; S.beds = {}; be(myPid); UI.dirty = true; },
  // ---- starting and stopping ----
  start() { this.on = true; Mine.reset(); Mine.hp = MAX_HP; UI.close(); Object.assign(Me, { swing: 0, hit: true, step: 0 }); FX.list = []; View.seen = {}; View.warm = false; View.camera(P.x, P.y, 0); UI.dirty = true; document.activeElement.blur(); },
  load(slot) { const s = storedSave(slot); if (!s) return UI.toast('That farm could not be read', 'bad'); saveSlot = slot; S = s; takeSeat(homePid); minuteCarry = 0; this.start(); },
  fresh(intro = false) { saveSlot = 'farm'; newGame(undefined, homePid, farmerName); putOn(P, myOutfit()); minuteCarry = 0; saveGame(); this.start(); if (intro) Cut.intro(); },
  quit() { Cut.over = null; Cut.stop(); Cut.next = ''; if (this.on) saveGame(); Mine.reset(); this.on = false; UI.close(); this.title(); },
  lineLost() { if (this.on && Net.bad) UI.toast(Net.note, 'bad'); if (S && S.beds) S.beds = {}; UI.dirty = true; },
  exportFile(s) { const a = document.createElement('a'), u = URL.createObjectURL(new Blob([s === S ? farmJSON() : JSON.stringify(s)], { type: 'application/json' })); a.href = u; a.download = `harvest-hollow-${SEASONS[seasonOf(s.day)].toLowerCase()}-${dayOfSeason(s.day)}-year-${yearOf(s.day)}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(u), 5000); },
  importFile(text) { const s = readSave(text); if (!s) return UI.toast('That is not a Harvest Hollow farm', 'bad'); if (Net.status !== 'off') return; saveSlot = 'farm'; S = s; takeSeat(homePid); minuteCarry = 0; saveGame(); this.start(); UI.toast('Farm loaded', 'good'); },
  // ---- night and morning ----
  morning(rep) { Cut.over = null; Cut.stop(); Cut.next = ''; Mine.reset(); Mine.hp = MAX_HP; FX.list = []; In.keys.clear(); In.down = false; saveGame(); UI.dirty = true; const w = (rep.weddings || []).find(q => q.pid === myPid); this.vow = w ? w.id : ''; $('#fade').classList.add('on'); Snd.play('night'); UI.open('morning', rep); },
  awake() { $('#fade').classList.remove('on'); View.camera(P.x, P.y, 0); Snd.play('morning'); if (this.vow) { const id = this.vow; this.vow = ''; UI.open('wedding', id); } },
  // ---- the loop ----
  world(dt) {                                                 // the farm itself. Only alone or as the leader
    if (Co.guest()) { minuteCarry = Math.min(9.99, minuteCarry + dt / SEC_PER_MIN); return; }
    if (Net.status !== 'in' && (UI.panel || Cut.on)) return;              // alone, an open panel stops the clock
    const before = S.min; Co.world = true; const over = runClock(dt); Co.world = false;
    if (over) finishDay(); else if (S.min !== before) { checkGoals(); Co.dirty = true; UI.dirty = true; }
  },
  background(dt) { if (!this.on) return; this.last = performance.now(); for (let left = Math.min(dt, 5); left > 0; left -= .25) this.world(Math.min(left, .25)); },
  frame(t) {
    requestAnimationFrame(q => this.frame(q)); const dt = clamp((t - this.last) / 1000, 0, .1); this.last = Math.max(t, this.last); this.time += dt;
    Pad.poll(dt);
    if (this.on) { Cut.update(dt); if (!Cut.on) Me.update(dt); if (!Mine.floor && !Cut.on) Door.update(dt); Fish.update(dt); Mine.update(dt); this.world(dt); Co.move(dt); const c = Cut.on && Cut.cam, q = c === 'bus' ? { x: Cut.bus.x, y: 19 * TILE } : c || P; View.camera(q.x, q.y, dt, Me.dx, Me.dy); }
    else { View.camera(430 + Math.sin(this.time * .06) * 90, 190 + Math.sin(this.time * .045) * 30, dt); }
    FX.update(dt); const now = S && S.min; if (Cut.on && Cut.hour) S.min = Cut.hour; View.draw(this.time); if (S) S.min = now;   // the last scene is always in the evening
    UI.frame(); Music.tick();
  }
};
Game.boot();
