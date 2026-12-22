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

**The first playable version (plan section 26) and co-op are written, and both pass an automatic playthrough.** Nobody has played it for a longer time by hand yet.

In the game:

- One farm map: farmhouse, pond, stream, fenced yard, Elara's stall, and a broken bridge to a south field
- Hoe, watering can, axe, and a pickaxe (not in the plan's first version; added because rocks need one)
- Eight crops over four seasons, four quality levels, farming level, rain and snow, day and night, energy
- Shipping bin, seed stall, hens and coop, chest, basic sprinkler, preserves jar
- First automation link: a jar beside a chest takes crops from it and puts the preserves back
- Bag, crafting, journal, machines, friends and settings pages, and a "first steps" goal guide
- Saving every night and on demand, plus saving a farm to a file and loading it on another computer
- Co-op for 2 to 4 players, with a farm code, an invite link, or a Game Holder room
- A wardrobe (O, or the Wardrobe tab): 10 hats, 4 hairstyles, 6 extras and colours for hair, skin, shirt, overalls and hat. Some cost coins once

### Last worked on

- **Wardrobe (2026-12-22), pushed.** Clothes are only looks. Choices are in `src/data/cosmetics.js`, the drawing in `src/art/people.js` (`HATS`, `personArt`), the page in `BOOK.wear` in `src/ui/panels.js`, and buying is the `wear` command.
  - Each farmer keeps `wear` (the outfit), `owned` (what was bought) and `dressed` in the save. Old saves still load: they get the usual outfit.
  - Your outfit is also kept apart from the farm (`harvest-hollow-outfit`), so you arrive at a friend's farm and on a new farm in your own clothes. Until you choose something, each farmer on a farm gets a different look, as before.
  - Bought clothes are paid with the farm's shared coins. A save that claims clothes that were never bought, or unknown ones, is cleaned on loading.
  - `NET_V` is now 2: players on the old version are told to refresh.
- The solo test now waits for each action to finish instead of a fixed time, because it failed while the computer was very busy. The checks are as strict as before.
- Game Holder rooms can start the game (`?room=CODE&name=Ana&host=1`): the host's saved farm opens, or a new one, and the others join by themselves. See `fromRoom` in `src/main.js`.

**Tested:** every step of the first-version loop, the wardrobe (free choices, trying on, buying, not enough coins, a cleaned save, a reload, a new farm keeps the clothes), both kinds of night, withering, repeat harvests, and every page. In co-op: joining in your own clothes, a visitor buying clothes, both working, shopping, sleeping, leaving, coming back, the leader leaving and visiting, and a room start with two players. Every hat, hairstyle and extra was looked at from all four sides.

**Not tested:** sound (never listened to), three or four players, two real computers on different networks, the invite link, the file buttons (only the reading of a farm file was checked), other browsers than Chrome, small windows, and long play. Prices and pace, also for clothes, are first guesses.

### Known problems

- In the pixel font, capital B, C and E look like 8, O and a rounded E. Readable in words, but odd. Another font would fix it.

## Next step

1. Play it by hand for a few seasons, and judge pace, prices and sound.
2. Continue with the roadmap in plan section 25. Phases 1 to 3 are mostly written, and chickens from phase 4. Next up are cows and the barn, feeders and collectors, and tool upgrades.

Run both tests after every change: `node tools/test.mjs` and `node tools/coop-test.mjs`.

Left out on purpose for now: a house interior, fertilizer, music, the village (a sign on the road says it comes later).

## How it is built

- Plain scripts sharing one global scope, listed in order in `index.html`. A new file must be added there. This is why it runs from disk without Bonesoul's bundling step.
- All pictures and sounds are made by code. The only asset is the font Pixelify Sans (open licence in `assets/fonts/OFL.txt`).
- `src/data` crops, items, machines, goals. `src/systems` the rules, which never touch the page. `src/world/map.js` the farm layout. `src/art` drawing. `src/render.js` the scene. `src/player.js` your farmer. `src/ui` HUD and panels. `src/net` co-op.
- `S` is the farm and the whole save. `P` is the farmer the rules are working for (bag, energy, position).
- **Never change `S` from the interface.** Every change is a command in `src/net/commands.js`, called with `run('name', ...)`. Alone, it runs at once. In co-op a friend's command goes to the leader, who runs it and sends back what changed (`src/net/coop.js`).
- In co-op the land, coins and days are shared. Bag and energy are your own. The night starts when everyone is in bed. If the leader leaves, the next player carries on with their copy.
- `src/net/net.js` comes from Bonesoul. Raise `NET_V` there when old and new versions can no longer play together.
- Machines run in steps of ten game minutes, never per frame.
- New features must work in co-op.

## Open questions for you

- Should Elara sell the clothes instead of the wardrobe page? Now anyone can buy them from the menu at any time.

- Is a day of 14 real minutes about right?
