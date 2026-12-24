// The map page in the journal (key N): the whole valley drawn from the real ground tiles, every building, where you are,
// where your friends are in co-op, and where every villager is right now. Hover a marker or a building for its name.
const MAP_PX = 4;                                       // one tile is 4 x 4 pixels on the map picture, shown larger with sharp pixels
const MAP_GROUND = { [GRASS]: '#6fa64a', [ROAD]: '#d8b27a', [WATER]: '#4a8ec2', [WOODS]: '#3c6e3a', [PAVE]: '#b9ad9c', [TARMAC]: '#5c5a66' };
const MAP_ROOF = { hall: '#d9a441', station: '#5a6f8f', inn: '#a5523d', lodge: '#6d8a4e', school: '#8a5a8f', house: '#c0453a', barn: '#9a3c30', coop: '#b8743a', cave: '#4a4048' };
const MAP_AREAS = [['Your farm', 14, 21], ['Hollow Village', 78, 3.4], ['South of the river', 64, 57], ['Bus station', 121, 3.4], ['The forest', 22, 50], ['The mine', 45.5, 61.5]];
let MAP_URL = '', MAP_KEY = '';
function mapArt() {
  const key = HOME_AT.map((_, i) => +homeStands(i)).join(''); if (MAP_URL && key === MAP_KEY) return MAP_URL; MAP_KEY = key;
  const c = document.createElement('canvas'); c.width = MW * MAP_PX; c.height = OUT_H * MAP_PX; const g = c.getContext('2d'), P4 = MAP_PX;
  for (let y = 0; y < OUT_H; y++) for (let x = 0; x < MW; x++) {
    const t = TERRAIN[at(x, y)], n = hash2(x, y, 41); g.fillStyle = MAP_GROUND[t] || MAP_GROUND[GRASS]; g.fillRect(x * P4, y * P4, P4, P4);
    if (t === WOODS && n < .55) { g.fillStyle = n < .2 ? '#2c5530' : '#4d8442'; g.fillRect(x * P4 + 1, y * P4 + (n < .3 ? 0 : 1), 2, 2); }       // treetops
    else if (t === GRASS && n < .08) { g.fillStyle = '#82b85a'; g.fillRect(x * P4 + 1, y * P4 + 1, 1, 1); }
    else if (t === WATER && n < .1) { g.fillStyle = '#7ab4dc'; g.fillRect(x * P4, y * P4 + 1, 2, 1); }
    if (BLOCKED[at(x, y)] && t !== WATER) { g.fillStyle = '#7a5a3a'; g.fillRect(x * P4 + 1, y * P4 + 1, 2, 2); }                            // fences, signs and such
  }
  const house = (r, roof) => { g.fillStyle = '#2a2230'; g.fillRect(r.x * P4 - 1, r.y * P4 - 1, r.w * P4 + 2, r.h * P4 + 2); g.fillStyle = roof; g.fillRect(r.x * P4, r.y * P4, r.w * P4, r.h * P4 - P4);
    g.fillStyle = '#e8d8b8'; g.fillRect(r.x * P4, (r.y + r.h - 1) * P4, r.w * P4, P4); g.fillStyle = '#2a2230'; g.fillRect((r.x + Math.floor(r.w / 2)) * P4 + 1, (r.y + r.h - 1) * P4 + 1, 2, 3); };
  for (const h of VILLAGE_HOUSES) house(PLACE[h], MAP_ROOF[h] || '#b5563f');
  HOME_AT.forEach((h, i) => { if (homeStands(i)) house(h, MAP_ROOF.house); });
  house(PLACE.barn, MAP_ROOF.barn); house(PLACE.coop, MAP_ROOF.coop); house(PLACE.cave, MAP_ROOF.cave);
  return MAP_URL = c.toDataURL();
}
// The buildings on the map, with their names: [key, rect, name]
function mapBuildings() {
  const own = HOME_AT.map((h, i) => [HOMES[i], h, i === 0 && !Co.mates.size ? 'Your house' : homeTitle(i)]).filter((_, i) => homeStands(i));
  return [...VILLAGE_HOUSES.map(h => [h, PLACE[h], HOUSE_NAMES[h] || h]), ...own, ['barn', PLACE.barn, 'The barn'], ['coop', PLACE.coop, 'The coop'], ['cave', PLACE.cave, 'The mine']];
}
// Where somebody is, for the map: { x, y } in tiles on the outdoor map, and words for it. Indoors they show at the door of the house they are in
function mapSpot(px, py, mine) {
  const B = mapBuildings(), door = r => ({ x: r.x + r.w / 2, y: r.y + r.h });
  if (mine) return { ...door(PLACE.cave), words: `in the mine, on floor ${mine}` };
  const tx = px / TILE, ty = py / TILE;
  if (ty >= OUT_H) { const room = roomName(Math.floor(tx), Math.floor((py - 3) / TILE)), b = B.find(q => q[0] === room); return b ? { ...door(b[1]), words: `in ${lowerThe(b[2])}`, inside: 1 } : { x: PLACE.house.x + 3, y: PLACE.house.y + 4, words: 'indoors' }; }
  let near = null, best = 5; for (const [, r, name] of B) { const d = Math.hypot(tx - (r.x + r.w / 2), ty - (r.y + r.h)); if (d < best) { best = d; near = name; } }
  const area = tx < FARM_W && ty < FARM_H ? 'on the farm' : tx < FARM_W ? 'in the forest' : tx >= VW ? 'at the bus station' : ty > 31 ? 'south of the river' : 'in the village';
  return { x: tx, y: ty, words: near ? `by ${lowerThe(near)}` : Math.hypot(tx - 78, ty - 16) < 5 ? 'by the fountain' : area };
}
const lowerThe = s => s.replace(/^The /, 'the ').replace(/^Your /, 'your ').replace(/^A /, 'a ');
const mapPin = (q, cls, title, inner = '') => `<span class="pin ${cls}" style="left:${(q.x / MW * 100).toFixed(2)}%;top:${(q.y / OUT_H * 100).toFixed(2)}%" title="${esc(title)}">${inner}</span>`;
BOOK.map = function () {
  const you = mapSpot(P.x, P.y, Mine.floor), folk = Object.keys(VILLAGERS).filter(arrived).map(id => { const v = villagerAt(id), q = mapSpot(v.x, v.y); return { id, name: VILLAGERS[id].name, ...q, asleep: v.asleep }; });
  const mates = typeof Co !== 'undefined' ? [...Co.mates.values()].map(m => { const f = S.farmers[m.pid]; return f && m.seen ? { name: f.name, ...mapSpot(m.x, m.y, m.z) } : null; }).filter(Boolean) : [];
  const face = id => `<img src="${pictureOf(id, 'calm') || portraitURL(id, 'calm')}" alt="">`;
  const pins = [
    ...mapBuildings().map(([k, r, name]) => `<span class="spot" style="left:${(r.x / MW * 100).toFixed(2)}%;top:${(r.y / OUT_H * 100).toFixed(2)}%;width:${(r.w / MW * 100).toFixed(2)}%;height:${(r.h / OUT_H * 100).toFixed(2)}%" title="${esc(name)}"></span>`),
    ...MAP_AREAS.map(([n, x, y]) => `<span class="area" style="left:${(x / MW * 100).toFixed(2)}%;top:${(y / OUT_H * 100).toFixed(2)}%">${n}</span>`),
    ...folk.map(f => mapPin(f, 'folk' + (f.inside ? ' in' : ''), `${f.name}, ${f.words}`, face(f.id))),
    ...mates.map(m => mapPin(m, 'mate', `${m.name}, ${m.words}`)),
    mapPin(you, 'you', `You, ${you.words}`)
  ];
  const list = folk.sort((a, b) => a.name.localeCompare(b.name)).map(f => `<li>${face(f.id)}<b>${esc(f.name)}</b> <span>${f.words}${f.asleep ? ', asleep' : ''}</span></li>`).join('');
  return `<h2>Map of the valley</h2><p class="here">You are ${you.words}.${mates.length ? ' ' + mates.map(m => `${esc(m.name)} is ${m.words}.`).join(' ') : ''}</p>
    <div class="map"><img class="px" src="${mapArt()}" alt="Map of Hollow Valley">${pins.join('')}</div>
    <h3>Where everybody is</h3><ul class="where">${list}</ul>`;
};
