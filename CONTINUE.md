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

**The first playable version (plan section 26), co-op, phases 4 and 5, the first half of phase 6 (the village, villagers, friendship, shops, requests, fishing) and controller support are written, and they pass an automatic playthrough.** Phase 6a and controllers are **not committed or pushed yet**. Nobody has played it for a longer time by hand yet.

The goal the user set: a big game in the spirit of Stardew Valley, in size and depth, with its own world, characters, art and minigames (nothing copied). Before building, the design was checked against how such games usually do friendship, fishing, pacing and co-op.

In the game:

- The farm, and east along the road Hollow Village: a cobbled square with a fountain and the request board, six houses and shops, lamps, a dock on the river
- Hoe, watering can, axe and pickaxe (upgraded by Rowan at the forge), and a fishing rod
- Eight crops over four seasons, four quality levels, farming level, rain and snow, day and night, energy
- Shipping bin, Elara's seed stall, hens and coop, cows and barn, chests, sprinklers, preserves jar, cheese press, belts, robots, power
- Six villagers with daily routines, friendship (5 hearts), gifts, birthdays and a present at 4 hearts; shops; a request board; eleven fish
- Bag, crafting, journal (now with the villagers and fishing), machines, wardrobe, friends and settings pages, and 23 goals
- Saving every night and on demand, a farm file, co-op for 2 to 4 players, keyboard and mouse or a controller

### Last worked on

- **Phase 6a: Hollow Village and fishing (2026-12-23), not committed.**
  - **Map.** The map is now 104 tiles wide; the farm is x < 53 (`FARM_W`) and only the farm can be worked. The village is in `PLACE` in `src/world/map.js`; the square is a new ground type, `PAVE`. Saves from before (version 1, 56 tiles wide) have their tile keys moved in `readSave` (`OLD_MW`). `SAVE_V` is 2, `NET_V` 5.
  - **Villagers** (`src/data/village.js`, rules in `src/systems/village.js`): Hazel (elder, by the board), Rowan (blacksmith, tool upgrades), Mira (florist, next season's seeds), Theo (fisherman, rods; fishes at the dock in the morning), Finn (carpenter, wood and stone), Clara (doctor, energy tonic). Where they are is worked out from the clock alone, along the streets (`villagerAt`), so co-op needs no syncing. In rain they skip the evening in the square.
  - **Friendship** is per farmer (`f.friends`): talking once a day +15, a gift a day and two a week (loved +80, liked +45, other +20, disliked −30, ×3 on a birthday), a finished request +60. At 4 hearts each gives a present once.
  - **Request board:** up to three requests, a new one most mornings, each for 3 days (`S.requests`). Anyone on the farm can finish one.
  - **Fishing** (`src/fishing.js`, data `FISH`): face water with the rod, wait for the "!", then stop the marker in the bright part of the line three times; two misses and it gets away. Fish depend on pond or river, season, weather and time. Fishing level (per farmer) widens the bright part. The minigame runs on the player's own screen; the leader checks the catch is possible.
  - **Tool upgrades moved** from the crafting page to Rowan at the forge (8 AM to 6 PM). The crafting page says so.
  - New goals: visit the village, catch a fish, finish a request, 3 hearts with someone.
- **Controller support (2026-12-23), not committed.** `src/core/pad.js`. Touching a controller switches to controller mode (`body.pad`): button pictures instead of keys (Xbox letters; PlayStation shapes and Switch names are picked from the controller's name), a hint bar in every page, LB and RB beside the hotbar, a highlight that moves to the nearest button in the direction pushed. A key or a mouse move switches back.
- **Phase 5, advanced automation**, pushed the day before.

**Tested:** the whole solo playthrough, now also: villagers' hours and that they walk only where people can walk, talking (once a day counts), a loved gift and the one-a-day rule, Finn's wood, Theo's rod (only one), casting from the dock, a bite, reeling in a fish, which fish can bite when, the request board, Hazel's present at 4 hearts, new requests, the journal's villager list, an old save moving onto the wider map, and a pretend controller (switching modes, the stick walking, Start, LB, the highlight, B, and a key switching back). In co-op: a visitor upgrades their own hoe at the forge, a visitor's gift counts only for their friendship, and both screens put Hazel in the same place. By hand in the browser: the village by day and in the evening, the panels, fishing.

**Not tested:** a real controller (only a pretend one in the test; the button layout of real pads may differ), the stick in menus on a real pad, villagers walking into each other, a full week of villager days, sound (cast, bite), three or four players, small windows, long play. Gift tastes, prices, fish odds and friendship pace are first guesses.

### Known problems

- In the pixel font, capital B, C and E look like 8, O and a rounded E. Readable in words, but odd. Another font would fix it.

## Next step

1. Commit and push phase 6a and controller support (ask first).
2. Phase 6b: the forest (forage), the mine (floors, ore, gems), combat (a sword, slimes, bats), ore for Rowan's upgrades, and a third tool tier.
3. Then phase 7 (full content: more crops, cooking, festivals, house upgrades) and phase 8 (polish). Play by hand along the way.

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
- Tool upgrades now need Rowan, coins, stone and wood. Once the mine is in, should they need ore and take a day or two?
- Is a day of 14 real minutes about right?
