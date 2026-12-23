// ---------- rooms: who is here, who leads, and passing messages. Knows nothing about the game (that is net/coop.js). Shared with Bonesoul ----------
// Browsers connect straight to each other through Trystero, which is only loaded when a room is opened.
// Some home networks refuse a direct link between two players. scale() then passes their messages through a friend both can reach,
// so everyone still sees everyone. Without it, those two would each be missing from the other's game.
const TRYSTERO = 'https://esm.sh/trystero@0.27.0'; // pinned: its API changes between versions
const APP = 'harvest-hollow-coop-1';
const PARTY_MAX = 4, NET_V = 14; const CODE_ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const cleanCode = s => String(s || '').toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 24);
const cleanName = s => String(s || '').replace(/[^\p{L}\p{N} _.-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 14);
const randomId = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => CODE_ABC[b % CODE_ABC.length]).join('');
const blankLead = () => ({ host: '', term: 0, rev: 0, play: '', list: [] }); // list: [player id, seat number], longest standing first
const Net = {
  status: 'off', code: '', me: '', note: '', bad: false, lead: blankLead(), people: new Map(), visit: 0, since: 0, asked: 0, lostAt: 0, room: null, out: {}, leaving: Promise.resolve(),
  on: { change() { }, message() { }, joined() { }, known() { }, left() { }, clock() { }, closed() { }, playing: () => '' }, // filled in by net/coop.js
  get isHost() { return !!this.me && this.lead.host === this.me; },
  seat(id) { const e = this.lead.list.find(q => q[0] === id); return e ? e[1] : 0; },
  say(t, bad = false) { this.note = t; this.bad = bad; this.on.change(); },
  // ---- entering and leaving ----
  async enter(code, create, hello) {
    if (this.status !== 'off') return; const v = ++this.visit, live = f => (...a) => { if (v === this.visit) f(...a); }; Object.assign(this, { status: 'joining', code, lead: blankLead(), me: '', hello, lostAt: 0 }); this.people.clear(); this.say('Connecting'); this.timer(true);
    try {
      await this.leaving; const { joinRoom, scale, clearUserIdentity } = await import(TRYSTERO); if (v !== this.visit) return; await clearUserIdentity(APP); if (v !== this.visit) return; // a new id for every visit, or old messages left on the meeting servers slow down a quick rejoin
      const r = this.room = joinRoom({ appId: APP, identity: 'none', maxUsers: PARTY_MAX, use: [scale()] }, code); this.out = {};
      for (const k of ['hi', 'lead', 'go', 'do', 'patch', 'u', 'ev']) { const a = r.makeAction(k); a.onMessage(live((d, c) => this.receive(k, d, c.userId))); this.out[k] = a; }
      r.onUserJoin(live(c => this.met(c.userId)), { replay: true }); r.onUserLeave(live(c => this.gone(c.userId))); r.onError(live(e => this.trouble(e.code)));
      const self = await r.getSelf(); if (v !== this.visit) return; this.me = self.userId; this.status = 'in'; this.since = performance.now();
      this.send('hi', this.hello()); if (create && !this.lead.host) this.claim(); this.say(create ? 'Your farm is open. Send the invite link to your friends' : this.lead.host ? '' : 'Looking for the others in this room');
    } catch (e) { if (v !== this.visit) return; console.warn('Could not open the room:', e); this.leave(navigator.onLine === false ? 'You are offline. Playing together needs the internet.' : 'Multiplayer could not start. Check your connection and try again.', true); }
  },
  leave(note = '', bad = false) { if (this.status === 'off') return; this.visit++; const r = this.room; if (r) this.leaving = Promise.resolve(r.leave()).catch(() => { }); Object.assign(this, { status: 'off', room: null, out: {}, code: '', me: '', lead: blankLead() }); this.people.clear(); this.timer(false); this.note = note; this.bad = bad; this.on.closed(); this.on.change(); },
  trouble(c) { if (c === 'room-full' && !this.people.size) this.leave('That farm is full. Four players is the limit.', true); else if (c === 'peer-connect-failed' && !this.people.size) this.say('A player was found, but one of the networks blocks direct connections', true); else if (c === 'relay-failed' && !this.people.size) this.say('The meeting service is not answering. Still trying', true); },
  send(k, d, to) { const a = this.out[k]; if (a && (to || this.people.size)) Promise.resolve(a.send(d, to ? { target: to } : {})).catch(() => { /* they just left */ }); },
  // ---- players ----
  met(id) { if (!this.people.has(id)) this.people.set(id, { id, name: '' }); this.send('hi', this.hello(), id); if (this.isHost) { this.change({ list: this.seats() }); this.on.joined(id); } this.on.change(); },
  gone(id) { const p = this.people.get(id); if (!p) return; this.people.delete(id); this.on.left(id, p); if (this.isHost) this.change({ list: this.seats() }); else if (id === this.lead.host) this.lostAt = performance.now(); this.on.change(); },
  seats() { const here = [this.me, ...this.people.keys()], L = this.lead.list.filter(q => here.includes(q[0])); for (const id of here) if (!L.some(q => q[0] === id)) { let n = 0; while (L.some(q => q[1] === n)) n++; L.push([id, n]); } return L; },
  receive(k, d, from) {
    if (!d || typeof d !== 'object') return; if (!this.people.has(from)) this.people.set(from, { id: from, name: '' }); const p = this.people.get(from);
    if (k === 'hi') { const first = !p.name; p.name = cleanName(d.name) || 'Farmer'; p.v = d.v; p.look = d.look; p.hi = d; p.pid = String(d.pid || '').slice(0, 24); this.on.known(from); if (this.isHost && this.lead.play && !d.look) this.on.joined(from); if (d.v !== NET_V) this.say(`${p.name} has a different version of the game. Everyone should refresh the page`, true); else if (first) this.say(`${p.name} joined`); else this.on.change(); return; }
    if (k === 'lead') return this.weigh(d, from); this.on.message(k, d, from, p);
  },
  // ---- who leads. A new leader always uses a higher term, so everyone settles on the same one ----
  better(a, b) { if (!b.host) return true; if (a.host === b.host) return a.term > b.term || a.term === b.term && a.rev > b.rev; if (a.term !== b.term) return a.term > b.term; if (!!a.play !== !!b.play) return !!a.play; if (a.list.length !== b.list.length) return a.list.length > b.list.length; return a.host < b.host; },
  weigh(d, from) {
    if (d.host !== from || !Number.isSafeInteger(d.term) || !Number.isSafeInteger(d.rev) || !Array.isArray(d.list)) return; const n = { host: d.host, term: d.term, rev: d.rev, play: String(d.play || '').slice(0, 20), list: d.list.filter(q => Array.isArray(q) && typeof q[0] === 'string' && Number.isInteger(q[1])).slice(0, 8).map(q => [q[0], q[1] & 3]) };
    if (!this.better(n, this.lead)) { if (this.isHost && n.host !== this.me) { this.send('lead', this.lead, from); this.on.joined(from); } return; }
    const old = this.lead.host; this.lead = n; this.lostAt = 0; if (old && old !== n.host) this.say(`${this.people.get(from).name || 'Another player'} leads now`); else if (!old) this.say(''); this.on.change();
  },
  claim() { this.lead = { host: this.me, term: this.lead.term + 1, rev: 1, play: this.on.playing(), list: this.seats() }; this.lostAt = 0; this.send('lead', this.lead); for (const id of this.people.keys()) this.on.joined(id); this.on.change(); },
  change(o) { if (!this.isHost) return; this.lead = { ...this.lead, ...o, rev: this.lead.rev + 1 }; this.send('lead', this.lead); this.on.change(); },
  // ---- twenty times a second, also while the tab is hidden (a worker's timer is not slowed down) ----
  beat() {
    this.on.clock(); if (this.status !== 'in' || this.isHost) return; const t = performance.now(), ids = [...this.people.keys()];
    if (this.lead.play && !this.on.playing() && t - this.asked > 2000) { this.asked = t; this.send('hi', this.hello(), this.lead.host); } // the farm is running but I am not in it: ask again
    if (this.lostAt) { const line = this.lead.list.filter(q => q[0] === this.me || this.people.has(q[0])).map(q => q[0]), n = Math.max(0, line.indexOf(this.me)); if (t - this.lostAt > 800 + n * 2500) { this.claim(); this.say('You lead now'); } }
    else if (!this.lead.host) { const w = t - this.since; if (!ids.length ? w > 12000 : w > 15000 && ids.every(i => this.me < i) || w > 22000) { this.claim(); this.say('Nobody answered, so this room is yours now'); } }
  },
  timer(on) { if (this.stopClock) this.stopClock(); this.stopClock = null; if (!on) return; const f = () => this.beat(); try { const u = URL.createObjectURL(new Blob(['setInterval(() => postMessage(0), 50)'], { type: 'text/javascript' })), w = new Worker(u); URL.revokeObjectURL(u); w.onmessage = f; this.stopClock = () => w.terminate(); } catch (e) { const i = setInterval(f, 50); this.stopClock = () => clearInterval(i); } }
};
addEventListener('pagehide', () => { if (Net.room) Net.leave(); });
