// Playing together. The leader runs the farm (clock, machines, crops, every command). Friends keep a full copy that the leader patches.
// Everyone moves their own farmer without waiting for the network. If the leader leaves, the next in line already has the whole farm and carries on.
const NAME_KEY = 'harvest-hollow-name', PID_KEY = 'harvest-hollow-me';
const keep = (k, v) => { try { if (v !== undefined) localStorage.setItem(k, v); return localStorage.getItem(k) || ''; } catch (e) { return v || ''; } };
let farmerName = cleanName(keep(NAME_KEY)) || 'Farmer';
const setFarmerName = n => { farmerName = cleanName(n) || 'Farmer'; keep(NAME_KEY, farmerName); if (P && !Co.guest()) { P.name = farmerName; Co.dirty = true; } };
let homePid = keep(PID_KEY); if (!homePid) { homePid = randomId(12); keep(PID_KEY, homePid); }

// Your outfit is remembered apart from the farm, so you arrive at a friend's farm looking like yourself. Only once you have chosen something:
// until then the farm gives everyone a different look
const WEAR_KEY = 'harvest-hollow-outfit';
const keepOutfit = () => { if (P && P.dressed) keep(WEAR_KEY, JSON.stringify({ wear: P.wear, owned: P.owned })); };
const myOutfit = () => { try { return JSON.parse(keep(WEAR_KEY)) || null; } catch (e) { return null; } };
function putOn(f, o) { if (!o || typeof o !== 'object') return; f.owned = cleanOwned(o.owned); f.wear = cleanWear(o.wear, f.look, f.owned); f.dressed = 1; }

const LOCAL = ['x', 'y', 'dir', 'sel'];                       // each player decides these, so patches leave them out
const Co = {
  mates: new Map(), dirty: false, rev: 0, sent: null, evs: [], actor: null, world: false, posAt: 0, askAt: 0,
  live: () => Net.status === 'in' && !!S && Game.on,
  guest() { return this.live() && !Net.isHost; },
  present() { return this.live() ? [myPid, ...[...this.mates.values()].filter(m => m.pid && Net.people.has(m.id)).map(m => m.pid)] : [myPid]; },
  hello: () => ({ v: NET_V, name: farmerName, pid: homePid, look: Game.on ? 1 : 0, outfit: myOutfit() }),

  // ---- leader ----
  welcome(id) {
    const p = Net.people.get(id); if (!Net.isHost || !Game.on || !p || !p.pid) return;
    if (p.v !== NET_V) return;
    let m = this.mates.get(id);
    if (!m || !m.pid) {
      const used = this.present(); let pid = p.pid; while (used.includes(pid)) pid += 'b';
      if (!S.farmers[pid]) { const looks = Object.values(S.farmers).map(f => f.look), look = [0, 1, 2, 3].find(l => !looks.includes(l)); S.farmers[pid] = newFarmer(p.name, look === undefined ? used.length % 4 : look, 5); putOn(S.farmers[pid], p.hi && p.hi.outfit); const i = settle(S.farmers[pid], S, used); S.farmers[pid].name = p.name; UI.toast(`${homeTitle(i)} is ready, ${['', 'in the north-east', 'in the south-east', 'by the pond'][i]}`, 'good'); }
      S.farmers[pid].name = p.name; m = this.mate(id); m.pid = pid; this.dirty = true;
    }
    this.flush(); Net.send('go', { s: JSON.stringify(S), pid: m.pid, rev: this.rev, c: minuteCarry }, id);
  },
  // Compare the farm with what was last sent and send only the differences
  flush() {
    if (!this.dirty) return; this.dirty = false; if (!this.live() || !Net.isHost) { this.sent = null; return; }
    const now = this.flat(), old = this.sent || {}, set = [], gone = [];
    for (const k in now) if (now[k] !== old[k]) set.push([k, now[k]]);
    for (const k in old) if (!(k in now)) gone.push(k);
    this.sent = now; if (!set.length && !gone.length) return;
    this.rev++; Net.send('patch', { rev: this.rev, set, gone, c: minuteCarry });
  },
  flat() {
    const o = {};
    for (const k in S) if (k === 'soil' || k === 'objs') for (const t in S[k]) o[k + '/' + t] = JSON.stringify(S[k][t]);
      else if (k === 'farmers') for (const id in S.farmers) o['farmers/' + id] = JSON.stringify(S.farmers[id], (q, v) => LOCAL.includes(q) ? undefined : v);
      else o[k] = JSON.stringify(S[k]);
    return o;
  },
  tell(...e) { if (this.live() && Net.isHost) this.evs.push(e); },
  sendEvents() { if (this.evs.length) { Net.send('ev', { e: this.evs }); this.evs = []; } },

  // ---- friend ----
  ask(name, args) { Net.send('do', { n: name, a: args }, Net.lead.host); },
  enter(d) {
    const s = typeof d.s === 'string' && readSave(d.s); if (!s || !s.farmers[d.pid]) return;
    const beds = JSON.parse(d.s).beds, again = Game.on && S && S.id === s.id, was = again && P;
    S = s; S.beds = beds || {}; be(d.pid); this.rev = d.rev; minuteCarry = +d.c || 0;
    if (was) for (const k of LOCAL) P[k] = was[k]; else { this.mates.clear(); saveSlot = 'friend'; Game.start(); Net.send('hi', this.hello()); }
    UI.dirty = true;
  },
  patch(d) {
    if (d.rev <= this.rev) return;
    if (d.rev !== this.rev + 1) { if (performance.now() - this.askAt > 1000) { this.askAt = performance.now(); Net.send('do', { n: 'sync', a: [] }, Net.lead.host); } return; }
    this.rev = d.rev; if (Number.isFinite(d.c)) minuteCarry = d.c;
    for (const [path, json] of d.set) {
      const i = path.indexOf('/'), k = i < 0 ? path : path.slice(0, i), t = i < 0 ? '' : path.slice(i + 1); if (!Object.hasOwn(S, k)) continue;
      const v = JSON.parse(json);
      if (!t) S[k] = v; else if (k === 'farmers') { if (S.farmers[t]) Object.assign(S.farmers[t], v); else S.farmers[t] = { ...newFarmer('', 0, 0), ...v }; } else S[k][t] = v;
    }
    for (const path of d.gone) { const i = path.indexOf('/'); if (i > 0 && S[path.slice(0, i)]) delete S[path.slice(0, i)][path.slice(i + 1)]; }
    UI.dirty = true;
  },

  // ---- both ----
  mate(id) { let m = this.mates.get(id); if (!m) { m = { id, pid: '', x: 0, y: 0, tx: 0, ty: 0, z: 0, dir: 'down', walk: 0, step: 0, tool: '', swing: 0, seen: 0 }; this.mates.set(id, m); } return m; },
  message(k, d, from) {
    const boss = from === Net.lead.host;
    if (k === 'go' && boss) return this.enter(d);
    if (!Game.on) return;
    if (k === 'patch' && boss) return this.patch(d);
    if (k === 'do' && Net.isHost) {
      const m = this.mates.get(from); if (!m || !m.pid || d.n === 'sync') return this.welcome(from);
      this.actor = m; try { runFor(m.pid, d.n, d.a); } finally { this.actor = null; } return;
    }
    if (k === 'ev' && boss) { for (const e of d.e || []) this.event(e); return; }
    if (k === 'u' && Number.isFinite(d.x) && Number.isFinite(d.y)) {
      const m = this.mate(from), z = Number.isInteger(d.z) && d.z > 0 && d.z <= MINE_BOTTOM ? d.z : 0; if (!Net.isHost) m.pid = String(d.p || '');
      if (!m.seen || z !== m.z || Math.hypot(d.x - m.x, d.y - m.y) > 60) { m.x = d.x; m.y = d.y; } m.z = z;          // z: the mine floor they are on, 0 above ground
      m.tx = d.x; m.ty = d.y; if (['up', 'down', 'left', 'right'].includes(d.d)) m.dir = d.d; m.walk = d.w ? 1 : 0; m.seen = performance.now();
      if (d.s && d.s !== m.sid && ITEMS[d.t]) { m.sid = d.s; m.tool = d.t; m.swing = SWING; }
      if (Net.isHost && S.farmers[m.pid] && !z) Object.assign(S.farmers[m.pid], { x: d.x, y: d.y, dir: m.dir });
    }
  },
  event([what, ...a]) {
    if (what === 'sfx') { const [name, x, y] = a; if (x == null || (!Mine.floor && Math.hypot(P.x - x, P.y - y) < 190)) Snd.play(String(name)); }
    else if (what === 'fx') { if (!Mine.floor) FX.make(...a); } else if (what === 'toast') UI.toast(String(a[0]), a[1]); else if (what === 'gain') { if (ITEMS[a[0].id]) UI.gain(a[0]); }
    else if (what === 'goal') UI.goal(a[0]); else if (what === 'cut') { if (['finale', 'feast'].includes(a[0])) Cut.next = a[0]; } else if (what === 'day') { Object.assign(P, morningSpot(P)); Game.morning(a[0]); }
  },
  move(dt) {                                                  // glide the others towards where they last said they were
    for (const m of this.mates.values()) { const t = 1 - Math.exp(-dt * 14); m.x = lerp(m.x, m.tx, t); m.y = lerp(m.y, m.ty, t); const was = Math.floor(m.step) % 4; m.step += m.walk ? dt * STRIDE : 0; if (!m.walk) m.step = 0; else if (was !== 2 && Math.floor(m.step) % 4 === 2 && (m.z || 0) === Mine.floor && Math.hypot(m.x - P.x, m.y - P.y) < 200) footfall(m.x, m.y); m.swing = Math.max(0, m.swing - dt); }
  },
  beat() {                                                    // twenty times a second, also when the tab is hidden
    if (!this.live()) return; const t = performance.now();
    if (Net.isHost) { if (t - Game.last > 250) Game.background((t - Game.last) / 1000); if (this.present().every(id => id in S.beds)) finishDay(); this.flush(); this.sendEvents(); }   // finishDay here: the old leader left and everyone who stayed was already in bed
    if (t - this.posAt > 80 && Net.people.size) { this.posAt = t; Net.send('u', { x: Math.round(P.x * 10) / 10, y: Math.round(P.y * 10) / 10, d: P.dir, w: Me.walking ? 1 : 0, s: Me.swingId, t: Me.tool, p: myPid, z: Mine.floor }); }
  },

  open(code = randomId(5)) { if (Net.status === 'off') Net.enter(code, true, () => this.hello()); },
  join(code) { if (Net.status === 'off' && code) Net.enter(code, false, () => this.hello()); },
  link: () => location.origin === 'null' || location.protocol === 'file:' ? '' : location.origin + location.pathname + '?room=' + Net.code
};
Object.assign(Net.on, {
  change() { if (Net.isHost && !Game.on) return setTimeout(() => Net.leave('Nobody answered. Check the code, and that your friend has their farm open', true)); if (Net.isHost && Game.on && Net.lead.play !== S.id) { Co.sent = null; Co.dirty = true; Net.change({ play: S.id }); } UI.dirty = true; },
  message: (...a) => Co.message(...a),
  joined: id => Co.welcome(id), known: id => Co.welcome(id),
  left(id, p) { const m = Co.mates.get(id); Co.mates.delete(id); if (Game.on) { UI.toast(`${p.name || 'A friend'} left`); if (Net.isHost && m && m.pid) { delete S.beds[m.pid]; afterCommand(); } } },
  clock: () => Co.beat(), closed() { Co.mates.clear(); Co.sent = null; Game.lineLost(); }, playing: () => Game.on ? S.id : ''
});

// What the rules report goes to the right screens: words only to whoever acted, sounds and dust to everyone nearby
const say = (kind, show) => (...a) => { if (Co.actor) Net.send('ev', { e: [[kind, ...a]] }, Co.actor.id); else { if (Co.world) Co.tell(kind, ...a); show(...a); } };
Hook.toast = say('toast', (...a) => UI.toast(...a));
Hook.gain = say('gain', s => UI.gain(s));
Hook.sfx = name => { if (Snd.hush) return; const w = Co.actor || P; Co.tell('sfx', name, name === 'ding' ? null : Math.round(w.x), Math.round(w.y)); if (!Co.actor || (!Mine.floor && Math.hypot(P.x - w.x, P.y - w.y) < 190)) Snd.play(name); };
Hook.fx = (...a) => { Co.tell('fx', ...a); if (!Mine.floor) FX.make(...a); };            // the farm's dust and leaves, not in the mine
Hook.goal = id => { Co.tell('goal', id); UI.goal(id); };
