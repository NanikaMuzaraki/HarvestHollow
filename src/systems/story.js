// The story: which part it is at, what is still missing, and moving it on. S.story counts finished parts. The words are in src/data/story.js, the cutscenes in src/cutscene.js.
const storyPart = (n = S.story) => STORY[n] || null;
const friendCount = h => folkHere().filter(id => hearts(id) >= h).length;
// How far the Lantern Hall is: 0 boarded up, 1 open, 2 mended, 3 lit
const hallStage = () => { let n = 0; for (let i = 0; S && i < (S.story || 0); i++) n = STORY[i].hall || n; return n; };
const storyStat = p => p.stat ? Math.min(p.stat[1](S), p.stat[2]) : 0;
const storyReady = p => !!p && (!p.needs || canPay(p.needs)) && (!p.stat || p.stat[1](S) >= p.stat[2]) && (!p.after || S.min >= p.after);
const storyHere = id => { const p = storyPart(); return p && p.who === id ? p : null; };
function tellStory(n, a) {
  const p = storyPart(); if (!p || n !== S.story || !p.ask[a] || !nearVillager(p.who) || !storyReady(p) || (p.needs && !pay(p.needs))) return false;
  S.story++; for (const [who] of p.lines) if (VILLAGERS[who]) S.met[who] = 1; addFriend(p.who, 60); Hook.sfx('goal');
  if (p.finale) { S.coins += 5000; for (const id of folkHere()) addFriend(id, 50); Hook.cut('finale'); } else if (p.feast) { S.coins += 5000; for (const id of folkHere()) addFriend(id, 50); Hook.cut('feast'); } else Hook.toast(`Story: ${p.name} is done`, 'good');
  for (const id in VILLAGERS) if (VILLAGERS[id].from === S.story) Hook.toast(`${VILLAGERS[id].name}, ${VILLAGERS[id].arrive || 'the ' + VILLAGERS[id].role.toLowerCase()}, has come to the village`, 'good');
  return true;
}
