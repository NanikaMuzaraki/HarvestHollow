// Making your farmer, before a new farm starts (or before a visit): a name, a face and clothes. The choices are the ones in src/data/cosmetics.js that cost
// nothing, and whatever this player has bought on another farm. Nothing is kept until the button at the bottom.
const NAME_IDEAS = ['Juniper', 'Robin', 'Wilder', 'Clover', 'Sage', 'Rowan', 'Marlow', 'Hollis', 'Fern', 'Quinn', 'Bramble', 'Linden', 'Wren', 'Ellis', 'Tansy', 'Reed', 'Basil', 'Maple', 'Indigo', 'Perry', 'Sorrel', 'Briar', 'Arden', 'Olive', 'Moss'].filter(n => !Object.values(VILLAGERS).some(v => v.name === n) && n !== 'Wren');
const MAKER_ROWS = [['style', 'Hair'], ['hair', 'Hair colour'], ['face', 'Face'], ['eyes', 'Eyes'], ['skin', 'Skin'], ['shirt', 'Shirt'], ['pants', 'Overalls'], ['hat', 'Hat'], ['extra', 'Extra'], ['tint', 'Hat and scarf colour']];
const Maker = {
  wear: null, owned: [], name: '', turn: 0, past: [], visit: false,
  open(visit = false) {
    const o = myOutfit() || {}; this.owned = cleanOwned(o.owned); this.wear = cleanWear(o.wear, 0, this.owned); this.name = farmerName === 'Farmer' ? '' : farmerName; Object.assign(this, { visit, turn: 0, past: [] }); UI.open('maker'); const f = $('#makername'); if (f && !Pad.active) f.focus();
  },
  items(part) { return Object.entries(WEAR[part].items).filter(([id, q]) => !q.price || this.owned.includes(part + '.' + id)); },
  change(f) { this.past.push({ ...this.wear }); if (this.past.length > 40) this.past.shift(); f(); Snd.play('click'); },
  set(part, id) { if (this.wear[part] !== id && this.items(part).some(q => q[0] === id)) this.change(() => { this.wear[part] = id; }); },
  undo() { const w = this.past.pop(); if (w) { this.wear = w; Snd.play('click'); } },
  dice() {
    this.change(() => { for (const [part] of MAKER_ROWS) this.wear[part] = pick(this.items(part))[0]; if (Math.random() < .55) this.wear.hat = Math.random() < .5 ? 'none' : 'straw'; if (Math.random() < .6) this.wear.extra = 'none'; if (this.wear.face === 'soft' && this.wear.extra === 'beard') this.wear.extra = 'freckles'; });
  },
  rename(v) { this.name = v; const c = $('.maker figcaption'); if (c) c.textContent = cleanName(v) || 'Farmer'; },
  idea() { const l = NAME_IDEAS.filter(n => n !== this.name); this.name = pick(l); const f = $('#makername'); if (f) f.value = this.name; Snd.play('click'); },
  done() {
    setFarmerName(this.name || 'Farmer'); keep(WEAR_KEY, JSON.stringify({ wear: this.wear, owned: this.owned })); if (this.visit) { UI.open('friends'); return; } Game.fresh(true);
  },
  html() {
    const w = this.wear, look = (part, id) => wearURL({ ...w, hat: part === 'style' ? 'none' : w.hat, [part]: id }, 'down');
    const row = ([part, title]) => { const d = WEAR[part]; return `<h3>${title}</h3><div class="wears">${this.items(part).map(([id, q]) => { const on = w[part] === id, a = `data-do="make" data-part="${part}" data-id="${id}" aria-pressed="${on}" title="${q.name}"`, c = on ? 'on' : ''; return d.swatch ? `<button ${a} class="swatch ${c}" aria-label="${q.name}" style="--c:${WEAR_COLOUR[part](id)}"></button>` : d.words ? `<button ${a} class="word ${c}">${q.name}</button>` : part === 'style' ? `<button ${a} class="wear hairdo ${c}"><span class="head">${HAIRDO.has(id) ? `<img src="${HAIRDO.get(id)}" alt="">` : `<img class="px" data-hairdo="${id}" src="${look(part, id)}" alt="">`}</span><small>${q.name}</small></button>` : `<button ${a} class="wear ${c}"><span class="head"><img class="px" src="${look(part, id)}" alt=""></span><small>${q.name}</small></button>`; }).join('')}</div>`; };
    return `${X}<h2>${this.visit ? 'How you look' : 'Who is taking over the farm?'}</h2><div class="make"><div class="you"><figure class="frame"><img src="${youURL(w, 'calm')}" alt="Your farmer"><figcaption>${esc(cleanName(this.name) || 'Farmer')}</figcaption></figure>
      <div class="stand"><div class="glass"><img class="px" src="${wearURL(w, TURNS[this.turn])}" alt=""></div><div class="tools">${btn('makeTurn', 'Turn').replace('btn', 'btn quiet')}${btn('makeDice', 'Surprise me').replace('btn', 'btn quiet')}${btn('makeUndo', 'Undo', this.past.length > 0).replace('btn', 'btn quiet')}</div></div></div>
      <div class="scroll"><h3>Name</h3><div class="name"><input id="makername" data-set="maker" maxlength="14" value="${esc(this.name)}" placeholder="Farmer" aria-label="Your name" autocomplete="off" spellcheck="false">${btn('makeName', 'Suggest one').replace('btn', 'btn quiet')}</div>${MAKER_ROWS.map(row).join('')}</div></div>
      <div class="off"><p>${this.visit ? 'Your friends will see you like this.' : 'You can change your clothes and hair later, at any dresser or in the Wardrobe.'}</p>${btn('begin', this.visit ? 'Done' : 'Catch the bus')}</div>`;
  }
};
PANELS.maker = () => { if (!Maker.wear) return null; setTimeout(paintHairdos, 30); return Maker.html(); };
// The hair buttons show a painted head. Painting one takes a moment, so they are painted once, in one plain look (only the hair matters there),
// one a frame after the page opens; until then the button shows the little farmer
const HAIRDO = new Map();
function paintHairdos() {
  const img = document.querySelector('#panel img[data-hairdo]'); if (!img) return; const id = img.dataset.hairdo;
  if (!HAIRDO.has(id)) HAIRDO.set(id, youURL({ ...cleanWear({}, 0, []), hat: 'none', extra: 'none', style: id }, 'calm'));
  for (const m of document.querySelectorAll(`#panel img[data-hairdo="${id}"]`)) { m.src = HAIRDO.get(id); m.classList.remove('px'); m.removeAttribute('data-hairdo'); }
  requestAnimationFrame(paintHairdos);
}
Object.assign(CLICKS, { make: d => Maker.set(d.part, d.id), makeTurn: () => { Maker.turn = (Maker.turn + 1) % 4; }, makeDice: () => Maker.dice(), makeUndo: () => Maker.undo(), makeName: () => Maker.idea(), begin: () => Maker.done(), makeVisitor: () => Maker.open(true) });
