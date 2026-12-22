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

**Phases 1 to 7 are written: the first playable version, co-op, automation, the village with fishing, the forest and the mine, and now phase 7 (new crops, cooking, the farmhouse, festivals), plus controller support and full keyboard play. Both automatic playthroughs pass (alone and with two players).** Phase 6b is pushed. Phase 7 is pushed. Nobody has played it by hand for a longer time.

The goal the user set: a big game in the spirit of Stardew Valley, in size and depth, with its own world, characters, art and minigames (nothing copied).

In the game:

- The farm; east along the road Hollow Village; south over the bridge the forest, with the mine entrance at its south end
- Hoe, watering can, axe and pickaxe in four metals, a fishing rod, a wooden sword, an iron sword and a hammer
- Sixteen crops over four seasons (spring 5, summer 4, autumn 4, winter 3), four quality levels, farming level, weather, day and night, energy, and health in the mine
- Shipping bin, Elara's seed stall, hens and coop, cows and barn, chests, sprinklers, preserves jar, cheese press, furnace, belts, robots, power
- The farmhouse in three levels, a kitchen with fifteen dishes
- Six villagers with daily routines, friendship, gifts, birthdays, shops, a request board; eleven fish; twelve kinds of forage; forty mine floors; four festivals
- Bag, crafting, journal, machines, wardrobe, friends and settings pages, and 32 goals
- Saving every night and on demand, a farm file, co-op for 2 to 4 players, keyboard alone, keyboard and mouse, or a controller

### Last worked on

- **Phase 7 (2026-12-23), pushed.**
  - **Crops** (`src/data/crops.js`): radish and strawberry (spring), wheat and melon (summer), eggplant and yam (autumn), frostberry and snow cabbage (winter). Their plants reuse the shapes of the first eight with their own colours (`CROP_LOOK` with `as` in `src/art/nature.js`); wheat has its own.
  - **The farmhouse** (`S.house`, data `HOUSE_LEVELS` in `src/data/kitchen.js`): Finn builds it from his workshop. Level 1, a kitchen (5,000 coins, 200 wood). Level 2, an oven and a bigger bedroom (15,000 coins, 300 wood, 200 stone): oven dishes, and going to bed after 2 AM no longer leaves you at three quarters energy. Built at once. The house picture gets a stovepipe, then a dormer.
  - **Cooking** (`DISHES`, rules in `src/systems/kitchen.js`): at the farmhouse door, "Cook something". Fifteen dishes; some need any fish or any forage; five are taught by villagers at 2 or 3 hearts; six need the oven. Dishes give a lot of energy, sell well, and heal in the mine like any food.
  - **Festivals** (`FESTIVALS`): Blossom Fair (spring 12, forage), River Fish Fry (summer 20, fish), Harvest Show (autumn 16, crops), Lantern Night (winter 24, evening, dishes). Everybody stands in the square (shops are shut), bunting hangs between the lamps, the morning report mentions it the day before and on the day. Talk to Hazel: show one thing a year; its selling price decides gold, silver or bronze (1,500, 600 or 200 coins). Gold also wins that festival's hat; the hat is also sold at the festival stall for 2,500. Festival hats cannot be bought in the wardrobe.
  - **Keyboard alone**: in every menu, the title screen and the bed bar, arrows or WASD move a highlight (the same one the controller uses), Enter or Space chooses, X moves one item, Q and R turn the book's pages. In play, Q and R pick the item before or after. The controls list in Settings says so.
  - Three new goals (kitchen, cook, ribbon). `NET_V` is 7. Old saves load (no house, no festivals entered).

**Tested automatically:** everything from before, and: all sixteen crops and fifteen dishes are drawn and make sense, planting a radish, Finn building both levels, the door offering to cook, opening the kitchen and cooking a fried egg with arrow keys and Enter only, no bread without the oven, the pie locked until 3 hearts with Hazel, fish stew taking any fish, the Blossom Fair date, villagers in the square and shops shut, Hazel's show and stall, a gold ribbon with coins and hat, only once a year, festival hats not for sale in the wardrobe, wearing a won one, which items each show takes, old and broken saves. Co-op: a visitor cooks in the kitchen, both see the festival crowd in the same place, a visitor wins their own ribbon and hat. By hand in the browser: the title screen, bag and pages with the keyboard, the farmhouse at level 2, the bunting and the crowd, the festival panel, the kitchen, the new crops growing.

**Checked after the push (2026-12-23):** the bigger bedroom (a late night leaves 100 energy with level 2, 75 with level 1, falling asleep outside still halves it); the River Fish Fry, the Harvest Show and Lantern Night (date, hours, crowd, panel, ribbons by price, the hat only on gold, everyone home afterwards; Lantern Night after dark by eye); the wardrobe and the machines page with the keyboard alone (move, try on, buy and wear, switches). Three things were fixed then: before an evening festival the villagers stayed indoors all day and every shop was shut (now they keep their usual day until an hour before); after a page redrew, the highlight could jump to another button (it now stays on the same one); the machine switch said "Takes new crops" on the cheese press and the furnace (it now names milk or ore).

**Not tested:** a whole year of play, sound, every page with a real controller. Prices, festival marks and dish values are first guesses.

### Known problems

- Once in four runs, the solo test failed at "sprinkler placed" (tile 19,14), then passed unchanged. Probably something random grew on that tile. The test now prints what was on the tile when it fails; if it happens again, clear the tile in the test or fix the cause.

- In the pixel font, capital B, C and E look like 8, O and a rounded E. Readable in words, but odd. Another font would fix it.

## Next step

1. Play a season or two by hand: pace of money, whether festivals are too easy, whether cooking is worth it.
2. Phase 8. The user asked for these in it (2026-12-23):
   - **A bigger, livelier village.** It looks bland now: six houses round a square. Add more streets and buildings (an inn or saloon, a general store, a library or museum, a school, a community hall to restore, a park, a beach or a lake shore), more things standing about (market stalls, benches, flower beds, carts, washing lines, animals), and more life (villagers doing things, not only standing).
   - **More villagers with strong personalities**, each with their own story, worries and humour, family ties to each other, and heart events: short scenes that play when friendship grows.
   - **Romance and marriage**, in the spirit of Stardew Valley but with our own characters and story: some villagers can be dated (a bouquet at 8 hearts, so friendship must go past 5 hearts for them), married (a pendant at 10 hearts, after the farmhouse is big enough), and then live on the farm, help with chores and have their own room. In co-op every farmer romances on their own.
   - **Proper portraits.** When you talk to a villager or open their profile, show a large, detailed pixel-art bust (head and shoulders, about 64 by 64 pixels or more, drawn at 2 to 3 times scale), not the small chibi sprite used now. The user's example: a bust with real proportions, expressive eyes with highlights, a nose and mouth, hair drawn strand by strand with shading, clothes and accessories (a hat, earrings), soft skin shading with a few tones, a dark outline, set in a wooden picture frame with a name plate under it. Each villager gets a few expressions (happy, neutral, sad, surprised) for dialogue and heart events. Our own characters and style, not copied art.
   - Then polish and release: music, more animation, balancing, save testing. Other additions the plan mentions that are not in yet: a greenhouse, more animals (goats, sheep, pigs), a grain mill.

## Open questions for you

- Should Elara sell the clothes instead of the wardrobe page? Now anyone can buy them from the menu at any time.

- On the planter page, the chosen seed shows as a greyed button and the others as red ones. Clear enough, or should the choice be highlighted instead?
- In co-op the coins are shared. Similar games found that some groups prefer separate money. Should there be a setting for it?
- Monsters are each player's own. Should players on the same floor share them instead? It needs the leader to run them.
- Should a tool upgrade take a day or two at the forge, as in many such games, instead of being instant? The same goes for Finn's house work.
- Spring has five crops and winter three. Fine, or should one move?
- Is a day of 14 real minutes about right?
