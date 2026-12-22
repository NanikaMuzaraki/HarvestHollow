// Each panel returns its HTML. Buttons carry data-do="name", handled in CLICKS below.
const X = '<button class="close" data-do="close" aria-label="Close">&times;</button>';
const bagHTML = (from = -1) => `<div class="slots bag">${P.inv.map((s, i) => slotHTML(s, 'bag', i, (i < HOTBAR ? 'hot ' : '') + (i === from ? 'picked' : ''))).join('')}</div>`;
const TIP = t => `<p id="tip">${t}</p>`;
const btn = (act, label, ok = true, extra = '') => `<button class="btn" data-do="${act}" ${extra} ${ok ? '' : 'disabled'}>${label}</button>`;
const sign = (title, text) => `${X}<h2>${title}</h2><p>${text}</p>${btn('close', 'Close', true, 'data-first')}`;

const PANELS = {
  book() {
    const tabs = [['bag', 'Bag'], ['craft', 'Crafting'], ['journal', 'Journal'], ['machines', 'Machines'], ['wear', 'Wardrobe'], ['friends', 'Friends'], ['settings', 'Settings']];
    return `${X}<nav>${tabs.map(([id, n]) => `<button data-do="tab" data-tab="${id}" class="${UI.tab === id ? 'on' : ''}" ${UI.tab === id ? 'aria-current="page" data-first' : ''}>${n}</button>`).join('')}</nav><div class="scroll">${BOOK[UI.tab]()}</div>`;
  },
  chest(k) { const c = S.objs[k]; return c && c.items ? `${X}<h2>Storage chest</h2><div class="slots">${c.items.map((s, i) => slotHTML(s, 'chest', i)).join('')}</div><h3>Your bag</h3>${bagHTML()}${TIP('Click to move a whole stack. Right-click or Shift-click moves one.')}` : null; },
  bin() { const sum = S.bin.reduce((a, s) => a + (s ? itemPrice(s) * s.n : 0), 0); return `${X}<h2>Shipping bin <em>${icon('coins')}${fmt(sum)} tonight</em></h2><div class="slots">${S.bin.map((s, i) => slotHTML(s, 'bin', i)).join('')}</div><h3>Your bag</h3>${bagHTML()}${TIP('What is in the bin overnight gets sold. Until then you can take it back.')}`; },
  shop() {
    const packet = (id, price, sub) => `<article class="packet" style="--c:${packetColour(id)}" data-tip="${esc(ITEMS[id].name + '|' + ITEMS[id].desc)}"><header>${esc(ITEMS[id].name.replace(' Seeds', ''))}</header>${icon(id.replace('_seed', ''), 'pic')}<p>${sub}</p><footer>${icon('coins')}<b>${price}</b></footer><div><button data-do="buy" data-id="${id}" data-n="1" ${S.coins < price ? 'disabled' : ''}>Buy 1</button><button data-do="buy" data-id="${id}" data-n="5" ${S.coins < price * 5 ? 'disabled' : ''}>Buy 5</button></div></article>`;
    const seeds = Object.entries(CROPS).filter(([, c]) => c.season === seasonOf()), left = DAYS_IN_SEASON - dayOfSeason(), hens = S.coop.hens.length;
    const talk = !S.coop.built ? 'That old coop of yours could be standing again. Bring wood and coins to it, and I can find you a hen.' : left < 6 ? `Only ${left} ${left === 1 ? 'day' : 'days'} left of ${SEASONS[seasonOf()].toLowerCase()}. Check how long a crop takes before you plant it.` : S.next === 'rain' ? 'My knee says rain tomorrow. You can leave the can at home.' : pick(['Everything here grew within a day\'s walk.', 'Sprinklers! Less carrying, more sitting.', 'Plant something slow and something quick. That is my whole secret.'], () => hash2(S.day, 1, 7));
    return `${X}<div class="keeper"><div class="face"><img class="px" src="${Art.url.elara}" alt="Elara"></div><div><h2>Elara's stall <em>${icon('coins')}${fmt(S.coins)}</em></h2><p>&ldquo;${talk}&rdquo;</p></div></div><div class="scroll"><h3>${SEASONS[seasonOf()]} seeds</h3><div class="packets">${seeds.map(([id, c]) => packet(id + '_seed', c.seed, `${c.days} days${c.again ? `, then every ${c.again}` : ''}<br>Sells for ${c.sell}${c.yield ? ` (${c.yield} each time)` : ''}`)).join('')}</div>
      <h3>For the farm</h3><div class="packets">${SHOP_SUPPLIES.map(s => packet(s.id, s.price, s.id === 'sprinkler' ? 'Waters four tiles<br>every morning' : 'One bundle feeds<br>one hen for a day')).join('')}<article class="packet" style="--c:#985a9f"><header>Hen</header>${icon('hen', 'pic')}<p>${S.coop.built ? `Lays an egg a day<br>${hens} of ${MAX_HENS} in your coop` : 'Needs a coop<br>to live in'}</p><footer>${icon('coins')}<b>${HEN_COST}</b></footer><div><button data-do="hen" ${S.coop.built && hens < MAX_HENS && S.coins >= HEN_COST ? '' : 'disabled'}>${hens >= MAX_HENS ? 'Coop is full' : 'Buy'}</button></div></article></div></div>`;
  },
  machine(k) {
    const m = S.objs[k]; if (!m || !MACHINES[m.t].minutes) return null; const st = machineState(k), c = chestsBeside(k).length;
    return `${X}<h2>${MACHINES[m.t].name} <em class="st ${st}">${STATE_TEXT[st]}</em></h2><p>${m.in ? `${ITEMS[m.in.id].name} inside. Ready in ${hoursLeft(m)}.` : m.out ? `${ITEMS[m.out.id].name} is ready.` : 'Hold a crop and press E to put it in.'}</p>
      <p>${c ? `Next to ${c === 1 ? 'a chest' : c + ' chests'}: takes crops from it and puts the preserves back.` : 'Put a chest on one of its four sides and it will feed itself.'}</p>${m.out ? btn('take', 'Take it out', true, `data-k="${k}" data-first`) : ''}${toggles(k, m)}`;
  },
  bed: () => `${X}<h2>Go to bed?</h2><p>${S.min < 1080 ? 'It is still early. ' : ''}The day ends${Co.present().length > 1 ? ' when everyone is in bed' : ''}, the bin is sold, and the farm is saved.</p><div class="row">${btn('sleep', 'Sleep until morning', true, 'data-first')}${btn('close', 'Not yet')}</div>`,
  coop: () => S.coop.built ? null : `${X}<h2>The old coop</h2><p>The roof fell in years ago, but the stones are good. Rebuilt, it holds four hens.</p><p class="costs">${costHTML(COOP_COST)}</p>${btn('coop', 'Rebuild the coop', canPay(COOP_COST), 'data-first')}`,
  bridge: () => S.bridge ? null : `${X}<h2>The broken bridge</h2><p>The south field is on the other side: twice the room, and nobody has cut the trees there for years.</p><p class="costs">${costHTML(BRIDGE_COST)}</p>${btn('bridge', 'Repair the bridge', canPay(BRIDGE_COST), 'data-first')}`,
  southsign: () => sign('South field', 'Mind the third plank.'),
  roadsign: () => sign('To Hollow Village', 'The road is washed out. The village, its shops and its people come in a later version.'),
  confirmNew: () => `${X}<h2>Start over?</h2><p>A new farm replaces the one you have (day ${Game.stored ? Game.stored.day : 1}). Save it to a file first if you want to keep it.</p><div class="row">${btn('exportStored', 'Save it to a file', true, 'data-first')}${btn('reallyNew', 'Replace it')}</div>`,
  friends: () => `${X}<h2>Play with friends</h2>${nameField()}<h3>Visit a friend</h3><p>Ask for the code of their farm. Up to four can farm together.</p><div class="row"><input data-set="code" id="code" maxlength="24" placeholder="Farm code" aria-label="Farm code" value="${esc(Game.invite)}">${btn('join', 'Join', Net.status === 'off')}</div>${Net.status !== 'off' ? btn('leave', 'Cancel') : ''}${netNote()}
    <h3>Invite friends to your farm</h3><p>Continue or start your farm, then open the Friends page in the menu.</p>${Game.friendFarm ? `<h3>The last farm you visited</h3><p>You have a copy from ${SEASONS[seasonOf(Game.friendFarm.day)].toLowerCase()} ${dayOfSeason(Game.friendFarm.day)}. If your friend cannot open it, you can.</p>${btn('friendFarm', 'Open the copy')}` : ''}`,
  morning(r) {
    const rows = r.sold.map(s => `<li>${icon(s.id)}<span>${s.n > 1 ? s.n + ' ' : ''}${esc(itemName(s))}</span><b>${fmt(s.v)}</b></li>`).join(''), notes = [];
    if (r.down.length) { const me = r.down.includes(myPid), names = [...(me ? ['You'] : []), ...r.collapsed.filter((n, i) => r.down[i] !== myPid).map(esc)]; notes.push(`${names.join(' and ')} fell asleep outside. Someone carried ${me ? 'you' : 'them'} home, but ${fmt(r.lost)} coins are missing.`); }
    if (r.newSeason) notes.push(`${SEASONS[seasonOf()]} is here.${r.withered ? ` ${r.withered} ${r.withered === 1 ? 'crop' : 'crops'} from last season withered.` : ''}`);
    if (r.hungry) notes.push(`${r.hungry} ${r.hungry === 1 ? 'hen' : 'hens'} went hungry. Fill the trough.`);
    notes.push({ rain: 'It is raining, so every bed is watered already.', snow: 'Snow is falling.', sun: 'A clear morning.' }[S.weather] + { rain: ' Rain tomorrow.', snow: ' Snow tomorrow.', sun: '' }[S.next]);
    return `<h2>${SEASONS[seasonOf()]} ${dayOfSeason()}</h2>${rows ? `<ul class="sold">${rows}</ul><p class="total">Sold overnight <b>${icon('coins')}${fmt(r.total)}</b></p>` : '<p>Nothing was in the shipping bin.</p>'}<p>${notes.join('<br>')}</p>${btn('close', 'Start the day', true, 'data-first')}`;
  }
};
const hoursLeft = m => { const h = Math.floor(m.left / 60), q = m.left % 60; return `${h ? h + ' h ' : ''}${q ? q + ' min' : ''}`.trim(); };
const toggles = (k, m) => `<div class="row"><button class="switch ${m.on ? 'on' : ''}" data-do="toggle" data-k="${k}" data-what="on" aria-pressed="${!!m.on}"><i></i>Takes new crops</button><button class="switch ${m.auto ? 'on' : ''}" data-do="toggle" data-k="${k}" data-what="auto" aria-pressed="${!!m.auto}"><i></i>Uses chests beside it</button></div>`;
const packetColour = id => ({ turnip_seed: '#985a9f', potato_seed: '#87553a', cauliflower_seed: '#338789', tomato_seed: '#b63c35', corn_seed: '#a8762a', pumpkin_seed: '#b85425', cranberry_seed: '#9e3034', winterroot_seed: '#4c8ba0', sprinkler: '#22606a', hay: '#a8762a' })[id] || '#3a7a37';
const nameField = () => `<label class="field">Your name <input data-set="name" maxlength="14" value="${esc(farmerName)}" autocomplete="off"></label>`;
const netNote = () => Net.note ? `<p class="note ${Net.bad ? 'bad' : ''}" role="status">${esc(Net.note)}</p>` : '';

const TURNS = ['down', 'right', 'up', 'left'];
const BOOK = {
  wear() {
    const t = UI.trying, now = cleanWear(P.wear, P.look), w = t ? { ...now, [t.part]: t.id } : now, it = t && wearItem(t.part, t.id);
    const row = (part, { name, items, swatch }) => `<h3>${name}</h3><div class="wears">${Object.entries(items).map(([id, q]) => { const own = ownsWear(P, part, id), on = w[part] === id;
      return `<button data-do="wear" data-part="${part}" data-id="${id}" class="${swatch ? 'swatch' : 'wear'} ${on ? 'on' : ''}" aria-pressed="${on}" title="${q.name}" aria-label="${q.name}${own ? '' : `, ${q.price} coins`}" ${swatch ? `style="--c:${WEAR_COLOUR[part](id)}"` : ''}>${swatch ? '' : `<span class="head"><img class="px" src="${wearURL({ ...now, [part]: id }, id === 'pack' ? 'up' : 'down')}" alt=""></span>${own ? '' : `<small>${icon('coins')}${fmt(q.price)}</small>`}`}</button>`; }).join('')}</div>`;
    return `<div class="closet"><div class="mirror"><div class="glass"><img class="px" src="${wearURL(w, TURNS[UI.turn])}" alt="Your farmer"></div>${btn('turn', 'Turn around')}<div class="deal">${t ? `<b>${it.name}</b><span>${icon('coins')}${fmt(it.price)}</span>${S.coins < it.price ? `<p>You have ${fmt(S.coins)}</p>` : ''}${btn('buyWear', 'Buy and wear', S.coins >= it.price)}${btn('untry', 'Take it off')}` : '<p>Clothes only change how you look. What you buy stays yours.</p>'}</div></div><div>${Object.entries(WEAR).map(([part, d]) => row(part, d)).join('')}</div></div>`;
  },
  bag: () => `${bagHTML(UI.from)}${TIP(UI.from >= 0 ? 'Now click where it should go.' : 'The first row is what you carry in hand. Click an item, then another slot, to move it.')}${UI.from >= 0 && P.inv[UI.from] && ITEMS[P.inv[UI.from].id].eat ? btn('eat', `Eat ${esc(ITEMS[P.inv[UI.from].id].name.toLowerCase())}`) : ''}`,
  craft: () => RECIPES.map((r, i) => `<div class="line">${icon(r.id, 'pic')}<div><b>${ITEMS[r.id].name}</b><p>${ITEMS[r.id].desc}</p>${recipeOpen(r) ? `<p class="costs">${costHTML(r.cost)}</p>` : `<p class="locked">Unlocks when your farm has sold goods for ${fmt(r.needEarned)} coins. ${fmt(S.earned)} so far.</p>`}</div>${btn('craft', 'Build', recipeOpen(r) && canPay(r.cost), `data-i="${i}"`)}</div>`).join(''),
  journal() {
    const l = farmLevel(), d = dayOfSeason(), next = levelXp(l + 1), t = S.stats;
    return `<h3>First steps</h3><ul class="goals">${GOALS.map(g => `<li class="${S.goals[g.id] ? 'done' : ''}">${esc(g.text)}</li>`).join('')}</ul><h3>${SEASONS[seasonOf()]}, year ${yearOf()}</h3><div class="cal">${Array.from({ length: DAYS_IN_SEASON }, (_, i) => `<span class="${i + 1 < d ? 'past' : i + 1 === d ? 'now' : ''}">${i + 1}</span>`).join('')}</div><p>Tomorrow: ${{ sun: 'clear', rain: 'rain', snow: 'snow' }[S.next]}. ${DAYS_IN_SEASON - d} days until ${SEASONS[(seasonOf() + 1) % 4].toLowerCase()}.</p>
      <h3>Farming level ${l}</h3><div class="bar"><i style="width:${l >= 10 ? 100 : Math.round((S.xp - levelXp(l)) / (next - levelXp(l)) * 100)}%"></i></div><p>${fmt(t.harvested)} crops harvested, ${fmt(t.eggs)} eggs, ${fmt(t.made)} preserves. ${fmt(S.earned)} coins earned.</p>${S.coop.hens.length ? `<h3>Hens</h3>${S.coop.hens.map(h => `<div class="hen"><b>${esc(h.name)}</b><div class="bar"><i style="width:${h.love}%"></i></div><span>${h.petted ? 'Petted today' : 'Not petted yet'}</span></div>`).join('')}<p>${S.coop.hay} hay in the trough. They eat ${S.coop.hens.length} a day.</p>` : ''}`;
  },
  machines() {
    const list = Object.keys(S.objs).filter(k => MACHINES[S.objs[k].t] && MACHINES[S.objs[k].t].minutes), sp = Object.keys(S.objs).filter(k => S.objs[k].t === 'sprinkler'), used = new Set(); let beds = 0;
    for (const k of sp) for (const [dx, dy] of MACHINES.sprinkler.water) used.add(at(k % MW + dx, Math.floor(k / MW) + dy)); for (const k in S.soil) if (S.soil[k].crop && !S.soil[k].crop.dead) beds++;
    const wet = [...used].filter(k => S.soil[k] && S.soil[k].crop && !S.soil[k].crop.dead).length;
    return `<div class="line">${icon('sprinkler', 'pic')}<div><b>${sp.length} ${sp.length === 1 ? 'sprinkler' : 'sprinklers'}</b><p>They water ${wet} of your ${beds} planted beds every morning.</p></div></div>${list.map(k => { const m = S.objs[k], st = machineState(k), c = chestsBeside(+k)[0]; return `<div class="line">${icon(m.t, 'pic')}<div><b>${MACHINES[m.t].name}</b> <em class="st ${st}">${STATE_TEXT[st]}</em><p>${m.in ? `${ITEMS[m.in.id].name}, ${hoursLeft(m)} left. ` : m.out ? `${ITEMS[m.out.id].name}. ` : ''}${c ? `Chest: ${c.items.filter(Boolean).length} of ${c.items.length} slots used.` : 'No chest beside it.'}</p>${toggles(k, m)}</div></div>`; }).join('') || '<p>No machines yet. A preserves jar is the first one you can build.</p>'}`;
  },
  friends() {
    if (Net.status === 'off') return `${nameField()}<p>Up to three friends can join your farm. You share the land, the coins and the days. Everyone has their own bag and energy.</p>${btn('host', 'Open my farm to friends')}${netNote()}`;
    const link = Co.link(), ids = [myPid, ...[...Co.mates.values()].map(m => m.pid)].filter(p => S.farmers[p]);
    return `${nameField()}<p>Farm code</p><p class="code">${esc(Net.code)}</p><div class="row">${btn('copy', 'Copy code', true, `data-text="${esc(Net.code)}"`)}${link ? btn('copy', 'Copy invite link', true, `data-text="${esc(link)}"`) : ''}</div>${netNote()}<h3>On the farm</h3><ul class="here">${ids.map(p => `<li><i style="background:${LOOKS[S.farmers[p].look & 3].tag}"></i>${esc(S.farmers[p].name)}${p === myPid ? ' (you)' : ''}</li>`).join('')}</ul>${btn('leave', Net.isHost ? 'Close the farm to visitors' : 'Leave this farm')}`;
  },
  settings: () => `<label class="field">Sound <input type="range" min="0" max="100" value="${Math.round(Snd.vol * 100)}" data-set="vol"></label><div class="row">${btn('save', 'Save now')}${btn('full', 'Full screen')}</div><h3>Your farm on another computer</h3><p>The farm is kept in this browser. To move it, save it to a file and load that file on the other computer.</p><div class="row">${btn('export', 'Save farm to a file')}${Net.status === 'off' ? btn('import', 'Load a farm file') : ''}</div>
    <h3>Controls</h3><dl><dt>Walk</dt><dd><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> or arrows</dd><dt>Use what you hold</dt><dd>Left mouse button or <kbd>Space</kbd></dd><dt>Interact, harvest</dt><dd><kbd>E</kbd> or right mouse button</dd><dt>Choose item</dt><dd><kbd>1</kbd> to <kbd>0</kbd> or mouse wheel</dd><dt>Eat what you hold</dt><dd><kbd>F</kbd></dd><dt>Pages</dt><dd><kbd>I</kbd> bag <kbd>C</kbd> crafting <kbd>J</kbd> journal <kbd>M</kbd> machines <kbd>O</kbd> wardrobe</dd></dl>${btn('quit', 'Save and go to the title')}`
};

const CLICKS = {
  close: () => UI.close(), tab: d => { UI.tab = d.tab; UI.from = -1; UI.trying = null; }, buy: d => run('buy', d.id, +d.n), hen: () => run('hen'), craft: d => run('craft', +d.i),
  eat: () => { run('eat', UI.from); UI.from = -1; }, take: d => { run('take', +d.k); UI.close(); }, toggle: d => { run('machine', +d.k, d.what); Snd.play('click'); },
  wear: d => { if (ownsWear(P, d.part, d.id)) { UI.trying = null; run('wear', d.part, d.id); } else UI.trying = { part: d.part, id: d.id }; Snd.play('click'); }, turn: () => { UI.turn = (UI.turn + 1) % 4; }, untry: () => { UI.trying = null; },
  buyWear: () => { const t = UI.trying; UI.trying = null; if (t) run('wear', t.part, t.id); },
  sleep: () => { UI.close(); run('bed', true); }, getup: () => run('bed', false), coop: () => run('coop'), bridge: () => run('bridge'),
  host: () => Co.open(), join: () => { const c = cleanCode($('#code').value); if (c) Co.join(c); else Net.say('Type the code first', true); }, leave: () => { const guest = Co.guest(); Net.leave(); if (guest) Game.quit(); },
  copy: d => navigator.clipboard.writeText(d.text).then(() => UI.toast('Copied', 'good'), () => UI.toast('Copying is blocked here. Select the code instead')),
  save: () => { if (saveGame()) UI.toast('Saved', 'good'); }, full: () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => UI.toast('Full screen is blocked here')); },
  export: () => Game.exportFile(S), exportStored: () => Game.exportFile(Game.stored), import: () => $('#file').click(), quit: () => { saveGame(); if (Net.status !== 'off') Net.leave(); Game.quit(); },
  continue: () => Game.load('farm'), friendFarm: () => Game.load('friend'), new: () => { if (Game.stored) UI.open('confirmNew'); else Game.fresh(); }, reallyNew: () => Game.fresh(), friends: () => UI.open('friends')
};
