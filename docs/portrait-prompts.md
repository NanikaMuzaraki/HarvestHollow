# Portrait prompts for Nano Banana

One prompt per person, taken from how the game already draws them (`BUST` in `src/art/portraits.js`) and their job. Your own farmer is not here: the player's portrait is built from the character maker, so it stays drawn by the game.

## How to use this

1. **Open a new Gemini chat for each person.** Attach the Hazel and Rowan example picture as a style guide every time, so all pictures look like one set.
2. **Paste the STYLE block, then that person's block**, in the same message. This makes the page picture.
3. **In the same chat, ask for the four faces** with the MOODS block. Staying in the same chat keeps the face the same.
4. **Save the pictures in that person's folder** in `art/portraits-in/` (for example `art/portraits-in/hazel/`), named as below. Then tell me and I'll put them in the game.

Each person needs 5 pictures: 1 page picture and 4 faces. That's 130 in all, so do them a few at a time. Start with Hazel and Rowan, check them in the game, then carry on.

Sizes don't need to be exact: I trim and resize every picture to fit with a script. Cropping can't change an expression, though, so each mood needs its own picture.

Check each picture before saving it:

- the clothes, hair colour and the thing they hold match the description
- no frame, no name, no writing anywhere
- the four faces look like the same person

---

## STYLE (paste first, every time)

```
Make a character portrait for my cozy farming game, in the same style as the attached picture: detailed pixel art, warm soft lighting, gentle shading, clear dark outlines, friendly and a little storybook. Same art style for every character.

Rules:
- Portrait shape, taller than wide. Exact size does not matter.
- NO frame, NO name scroll, NO text or letters anywhere, NO small inset picture. Only the character and the background.
- The character from the waist up, facing us, a little turned, in the middle, with their own place behind them, slightly blurred so the person stands out.
- Keep the clothes, colours and items exactly as I describe them.
```

## MOODS (paste after the page picture, in the same chat)

```
Now make 4 close-up pictures of this SAME person, the same face, hair, clothes and colours, from the top of the head to the collar, facing us. Plain warm background in one soft colour (light tan), no room behind them. A little taller than wide, with some space around the head. No frame, no text.
1. calm: a gentle, relaxed look
2. happy: a big warm smile, eyes bright
3. sad: eyebrows up in the middle, mouth turned down, eyes looking a little down
4. surprised: eyebrows high, eyes wide, mouth a small round "o"
Make them as 4 separate pictures, not one sheet.
```

File names, inside each person's folder: `page.png`, `calm.png`, `happy.png`, `sad.png`, `surprised.png` (for example `art/portraits-in/hazel/happy.png`).

---

## The people

### 1. Hazel (folder: hazel)
```
Hazel. Draw her as a young woman of about 22, with the face of a 22-year-old: plump, round, youthful cheeks, perfectly smooth porcelain skin like a young anime heroine, soft and even with only a light rosy blush, big bright grey eyes, a small soft nose and full young lips. Keep the face drawn with as few lines as possible: just the outline, eyes, brows and lips, exactly like the faces of young characters in cozy pixel-art games. Her hair is a fashionable silver-grey colour, glossy and healthy, in a loose modern bun with a few soft strands framing her face. Round gold-rimmed glasses. She dresses in an up-to-date, stylish way: a cosy oversized lavender knit cardigan over a fitted cream turtleneck, a slim gold necklace, and a small gold pin on the cardigan. She holds a steaming mug of tea. Background: her cosy cottage, a stone fireplace with a few modern touches like warm string lights and potted plants, dried herbs hanging from the beams.
```

### 2. Rowan (folder: rowan)
```
Rowan, the blacksmith. A strong man, deep brown skin, amber eyes, short cropped black hair, a full black beard, a grey cloth headband. Bare muscular arms, a sleeveless brown shirt under a burnt-orange leather apron. He holds a smith's hammer. Background: his forge with glowing coals, an anvil and tools on the wall.
```

### 3. Mira (folder: mira)
```
Mira, the florist. A cheerful young woman, peach skin, freckles, green eyes. Long straight pink hair to her waist, with a crown of small white and yellow flowers. A green dress with tiny white dots and a white collar with a little red bow. She holds a bouquet of colourful flowers. Background: her flower shop, full of buckets of flowers and hanging plants.
```

### 4. Theo (folder: theo)
```
Theo, the fisherman. A calm young man, warm light-brown skin, teal eyes, auburn hair sticking out in tufts under a knitted beanie, a short auburn beard. A teal knitted jumper over a cream shirt. He holds a fishing rod over his shoulder. Background: a wooden dock by a lake, nets and a small tackle shop.
```

### 5. Finn (folder: finn)
```
Finn, the carpenter. An eager young man, fair skin, freckles, blue eyes, messy blond hair, a small sticking plaster on one cheek. Steel-grey work overalls over a red shirt. He holds a wrench. Background: a carpenter's workshop with planks, sawdust and tools.
```

### 6. Clara (folder: clara)
```
Clara, the village doctor. A composed woman, dark brown skin, brown eyes, voluminous dark curly hair, gold-rimmed glasses, small drop earrings, deep red lips. A white doctor's coat over a teal top. She holds a clipboard. Background: a tidy country clinic with shelves of medicine bottles.
```

### 7. Luna (folder: luna)
```
Luna, the librarian. A quiet, dreamy young woman, very pale skin, violet eyes. Long straight blue hair with blunt bangs and long side locks, a small crescent-moon hair clip. A purple shawl over a grey-blue dress. She holds an old book. Background: a candle-lit library with tall bookshelves.
```

### 8. Jasper (folder: jasper)
```
Jasper, the innkeeper. A friendly man, tan skin, green eyes, short black hair, small drop earrings. A red waistcoat over a white shirt with rolled sleeves. He holds a big mug of cider. Background: a warm wooden inn with a bar, barrels and lanterns.
```

### 9. Agnes (folder: agnes)
```
Agnes, the baker. A middle-aged motherly woman, peach skin, brown eyes, auburn hair in a bun under a headscarf. A blossom-pink apron over a cream dress, a little flour on her. She holds a fresh loaf of bread. Background: a bakery with an oven and shelves of bread and pastries.
```

### 10. Silas (folder: silas)
```
Silas, a retired sea captain. An old man, warm light-brown skin, blue eyes, bald on top with white hair at the sides, a long white beard, a navy captain's cap. A steel-grey knitted jumper over a white shirt. He holds a brass spyglass. Background: a seaside cottage window with a ship's wheel and maps.
```

### 11. Elara (folder: elara)
```
Elara, the seed seller. A lively young woman, peach skin, freckles, green eyes, red hair in two braids, a headscarf, an orange neck scarf. Green overalls over a cream shirt. She holds a turnip. Background: her market stall with seed packets and baskets of vegetables.
```

### 12. Cassian (folder: cassian)
```
Cassian, a surveyor from the city. A smart young man, fair skin, blue eyes, short neat brown hair, a small beauty mark on his face. A dark navy suit with a pocket square. He holds a rolled map. Background: the village square, with surveying tools leaning nearby.
```

### 13. Vesper (folder: vesper)
```
Vesper, a singer. A glamorous young woman, fair skin, rose-pink eyes, long wavy lilac hair with a red flower in it, a beauty mark, a black choker, red lips and red nails. A deep red off-the-shoulder gown. She holds a sunflower. Background: a small stage with warm lights and a curtain.
```

### 14. Kai (folder: kai)
```
Kai, the forest ranger. A wild, rugged young man, tan skin, amber eyes, white hair in an undercut, a scar across one eyebrow, one small pointed tooth showing when he grins. A dark green ranger coat over a cream shirt. He holds a wooden staff. Background: a deep green forest with a wooden lodge.
```

### 15. Poppy (folder: poppy)
```
Poppy, the beekeeper. A bubbly young woman, peach skin, freckles, amber eyes, honey-blonde hair in two puffy buns with little bows, a couple of cute bees flying around her. A straw-yellow dress with a white collar. She holds a jar of honey. Background: a sunny garden with beehives and flowers.
```

### 16. Noor (folder: noor)
```
Noor, the tea seller. An elegant young woman, tan skin, teal eyes, long wavy wine-red hair with a thin gold circlet, gold hoop earrings and gold jewellery, berry lips, gold nails. A teal wrap dress with gold trim. She holds a teapot. Background: a cosy tea shop with jars of tea leaves and hanging lanterns.
```

### 17. Ash (folder: ash)
```
Ash, the lamplighter. A quiet, mysterious young man, very pale skin, ice-blue eyes, long silver hair in a low ponytail. A grey hooded cloak with a metal clasp over dark grey clothes. He holds a glowing lantern. Background: the village at dusk, with old street lamps.
```

### 18. Gus (folder: gus)
```
Gus, the postman. A cheerful older man, fair skin, brown eyes, white hair at the sides, a big white moustache, a red postman's cap with a small envelope badge. A light blue postal uniform with red trim over a white shirt and red tie. He holds a letter. Background: a little country bus station with a post box.
```

### 19. Grandma Wren (folder: wren)
```
Grandma Wren, the player's late grandmother, seen in a warm memory. An older woman, warm light-brown skin, teal eyes, silver hair in two braids, a worn straw hat. An orange knitted shawl over a cream blouse. She holds a letter. Background: a farm field at golden hour with an old farmhouse. Soft and a little nostalgic.
```

### 20. Bram (folder: bram)
```
Bram, the clockmaker. An older, careful man, tan skin, brown eyes, short silver hair, a short silver beard, gold-rimmed glasses. A brown waistcoat with a pocket watch chain over a cream shirt. He holds a mug. Background: a clock shop full of ticking clocks and tiny gears.
```

### 21. Nia (folder: nia)
```
Nia, the stonemason. A strong, upbeat young woman, tan skin, freckles, amber eyes, white hair in braids, a cloth headband. Red work overalls over a cream shirt. She holds a stonemason's hammer. Background: a stone yard with cut blocks and chisels.
```

### 22. Imani (folder: imani)
```
Imani, the teacher. A warm, clever young woman, dark brown skin, amber eyes, dark curly hair, gold hoop earrings, a beauty mark, soft red lips. An orange dress with a white collar. She holds a book. Background: an old village schoolroom with a chalkboard and small desks.
```

### 23. Lavinia (folder: lavinia)
```
Lavinia, Cassian's mother. A refined older woman, fair skin, blue eyes, white wavy hair, drop earrings, a brooch, soft red lips. A deep violet shawl over a white blouse. She holds a teacup. Background: an elegant sitting room with lace curtains.
```

### 24. Idris (folder: idris)
```
Idris, a ship's cook. A jolly, well-travelled man, tan skin, teal eyes, messy black hair, a short black beard, gold hoop earrings and a gold chain. A rust-red waistcoat over a white shirt. He holds a teapot. Background: a ship's galley or a harbour kitchen with pots and spices.
```

### 25. Tobin (folder: tobin)
```
Tobin, the glassblower. A gentle, curious young man, deep brown skin, freckles, amber eyes, short black coiled hair. A teal apron over a straw-yellow shirt. He holds a glass lantern. Background: a glass workshop with a glowing furnace and colourful glass on shelves.
```

### 26. Thorne (folder: thorne)
```
Thorne, an agent of the Greywater Company. A stern, cold young woman, very pale skin, grey eyes, black hair in a severe bun, drop earrings, dark red lips, unsmiling. A dark iron-grey suit. She holds a rolled contract. Background: a grey, rainy village street. Serious mood, but in the same cosy art style.
```
