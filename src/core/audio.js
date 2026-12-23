// Every sound is synthesised on the spot; there are no audio files
const Snd = {
  ctx: null, vol: .6, hush: false, last: {},
  wake() { if (!this.ctx) try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; } if (this.ctx.state === 'suspended') this.ctx.resume(); },
  tone(f, t, d, v = .2, type = 'triangle', f2 = f) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain(), s = c.currentTime + t; o.type = type; o.frequency.setValueAtTime(f, s); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), s + d);
    g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(v * this.vol, s + .006); g.gain.exponentialRampToValueAtTime(.0001, s + d); o.connect(g).connect(c.destination); o.start(s); o.stop(s + d + .02);
  },
  hiss(t, d, v, f, type = 'bandpass', f2 = f) {
    const c = this.ctx; if (!this.noise) { this.noise = c.createBuffer(1, c.sampleRate, c.sampleRate); const a = this.noise.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; }
    const n = c.createBufferSource(), q = c.createBiquadFilter(), g = c.createGain(), s = c.currentTime + t; n.buffer = this.noise; q.type = type; q.frequency.setValueAtTime(f, s); q.frequency.exponentialRampToValueAtTime(f2, s + d);
    g.gain.setValueAtTime(v * this.vol, s); g.gain.exponentialRampToValueAtTime(.0001, s + d); n.connect(q).connect(g).connect(c.destination); n.start(s, Math.random() * .4, d + .02);
  },
  play(name) {
    if (!SOUNDS[name] || !this.ctx || !this.vol || this.ctx.state !== 'running') return; const now = this.ctx.currentTime; if (now - (this.last[name] || -1) < .04) return; this.last[name] = now;
    SOUNDS[name]((...a) => this.tone(...a), (...a) => this.hiss(...a));
  }
};
const tune = (T, notes, gap, len, v, type) => notes.forEach((f, i) => T(f, i * gap, len, v, type));
const SOUNDS = {
  hoe(T, N) { N(0, .12, .5, 500, 'lowpass', 200); T(130, 0, .1, .3, 'sine', 60); },
  water(T, N) { N(0, .3, .2, 1800, 'bandpass', 900); T(900, .05, .08, .05, 'sine', 1400); T(700, .14, .08, .05, 'sine', 1200); },
  fill(T) { for (let i = 0; i < 4; i++) T(300 + i * 120, i * .07, .1, .1, 'sine', 500 + i * 140); },
  chop(T, N) { N(0, .07, .5, 1400); T(210, 0, .09, .3, 'square', 90); }, fell(T, N) { N(0, .5, .4, 700, 'lowpass', 150); T(110, .3, .3, .4, 'sine', 40); },
  pick(T, N) { T(1500, 0, .07, .12, 'square', 900); N(0, .05, .3, 3000); }, crack(T, N) { T(900, 0, .08, .12, 'square', 300); N(0, .25, .5, 1200, 'lowpass', 250); },
  rustle(T, N) { N(0, .14, .25, 3200, 'bandpass', 1800); }, plant(T, N) { T(320, 0, .07, .16, 'sine', 200); N(.02, .06, .2, 900); },
  harvest(T) { T(420, 0, .09, .2, 'triangle', 760); T(760, .07, .12, .16); }, plop(T) { T(260, 0, .1, .24, 'sine', 480); }, cast(T, N) { N(0, .14, .12, 2400); T(700, 0, .12, .08, 'sine', 1200); }, bite(T) { T(880, 0, .06, .16, 'square', 880); T(1175, .08, .08, .14, 'square', 1175); }, hello(T) { T(520, 0, .08, .12, 'triangle', 620); T(700, .09, .1, .12, 'triangle', 760); }, place(T, N) { T(180, 0, .1, .3, 'sine', 90); N(0, .06, .3, 700); },
  coin(T) { T(988, 0, .08, .09, 'square'); T(1319, .07, .22, .09, 'square'); }, craft(T) { tune(T, [392, 523, 659], .07, .14, .16); },
  build(T, N) { [0, .16, .32].forEach(t => { N(t, .06, .5, 900); T(200, t, .08, .3, 'square', 110); }); [523, 659, 784].forEach((f, i) => T(f, .5 + i * .08, .25, .16)); },
  eat(T, N) { N(0, .06, .3, 1500); N(.1, .06, .3, 1300); }, cluck(T) { T(620, 0, .06, .1, 'sawtooth', 420); T(520, .09, .05, .08, 'sawtooth', 700); T(700, .16, .1, .1, 'sawtooth', 380); },
  moo(T) { T(150, 0, .55, .2, 'sawtooth', 118); T(300, 0, .5, .05, 'triangle', 236); T(112, .45, .3, .12, 'sawtooth', 96); }, milk(T, N) { N(0, .1, .25, 2400, 'bandpass', 3200); N(.16, .1, .22, 2600, 'bandpass', 3400); T(700, .3, .1, .08, 'sine', 900); },
  baa(T) { [0, .07, .14, .21, .28].forEach((t, i) => T(330 - i * 8, t, .09, .13 - i * .015, 'sawtooth', 300 - i * 8)); },
  ladder(T, N) { [0, .12, .24, .36].forEach((t, i) => { T(420 - i * 30, t, .05, .1, 'square', 300); N(t, .04, .15, 1800); }); }, swish(T, N) { N(0, .12, .28, 900, 'bandpass', 3200); },
  thud(T, N) { N(0, .1, .45, 600, 'lowpass', 120); T(150, 0, .1, .28, 'sine', 70); }, hurt(T) { T(330, 0, .16, .18, 'square', 110); T(220, .05, .14, .1, 'sawtooth', 90); },
  pop(T) { T(300, 0, .12, .2, 'sine', 900); T(900, .08, .1, .08, 'triangle', 1300); }, rock(T, N) { N(0, .3, .4, 300, 'lowpass', 90); T(80, 0, .3, .25, 'sine', 50); },
  ding(T) { T(1175, 0, .4, .12, 'sine'); T(1760, .02, .3, .06, 'sine'); }, click(T) { T(520, 0, .04, .1, 'triangle', 420); }, no(T) { T(180, 0, .12, .14, 'triangle', 140); },
  talk(T) { T(300 + Math.random() * 60, 0, .03, .035, 'triangle', 280); },
  bell(T) { [0, 1.1, 2.2].forEach(t => { T(523, t, 1.4, .2, 'sine', 520); T(1318, t, .8, .07, 'sine', 1310); T(262, t, 1.6, .12, 'triangle', 260); }); },
  lantern(T) { [262, 330, 392, 523, 659, 784, 1046].forEach((f, i) => T(f, i * .16, 1.5, .12, 'triangle', f)); },
  door(T, N) { N(0, .08, .35, 500, 'lowpass', 200); T(190, 0, .12, .12, 'triangle', 130); N(.14, .06, .3, 900, 'lowpass', 300); },
  piano(T) { [[392, 0], [494, .18], [587, .36], [784, .54], [740, .8], [587, .98], [494, 1.16], [523, 1.34], [392, 1.6], [196, 0], [247, .54], [220, 1.16], [196, 1.6]].forEach(([f, t]) => T(f, t, .7, .13, 'triangle')); },
  purr(T) { for (let i = 0; i < 6; i++) T(62, i * .09, .07, .22, 'sawtooth', 54); T(640, 0, .22, .06, 'triangle', 420); },
  goal(T) { tune(T, [523, 659, 784, 1047], .09, .3, .16); }, morning(T) { tune(T, [392, 494, 587, 784, 988], .13, .5, .13); }, night(T) { tune(T, [523, 440, 349, 262], .16, .5, .13, 'sine'); }
};
