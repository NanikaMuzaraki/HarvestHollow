# Continue working on Harvest Hollow

This file lets you pick the project up on another computer. It is updated after every finished task. Last update: 2026-12-22.

## Start here

1. Get it with `git clone https://github.com/NanikaMuzaraki/HarvestHollow.git`, or `git pull` if it is already there. It is live at https://nanikamuzaraki.github.io/HarvestHollow/.
2. Open the folder in Claude Code and say: **"Read CONTINUE.md and docs/PLAN.md, then let's continue."**
3. To play, open `index.html`. There is nothing to install and no build step.

Claude's chat history stays on the old computer, so this file and `docs/PLAN.md` (the full plan) replace it.

## What was asked for

- Build Harvest Hollow from the plan in `docs/PLAN.md`, in the folder `BrowserGames/Harvest Hollow`, next to Bonesoul.
- Include online co-op, the same way as Bonesoul.
- Keep this file up to date after every task.

## Where the game is now

**The first playable version (plan section 26), co-op, phase 4 (livestock, building, equipment, tool upgrades) and phase 5 (advanced automation) are written, and they pass an automatic playthrough.** Phase 5 is pushed. Nobody has played it for a longer time by hand yet.

In the game:

- One farm map: farmhouse, pond, stream, the hens' fenced yard, the cows' pasture with a barn, Elara's stall, and a broken bridge to a south field
- Hoe, watering can, axe and pickaxe, each upgradable to copper and then steel
- Eight crops over four seasons, four quality levels, farming level, rain and snow, day and night, energy
- Shipping bin, seed stall, hens and coop, cows and barn, chest, three sprinklers and an irrigation tower, preserves jar, cheese press
- Automation: machines beside chests feed themselves, conveyor belts, an auto harvester and an auto planter, three power sources, engineering levels. The coop and the barn can get an auto feeder and an auto collector
- Bag, crafting, journal, machines, wardrobe, friends and settings pages, and a "first steps" goal guide with 19 goals
- Saving every night and on demand, plus saving a farm to a file and loading it on another computer
- Co-op for 2 to 4 players, with a farm code, an invite link, or a Game Holder room
- A wardrobe (O): 10 hats, 4 hairstyles, 6 extras and colours. Some cost coins once

### Last worked on

- **Phase 5, advanced automation (2026-12-22), pushed.** Data in `src/data/machines.js`, rules in `src/systems/machines.js`.
  - **Engineering** (`S.eng`, shared by the farm). Building a machine gives 3 experience (a chest or belts 1), each product a machine makes 2, each crop picked or seed sown by a robot 1, a machine upgrade 4. Level = square root of (experience / 10), up to 10. Each level makes machines 3% faster; at 8 every power source runs one more machine. Recipes wait for a level: belts 1, quality sprinkler 2, windmill 3, harvester 4, advanced sprinkler and planter 5, waterwheel and solar 6, tower 7. The level and what comes next are in the journal. Old saves get experience for the machines they already have.
  - **Conveyor belts** (5 per craft). A belt points the way you face when you put it down; E turns it. Every ten minutes each belt moves its item one tile (a full line moves together). It gives to a chest, a machine that takes the item, a planter (seeds), or the shipping bin; when empty, it takes from what is behind it: a chest, a finished machine, or a harvester's store. Items slide smoothly between tiles. You can walk over belts.
  - **Connected storage:** chests that touch work as one store for machines and robots.
  - **Sprinklers:** quality (8 tiles), advanced (5 by 5), irrigation tower (7 by 7, needs power at dawn).
  - **Power:** windmill (3 machines within 4 tiles), waterwheel (6, must stand beside water), solar panel (2 within 3, only clear days 6 AM to 6 PM). The nearest power source with room runs a machine. Without power a robot shows a lightning sign.
  - **Auto harvester:** picks one ripe crop every ten minutes, 5 by 5 around it, into chests beside it or its own store of 6. Upgrade: 7 by 7.
  - **Auto planter:** sows one seed every ten minutes into empty soil 5 by 5 around it, from its store, the chests beside it, or a belt. You choose "any seeds in season" or one kind. Upgrade: it tills grass first.
  - **Upgrades** for the jar and press too (40% faster). A machine page shows its state, store, power and upgrade. The Machines page lists the robots, power sources and belts. Aiming at a machine, or holding one, marks the tiles it reaches (teal water, gold work, lilac power).
  - New goals: move something on a belt, let a harvester pick, let a planter sow. `NET_V` is now 4.
- **Phase 4 and smoother animation**, pushed earlier the same day: barn and cows, coop and barn pages, auto feeder and collector, tool upgrades, cheese press, a camera and animation overhaul.

**Tested:** the whole solo playthrough, now also with phase 5: recipes waiting for engineering, crafting five belts, laying a belt facing right and turning it with E, a chest → belt → jar → belt → chest line, two touching chests feeding a jar, a harvester saying "No power", then picking once a windmill stands near, the planter page (filling it from the bag, choosing turnips, the upgrade), the upgraded planter tilling and sowing, the waterwheel only beside water, the tower watering only with power, engineering for an old save, a farm file and a reload reading back the same. By hand in the browser: a line to the shipping bin, a solar panel powering a planter. In co-op: a visitor lays a belt the way they face, the belt moves a turnip between chests on both screens, a visitor fills a planter from their own bag, and it sows for both.

All new machines were looked at once on the map. **Not tested:** whether the dawn spray of the bigger sprinklers looks right, the harvester upgrade, belts carrying into a cheese press, a harvester feeding a belt behind it, how it runs with very many belts, sound, three or four players, other browsers than Chrome, slow computers, long play. Prices, engineering pace and power numbers are first guesses.

### Known problems

- In the pixel font, capital B, C and E look like 8, O and a rounded E. Readable in words, but odd. Another font would fix it.

## Next step

1. Play it by hand for a few seasons, and judge pace, prices, engineering speed, sound and how smooth it feels.
2. Continue with the roadmap in plan section 25: phase 6, the village and the mine.

Run both tests after every change: `node tools/test.mjs` and `node tools/coop-test.mjs`.

Left out on purpose for now: a house interior, fertilizer, music, the village (a sign on the road says it comes later).

## How it is built

- Plain scripts sharing one global scope, listed in order in `index.html`. A new file must be added there. This is why it runs from disk without Bonesoul's bundling step.
- All pictures and sounds are made by code. The only asset is the font Pixelify Sans (open licence in `assets/fonts/OFL.txt`).
- `src/data` crops, items (and tool levels), machines (and coop and barn equipment), goals, clothes. `src/systems` the rules, which never touch the page. `src/world/map.js` the farm layout. `src/art` drawing. `src/render.js` the scene. `src/player.js` your farmer. `src/ui` HUD and panels. `src/net` co-op.
- `S` is the farm and the whole save. `P` is the farmer the rules are working for (bag, energy, position).
- **Never change `S` from the interface.** Every change is a command in `src/net/commands.js`, called with `run('name', ...)`. Alone, it runs at once. In co-op a friend's command goes to the leader, who runs it and sends back what changed (`src/net/coop.js`).
- In co-op the land, coins and days are shared. Bag and energy are your own. The night starts when everyone is in bed. If the leader leaves, the next player carries on with their copy.
- `src/net/net.js` comes from Bonesoul. Raise `NET_V` there when old and new versions can no longer play together.
- Machines run in steps of ten game minutes, never per frame.
- New features must work in co-op.

## Open questions for you

- Should Elara sell the clothes instead of the wardrobe page? Now anyone can buy them from the menu at any time.
- Tool upgrades are instant and need only coins, stone and wood. Once there is a village and a mine (phase 6), should a smith do them, with ore, over a day or two?

- On the planter page, the chosen seed shows as a greyed button and the others as red ones. Clear enough, or should the choice be highlighted instead?
- Is a day of 14 real minutes about right?
