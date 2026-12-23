// Four players on one farm, over the real connection (needs the internet): everybody gets a house of their own. node tools/four-test.mjs [folder for screenshots]
import { launch, sleep } from './shot.mjs'; import { pathToFileURL, fileURLToPath } from 'node:url'; import { mkdirSync } from 'node:fs'; import { join } from 'node:path';
const url = pathToFileURL(fileURLToPath(new URL('../index.html', import.meta.url))).href, shots = process.argv[2]; if (shots) mkdirSync(shots, { recursive: true });
let bad = 0; const check = (name, ok, more = '') => { if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok || more === '' ? '' : '  -> ' + JSON.stringify(more)}`); };
const until = async (p, x, ms = 8000) => { const end = Date.now() + ms; while (Date.now() < end) { if (await p.eval(x)) return true; await sleep(100); } return false; };
const b = await launch();
try {
  const all = []; for (const n of ['Ash', 'Birch', 'Cedar', 'Dill']) { const p = await b.page(url, 900, 560, true); await p.eval(`setFarmerName('${n}')`); all.push(p); }
  const [h, ...guests] = all; await h.eval(`document.querySelector('#menu [data-do=new]').click()`); await sleep(200); await h.eval(`document.querySelector('[data-do=begin]').click()`); await sleep(200); await h.eval('Cut.stop(); Co.open()');
  if (!await until(h, `Net.status === 'in' && Net.isHost`, 30000)) throw new Error('The farm did not open: ' + await h.eval('Net.note')); const code = await h.eval('Net.code');
  await Promise.all(guests.map(p => p.eval(`Co.join('${code}')`))); const inn = await Promise.all(guests.map(p => until(p, 'Game.on', 45000))); check('three friends join at the same time', inn.every(Boolean), inn);
  const homes = await Promise.all(all.map(p => p.eval('P.home'))); check('four farmers, four houses', homes.slice().sort().join() === '0,1,2,3' && homes[0] === 0, homes);
  check('everybody sees all four houses', (await Promise.all(all.map(p => until(p, 'HOMES.every((n, i) => homeStands(i))')))).every(Boolean));
  check('each friend starts at their own door, free to walk', (await Promise.all(guests.map(p => p.eval(`(([x, y]) => Math.floor(P.x / TILE) === x && Math.floor(P.y / TILE) === y && !Me.blocked(P.x, P.y))(homeFront(P.home))`)))).every(Boolean));
  if (shots) await Promise.all(all.map((p, i) => p.shot(join(shots, `four-${i}.png`))));
  await Promise.all(all.slice(0, 3).map(p => p.eval(`run('bed', true)`))); await sleep(700); check('three in bed do not end the day', await h.eval('S.day') === 1);
  await all[3].eval(`run('bed', true)`); check('four in bed do', (await Promise.all(all.map(p => until(p, `S.day === 2 && UI.panel === 'morning'`)))).every(Boolean));
  check('everybody wakes up in their own house', (await Promise.all(all.map(p => p.eval(`roomHere() === homeName(P) && !Me.blocked(P.x, P.y)`)))).every(Boolean));
  const errs = (await Promise.all(all.map(async p => p.errors))).flat().filter(e => !/Trystero|OperationError/.test(e)); check('no errors', !errs.length, errs.slice(0, 3));
} catch (e) { bad++; console.log('FAIL', e.message); } finally { b.close(); }
console.log(bad ? `${bad} failed` : 'All good'); process.exit(bad ? 1 : 0);
