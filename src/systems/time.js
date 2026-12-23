const DAY_START = 360, DAY_END = 1560, SEC_PER_MIN = .7;       // 6 AM to 2 AM. A full day lasts fourteen minutes
const clockText = m => { const h = Math.floor(m / 60) % 24, mm = Math.floor(m % 60 / 10) * 10; return `${h % 12 || 12}:${String(mm).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`; };
const shopOpen = () => S.min >= 480 && S.min < 1080;
let minuteCarry = 0;
// Returns true when it is 2 AM and the player drops where they stand
function runClock(dt) {
  minuteCarry += dt / SEC_PER_MIN;
  while (minuteCarry >= 10) {
    minuteCarry -= 10; S.min += 10; stepMachines();
    if (S.min === 1320) Hook.toast('It is getting late. You should think about bed');
    if (S.min === 1500) Hook.toast('You can barely keep your eyes open', 'bad');
    if (S.min >= DAY_END) return true;
  }
  return false;
}
function rollWeather(day, r = Math.random) {
  if (day < 3) return 'sun'; if (day === 3) return 'rain';      // the first rain always comes early, so everyone sees what it does
  return seasonOf(day) === 3 ? (r() < .35 ? 'snow' : 'sun') : r() < .23 ? 'rain' : 'sun';
}
// Ends the day for everyone and returns what happened, for the morning report. S.beds says who went to bed and when;
// anybody here who is not in it collapsed where they stood. "here" lists the farmers who are playing.
function endDay(here, r = Math.random) {
  const down = here.filter(id => !(id in S.beds));
  const rep = { sold: [], total: 0, down, collapsed: down.map(id => S.farmers[id].name), lost: 0, hungry: 0, hungryCows: 0, withered: 0, oldSeason: seasonOf() };
  for (let m = S.min; m < DAY_START + 1440; m += 10) stepMachines();   // machines keep going while you sleep
  for (let i = 0; i < S.bin.length; i++) { const s = S.bin[i]; if (s) { const v = itemPrice(s) * s.n; rep.sold.push({ ...s, v }); rep.total += v; S.stats.shipped += s.n; S.bin[i] = null; } }
  if (down.length) { rep.lost = Math.min(300, Math.floor(S.coins * .1)); S.coins -= rep.lost; }
  S.earned += rep.total; S.coins += rep.total;
  Object.entries(S.farmers).forEach(([id, f]) => {
    f.energy = Math.round(MAX_ENERGY * (down.includes(id) ? .5 : S.beds[id] > 1440 && myLv(f) < 2 ? .75 : 1));      // the bigger bedroom: late nights no longer tire
    Object.assign(f, morningSpot(f));
  });
  S.beds = {}; S.day++; S.min = DAY_START; minuteCarry = 0; S.stats.nights++;
  S.weather = S.next; S.next = rollWeather(S.day + 1, r);
  rep.withered = growCrops(r); rep.hungry = henNight(r); rep.hungryCows = cowNight(r); regrow(r); newRequests(r); S.dug = {}; spawnForage(r); Object.assign(rep, homeNight(r));
  rep.newSeason = seasonOf() !== rep.oldSeason; checkGoals();
  return rep;
}
const bedSide = (n, i = 0) => roomXY(HOMES[n], [(homeLv(n) > 1 ? 2 : 1) + i % 2, 1 + (i % 4 >> 1), 'down']), morningSpot = f => bedSide(homeOf(f), Math.max(0, atHome(homeOf(f)).indexOf(f)));      // beside the bed in their own house
