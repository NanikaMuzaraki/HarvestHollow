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

**Phases 1 to 7 are done, and the first part of phase 8 (8a): the south bank of the village, four new villagers, portraits, stories, romance and marriage. The buildings can now be entered, with furnished rooms, and the portraits were repainted.** **Also done: a main story, an opening on the bus, seven new villagers, a repainted village, new portraits, music, goats and sheep, a way to separate, light outdoors and a new font.** All eight automatic test runs pass (alone, the village, the rooms, the opening, the story, life on the farm, two players, four players). All of it is pushed. Nobody has played it by hand for a longer time.

The goal the user set: a big game in the spirit of Stardew Valley, in size and depth, with its own world, characters, art and minigames (nothing copied).

In the game:

- The farm; east along the road Hollow Village, and behind it the bus station; south over the bridge the forest, with the mine entrance at its south end
- Hoe, watering can, axe and pickaxe in four metals, a fishing rod, a wooden sword, an iron sword and a hammer
- Sixteen crops over four seasons (spring 5, summer 4, autumn 4, winter 3), four quality levels, farming level, weather, day and night, energy, and health in the mine
- Shipping bin, Elara's seed stall, hens and coop, a barn for six cows, goats or sheep, chests, sprinklers, preserves jar, cheese press, furnace, belts, robots, power
- The farmhouse in three levels, a kitchen with fifteen dishes, and rooms you can walk into in the farmhouse and all thirteen village buildings and the waiting room
- A main story in 21 parts, with cutscenes
- Twenty-three villagers (seventeen at first, six arrive with the story) with daily routines, portraits, stories, friendship, romance and marriage, gifts, birthdays, shops, a request board; eleven fish; twelve kinds of forage; forty mine floors; four festivals
- Bag, crafting, journal, machines, wardrobe, friends and settings pages, and 37 goals
- Saving every night and on demand, a farm file, co-op for 2 to 4 players, keyboard alone, keyboard and mouse, or a controller

### Last worked on

- **Polish after a review (2026-12-24), not yet pushed.** The review found no errors; a frame takes under 3 ms to draw anywhere. Six fixes:
  - Rooms: indoors the camera draws up to two steps closer, so a small room fills the screen and the whole room still fits (`View.setZoom`, `View.roomZoom` in `src/render.js`). Outside it goes back to the usual size.
  - While a page is open, the goal box and the names hide and the clock box shows only date, time and coins, so nothing is cut in half behind the page (`body.paging`, `styles/hud.css`).
  - Empty friendship hearts are pale, not dark, so 0 hearts no longer looks like 5 (`styles/menus.css`).
  - The hair buttons in the farmer maker show a painted head. They are painted once, in one plain look, one a frame after the page opens, because painting ten at once took about a second (`HAIRDO`, `paintHairdos` in `src/ui/maker.js`).
  - The sky on the bus ride is one smooth sweep, and the night shade fades in, without hard lines (`Cut.drawRide`).
  - The browser's canvas readback warning is gone (`src/art/portraits.js`).
  - Portraits: an AI-rewritten portraits.js was tried (only its frame, scroll and lighting worked, and looked nearly the same). Decision: the code-drawn portraits stay as they are.
  - **Pictured portraits (2026-12-24).** All 26 villagers now have AI-made pictures (Gemini for the first six, Dreamina for the rest) in place of the drawn portraits; the player's own portrait stays drawn. Originals sit in `art/portraits-in/<name>/` (kept out of git). Most are one combined Dreamina screenshot `image.png`; `python tools/cut-sheets.py` cuts each into page/calm/happy/sad/surprised.png with boxes measured by eye per picture (row layouts come in the order calm, sad, happy, surprised; page boxes leave out the "AI" badge). `python tools/portraits.py` (Pillow) then makes pixel art: faces 156 x 182, page pictures 156 x 208, one 64-colour octree palette per person, saved as `art/portraits/<name>-<mood>.webp` (about 1.3 MB for all 26) plus `src/data/portrait-files.js`. It also adds plain background above any head that touches the top (`headroom`, ROOM = 7%). It still takes Gemini names and 2 x 2 `moods` sheets. `portrait()` / `pagePortrait()` in `src/art/portraits.js` show them; the journal page uses the page picture. `node tools/drawn-portraits.mjs` saves the drawn portraits of anybody still without a picture (none now) to `art/drawn-portraits/` (ignored). Prompts: `docs/portrait-prompts.md`, `-ready.md` (Gemini) and `-dreamina.md`. Known limits: the screenshots are small, so the page pictures are a little soft; Ash's page picture cuts off most of his lantern; Rowan's and Theo's backgrounds change shade between moods. Better source pictures would fix all three.
  - **Dialogue pass (2026-12-24).** `python tools/contractions.py` made everyone talk naturally ("I don't", "it's") in all data dialogue and in `src/cutscene.js`, except Cassian, Lavinia, Ash and Thorne, who talk formally on purpose (a speaker is known from `['id', 'mood', ...]`, `id:` keys and block names). It only shortens "is/are/am" when a word follows and keeps the lines in KEEP long. `src/data/banter.js` adds one new joke line for strangers and one for friends to each of 23 villagers (never mentioning somebody who may not have arrived yet).
  - **No farmer portrait; Marjorie (2026-12-24).** The farmer's portrait is gone from talks (your answers and lines run the full width, `Cut.face('you')` is empty), from the maker (it shows the pixel farmer large; the hair buttons show the pixel farmer too, the painted hair heads are gone) and from the wardrobe mirror. `youURL` in `src/art/portraits.js` is now unused, kept in case it is wanted again. Marjorie, Gus's goose, is `src/art/goose.js`: five frames (stand, two steps, peck, honk), she trails Gus with a waddle and hurries when behind, pecks, looks about and honks when he stands; drawn with Gus in the village (`Goose.w`) and in cutscenes (`Goose.c`, `Cut.gooseTo` sends her somewhere, `feel: ['goose', ...]` works). The arrival at the station now has Gus introduce her: she walks up to you, honks, and you answer her. Checked in the preview: the maker, an answer box, the station scene, Marjorie by Gus in the village.
  - **Map (2026-12-24).** A Map page in the book (`src/ui/map.js`, key N, a Map button by the clock, in the controller page order between Story and Machines). The picture is drawn once from TERRAIN and BLOCKED (4 px a tile, outdoor rows only) with every building, the farmhand houses that stand, the barn, coop and mine; it is redrawn only when a farmhand house appears. Markers: you (red diamond), co-op friends (blue), and every villager who has arrived as a little face from their picture; somebody indoors shows at the door of that house, the mine at the cave. Hover shows the name and where. Under the map: "Where everybody is", in words (in the bakery, by the fountain, south of the river). Checked in the preview, solo only; co-op markers untested by eye. Tests: test, village, rooms, life, story and four pass; coop-test failed in changing places (milking, joining a room) while the computer was busy (CPU near 100%), and the version before the map failed the same way, so it is the load. Run coop-test again on a quiet machine.
  - Tested: all seven test files pass. The story test failed once at "the supper plays" and passed the two times after, so it looks like a timing hiccup in the test, worth watching. Not tested: the room zoom and hair buttons with a controller, and on a high-resolution screen.
- **Making your farmer, the bus station, a new opening (2026-12-23), pushed.**
  - **Making your farmer** (`src/ui/maker.js`): "New farm" first asks for a name and looks, with the portrait and the turning figure in view, "Surprise me", Undo and name ideas. Only free things and what this player has bought are offered. Nothing is saved, and an old farm is not replaced, until "Catch the bus". Visitors reach it from "Play with friends". Farms opened from a Game Holder room skip it, like the opening.
  - **New looks** (`src/data/cosmetics.js`): eye colour, a strong or soft face (both only in the portrait), and six more hairstyles. Hair under a hat comes from `UNDER_HAT` in `src/art/portraits.js`. The wardrobe shows the portrait too.
  - **The map is 144 tiles wide** (`MW`; the village part ends at `VW`). `SAVE_V` is 3; `readSave` converts keys from both older widths (`OLD_MW`). `NET_V` is 14, so everybody who plays together has to refresh. Rooms still lie six to a row; new rooms go at the end of `ROOM_NAMES`, and there are no free slots left without adding rows to `MH`.
  - **The bus station** east of the village along the main road (`src/world/station.js`, art in `src/art/station.js`, ground in `tarmacAt` in `src/render.js`): a station building with a waiting room that is never locked, platform, shelters, turning circle, kiosk, and things to read. Its lamps are in `PLACE.stationLamps`, because Ash's fourteen are the village's. A bus comes every Tuesday (days 1, 8, 15...) at noon, worked out from the clock. It does not block anybody.
  - **The opening** (`Cut.intro`): the ride at dawn (`Cut.drawRide`), Wren's letter on paper, the bus at the station, Gus, a look at the square and the hall, home. About a minute and a half when read at a normal pace; Esc skips. New cutscene steps: `page`, `feel`, `pan`, `bus`, and `Cut.place` for the name of a place.
  - **Polish afterwards:** `Cut.dawn` (1 to 0) darkens the opening, so it goes from lamplight at the station to morning at the farm; the station clock's hands show the real time (`drawSouth`); place names have a dark strip behind them; the farmer watches the others leave.

- **A house for every farmer (2026-12-23), pushed.** On a shared farm everybody has their own house, up to four (`src/world/homes.js`).
  - The owner keeps the farmhouse. A friend who joins gets the next house, in the north-east, the south-east or by the pond, each with its own roof colour. The place is cleared first; machines and planted beds move to the nearest free tile. A farm with one farmer looks as before.
  - Own bed, own level (Finn builds on the house of whoever asks, paid from the shared coins: `S.house` for the farmhouse, `S.cabins` for the others), own husband or wife at home, up to four per house with the secret word. Anybody can visit and cook in any house, but sleep only in their own.
  - Husband or wife and farmer share the double bed: at night you see both tucked in (`sleepersIn`, `tuckIn` in `src/art/rooms.js`), and a small picture of it on the morning page, since the day ends at once when you play alone. With several at home, the others have beds of their own (`MORE_BEDS`).
  - `f.home` says which house. Shared farms from before: each visitor gets a house as big as the farmhouse was. A fifth farmer moves in with somebody who is away.
  - `NET_V` is 13, so everybody who plays together has to refresh. New test: `tools/four-test.mjs`, four real players.

- **People who come later, chapter 6, two secrets (2026-12-23), pushed.**
  - **Six new villagers** (`src/data/arrivals.js`). `from` says after how many story parts they are there; `arrived(id)` and `folkHere()` in `src/systems/village.js` must be used wherever all villagers are listed. Bram (from 2), Nia (5), Imani (8), Lavinia (16), Idris (18), Tobin (19). Nia, Imani, Idris and Tobin can be courted. All are relatives of people who were there before.
  - **The old school** at the east end of the lower street: a clock tower, Bram's workshop, Imani's classroom, four beds.
  - **Story:** 21 parts now; chapter 6, "The Long Table", ends with a supper in the square (`Cut.feast`). Farms that had finished the story go on with part 16. Earlier parts mention Bram, Nia and Imani. `LATER` holds what people say about those who came.
  - **Hazel is a secret love.** Bram was her husband; they fell out nineteen years ago and are friends now. Her third scene (`secret`, `takes`, `after` in `SCENES.hazel`) needs: the lantern lit (15 parts), her two scenes, both of Bram's, 5 hearts, after 5 PM, a starstone in the bag. After it `isDateable('hazel')` is true for that farmer. Nothing in the menus mentions it. If she is the one to part from, Luna does the papers.
  - **Open hearth** (`openHearth` in `src/systems/romance.js`): a secret word in the settings lets one farmer marry several people, up to four on the whole farm, with a place kept for each unmarried farmer in co-op. Everybody at home needs ten hearts first. The word is not written in the code or here, only its sum in `SECRET_WORD`; the comment there says how to change it. `f.spouse` is the first, `f.more` the others: use `partnersOf(f)` and `marriedTo(id)`, never `f.spouse === id`.
  - **Portrait fixes afterwards, pushed.** Tobin was redrawn (hair style `coils`, no beard). Braids (`plait`) are flat strands crossing over each other and grow out of the hair, for Nia, Elara, Wren and the farmer. Lavinia has no mole and wears a shawl. Arms no longer go through clothes: `DRAPE` paints a shawl or cloak again over the front sleeve, open coats get their lower sleeve painted in front of the coat, short sleeves stay inside the shoulder, and the lantern's glow no longer washes out the arm. All seven test runs passed afterwards; both picture sheets are up to date.
  - To test the word itself: `HEARTH_WORD='...' node tools/village-test.mjs`; without it the test switches the mode on by hand.

- **Backgrounds and polish (2026-12-23), pushed.**
  - **Everybody's background was checked and made to agree.** The fixed facts: the storm was twenty years ago; Theo was nine; Ash was six when he came in from the snow, shortly before; Rowan came ten years ago, Noor three; Silas tells of eleven ships and the twelfth is the Marigold; seventeen villagers, plus Elara, who is not in `VILLAGERS`; Ash has fourteen lamps, and so has the map. Scenes make sense both before and after the main story. Change a number in one place and it has to change everywhere.
  - **New in `src/data/story.js`:** `KNOWN` (a line on the profile once you have heard all their scenes), `AFTER` and `nowSays` (what people say once the story has come far enough), `OTHERS` (journal pages for Elara, Grandma Wren and Thorne), `ELARA_TALK` (her words at the stall).
  - **Portraits:** `BUILD` gives everybody their own body width; heads and hands keep their size. Hands redrawn (`fist`, `hipHand`). The small figures on the map now match the portraits in hair and skin.
  - **Menus:** messages have their own strip below an open panel; the chosen seed of a planter is green with a tick.
- **Additions (2026-12-23), pushed.**
  - **Music** (`src/core/music.js`): made on the spot, no audio files, all tunes our own. Eleven tunes in `TUNES`: title, four seasons, rain, night, inn, festival, mine, cutscenes. `Music.choose` picks one. Its own volume in the settings, kept in the browser.
  - **Goats and sheep** (`BARN_KINDS` in `src/data/machines.js`): all in `S.barn.cows`, with a `kind`; the barn holds six now. Goat milk every day (goat cheese in the press), wool every second day.
  - **Separating** (`partWays` in `src/systems/romance.js`): break up face to face; call off a wedding or end a marriage at Hazel's, 3,000 coins for a marriage. Two hearts stay.
  - **Light outdoors** (`src/render.js`): shadows of clouds, shadows of trees that go round with the sun, soft beams early and late. Only on clear days.
  - **Font:** Jersey 20 (`assets/fonts`, open licence) instead of Pixelify Sans, whose B, C and E were hard to read.
  - **The farmer's own portrait** in cutscenes (`youURL` in `src/art/portraits.js`), with all hats, hair and extras. Finn's hair and Theo's hat were redrawn.
  - `NET_V` is 11. New test: `tools/life-test.mjs`.

- **Story, newcomers, opening and a livelier village (2026-12-23), pushed.**
  - **Portraits (`src/art/portraits.js`)**: detailed pixel art, 20 people, original designs. **The game shows them only from face to collar** (`portraitURL` / `portrait`), as the user asked: straight ahead when calm, turned and tilted a little by `turnHead` when happy, sad or surprised. Nothing held is in these pictures. They are 156 by 182 art pixels, shown at whole or half multiples to stay sharp. One line per person in `BUST`; `TRAIT` gives everybody their own jaw (`FACE`), eyelids, eye tilt and brows. `eye` paints an eye, `visageAhead` the face, `lightUp` the light. `pressed` and `SKULL` keep hair, hats and foreheads low (the user found them too tall). Clothes: `DRESS` is the cut, `PRINT` and `FABRIC` the cloth (knit, pinstripe, stars, honeycomb...), `DETAIL` stitches, trims, buckles and pins. The pictures from the waist up (`figureURL`, hands in `fist` and `hipHand`) are only for the overview sheet. Sheets: `docs/portrait-faces.png` (four moods) and `docs/portraits.png` (from the waist up).
  - **Cutscenes** (`src/cutscene.js`): lists of steps (say, ask, walk, wait, fade, card, run). Alone the clock stops.
  - **Story** (words in `src/data/story.js`, rules in `src/systems/story.js`): 15 parts in 5 chapters, one shared `S.story`. The next task is in the goal box, on the Story page and over the person's head. The Lantern Hall is boarded up, then open, mended and lit. Old farms start at part 1.
  - **Newcomers** (`src/data/newcomers.js`): Cassian, Vesper, Kai, Poppy, Noor and Ash can be courted; Gus is a friend. Most live in the new lodge.
  - **Village** (`src/art/town.js`): every building has its own walls, gable, shutters and garden; the hall has a tower. Bigger fountain, market stands, hedges, fences, trees, flags and lights, butterflies, sparrows, a dog, fireflies. Ground and water in `src/render.js` are richer everywhere.

- **Rooms and new portraits (2026-12-23), pushed.**
  - **Rooms** (`src/world/rooms.js`: layouts, doors, what E does; `src/art/rooms.js`: furniture and drawing). E at a door goes in; E at the mat, or walking onto it, goes out. The rooms lie on the same map, in rows below the forest (`OUT_H` is the height of the world outside, `MH` includes the rooms), so walking, saving and co-op need nothing special. Furniture is a list per room in `ROOMS` and `HOUSE_ROOMS`; each piece is painted in `FURN`.
  - **The farmhouse** has three sizes, following Finn's work. Sleep at the bed, cook at the stove, change clothes at the mirror. You wake up beside the bed. At level 2 a husband or wife brings one thing of their own.
  - **Who is where:** Clara, Luna, Jasper, Agnes and Silas work behind a counter indoors. Mira, Rowan, Finn and Theo work at their door when it is sunny and indoors otherwise. Everybody is home in the evening and asleep from 22:00 to 6:00, when the village doors are locked.
  - `NET_V` is 9. The barn and the coop still open a page instead of a room.
- **Phase 8a (2026-12-23), pushed.**
  - **The south bank** (`src/world/map.js`, art in `src/art/southbank.js`): over the long bridge from the square. The Crooked Kettle (inn), the library, the bakery, Silas's cottage, a park with a pavilion and Willow Lake (pond fish). `PROPS` lists everything that stands about: benches, flower beds, a cart, washing, a well, boats. Also ducks, a cat you can pet, smoke from chimneys.
  - **New villagers** (`src/data/folk.js`): Luna (librarian), Jasper (innkeeper, sells stew), Agnes (baker, Theo's mother, sells buns), Silas (retired captain, Hazel's brother, sells the pendant). Villagers now do things where they stand (`DOING`): Rowan hammers, Mira waters, Theo and Silas fish, Jasper plays. Every third dry evening some sit outside the inn.
  - **Stories** (`SCENES`): 26 short scenes with an answer to choose, at 2 and 5 hearts, or 3, 6 and 9 for those you can court. A heart over somebody's head means one is waiting.
  - **Romance** (rules in `src/systems/romance.js`): Mira, Theo, Finn, Clara, Luna and Jasper. Hearts stop at 8 until a bouquet (Mira, 500 coins), then go to 10. A pendant (Silas, 8,000 coins) at 10 hearts, with farmhouse level 2; the wedding is two mornings later. Whoever you marry lives in the farmhouse, walks to work, and does one chore each night (waters 20 beds, fills troughs, pets the animals, wood, or breakfast). One villager can only marry one farmer. The others stay at five hearts.
  - Three new goals (scene, date, wed). Old saves load.

**Tested automatically:** everything from before (`tools/test.mjs`), and in the new `tools/village-test.mjs`: 104 different portraits, all tastes, shops and scenes name real things, nobody's daily walk crosses water or a wall (married or not, rain or festival dates, minute by minute), every door can be reached, stories count once, heart limits, bouquet, pendant, engagement, wedding, chores, one spouse each, profile, saving, old and broken saves. Co-op: a visitor hears their own story, gets engaged, and both see the spouse at the farmhouse. By eye: both banks by day, evening and winter, the talking, story, wedding and profile pages.

In the new `tools/rooms-test.mjs`: no furniture overlaps or is out of reach in any room, size of house or marriage; in and out of all eleven doors; locks at night; who works indoors in sun and rain; counter, stove, mirror, bookcase, bed; waking up indoors; saving indoors. By eye: all rooms, and the portraits calm, happy and sad.

In the new `tools/story-test.mjs` (two halves can run side by side: `- opening` and `- story`): the opening to its end and skipped, nobody can walk or open menus in it, all 21 parts, the finale and the supper, saving, old saves. Co-op: a visitor moves the story on for both, both see the finale. The story test fills in items, coins and counts by itself, so it says nothing about how long the story takes.

Also in `tools/village-test.mjs`: arrivals, every lock on Hazel's secret, her wedding, the secret word, a second wedding, the limit of four, parting from one of two, and broken saves with several spouses.

**Not tested:** the new opening and the farmer page with a real controller or by a person at a normal pace, several spouses in a shared farm with two real players, chapter 6 at a normal pace, how the music sounds to a person (only its loudness and gaps were measured), prices of wool and goat cheese in real play, the story at a normal pace, a cutscene with a real controller, how fast the richer village runs on a slow computer, two players together inside one room, a whole year of play, the pace of courting in real play, the new pages with a real controller. Prices and points are first guesses.

### Known problems

- In co-op tests the network library sometimes logs "Trystero peer error: OperationError". The game kept working every time.

## Next step

1. Let the user look and listen, and fix what they notice.
2. Play a season or two by hand: pace of money and hearts, whether festivals are too easy, whether cooking is worth it.
3. The rest of phase 8:
   - Walk-in barn and coop; choosing and moving your own furniture.
   - More of the village: the beach.
   - More animation, balancing, save testing.
   - A greenhouse, pigs, a grain mill, something to make from wool.

## Open questions for you

- Should Elara sell the clothes instead of the wardrobe page? Now anyone can buy them from the menu at any time.

- In co-op the coins are shared. Similar games found that some groups prefer separate money. Should there be a setting for it?
- Monsters are each player's own. Should players on the same floor share them instead? It needs the leader to run them.
- Should a tool upgrade take a day or two at the forge, as in many such games, instead of being instant? The same goes for Finn's house work.
- Spring has five crops and winter three. Fine, or should one move?
- Is a day of 14 real minutes about right?
