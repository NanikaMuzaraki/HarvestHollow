# Continue working on Harvest Hollow

This file lets you pick the project up on another computer. It is updated after every finished task. Last update: 2026-12-23.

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

**Phases 1 to 7 are done, and the first part of phase 8 (8a): the south bank of the village, four new villagers, portraits, stories, romance and marriage. The buildings can now be entered, with furnished rooms, and the portraits were repainted. All four automatic tests pass (alone, the village, the rooms, two players).** All of it is pushed. Nobody has played it by hand for a longer time.

The goal the user set: a big game in the spirit of Stardew Valley, in size and depth, with its own world, characters, art and minigames (nothing copied).

In the game:

- The farm; east along the road Hollow Village; south over the bridge the forest, with the mine entrance at its south end
- Hoe, watering can, axe and pickaxe in four metals, a fishing rod, a wooden sword, an iron sword and a hammer
- Sixteen crops over four seasons (spring 5, summer 4, autumn 4, winter 3), four quality levels, farming level, weather, day and night, energy, and health in the mine
- Shipping bin, Elara's seed stall, hens and coop, cows and barn, chests, sprinklers, preserves jar, cheese press, furnace, belts, robots, power
- The farmhouse in three levels, a kitchen with fifteen dishes, and rooms you can walk into in the farmhouse and all ten village buildings
- Ten villagers with daily routines, portraits, stories, friendship, romance and marriage, gifts, birthdays, shops, a request board; eleven fish; twelve kinds of forage; forty mine floors; four festivals
- Bag, crafting, journal, machines, wardrobe, friends and settings pages, and 35 goals
- Saving every night and on demand, a farm file, co-op for 2 to 4 players, keyboard alone, keyboard and mouse, or a controller

### Last worked on

- **Rooms and new portraits (2026-12-23), pushed.**
  - **Rooms** (`src/world/rooms.js`: layouts, doors, what E does; `src/art/rooms.js`: furniture and drawing). E at a door goes in; E at the mat, or walking onto it, goes out. The rooms lie on the same map, in rows below the forest (`OUT_H` is the height of the world outside, `MH` includes the rooms), so walking, saving and co-op need nothing special. Furniture is a list per room in `ROOMS` and `HOUSE_ROOMS`; each piece is painted in `FURN`.
  - **The farmhouse** has three sizes, following Finn's work. Sleep at the bed, cook at the stove, change clothes at the mirror. You wake up beside the bed. At level 2 a husband or wife brings one thing of their own.
  - **Who is where:** Clara, Luna, Jasper, Agnes and Silas work behind a counter indoors. Mira, Rowan, Finn and Theo work at their door when it is sunny and indoors otherwise. Everybody is home in the evening and asleep from 22:00 to 6:00, when the village doors are locked.
  - **Portraits** (`src/art/portraits.js`): the old ones looked frightening. Now round faces, big soft eyes, small mouths without teeth. Glasses on dark-skinned characters are gold in the small pictures, because the white lenses looked like teeth.
  - `NET_V` is 9. The barn and the coop still open a page instead of a room.
- **Phase 8a (2026-12-23), pushed.**
  - **The south bank** (`src/world/map.js`, art in `src/art/southbank.js`): over the long bridge from the square. The Crooked Kettle (inn), the library, the bakery, Silas's cottage, a park with a pavilion and Willow Lake (pond fish). `PROPS` lists everything that stands about: benches, flower beds, a cart, washing, a well, boats. Also ducks, a cat you can pet, smoke from chimneys.
  - **New villagers** (`src/data/folk.js`): Luna (librarian), Jasper (innkeeper, sells stew), Agnes (baker, Theo's mother, sells buns), Silas (retired captain, Hazel's brother, sells the pendant). Villagers now do things where they stand (`DOING`): Rowan hammers, Mira waters, Theo and Silas fish, Jasper plays. Every third dry evening some sit outside the inn.
  - **Portraits** (`src/art/portraits.js`): 64 by 72 pixels, painted by code from one line per person in `BUST`, in four moods (calm, happy, sad, surprised), in a wooden frame with a name plate. Used when talking, in stories, on the new profile page (journal, Profile) and at Elara's stall.
  - **Stories** (`SCENES`): 26 short scenes with an answer to choose, at 2 and 5 hearts, or 3, 6 and 9 for those you can court. A heart over somebody's head means one is waiting.
  - **Romance** (rules in `src/systems/romance.js`): Mira, Theo, Finn, Clara, Luna and Jasper. Hearts stop at 8 until a bouquet (Mira, 500 coins), then go to 10. A pendant (Silas, 8,000 coins) at 10 hearts, with farmhouse level 2; the wedding is two mornings later. Whoever you marry lives in the farmhouse, walks to work, and does one chore each night (waters 20 beds, fills troughs, pets the animals, wood, or breakfast). One villager can only marry one farmer. The others stay at five hearts.
  - Three new goals (scene, date, wed). Old saves load.

**Tested automatically:** everything from before (`tools/test.mjs`), and in the new `tools/village-test.mjs`: 44 different portraits, all tastes, shops and scenes name real things, nobody's daily walk crosses water or a wall (married or not, rain or festival dates, minute by minute), every door can be reached, stories count once, heart limits, bouquet, pendant, engagement, wedding, chores, one spouse each, profile, saving, old and broken saves. Co-op: a visitor hears their own story, gets engaged, and both see the spouse at the farmhouse. By eye: both banks by day, evening and winter, the talking, story, wedding and profile pages.

In the new `tools/rooms-test.mjs`: no furniture overlaps or is out of reach in any room, size of house or marriage; in and out of all eleven doors; locks at night; who works indoors in sun and rain; counter, stove, mirror, bookcase, bed; waking up indoors; saving indoors. By eye: all rooms, and the portraits calm, happy and sad.

**Not tested:** two players together inside one room, a whole year of play, the pace of courting in real play, sound, the new pages with a real controller. Prices and points are first guesses.

### Known problems

- In the pixel font, capital B, C and E look like 8, O and a rounded E. Readable in words, but odd. Another font would fix it.

## Next step

1. Play a season or two by hand: pace of money and hearts, whether festivals are too easy, whether cooking is worth it.
2. The rest of phase 8:
   - Walk-in barn and coop; choosing and moving your own furniture.
   - More of the village: a school, a community hall to restore, the beach.
   - A way to separate. Marriage is for good at the moment.
   - Music, more animation, balancing, save testing.
   - A greenhouse, more animals (goats, sheep, pigs), a grain mill.

## Open questions for you

- Should Elara sell the clothes instead of the wardrobe page? Now anyone can buy them from the menu at any time.

- On the planter page, the chosen seed shows as a greyed button and the others as red ones. Clear enough, or should the choice be highlighted instead?
- In co-op the coins are shared. Similar games found that some groups prefer separate money. Should there be a setting for it?
- Monsters are each player's own. Should players on the same floor share them instead? It needs the leader to run them.
- Should a tool upgrade take a day or two at the forge, as in many such games, instead of being instant? The same goes for Finn's house work.
- Spring has five crops and winter three. Fine, or should one move?
- Is a day of 14 real minutes about right?
