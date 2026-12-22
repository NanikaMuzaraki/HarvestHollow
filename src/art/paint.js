// A tiny pixel painter: shaded shapes reduced to short colour ramps (dark to light), then an ink outline
const mkCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const hexRGB = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const INK = '#2a1d2e';
const RAMP = {
  bark: ['#3b2530', '#5c3a36', '#83553f', '#a87650'], wood: ['#5a3730', '#87553a', '#b57d4b', '#d9a864', '#f0cd8b'],
  leaf: ['#1f4a3d', '#2f6b42', '#4c8f45', '#79b44d', '#b0d563'], leafSummer: ['#1c4740', '#22633f', '#3a853f', '#62a742', '#a0cb55'],
  leafAutumn: ['#6b2a2c', '#a3432b', '#d06a2c', '#eb9a3a', '#fbca5d'], leafWinter: ['#4f7189', '#7da3b5', '#b0ced8', '#dcecef', '#ffffff'],
  pine: ['#16393c', '#1f5147', '#2f6d4c', '#4b8c50', '#7bb05c'], blossom: ['#8d4468', '#c06a88', '#e795a5', '#f9c2c4', '#fff0e8'],
  rock: ['#4a4759', '#6d6a7c', '#9693a1', '#bfbcc2', '#e6e3e0'], red: ['#6b1f30', '#9e3034', '#cc4a3a', '#e8754a', '#f8a868'],
  cream: ['#8f7566', '#bfa283', '#e2cda3', '#f6e9c6', '#fffbe6'], straw: ['#8a5a2b', '#c08a38', '#e4b851', '#f7da7d', '#fff2b8'],
  teal: ['#173f4c', '#22606a', '#338789', '#5cb3a4', '#9adbbf'], purple: ['#432752', '#6b3c79', '#985a9f', '#c588bd', '#ecc0dc'],
  green: ['#22502f', '#3a7a37', '#63a43f', '#98cb52', '#cfe97f'], orange: ['#7c3323', '#b85425', '#e27e2c', '#f7a83f', '#ffd36d'],
  white: ['#8d8fa8', '#b8bccb', '#dcdfe2', '#f5f4ec', '#ffffff'], glass: ['#2d5a72', '#4c8ba0', '#84c0c6', '#c0e6da', '#f0fff2'],
  iron: ['#33384c', '#535c74', '#7f8ba0', '#b1bcc6', '#e3eaec'], copper: ['#5a2a1e', '#8f4a2a', '#c46e3a', '#e89a5a', '#ffc890'], steel: ['#2b3550', '#4c6a8f', '#86a8c8', '#c6def0', '#f4fbff'], gold: ['#6b4318', '#a8701f', '#dfa635', '#f7d36a', '#fff4c0'], brownegg: ['#8f5b46', '#bd8462', '#dfae86', '#f3d2ae', '#fff0d8']
};
class Paint {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Array(w * h).fill(null); }
  px(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c; return this; }
  get(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.d[y * this.w + x] : null; }
  rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.px(x + i, y + j, c); return this; }
  // A lit box: light top edge, dark bottom and right edge
  box(x, y, w, h, r) { return this.rect(x, y, w, h, r[2]).rect(x, y, w, 1, r[3]).rect(x, y + h - 1, w, 1, r[1]).rect(x + w - 1, y + 1, 1, h - 1, r[1]); }
  blob(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const u = (x + .5 - cx) / rx, v = (y + .5 - cy) / ry, r = u * u + v * v; if (r > 1) continue;
      const l = -u * .42 - v * .62 + Math.sqrt(1 - r) * .55; this.px(x, y, ramp[clamp(Math.floor((l + .5) / 1.42 * n + ((x + y) & 1 ? .12 : -.12)), 0, n - 1)]);
    } return this;
  }
  line(x1, y1, x2, y2, c, w = 1) { const n = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1) * 1.5)); for (let i = 0; i <= n; i++) this.rect(Math.round(lerp(x1, x2, i / n)), Math.round(lerp(y1, y2, i / n)), w, 1, c); return this; }
  // A little leaf from the stem to a tip, lighter on top
  frond(x1, y1, x2, y2, r) { this.line(x1, y1, x2, y2, r[1], 2); this.line(x1, y1 - 1, x2, y2 - 1, r[3]); return this.px(x2, y2 - 1, r[4]); }
  outline(c = INK) {
    const o = this.d.slice();
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (!this.get(x, y) && (this.get(x - 1, y) || this.get(x + 1, y) || this.get(x, y - 1) || this.get(x, y + 1))) o[y * this.w + x] = c;
    this.d = o; return this;
  }
  mirror() { const o = []; for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) o.push(this.d[y * this.w + this.w - 1 - x]); this.d = o; return this; }
  canvas() {
    const c = mkCanvas(this.w, this.h), g = c.getContext('2d'), im = g.createImageData(this.w, this.h);
    this.d.forEach((h, i) => { if (h) { const q = hexRGB(h); im.data[i * 4] = q[0]; im.data[i * 4 + 1] = q[1]; im.data[i * 4 + 2] = q[2]; im.data[i * 4 + 3] = 255; } });
    g.putImageData(im, 0, 0); return c;
  }
}
const paint = (w, h, f, line = INK) => { const p = new Paint(w, h); f(p); if (line) p.outline(line); return p.canvas(); };
