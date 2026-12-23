// The bus station east of the village: the way the bus drives, its visits, and what there is to look at.
// Heading west the bus keeps to the near side of the road, stops at the bay by the platform, goes round the turning circle and back over the pass on the far side.
const BUS_IN = 284, BUS_OUT = 246, BUS_BAY = 127 * TILE;        // the wheels on either side of the road, and where the middle of the bus stops
const BUS_ROAD = (() => {
  const c = PLACE.circle, pts = [[(MW + 4) * TILE, BUS_IN], [c.x * TILE + 34, BUS_IN]];
  for (let i = 1; i < 12; i++) { const a = Math.PI / 2 + i / 12 * Math.PI; pts.push([c.x * TILE + Math.cos(a) * 52, (BUS_IN + BUS_OUT) / 2 + 8 + Math.sin(a) * 27]); }
  pts.push([c.x * TILE + 34, BUS_OUT], [(MW + 4) * TILE, BUS_OUT]); let sum = 0; return pts.map((p, i) => { if (i) sum += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]); return [...p, sum]; });
})();
const Bus = {
  at: null, stop: (MW + 4) * TILE - BUS_BAY, end: BUS_ROAD[BUS_ROAD.length - 1][2],
  // Where the bus is after d pixels of its way. end: seen from behind, in the turn
  point(d) {
    let i = 1; while (i < BUS_ROAD.length - 1 && BUS_ROAD[i][2] < d) i++; const a = BUS_ROAD[i - 1], b = BUS_ROAD[i], t = clamp((d - a[2]) / (b[2] - a[2]), 0, 1), dx = b[0] - a[0], dy = b[1] - a[1];
    return { x: lerp(a[0], b[0], t), y: lerp(a[1], b[1], t), flip: dx > 0, end: Math.abs(dy) > Math.abs(dx) * 1.15, d };
  },
  // Every Tuesday it comes at noon and stands there for a while. Worked out from the clock, so everybody on a shared farm sees the same bus
  daily(g, put, time) {
    this.at = null; if (Cut.on) { if (Cut.bus) this.at = { ...this.point(Cut.bus.d), moves: Cut.bus.v > 1 }; }
    else if ((S.day - 1) % 7 === 0) { const t = (S.min + minuteCarry - 720) / 60; if (t > 0 && t < 1.2) { const d = t < .16 ? this.stop * ease(t / .16) : t < .82 ? this.stop : lerp(this.stop, this.end, ((t - .82) / .38) ** 1.4); this.at = { ...this.point(d), moves: t < .15 || t > .82 }; } }
    const q = this.at; if (!q) return; const V = View; if (q.x < V.cx - 70 || q.x > V.cx + V.w + 70) return;
    put(q.y, () => {
      const bump = q.moves ? Math.round(Math.sin(q.d * .35) * .7) : 0, side = !q.end; g.fillStyle = 'rgba(30,24,50,.3)'; g.fillRect(q.x - (side ? 43 : 20), q.y - 3, side ? 86 : 40, 5);
      g.save(); g.translate(V.snap(q.x), V.snap(q.y) + bump); if (side && q.flip) g.scale(-1, 1); if (side) g.drawImage(Art.bus[Math.floor(q.d / 5) % 2], -45, -50); else g.drawImage(Art.busBack, -21, -51); g.restore();
    });
    if (q.moves && Math.random() < .3) FX.make('puff', q.x + (q.end ? 0 : q.flip ? -40 : 42), q.y - 5, '#cfc6cf');
  }
};
// ---- looking at things ----
const STATION_TEXT = {
  shelter: ['Look at the shelter', 'The bus shelter', 'Glass on three sides, a roof, and a bench worn smooth by waiting. Somebody has scratched "C + F" into the wood, very small, and very long ago.'],
  timetable: ['Read the timetable', 'Timetable', 'Tuesday, 6 in the morning, from the city. Tuesday, 12 noon, from the city. There are five more columns, and nobody has ever needed them.'],
  bay: ['Read the sign', 'Bay A', 'Over the pass, to the city. Please have your fare ready, and your chickens in a basket.'], bay2: ['Read the sign', 'Bay B', 'For the second bus. There has never been a second bus.'],
  postbox: ['Look at the post box', 'The post box', 'Emptied every morning by Gus. A small note says: "Goose may bite. Post anyway."'], bikes: ['Look at the bicycles', 'Two bicycles', 'One is Theo\'s. The other has been here so long that a wren has nested in the basket.'],
  luggage: ['Look at the luggage', 'Lost luggage', 'A trunk with labels from eleven cities, and one hatbox. The label says: "Collect by 1958".'], kiosk: ['Look at the kiosk', 'The tea kiosk', 'Closed, with a jar on the counter: "Tea in the pot. Leave what you like. Wash the cup. Agnes."'],
  phone: ['Look at the telephone', 'The telephone', 'It works. There is one number on the wall, in blue ink: "Hollow Farm. Let it ring, I may be outside."'], flag: ['Look at the flag', 'The valley flag', 'A golden lantern on green. The corners are frayed, and somebody mends them every spring.'], litter: ['Look at the bin', 'The bin', 'Almost empty. This is a tidy valley, and the goose sees to the rest.']
};
function stationTarget(x, y) {
  if (x < 100) return null; if (inRect(PLACE.stationSign, x, y)) return { text: 'Read sign', act: 'door', go: look('The bus station', 'East through the trees: the bus over the pass, twice every Tuesday. West: Hollow Village, and the farm behind it.') };
  if (x >= 140 && y > 13 && y < 18) return { text: 'Look along the road', act: 'door', go: look('The road over the pass', 'It climbs up into the pines and is gone. The city is four hours that way. You do not have to go anywhere.') };
  const p = PROPS.find(q => inRect(q, x, y)); if (!p) return null; if (p.t === 'postclock') return { text: 'Look at the clock', act: 'door', go: () => UI.toast(`It is ${clockText(S.min)}`) };
  const t = STATION_TEXT[p.t]; return t ? { text: t[0], act: 'door', go: look(t[1], t[2]) } : null;
}
Object.assign(LOOKS_AT, {
  ticket: ['Ring the little bell', ['Ding. Nobody comes. A card on the glass says: "Back on Tuesday".']], waitbench: ['Look at the bench', ['Long, wooden, and polished by a hundred years of good coats.']], suitcases: ['Look at the suitcases', ['Three of them, tied up with string. The top one is ticking, but only a little. It must be one of Bram\'s clocks.']]
});
