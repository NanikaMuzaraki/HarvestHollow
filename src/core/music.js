// Music, made up on the spot like the sounds: no audio files. Every tune here is our own. A tune is a speed, a scale, eight bars of chords and a seed;
// the melody is worked out from the seed, so it is the same tune every time. It plays three times round, rests a while, and changes with the place and the season
const TUNES = {
  title:  { bpm: 84,  root: 60, scale: [0, 2, 4, 7, 9], chords: [0, 5, 3, 4, 0, 5, 3, 4], seed: 11, lead: 'pluck', arp: .6 },
  spring: { bpm: 96,  root: 62, scale: [0, 2, 4, 7, 9], chords: [0, 3, 4, 0, 5, 3, 4, 0], seed: 23, lead: 'flute', arp: .7 },
  summer: { bpm: 108, root: 57, scale: [0, 2, 4, 7, 9], chords: [0, 4, 5, 3, 0, 4, 3, 4], seed: 37, lead: 'pluck', arp: .9, beat: .5 },
  autumn: { bpm: 80,  root: 55, scale: [0, 2, 4, 7, 9], chords: [5, 3, 0, 4, 5, 3, 4, 5], seed: 41, lead: 'flute', arp: .5 },
  winter: { bpm: 70,  root: 64, scale: [0, 2, 4, 7, 9], chords: [0, 2, 3, 0, 5, 2, 3, 4], seed: 59, lead: 'bell', arp: .4 },
  rain:   { bpm: 66,  root: 58, scale: [0, 2, 4, 7, 9], chords: [5, 1, 3, 0, 5, 1, 4, 5], seed: 67, lead: 'pluck', arp: .3 },
  night:  { bpm: 60,  root: 60, scale: [0, 2, 4, 7, 9], chords: [0, 3, 0, 4, 5, 3, 1, 4], seed: 71, lead: 'bell', arp: .25 },
  inn:    { bpm: 126, root: 62, scale: [0, 2, 4, 7, 9], chords: [0, 0, 3, 4, 0, 5, 4, 0], seed: 83, lead: 'pluck', arp: 1, beat: 1 },
  fair:   { bpm: 132, root: 60, scale: [0, 2, 4, 7, 9], chords: [0, 3, 0, 4, 0, 3, 4, 0], seed: 97, lead: 'flute', arp: 1, beat: 1 },
  mine:   { bpm: 58,  root: 50, scale: [0, 3, 5, 7, 10], chords: [5, 5, 3, 5, 5, 1, 3, 5], seed: 103, lead: 'bell', arp: .15 },
  story:  { bpm: 72,  root: 60, scale: [0, 2, 4, 7, 9], chords: [0, 4, 5, 3, 0, 2, 3, 4], seed: 113, lead: 'pluck', arp: .5 }
};
const MAJOR = [0, 2, 4, 5, 7, 9, 11], hertz = m => 440 * 2 ** ((m - 69) / 12);
// The melody of one tune: for each eighth note of the eight bars, a step on the scale or null. The first two bars come back, so the ear has something to hold on to
function melodyOf(t) {
  const out = [], bars = [0, 1, 2, 3, 0, 1, 4, 5]; let at = 5;
  const bar = b => { const l = []; for (let i = 0; i < 8; i++) { const strong = i % 4 === 0, r = hash2(b * 8 + i, t.seed, 1); if (r > (strong ? .86 : i % 2 ? .34 : .6)) { l.push(null); continue; } at += Math.round((hash2(b * 8 + i, t.seed, 2) - .5) * 4.4); at = clamp(at, 2, 10); l.push(at); } return l; }, made = {};
  bars.forEach((b, i) => { const l = (made[b] ||= bar(b)).slice(); if (i === 7) { l[4] = 5; l[5] = l[6] = l[7] = null; } out.push(...l); }); return out;
}
const Music = {
  vol: .45, name: '', want: '', out: null, step: 0, next: 0, rest: 0, songs: {},
  // One voice. kind: pluck, flute, bell, pad, bass
  voice(c, out, kind, f, s, d, v) {
    const o = c.createOscillator(), g = c.createGain(), q = c.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = { pluck: 2200, flute: 1500, bell: 4200, pad: 800, bass: 420 }[kind]; o.type = { pluck: 'triangle', flute: 'triangle', bell: 'sine', pad: 'triangle', bass: 'triangle' }[kind]; o.frequency.value = f;
    const a = { pluck: .008, flute: .06, bell: .005, pad: .5, bass: .02 }[kind]; g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(v, s + a);
    if (kind === 'flute' || kind === 'pad') { g.gain.setValueAtTime(v, s + Math.max(a, d * .7)); g.gain.linearRampToValueAtTime(0, s + d); } else g.gain.exponentialRampToValueAtTime(.0001, s + d);
    o.connect(q).connect(g).connect(out); o.start(s); o.stop(s + d + .05);
    if (kind === 'flute') { const l = c.createOscillator(), h = c.createGain(); l.frequency.value = 5; h.gain.value = f * .006; l.connect(h).connect(o.frequency); l.start(s); l.stop(s + d + .05); }
    if (kind === 'bell') { const p = c.createOscillator(), h = c.createGain(); p.frequency.value = f * 2.76; h.gain.setValueAtTime(v * .22, s); h.gain.exponentialRampToValueAtTime(.0001, s + d * .4); p.connect(h).connect(out); p.start(s); p.stop(s + d * .5); }
  },
  // Everything that starts on eighth note n of a tune, at time s
  play(c, out, t, n, s) {
    const song = this.songs[t.seed] || (this.songs[t.seed] = melodyOf(t)), e = 30 / t.bpm, i = n % 64, bar = i >> 3, k = i % 8, minor = t.scale[1] === 3, deg = t.chords[bar];
    const chord = [0, 2, 4].map(q => t.root - 12 + (minor ? [0, 2, 3, 5, 7, 8, 10] : MAJOR)[(deg + q) % 7] + 12 * Math.floor((deg + q) / 7) - (minor ? 0 : 0));
    if (k === 0) { chord.forEach(m => this.voice(c, out, 'pad', hertz(m), s, e * 8.2, .05)); this.voice(c, out, 'bass', hertz(chord[0] - 12), s, e * 3.6, .2); } if (k === 4) this.voice(c, out, 'bass', hertz(chord[t.beat ? 2 : 0] - 12), s, e * 3, .13);
    if (hash2(i, t.seed, 5) < t.arp && k) this.voice(c, out, 'pluck', hertz(chord[[0, 1, 2, 1][k % 4]] + 12), s + (k % 2 ? e * .06 : 0), e * 1.8, .035);
    const m = song[i]; if (m != null) { let len = 1; while (len < 4 && song[(i + len) % 64] == null) len++; this.voice(c, out, t.lead, hertz(t.root + t.scale[m % 5] + 12 * Math.floor(m / 5) - (t.lead === 'bell' ? 0 : 12)), s, e * (t.lead === 'flute' ? len * .95 : len + 1.6), t.lead === 'flute' ? .1 : .13); }
    if (t.beat && k % 2 === 0) this.voice(c, out, 'bass', k % 4 ? 190 : 85, s, .09, .16 * t.beat);
  },
  // Where the sound goes: a volume for the whole of the music, and a soft echo
  desk(c) { const g = c.createGain(), d = c.createDelay(1), f = c.createGain(), l = c.createBiquadFilter(); g.gain.value = 0; d.delayTime.value = .34; f.gain.value = .26; l.type = 'lowpass'; l.frequency.value = 1400; g.connect(c.destination); g.connect(d); d.connect(l).connect(f); f.connect(d); f.connect(c.destination); return g; },
  choose() {
    if (!Game.on || !S) return 'title'; if (Cut.on) return 'story'; if (Mine.floor) return 'mine'; const room = roomHere(); if (room === 'inn') return 'inn';
    if (festivalToday() && S.min >= 540 && S.min < 1200 && P.x > 60 * TILE) return 'fair'; if (S.min >= 1140 || S.min < 370) return 'night';
    return S.weather === 'rain' ? 'rain' : ['spring', 'summer', 'autumn', 'winter'][seasonOf()];
  },
  tick() {
    const c = Snd.ctx; if (!c || c.state !== 'running') return; const now = c.currentTime; if (!this.out) this.out = this.desk(c); const w = this.choose();
    if (w !== this.want) { this.want = w; this.swap = this.name ? now + 1.6 : now; }
    const fading = this.name !== this.want; this.out.gain.setTargetAtTime(fading ? 0 : this.vol, now, fading ? .4 : .8);
    if (fading) { if (now < this.swap) return; this.name = this.want; this.step = 0; this.next = now + .5; }
    if (!this.vol) { this.next = Math.max(this.next, now + .1); return; }
    if (this.next < now - .3) this.next = now + .1;              // the page was asleep
    const t = TUNES[this.name]; while (this.next < now + .35) { this.play(c, this.out, t, this.step, this.next); this.step++; this.next += 30 / t.bpm; if (this.step % 192 === 0) this.next += 18; }
  }
};
