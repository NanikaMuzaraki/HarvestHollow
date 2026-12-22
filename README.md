# Harvest Hollow

A cozy 2D pixel-art farming game with machines, for the browser. Play alone or with up to three friends.

To play, open `index.html`. There is nothing to install. Inviting friends with a link needs the game to be on a web server; from disk, give them the farm code instead. Playing together needs the internet.

## Controls

| Action | Key | Controller |
| --- | --- | --- |
| Walk | W A S D or the arrow keys | Left stick or d-pad |
| Use what you hold, fish | Left mouse button or Space | A |
| Interact, talk, harvest | E or right mouse button | X |
| Choose an item | 1 to 0, or the mouse wheel | LB, RB |
| Eat what you hold | F | Y |
| Bag, crafting, journal, machines, wardrobe | I, C, J, M, O | View (bag) |
| Menu, close a page | Esc | Menu (Start), B closes |

Touch a controller and the screen switches to controller buttons, and menus are walked with a highlight (A chooses, X moves one item, LB and RB turn the pages). PlayStation and Switch controllers show their own button names. A key press or a mouse move switches back.

## What you can do

- Till, plant, water and harvest eight crops over four seasons, in four qualities
- Sell overnight through the shipping bin, and buy seeds at Elara's stall (8 AM to 6 PM)
- Rebuild the coop, keep hens and collect eggs
- Rebuild the barn west of the farmhouse, keep cows in its pasture and milk them every morning
- Fit the coop and the barn with an auto feeder and an auto collector, which work with a chest outside the gate
- Learn engineering by building machines and letting them work. It unlocks conveyor belts, better sprinklers, an irrigation tower, an auto harvester and an auto planter, and windmills, waterwheels and solar panels to power them. Chests that touch work as one store
- Set up sprinklers, chests, preserves jars and cheese presses. A machine beside a chest works by itself
- Upgrade the hoe, can, axe and pickaxe to copper and then steel at the forge: wider tilling and watering, and fewer swings
- Repair the bridge to the south field
- Walk east to Hollow Village: six villagers with their own days, homes and birthdays. Talk to them and give gifts to make friends, buy from their shops, finish requests from the board by the fountain
- Have Rowan the blacksmith upgrade your tools at the forge
- Buy a rod from Theo and fish the pond and the river: eleven kinds, by season, weather and time of day
- Dress your farmer in the wardrobe: hats, hair, colours and extras. Some cost coins, and what you buy stays yours, also on a friend's farm

The farm is saved in the browser every night. Under Settings you can save it to a file and load it on another computer.

## Structure

| Folder | What is in it |
| --- | --- |
| `src/data` | Crops, items, machines, goals, clothes |
| `src/systems` | The rules. They never touch the page |
| `src/world` | The farm layout |
| `src/art`, `src/render.js` | Drawing |
| `src/player.js`, `src/core` | Your farmer, input, sound |
| `src/ui`, `styles` | Display, menus and their looks |
| `src/net` | Commands and co-op |
| `tools` | Tests |

The scripts share one global scope and are listed in order in `index.html`.

## Tests

They need Node 22 or newer and Chrome or Edge. Add a folder name to also get screenshots.

- `node tools/test.mjs` plays the whole game so far alone
- `node tools/coop-test.mjs` plays with two linked players, over the internet
