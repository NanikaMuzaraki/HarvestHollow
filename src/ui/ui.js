// HUD, messages and the panel frame. What is inside each panel is in src/ui/panels.js.
const $ = s => document.querySelector(s);
const icon = (id, cls = '') => `<img class="px ${cls}" src="${Art.url[id]}" alt="" draggable="false">`;
const slotHTML = (s, box, i, extra = '') => {
  const tip = s ? `${itemName(s)}|${ITEMS[s.id].desc}${TOOLS.includes(s.id) ? ' ' + TOOL_GAIN[s.id][toolLevel(s.id)] : ''}${ITEMS[s.id].sell ? ` Sells for ${itemPrice(s)}.` : ''}${ITEMS[s.id].eat ? ' Can be eaten.' : ''}` : '';
  return `<button class="slot ${extra}" data-do="slot" data-box="${box}" data-i="${i}" ${s ? `data-tip="${esc(tip)}" aria-label="${esc(itemName(s))}${s.n > 1 ? ', ' + s.n : ''}"` : 'aria-label="Empty"'}>${s ? icon(TOOLS.includes(s.id) ? toolArt(s.id, P) : s.id) + (s.n > 1 ? `<b>${s.n}</b>` : '') + (s.q ? `<i class="q q${s.q}"></i>` : '') : ''}</button>`;
};
const costHTML = c => Object.entries(c).map(([k, n]) => { const have = k === 'coins' ? S.coins : countOf(k); return `<span class="cost ${have >= n ? '' : 'short'}">${icon(k)}${k === 'coins' ? fmt(n) : `${Math.min(have, n)}/${n}`}</span>`; }).join('');

const UI = {
  panel: null, arg: null, dirty: true, tab: 'bag', from: -1, trying: null, turn: 0, html: '', hudHTML: {}, gains: new Map(), labels: new Map(),
  init() {
    $('#panel').addEventListener('click', e => this.click(e, false)); $('#panel').addEventListener('contextmenu', e => { e.preventDefault(); this.click(e, true); });
    $('#title').addEventListener('click', e => this.click(e, false)); $('#bedbar').addEventListener('click', e => this.click(e, false));
    $('#hotbar').addEventListener('click', e => { const b = e.target.closest('.slot'); if (b) Me.select(+b.dataset.i); e.target.blur && document.activeElement.blur(); });
    $('#clock').addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (b) { document.activeElement.blur(); this.book(b.dataset.tab); } });
    const tip = e => { const b = e.target.closest && e.target.closest('[data-tip]'), t = $('#tip'); if (t && b) { const [a, c] = b.dataset.tip.split('|'); t.innerHTML = `<b>${esc(a)}</b> ${esc(c)}`; } };
    $('#panel').addEventListener('pointerover', tip); $('#panel').addEventListener('focusin', tip);
    $('#panel').addEventListener('input', e => { const f = e.target.dataset.set; if (f === 'vol') { Snd.vol = e.target.value / 100; keep('harvest-hollow-volume', String(Snd.vol)); Snd.play('click'); } if (f === 'music') { Music.vol = e.target.value / 100; keep('harvest-hollow-music', String(Music.vol)); } if (f === 'maker') Maker.rename(e.target.value); if (f === 'code') e.target.value = cleanCode(e.target.value); });
    $('#panel').addEventListener('keydown', e => { if (e.target.id === 'word' && e.key === 'Enter') { e.preventDefault(); e.target.blur(); CLICKS.hearth(); this.dirty = true; } });
    $('#panel').addEventListener('change', e => { if (e.target.dataset.set === 'name') { setFarmerName(e.target.value); e.target.value = farmerName; if (Net.status === 'in') Net.send('hi', Co.hello()); } });
    $('#cut').addEventListener('click', e => Cut.click(e));
    $('#file').addEventListener('change', async e => { const f = e.target.files[0]; e.target.value = ''; if (f) Game.importFile(await f.text()); });
  },
  // ---- keys: returns true when the key was for the interface ----
  key(e) {
    const c = e.code;
    if (this.panel) {
      if (c === 'Escape' || (Game.on && this.panel === 'book' && { KeyI: 'bag', Tab: 'bag', KeyC: 'craft', KeyJ: 'journal', KeyN: 'map', KeyM: 'machines', KeyO: 'wear' }[c] === this.tab)) { this.close(); return true; }
      if (c === 'KeyE' && ['chest', 'bin', 'shop', 'machine', 'coop', 'barn'].includes(this.panel)) { this.close(); return true; }
      const t = { KeyI: 'bag', KeyC: 'craft', KeyJ: 'journal', KeyN: 'map', KeyM: 'machines', KeyO: 'wear' }[c]; if (t && this.panel === 'book' && Game.on) { this.book(t); return true; }
      return false;
    }
    if (!Game.on) return false;
    const t = { KeyI: 'bag', Tab: 'bag', KeyC: 'craft', KeyJ: 'journal', KeyN: 'map', KeyM: 'machines', KeyO: 'wear', Escape: 'settings' }[c]; if (t && !e.repeat) { this.book(t); return true; } return !!t;
  },
  focusFirst() { this.draw(); const f = $('#panel [data-first]'); if (f) f.focus({ preventScroll: true }); },
  book(tab) { this.tab = tab; this.open('book'); },
  open(name, arg = null) { if (this.panel !== name) Snd.play('click'); this.panel = name; this.arg = arg; this.from = -1; this.trying = null; this.html = ''; this.enter = true; In.keys.clear(); In.down = false; this.draw(); const f = $('#panel [data-first]') || $('#panel .close'); if (f) f.focus({ preventScroll: true }); },
  close() { const was = this.panel; if (was === 'book') keepOutfit(); this.panel = null; this.from = -1; this.html = ''; const p = $('#panel'); p.hidden = true; p.innerHTML = ''; this.dirty = true; if (was === 'morning') Game.awake(); },
  draw() {
    const p = $('#panel'); if (!this.panel) return; if (p.contains(document.activeElement) && document.activeElement.tagName === 'INPUT' && this.html) return;
    const body = PANELS[this.panel] && PANELS[this.panel](this.arg); if (!body) return this.close(); if (body === this.html) return;
    const old = p.querySelector('.scroll'), y = old ? old.scrollTop : 0, a = document.activeElement, all = () => [...p.querySelectorAll('button,input')], n = p.contains(a) ? all().indexOf(a) : -1, sig = e => JSON.stringify({ ...e.dataset }), was = n >= 0 && Object.keys(a.dataset).length ? sig(a) : '', tip = $('#tip') ? $('#tip').innerHTML : '';
    this.html = body; const hint = Pad.active ? `<p class="padhint">${Pad.key('a')} choose ${/slot/.test(body) ? `${Pad.key('x')} move one ` : ''}${Pad.key('b')} close${this.panel === 'book' ? ` ${Pad.key('lb')}${Pad.key('rb')} pages` : ''}</p>` : '';
    p.innerHTML = `<div class="sheet ${this.panel} ${this.panel === 'book' ? 't-' + this.tab : ''} ${this.enter ? 'enter' : ''}" role="dialog" aria-modal="true">${body}${hint}</div>`; this.enter = false; p.hidden = false;
    const s = p.querySelector('.scroll'); if (s) s.scrollTop = y; if (n >= 0) { const l = all(), same = was && l.filter(e => sig(e) === was && !e.disabled), e = same && same.length === 1 ? same[0] : l[n]; if (e) e.focus({ preventScroll: true }); }   // the same button if it is still there, else the one in the same place if (tip && $('#tip')) $('#tip').innerHTML = tip;
  },
  click(e, right) {
    const b = e.target.closest('[data-do]'); if (!b || b.disabled) return; const d = b.dataset, one = right || e.shiftKey; if (right && d.do !== 'slot') return;
    if (d.do === 'slot') this.slot(d.box, +d.i, one); else if (CLICKS[d.do]) CLICKS[d.do](d);
    this.dirty = true;
  },
  slot(box, i, one) {
    const n = one ? 1 : 0;
    if (box === 'chest') return run('fetch', this.arg, i, n); if (box === 'bin') return run('unship', i, n);
    if (this.panel === 'chest') return run('store', this.arg, i, n); if (this.panel === 'bin') return run('ship', i, n);
    if (this.panel === 'machine') return run('store', this.arg, i, n);
    if (this.from < 0) { if (P.inv[i]) this.from = i; } else { if (this.from !== i) run('swap', this.from, i); this.from = -1; }
    Snd.play('click');
  },
  // ---- messages ----
  toast(text, tone = '') {
    const box = $('#toasts'); if ([...box.children].some(c => c.textContent === text && !c.classList.contains('out'))) return;
    const el = document.createElement('div'); el.className = 'toast ' + (['good', 'bad'].includes(tone) ? tone : ''); el.textContent = text; box.append(el); while (box.children.length > 4) box.firstChild.remove();
    setTimeout(() => el.classList.add('out'), 3600); setTimeout(() => el.remove(), 4000);
  },
  gain(s) {
    const key = s.id + s.q; let g = this.gains.get(key); if (!g) { g = { n: 0, el: document.createElement('div') }; g.el.className = 'gain'; $('#gains').append(g.el); this.gains.set(key, g); }
    g.n += s.n; g.el.innerHTML = `${icon(s.id)}<span>${esc(itemName(s))}</span><b>+${g.n}</b>`; clearTimeout(g.t); g.t = setTimeout(() => { g.el.remove(); this.gains.delete(key); }, 2400); this.dirty = true;
  },
  goal(id) { const g = GOALS.find(q => q.id === id); if (!g) return; this.toast(`Done: ${g.text}${g.reward ? `. +${g.reward} coins` : ''}`, 'good'); setTimeout(() => Snd.play('goal'), 250); this.dirty = true; },
  // ---- HUD ----
  put(sel, html) { if (this.hudHTML[sel] !== html) { this.hudHTML[sel] = html; $(sel).innerHTML = html; } },
  frame() {
    document.body.classList.toggle('playing', Game.on); document.body.classList.toggle('paging', !!this.panel); if (this.dirty) { this.dirty = false; if (Game.on) this.hud(); this.draw(); if (!Game.on) this.titleMenu(); }
    if (!Game.on) return;
    const a = !this.panel && !Cut.on && !Me.inBed() && Me.target(false); this.put('#prompt', a ? (a.act ? Pad.key('x', 'E') : '') + `<span>${esc(a.text)}</span>` : ''); $('#prompt').hidden = !a;
    this.names();
  },
  hud() {
    const w = S.weather === 'sun' && (S.min >= 1140 || S.min < 360) ? 'moon' : S.weather;
    this.put('#clock', `<div class="date"><span>${Mine.floor ? `Mine, floor ${Mine.floor}` : `${SEASONS[seasonOf()]} ${dayOfSeason()}`}</span>${icon(w)}</div><div class="time">${clockText(S.min)}</div><div class="coins">${icon('coins')}<span>${fmt(S.coins)}</span></div><div class="keys"><button data-do="book" data-tab="bag">Bag ${Pad.key('back', 'I')}</button><button data-do="book" data-tab="journal">Journal ${Pad.active ? '' : '<kbd>J</kbd>'}</button><button data-do="book" data-tab="map">Map ${Pad.active ? '' : '<kbd>N</kbd>'}</button><button data-do="book" data-tab="settings">Menu ${Pad.key('start', 'Esc')}</button></div>`);
    const hp = Math.round(Mine.hp); $('#health').hidden = !Mine.floor && hp >= MAX_HP; this.put('#health', `<div class="tube"><i style="height:${hp}%" class="${hp < 30 ? 'low' : ''}"></i></div><span>${hp}</span>`); $('#health').title = 'Health';
    this.put('#energy', `<div class="tube"><i style="height:${P.energy}%" class="${P.energy < 20 ? 'low' : ''}"></i></div><span>${P.energy}</span>`); $('#energy').title = 'Energy';
    const s = held(); this.put('#held', s ? `${esc(itemName(s))}${s.id === 'can' ? ` <em>${P.water}/${canSize()}</em>` : ITEMS[s.id].eat ? ` <em>${Pad.key('y', 'F')} eat</em>` : ''}` : '');
    $('#hotbar').dataset.lb = Pad.active ? Pad.name('lb') : ''; $('#hotbar').dataset.rb = Pad.active ? Pad.name('rb') : '';
    this.put('#hotbar', P.inv.slice(0, HOTBAR).map((q, i) => slotHTML(q, 'hot', i, i === P.sel ? 'on' : '').replace('</button>', `<u>${(i + 1) % 10}</u></button>`)).join(''));
    const sp = storyPart(), g = currentGoal(), n = g && Math.min(g.now(S), g.max); this.put('#goal', (g ? `<b>${esc(g.text)}</b>${g.max > 1 ? `<em>${n}/${g.max}</em>` : ''}<p>${esc(g.hint)}</p>` : '') + (sp ? `<p class="tale"><img class="px" src="${Art.url.lantern}" alt="Story:"> ${esc(sp.task)}${sp.stat ? ` (${storyStat(sp)}/${sp.stat[2]})` : ''}</p>` : '')); $('#goal').hidden = !g && !sp;
    const inn = Me.inBed(); $('#bedbar').hidden = !inn; if (inn) this.put('#bedbar', `<b>Tucked in${P.spouse && villagerAt(P.spouse).asleep ? ` beside ${VILLAGERS[P.spouse].name}` : ''}</b><span>${Object.keys(S.beds).length} of ${Co.present().length} farmers are in bed. The night starts when everyone is.</span><button data-do="getup">Get up again</button>`);
    this.put('#party', Net.status === 'in' ? [myPid, ...[...Co.mates.values()].map(m => m.pid)].filter(p => S.farmers[p]).map(p => `<span><i style="background:${LOOKS[S.farmers[p].look & 3].tag}"></i>${esc(S.farmers[p].name)}${p in S.beds ? ' (in bed)' : ''}</span>`).join('') : '');
  },
  names() {                                                    // name tags over the other farmers
    for (const [id, el] of this.labels) if (!Co.mates.has(id)) { el.remove(); this.labels.delete(id); }
    for (const m of Co.mates.values()) {
      const f = S.farmers[m.pid]; let el = this.labels.get(m.id); if (!el) { el = document.createElement('div'); el.className = 'name'; $('#names').append(el); this.labels.set(m.id, el); }
      const [x, y] = View.screen(m.x, m.y - 31), show = f && m.seen && (m.z || 0) === Mine.floor && !(m.pid in S.beds) && x > 0 && y > 0 && x < innerWidth && y < innerHeight; el.hidden = !show; if (show) { if (el.textContent !== f.name) el.textContent = f.name; el.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px) translate(-50%,-100%)`; }
    }
  },
  titleMenu() {
    const s = Game.stored; this.put('#menu', `${s ? `<button class="big" data-do="continue"><b>Continue</b><span>${SEASONS[seasonOf(s.day)]} ${dayOfSeason(s.day)}, year ${yearOf(s.day)}. ${fmt(s.coins)} coins</span></button>` : ''}
      <button class="big ${s ? 'plain' : ''}" data-do="new"><b>New farm</b>${s ? '' : '<span>Ten turnip seeds and a lot of weeds</span>'}</button>
      <button class="big plain" data-do="friends"><b>Play with friends</b></button><button class="big plain" data-do="import"><b>Load a farm file</b></button>${Net.note ? `<p class="note ${Net.bad ? 'bad' : ''}">${esc(Net.note)}</p>` : ''}`);
  }
};
