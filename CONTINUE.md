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

**Phases 1 to 6 are written: the first playable version, co-op, automation, the village with fishing, and now the forest, the mine, combat and smelting, plus controller support. They pass an automatic playthrough alone and with two players.** Phase 6b is pushed with this update. Nobody has played it for a longer time by hand yet.

The goal the user set: a big game in the spirit of Stardew Valley, in size and depth, with its own world, characters, art and minigames (nothing copied). Before building, the design was checked against how such games usually do friendship, fishing, pacing and co-op.

In the game:

- The farm; east along the road Hollow Village; south over the bridge and through the trees the forest, with the mine entrance at its south end
- Hoe, watering can, axe and pickaxe in four metals (plain, copper, steel, gold, upgraded by Rowan with bars), a fishing rod, a wooden sword, an iron sword and a hammer
- Eight crops over four seasons, four quality levels, farming level, rain and snow, day and night, energy, and health in the mine
- Shipping bin, Elara's seed stall, hens and coop, cows and barn, chests, sprinklers, preserves jar, cheese press, furnace, belts, robots, power
- Six villagers with daily routines, friendship, gifts, birthdays, shops, a request board; eleven fish; twelve kinds of forage; forty mine floors with ore, gems and four monsters
- Bag, crafting, journal, machines, wardrobe, friends and settings pages, and 29 goals
- Saving every night and on demand, a farm file, co-op for 2 to 4 players, keyboard and mouse or a controller

### Last worked on

- **Phase 6b: forest, mine, combat, smelting (2026-12-23).**
  - **Map.** The map grew down to 74 rows (`MH`); only rows were added, so tile keys stayed the same and old saves load unchanged. Only x < `FARM_W` and y < `FARM_H` (41) can be worked. The forest is built in `buildMap` in `src/world/map.js`: a path from the south field, woods made with noise, a pond (counts as a pond for fishing), the sign and the cave (`PLACE.cave`). Forest grass that cannot be reached becomes woods, and `FOREST_OPEN` lists where forage may grow.
  - **Forage** (`FORAGE` in `src/data/mine.js`): 10 to 15 each morning, in `S.objs` as `{ t: 'forage', id }`, picked with E.
  - **The mine** (data `src/data/mine.js`, rules `src/systems/mine.js`, the player's side `src/mine.js`, art `src/art/mine.js`). A floor (30 by 22) is made from the seed, the day and the floor number (`mineFloor`), so everyone builds the same one without sending it. Rocks broken today are shared in `S.dug` and cleared each night. Two rocks per floor hide the way down. Floors 1 to 14 earth (copper, quartz), 15 to 29 frost (iron, jade), 30 to 40 ember (gold, ruby). Every tenth floor is quiet, with a chest (`MINE_CHESTS`, once per farm: iron sword, gold ore, hammer, starstone). `S.deep` is the deepest floor; the lift stops at every fifth reached. The first time down, Rowan leaves a wooden sword.
  - **Combat.** Monsters (slime, bat, rock crab that hides as a rock, ember wisp that floats through walls) run on each player's own screen; only the loot goes through `run('mloot')`. Health (`Mine.hp`, 100) is also per screen, back to full every morning. Eating heals one and a half times the energy. At 0 you wake by the entrance with half your energy (`run('faint')`).
  - **Furnace**: crafted from stone and copper ore, melts one ore into a bar in 90 minutes, works with chests and belts like the other machines.
  - **Tools.** Upgrades now cost coins and 5 bars (copper, iron, gold). Gold is a new third level: hoe and can work three by five, the pickaxe clears three by three, and every gold tool takes half the energy. Rowan also sells the wooden sword and forges the iron sword and the hammer.
  - **Co-op.** Positions carry the mine floor (`z`); the others are only drawn when on the same floor, and the leader keeps a player's farm position while they are underground. Saved in the mine, you load by the entrance. `NET_V` is 6.
  - New goals: forage, go down the mine, melt a bar, beat 10 monsters, floor 10, the bottom.
- **Phase 6a (village, fishing) and controller support**, pushed earlier the same day.

**Tested:** the whole solo playthrough, now also: the forest sign, forage growing only in the forest and in season, picking forage, that the forest cannot be farmed, the entrance and floor 1 with Rowan's sword, breaking a mine rock with the pickaxe (energy, ore, shared record), beating a slime with the sword, being hurt, eating to heal, the way down under a rock, being knocked out, the lift, the quiet floor 10 and its chest (only once), frost and ember caves, that a floor is the same every time it is built, that a rock cannot be taken twice, no skipping floors, crafting and using a furnace, a gold pickaxe and its energy, forging a hammer, the gold hoe's reach, reaching the bottom, and old or broken saves. In co-op: a visitor goes down the mine and gets the sword, the leader sees them leave the farm, both build the same floor, a rock the visitor breaks is gone for everyone, and coming back up. By hand in the browser: the forest, the entrance, digging, a fight, the three caves, the chest, Rowan's forge page.

**Not tested:** a full climb to floor 40 by hand (the test jumps floors), how hard the deeper monsters are, a real controller in the mine, two players fighting on the same floor (each sees their own monsters), sound, long play. Ore amounts, monster strength, prices and the bar costs of upgrades are first guesses.

### Known problems

- In the pixel font, capital B, C and E look like 8, O and a rounded E. Readable in words, but odd. Another font would fix it.

## Next step

1. Play the mine by hand for a while: is it too hard or too easy, is there enough ore, do the upgrades come at a good pace?
2. Phase 7, full content: more crops, cooking, festivals, house upgrades, more villager events.
3. Phase 8, polish. Play by hand along the way.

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

- On the planter page, the chosen seed shows as a greyed button and the others as red ones. Clear enough, or should the choice be highlighted instead?
- In co-op the coins are shared. Similar games found that some groups prefer separate money. Should there be a setting for it?
- Monsters are each player's own. Should players on the same floor share them instead? It needs the leader to run them.
- Should a tool upgrade take a day or two at the forge, as in many such games, instead of being instant?
- Is a day of 14 real minutes about right?
