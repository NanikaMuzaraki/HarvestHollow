# Harvest Hollow

A cozy 2D pixel-art farming game with machines, for the browser. Play alone or with up to three friends.

To play, open `index.html`. There is nothing to install. Inviting friends with a link needs the game to be on a web server; from disk, give them the farm code instead. Playing together needs the internet.

## Controls

| Action | Key | Controller |
| --- | --- | --- |
| Walk | W A S D or the arrow keys | Left stick or d-pad |
| Use what you hold, fish | Left mouse button or Space | A |
| Interact, talk, harvest | E or right mouse button | X |
| Choose an item | 1 to 0, Q and R, or the mouse wheel | LB, RB |
| Eat what you hold | F | Y |
| Bag, crafting, journal, machines, wardrobe | I, C, J, M, O | View (bag) |
| Menu, close a page | Esc | Menu (Start), B closes |
| In menus | Arrows or W A S D move a highlight, Enter or Space chooses, X moves one item, Q and R turn the pages | Stick or d-pad, A, X, LB and RB |

The whole game can be played with the keyboard alone, with keyboard and mouse, or with a controller.

Touch a controller and the screen switches to controller buttons, and menus are walked with a highlight (A chooses, X moves one item, LB and RB turn the pages). PlayStation and Switch controllers show their own button names. A key press or a mouse move switches back.

## What you can do

- Till, plant, water and harvest eight crops over four seasons, in four qualities
- Sell overnight through the shipping bin, and buy seeds at Elara's stall (8 AM to 6 PM)
- Rebuild the coop, keep hens and collect eggs
- Rebuild the barn west of the farmhouse, keep cows, goats and sheep in its pasture, for milk every morning and wool every second day
- Fit the coop and the barn with an auto feeder and an auto collector, which work with a chest outside the gate
- Learn engineering by building machines and letting them work. It unlocks conveyor belts, better sprinklers, an irrigation tower, an auto harvester and an auto planter, and windmills, waterwheels and solar panels to power them. Chests that touch work as one store
- Set up sprinklers, chests, preserves jars and cheese presses. A machine beside a chest works by itself
- Upgrade the hoe, can, axe and pickaxe at Rowan's forge, from copper to steel to gold, with bars melted from ore: wider tilling and watering, fewer swings, and gold tools tire you half as much
- Repair the bridge to the south field
- Make your farmer before you start: name, ten hairstyles, colours, eyes, face and clothes. Then take the bus over the pass to Hollow Valley
- Visit the bus station east of the village. A bus comes every Tuesday at noon
- Walk east to Hollow Village and over the long bridge to its south bank, with an inn, a library, a bakery and a park by a lake: seventeen villagers at first, twenty-three once the story brings them in, with their own days, homes and birthdays. Talk to them and give gifts to make friends, buy from their shops, finish requests from the board by the fountain
- Cross the bridge to the south field and follow the path into the forest, where wild things grow each day, different every season
- Go down the old mine at the end of the forest: forty floors in three kinds of cave, copper, iron and gold ore, gems, a chest on every tenth floor, and a lift to every fifth floor you have reached
- Fight slimes, bats, rock crabs and ember wisps with a sword or a hammer. Eat to heal. If you are knocked out, you wake by the entrance
- Craft a furnace to melt ore into bars
- Sixteen crops: radish, strawberry, wheat, melon, eggplant, yam, frostberry and snow cabbage join the first eight
- Have Finn build a kitchen in the farmhouse, then an oven and a bigger bedroom. Cook fifteen dishes at the stove; some are taught by villagers you are friends with
- Four festivals, one a season, in the village square: the Blossom Fair, the River Fish Fry, the Harvest Show and Lantern Night. Show the judges your best for a ribbon, coins and a festival hat
- Go inside the farmhouse and all thirteen village buildings and the station's waiting room, each with its own furniture. Village doors are locked at night
- Arrive on the bus, then follow the main story: 21 parts in six chapters about your grandmother, the dark Lantern Hall, and the people its light brings home
- Hear the villagers' stories: a heart over somebody's head means they have something to tell you. Everyone has a painted portrait that shows their mood
- Court one of sixteen villagers with a bouquet, marry with a pendant, and live together on the farm. They help out before you are up. In co-op every farmer has their own love life, and their own house on the farm. The valley keeps a secret or two that the menus do not mention
- Buy a rod from Theo and fish the pond and the river: eleven kinds, by season, weather and time of day
- Dress your farmer in the wardrobe: hats, hair, colours and extras. Some cost coins, and what you buy stays yours, also on a friend's farm

The farm is saved in the browser every night. Under Settings you can save it to a file and load it on another computer.

## Structure

| Folder | What is in it |
| --- | --- |
| `src/data` | Crops, items, machines, goals, clothes, villagers and fish, their stories (`folk.js`), the mine and forage |
| `src/systems` | The rules. They never touch the page |
| `src/world` | The map: farm, village, bus station, forest |
| `src/art`, `src/render.js` | Drawing |
| `src/player.js`, `src/fishing.js`, `src/mine.js`, `src/core` | Your farmer, fishing, the mine on your screen, input, controllers, sound |
| `src/ui`, `styles` | Display, menus and their looks |
| `src/net` | Commands and co-op |
| `tools` | Tests |

The scripts share one global scope and are listed in order in `index.html`.

## Tests

They need Node 22 or newer and Chrome or Edge. Add a folder name to also get screenshots.

- `node tools/test.mjs` plays the whole game so far alone
- `node tools/rooms-test.mjs` checks the insides of the buildings: furniture, doors, sleeping, cooking
- `node tools/village-test.mjs` checks the villagers: portraits, daily paths, stories, courting, weddings
- `node tools/story-test.mjs` plays the opening and the whole story
- `node tools/life-test.mjs` checks goats and sheep, separating, music and light
- `node tools/coop-test.mjs` plays with two linked players, over the internet
- `node tools/four-test.mjs` lets four players share a farm, each in their own house
