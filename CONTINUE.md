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

**The first playable version (plan section 26), co-op and phase 4 (livestock, building, equipment, tool upgrades) are written, and they pass an automatic playthrough.** Nobody has played it for a longer time by hand yet.

In the game:

- One farm map: farmhouse, pond, stream, the hens' fenced yard, the cows' pasture with a barn, Elara's stall, and a broken bridge to a south field
- Hoe, watering can, axe and pickaxe, each upgradable to copper and then steel
- Eight crops over four seasons, four quality levels, farming level, rain and snow, day and night, energy
- Shipping bin, seed stall, hens and coop, cows and barn, chest, basic sprinkler, preserves jar, cheese press
- Automation: a machine beside a chest takes from it and puts its product back. The coop and the barn can get an auto feeder and an auto collector
- Bag, crafting, journal, machines, wardrobe, friends and settings pages, and a "first steps" goal guide with 16 goals
- Saving every night and on demand, plus saving a farm to a file and loading it on another computer
- Co-op for 2 to 4 players, with a farm code, an invite link, or a Game Holder room
- A wardrobe (O): 10 hats, 4 hairstyles, 6 extras and colours. Some cost coins once

### Last worked on

- **Phase 4 and smoother animation (2026-12-22), pushed.**
  - **Barn and cows.** A barn in a fenced pasture west of the farmhouse (`PLACE.barn`, `PLACE.field` in `src/world/map.js`). Rebuilding costs 1,500 coins, 80 wood and 40 stone; Elara sells cows for 800, up to four. A fed cow has milk the next morning (E next to her in the pasture, or the barn page). She is out on sunny days outside winter. Rules in `src/systems/animals.js`.
  - **Coop and barn pages.** E on either building opens a page with the trough, the animals (pet, milk) and the equipment. Before, E on the coop filled the trough at once.
  - **Auto feeder and auto collector** (`UPGRADES` in `src/data/machines.js`), for each building. Both use storage chests standing just outside the building's gate: the feeder tops up the trough from them every night, and the collector puts eggs and milk into them.
  - **Tool upgrades** under Crafting: copper (600 coins, 25 stone), then steel (2,500 coins, 60 stone, 30 wood). The hoe and can work on three tiles in a row, then three by three. The can holds 20, 40 or 70. The axe and pickaxe need fewer swings. Each farmer has their own levels (`tools`). The tiles a swing reaches are marked on the ground.
  - **Cheese press:** milk becomes cheese. It unlocks at 2,500 coins sold.
  - **Old saves:** the pasture used to be open land. On loading, soil and anything standing there is cleared, and machines are moved to the nearest free tile with what is inside them.
  - **Animation.** The canvas now has every screen pixel, so the camera and anything that moves glide in screen-pixel steps instead of jumping a whole art pixel. The camera looks a little ahead of where you walk and shakes briefly when a tree falls or a rock breaks. Farmers have an eight-frame walk, breathe and blink when they stand, and wind up before a swing, with a blur on the fast part. Walking gets up to speed in a few steps. Also: dust where your feet land, weeds rustling as you pass, crops springing up when planted or grown, items popping out of what you harvest, rings where water lands, hens hopping, cows walking, grazing, chewing and swishing their tails, Elara blinking, and pages and messages sliding in.
  - New goals: upgrade a tool, rebuild the barn, milk a cow, fit a feeder or collector. `NET_V` is now 3: players on the old version are told to refresh.
- **Wardrobe**, pushed earlier the same day. Clothes are only looks; see `src/data/cosmetics.js`. Your outfit is also kept apart from the farm, so you arrive at a friend's farm in your own clothes.

**Tested:** the whole solo playthrough, now also with the barn: rebuilding, buying a cow, the pasture gate and fence, petting, milk after a fed night, milking, fitting both upgrades, the feeder filling the trough from a chest, the collector putting milk into it, the cheese press, the copper hoe and steel can on three tiles, the clearing of an old farm's pasture, a reload. In co-op: a visitor upgrades only their own hoe, a visitor's wide hoe works in the direction they face, and a visitor milks a cow into their own bag. The walk, idle and swing poses were looked at from all four sides.

**Not tested:** the auto collector and feeder on the coop (only the barn's, but it is the same code), sound (the new moo and milk sounds were never listened to), three or four players, two real computers on different networks, other browsers than Chrome, small windows, and long play. How smooth it feels on a slow computer was not measured: the canvas now has many more pixels. Prices and pace are first guesses.

### Known problems

- In the pixel font, capital B, C and E look like 8, O and a rounded E. Readable in words, but odd. Another font would fix it.

## Next step

1. Play it by hand for a few seasons, and judge pace, prices, sound and how smooth it feels.
2. Continue with the roadmap in plan section 25: phase 5, advanced automation (conveyor belts, connected storage, automatic planting and harvesting, irrigation, power).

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

- Is a day of 14 real minutes about right?
