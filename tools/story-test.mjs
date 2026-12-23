// Tests the opening on the bus, the story from start to end, the newcomers and the Lantern Hall. Usage: node tools/story-test.mjs [folder for pictures, or -] [opening or story: only that half]
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, sleep } from './shot.mjs';
const root = join(dirname(fileURLToPath(import.meta.url)), '..'), shots = process.argv[2] !== '-' && process.argv[2], only = process.argv[3]; let bad = 0;
const check = (what, ok, got) => { console.log((ok ? 'ok    ' : 'FAIL  ') + what + (ok || got === undefined ? '' : '  got ' + JSON.stringify(got))); if (!ok) bad++; };
const b = await launch(); try {
  const p = await b.page('file://' + join(root, 'index.html'), 1200, 700), ev = p.eval, shot = async n => { if (shots) await p.shot(join(shots, n + '.png')); };
  const tap = async sel => { const r = await ev(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e || e.disabled) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2, t = document.elementFromPoint(x, y); return t && (e === t || e.contains(t)) ? [x, y] : null; })()`); if (!r) throw new Error('Cannot click ' + sel); await p.click(...r); await sleep(120); };
  // ---- the data ----
  check('everything the story and the newcomers name exists', !(await ev(`(() => { const out = [], item = (w, i) => { if (!ITEMS[i] || !Art.url[i]) out.push(w + ' ' + i); };
    for (const p of STORY) { if (!VILLAGERS[p.who]) out.push(p.name + ' who'); for (const k in p.needs || {}) if (k !== 'coins') item(p.name, k); for (const l of [...p.lines, ...p.ask.map(a => a.slice(1))]) if (l[0] !== 'you' && !portraitURL(l[0], l[1])) out.push(p.name + ' face ' + l); }
    for (const id in VILLAGERS) { const v = VILLAGERS[id]; if (!ABOUT[id] || !FEST_SPOTS[id]) out.push(id + ' about'); if (v.desk) { const r = roomPlan(v.desk[0]); if (r.taken.has(v.desk[1][0] + ',' + v.desk[1][1])) out.push(id + ' desk in the furniture'); } if (v.nook && roomPlan(OWNER_HOUSE[id]).taken.has(v.nook[0] + ',' + v.nook[1])) out.push(id + ' nook in the furniture'); }
    window.__out = out; return out.length; })()`)), await ev('window.__out'));
  check('everybody has a complete background, and it holds together', !(await ev(`(() => { const out = [], ids = Object.keys(VILLAGERS), said = JSON.stringify([VILLAGERS, ABOUT, SCENES, STORY, SWEET]);
    for (const id of ids) { if (!KNOWN[id] || !AFTER[id] || !AFTER[id].lines.length) out.push(id + ' has nothing for later'); if (SCENES[id].length !== (id === 'hazel' ? 5 : DATEABLE.includes(id) ? 3 : 2)) out.push(id + ' scenes'); if (DATEABLE.includes(id) && !(SWEET[id] && SWEET[id].vow)) out.push(id + ' vow'); }
    for (const id in OTHERS) if (!BUST[id] || !Art.url['o_' + id] || !OTHERS[id].story) out.push(id + ' page');
    if (PLACE.lamps.length !== 14 || !/Fourteen lamps/.test(said)) out.push('Ash counts ' + PLACE.lamps.length + ' lamps'); if (ids.length !== 23 || ids.filter(id => !VILLAGERS[id].from).length !== 17) out.push('Gus and Cassian count the village'); for (const id of DATEABLE) if (!HEARTH[id] || !SPOUSE_THINGS[id]) out.push(id + ' at home'); STORY.forEach((p, i) => { for (const [who] of [...p.lines, ...p.ask.map(a => a.slice(1))]) if (VILLAGERS[who] && (VILLAGERS[who].from || 0) > i + 1) out.push(who + ' speaks too early in ' + p.name); }); window.__out = out; return out.length; })()`)), await ev('window.__out'));
  if (only !== 'story') {
  // ---- the first morning ----
  await tap('#menu [data-do=new]'); await ev(`Maker.rename('Juniper'); Maker.wear.style = 'wavy'; Maker.wear.hat = 'none'; UI.dirty = true`); await sleep(200); await shot('s0-maker'); await tap('[data-do=begin]'); await sleep(500); check('a new farm starts with the opening', await ev(`Cut.on && Game.on && !$('#cut').hidden`)); await shot('s1-card');
  let seen = {}, moved = false, talks = 0, last = ''; const t0 = Date.now(), places = new Set(), once = async (k, n) => { if (!seen[k]) { seen[k] = 1; await shot(n); } };
  while (Date.now() - t0 < 100000 && await ev('Cut.on')) {
    const s = await ev(`(() => { const c = Cut.cur || {}; return { say: c.say && c.say[2], page: !!c.page && Cut.t > .6, ask: !!c.ask && !c.reply, ride: Cut.ride, bus: Cut.bus && Cut.bus.d, x: P.x / 16, hide: Cut.hide, wall: !Cut.ride && !Cut.hide && !(Cut.bus && Cut.bus.d < Bus.stop + 1 && P.y < 288) && solidAt(Math.floor(P.x / 16), Math.floor((P.y - 3) / 16)), place: $('#place').classList.contains('on') && $('#place b').textContent, min: S.min, reply: !!c.reply }; })()`);
    if (s.place) places.add(s.place); if (s.ride > 2) await once('ride', 's2-ride'); if (s.bus > 60 && s.bus < 200) await once('bus', 's3-bus'); if (s.wall) seen.wall = s.x;
    if (s.page) { await sleep(3500); await once('letter', 's4-letter'); await p.key('KeyE'); }
    else if (s.ask) { await once('ask', 's5-ask'); await p.key('Space'); }
    else if (s.say || s.reply) { if (s.say !== last) { last = s.say; talks++; if (s.say && s.say.includes('Juniper')) seen.name = 1; if (s.say && s.say.startsWith('That is the one')) { await shot('s6-hall'); await p.key('KeyI'); if (await ev('!!UI.panel')) moved = true; } if (s.say && s.say.startsWith('Welcome home')) { await sleep(300); await shot('s6-home'); } } await p.key('KeyE'); }
    if (s.min !== 360) moved = true; await sleep(60);
  }
  check('the opening plays to its end: the ride, the letter, the bus at the station, choices', !await ev('Cut.on') && seen.ride && seen.bus && seen.ask && seen.letter && talks > 10, [seen, talks, await ev('[Cut.i, JSON.stringify(Cut.cur)]')]);
  check('it shows the pass, the station, the village and the farm', places.size === 4, [...places]); check('Gus knows the name you chose', !!seen.name); check('nobody is led through a wall', !seen.wall, seen.wall);
  check('nothing else could be done meanwhile, and the clock stood still', !moved, await ev('S.min'));
  check('you stand at the farmhouse with your name, free to walk', await ev(`P.name === 'Juniper' && Math.abs(P.x - PLACE.start.x * 16 - 16) < 2 && !Me.blocked(P.x, P.y) && !document.body.classList.contains('cutscene') && !Cut.ride && !Cut.bag && !Cut.bus`), await ev('[P.name, P.x, P.y]')); await sleep(200); await shot('s7-start');
  await ev('Game.fresh(true)'); await sleep(200); await ev('Me.key("KeyE")'); const x0 = await ev('P.x'); await ev(`In.keys.add('KeyD')`); await sleep(300); check('walking keys do nothing in it', await ev('P.x') === x0); await ev('Cut.dawn = 1'); await p.key('Escape'); await sleep(100); check('it can be skipped, also in the dark, and the light comes back', await ev(`!Cut.on && Cut.dawn === 0 && Math.abs(P.x - PLACE.start.x * 16 - 16) < 2`));
  }
  if (only !== 'opening') {
  // ---- the story ----
  await ev('Game.fresh()'); await sleep(150);
  await ev(`S.weather = 'sun'; S.next = 'sun'; S.day = 4; S.min = 720`);
  check('the hall is locked at first', await ev(`lockedUp('hall') && hallStage() === 0`)); await ev(`P.x = 74 * 16 + 8; P.y = 13 * 16 + 12; P.dir = 'up'; View.camera(P.x, P.y, 0)`); await sleep(250); await shot('s8-hall0');
  for (let n = 0; n < await ev('STORY.length'); n++) {
    const r = await ev(`(() => { const p = storyPart(), out = []; if (!storyReady(p) || p.after || p.needs || p.stat) out.push('waits'); S.min = Math.max(720, (p.after || 0) + 5); let v = villagerAt(p.who, S.min); for (let m = S.min; m < 1320 && (v.asleep || v.walk); m += 5) { S.min = m; v = villagerAt(p.who, m); } if (v.asleep) out.push('asleep');
      P.inv = Array(P.inv.length).fill(null); for (const [k, q] of Object.entries(p.needs || {})) if (k === 'coins') S.coins = Math.max(S.coins, q); else addTo(P.inv, k, q); window.__stat = p.stat; if (p.stat) { p.stat = [p.stat[0], () => 9999, p.stat[2]]; }
      P.x = v.x; P.y = v.y + 12; View.camera(P.x, P.y, 0); S.talked = S.talked || {}; UI.open('villager', p.who); return { who: p.who, out, near: nearVillager(p.who), ready: storyReady(p) }; })()`);
    await sleep(120); if (n === 0) await shot('s9-row'); if (!await ev(`!!document.querySelector('[data-do=tale]:not(:disabled)')`)) { check(`part ${n + 1} can be told`, false, r); break; }
    await tap('[data-do=tale]'); await sleep(120); if (n === 3) { await sleep(900); await shot('s10-tale'); }
    for (let i = 0; i < 200 && await ev(`Cut.on && S.story === ${n}`); i++) { await p.key('Space'); await sleep(25); }
    if (n === 14) {
      check('the lantern part is told', await ev('S.story === 15 && hallStage() === 3')); await sleep(400); check('the last lantern plays', await ev(`Cut.on && !Cut.skippable`)); let lit = 0; const t1 = Date.now();
      while (Date.now() - t1 < 70000 && await ev('Cut.on')) { const s = await ev(`Cut.cur && Cut.cur.say && Cut.cur.say[2] || ''`); if (s && lit === 0) { lit = 1; await shot('s11-gather'); } if (s.startsWith('...You can see') && lit === 1) { lit = 2; await sleep(900); await shot('s12-lit'); } if (s || await ev('!!(Cut.cur && Cut.cur.reply)')) await p.key('KeyE'); await sleep(60); }
      check('and ends where you stood', await ev(`!Cut.on && !P.to`) && lit === 2); check('the goal and the reward are there', await ev(`S.coins >= 5000 && S.goals.story === 1 && folkHere().length === 20 && folkHere().every(id => friendOf(id).p >= 50)`)); await ev(`S.weather = 'sun'`);
    }
    if (n < 20) await ev('Cut.stop()'); if (await ev('S.story') !== n + 1) { check(`part ${n + 1} moves the story on`, false, [r, await ev('[S.story, Cut.on]')]); break; }
  }
  check('the whole story can be told', await ev('S.story === STORY.length && hallStage() === 3'), await ev('S.story'));
  await sleep(400); check('the supper plays', await ev(`Cut.on && !Cut.skippable`)); let ate = 0; const t2 = Date.now();
  while (Date.now() - t2 < 70000 && await ev('Cut.on')) { const s = await ev(`Cut.cur && Cut.cur.say && Cut.cur.say[2] || ''`); if (s && !ate) { ate = 1; await shot('s12-supper'); } if (s.startsWith('...Somebody is coming')) ate = 2; if (s || await ev('!!(Cut.cur && Cut.cur.reply)')) await p.key('KeyE'); await sleep(60); }
  check('everybody eats, and you stand where you stood', await ev(`!Cut.on && !P.to && !Cut.table`) && ate === 2); check('everybody has come, and the last goal is there', await ev(`S.goals.table === 1 && folkHere().length === 23 && folkHere().every(id => friendOf(id).p >= 50)`));
  await ev(`UI.book('story')`); await sleep(150); await shot('s13-page'); check('the bag has the story in it', await ev(`document.querySelectorAll('#panel .goals .done').length === STORY.length`), await ev(`document.querySelectorAll('#panel .goals .done').length`)); await p.key('Escape');
  check('the story is saved, and old farms start at the beginning', await ev(`(() => { const a = JSON.parse(farmJSON()), full = readSave(JSON.stringify(a)).story; delete a.story; const old = readSave(JSON.stringify(a)).story; a.story = 999; return full === STORY.length && old === 0 && readSave(JSON.stringify(a)).story === STORY.length; })()`));
  check('people talk about what happened once it has', await ev(`(() => { P.friends = {}; S.story = 0; const none = Object.keys(VILLAGERS).every(id => !nowSays(id, 0)); S.story = 10; const c = AFTER.cassian.lines.includes(nowSays('cassian', 0)) && !AFTER.hazel.lines.includes(nowSays('hazel', 0)); S.story = STORY.length; let n = 0; const d = S.day; for (S.day = 1; S.day < 60; S.day++) if (nowSays('hazel', 3)) n++; S.day = d; return none && c && n > 5 && n < 50; })()`));
  await ev(`S.story = 3; UI.open('profile', 'thorne')`); await sleep(100); const early = await ev(`/Thorne/.test($('#panel').textContent)`); await ev(`UI.close(); S.story = STORY.length; UI.open('profile', 'elara')`); await sleep(100); await shot('s14-elara'); check('Elara, Wren and Thorne have a page, once you know them', !early && await ev(`/What you know now/.test($('#panel').textContent)`)); await ev('UI.close()');
  check('a part cannot be told twice or from far away', await ev(`(() => { S.story = 0; P.x = 100; P.y = 1000; const far = run('tale', 0, 0); S.story = 0; const wrong = run('tale', 3, 0); return !far && !wrong && S.story === 0; })()`));
  // ---- pictures of the new places ----
  await ev('S.story = STORY.length; S.min = 720');
  for (const [n, x, y, m] of [['hall', 74, 14, 720], ['hall-night', 74, 14, 1290], ['lodge', 79, 28, 720], ['station', 123, 17, 720], ['station-night', 123, 17, 1290], ['hives', 82, 48, 720], ['school', 92, 27, 720]]) { await ev(`S.min = ${m}; P.x = ${x} * 16 + 8; P.y = ${y} * 16 + 12; View.camera(P.x, P.y, 0)`); await sleep(200); await shot('p-' + n); }
  for (const [n, st] of [['school', 21], ['lodge', 15], ['hall', 15], ['hall', 9], ['hall', 4], ['inn', 15]]) { await ev(`S.min = 800; S.weather = 'rain'; S.story = ${st}; Object.assign(P, insideSpot('${n}')); View.camera(P.x, P.y, 0)`); await sleep(200); await shot(`r-${n}${st}`); }
  }
  check('no errors in the console', !p.errors.length, p.errors.slice(0, 5));
} catch (e) { bad++; console.log('FAIL stopped: ' + e.message); } finally { b.close(); }
console.log(bad ? `${bad} problem(s)` : 'All good'); process.exit(bad ? 1 : 0);
