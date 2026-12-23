// Phase 8: the people south of the river, everybody's story, and the scenes that play as friendship grows. Rules in src/systems/romance.js.
Object.assign(VILLAGERS, {
  luna: {
    name: 'Luna', role: 'Librarian', bday: [2, 21],
    wear: { hat: 'none', extra: 'scarf', style: 'long', hair: 'blue', skin: 'fair', shirt: 'purple', pants: 'black', tint: 'purple' },
    work: 'library', home: [80, 41], spots: { library: [80, 41, 'down'], bench: [78, 47, 'down'] }, day: [[600, 'library'], [1020, 'bench', 1], [1290, 'home']],
    loves: ['starstone', 'frostberry', 'jade', 'berry_tart'], likes: ['snowdrop', 'chamomile', 'quartz', 'cranberry_jar', 'milk', 'yam', 'icefish', 'honey_bun'], hates: ['slime', 'hay', 'catfish'],
    lines: [
      ['The library is open. Whisper, please. The books have only just settled.', 'Most people come in for the stove. I count that as reading.', 'You are the farmer. I have a book about you. Well, about turnips.'],
      ['I write down the weather every night. Nobody asked me to. That is the best kind of job.', 'There is a book in here with a pressed flower on every page, and no name in it.', 'Silas returns his books with sand in them. I have a small jar of it now.'],
      ['I saved you the chair by the window.', 'I read better when somebody else is in the room not saying anything.', 'If you ever cannot sleep, look for my lamp. It will be on.']
    ],
    rain: 'Rain on the roof, and nobody in a hurry. This is my idea of a festival.', love: 'Oh. Oh, how did you know?', like: 'That is lovely. Thank you.', meh: 'Thank you. I will find it a shelf.', hate: 'I will... keep this away from the books.',
    present: { at: 4, id: 'quartz', n: 5, text: 'These were bookends. They would rather be yours.' }
  },
  jasper: {
    name: 'Jasper', role: 'Innkeeper', bday: [1, 11], shop: 'inn',
    wear: { hat: 'none', extra: 'none', style: 'short', hair: 'black', skin: 'tan', shirt: 'red', pants: 'cream', tint: 'red' },
    work: 'inn', home: [64, 41], spots: { inn: [64, 41, 'down'], stage: [70, 47, 'right'] }, day: [[660, 'inn'], [1140, 'stage', 1], [1320, 'home']],
    loves: ['melon', 'strawberry', 'cheese', 'strawberry_cake'], likes: ['egg', 'tomato', 'pumpkin', 'bass', 'trout', 'raspberry', 'turnip_jar', 'bread', 'primrose'], hates: ['minnow', 'stone', 'wing'],
    lines: [
      ['Welcome to the Crooked Kettle! The kettle is crooked. The prices are straight.', 'Sit anywhere. Not there, that one is Silas\'s.', 'I play in the park in the evening. Tips are welcome. So are tomatoes, if they are ripe.'],
      ['I know four songs. I play them in a different order so nobody notices.', 'Agnes bakes the bread, I burn the toast. It is a partnership.', 'An inn is just a house that never learned to say goodnight.'],
      ['Your table is the one by the fire. I tell people it is reserved.', 'I wrote a fifth song. It has a farm in it. Do not make it strange.', 'When you walk in, the whole room gets warmer. It might also be the stove.']
    ],
    rain: 'Rain fills an inn faster than any song I know.', love: 'You are joking. For me? This is the best thing all year!', like: 'Ha! Now that is a good guest.', meh: 'Kind of you, thanks.', hate: 'I will put it... behind the bar. Far behind.',
    present: { at: 4, id: 'inn_stew', n: 3, text: 'Three bowls of the good stew. The one I do not put on the board.' }
  },
  agnes: {
    name: 'Agnes', role: 'Baker', bday: [2, 3], shop: 'bakery',
    wear: { hat: 'bow', extra: 'none', style: 'short', hair: 'auburn', skin: 'peach', shirt: 'blossom', pants: 'cream', tint: 'straw' },
    work: 'bakery', home: [88, 41], spots: { bakery: [88, 41, 'down'], square: [74, 15, 'right'] }, day: [[420, 'bakery'], [960, 'square', 1], [1110, 'home']],
    loves: ['wheat', 'strawberry', 'egg', 'eggplant_bake'], likes: ['milk', 'cranberry', 'raspberry', 'pumpkin', 'hazelnut', 'cheese', 'melon', 'yam'], hates: ['slime', 'wing', 'stone'],
    lines: [
      ['Up since four. The bread does not care how I slept.', 'Eat something. You look like a rake that owns a hat.', 'Theo is my boy. If he owes you a fish, tell me.'],
      ['I raised one son and nine hundred loaves a month. The loaves listen better.', 'Rowan mended my oven door and would not take a coin. So now he takes pie.', 'Clara tells me to sit down more. I tell Clara to eat more. Nobody wins.'],
      ['You are family now. That means you carry the flour.', 'I put a bun aside for you every morning. If you do not come, I eat it, so come.', 'My husband would have liked you. He liked people who come home muddy.']
    ],
    rain: 'Damp day. The dough is sulking and so am I.', love: 'Oh, you treasure! Come here, you are getting a hug and flour on your shirt.', like: 'Now that I can use. Thank you, love.', meh: 'Thank you, love.', hate: 'Not in my kitchen, you don\'t.',
    present: { at: 4, id: 'honey_bun', n: 5, text: 'A bag of buns. Do not share them with Theo, he has had six.' }
  },
  silas: {
    name: 'Silas', role: 'Retired captain', bday: [3, 19], shop: 'cottage',
    wear: { hat: 'cap', extra: 'beard', style: 'short', hair: 'white', skin: 'warm', shirt: 'teal', pants: 'denim', tint: 'teal' },
    work: 'cottage', home: [95, 41], spots: { cottage: [95, 41, 'down'], shore: [84, 47, 'down'] }, day: [[480, 'shore', 1], [780, 'cottage'], [1080, 'home']],
    loves: ['eel', 'pike', 'goldfish', 'fish_stew'], likes: ['bass', 'trout', 'carp', 'perch', 'potato', 'bread', 'cheese', 'tonic', 'crabapple'], hates: ['milk', 'primrose', 'hay'],
    lines: [
      ['Forty years at sea and I retire next to a duck pond. Do not laugh. The ducks laugh.', 'I sell a thing or two out of my sea chest, in the afternoon.', 'Hazel is my sister. She is the elder. She never lets me forget by how much.'],
      ['That tall duck is the admiral. Salute, or he bites.', 'The sea takes your hat first. It is a warning. I am on my ninth hat.', 'Luna fines me for sand. I have paid for half that library.'],
      ['I had a crew once. Now I have a village. Same thing, less scurvy.', 'You have good hands. I would have had you on my ship.', 'Come by when it is quiet. I will tell you a story. One of the true ones.']
    ],
    rain: 'Rain? This is not rain. This is the sky clearing its throat.', love: 'Well, sink me. That is a proper gift.', like: 'Aye, that will do nicely.', meh: 'Hm. Aye. Thanks.', hate: 'I have thrown better things overboard.',
    present: { at: 4, id: 'iron_bar', n: 5, text: 'Ballast from my last ship. She does not need it where she is.' }
  }
});
// Who can be courted. All grown up, and each with a mind of their own. Everybody else stays a friend (five hearts)
const DATEABLE = ['mira', 'theo', 'finn', 'clara', 'luna', 'jasper'];
const DATE_HEARTS = 10, BOUQUET_AT = 8;                         // from 8 hearts a bouquet is welcome; without one friendship stops there
// Some evenings people meet outside the inn instead of in the square: every third day, if it is dry
const INN_SPOTS = { hazel: [66, 42, 'left'], mira: [62, 42, 'right'], finn: [67, 42, 'left'], clara: [68, 42, 'left'] };
for (const id in INN_SPOTS) VILLAGERS[id].spots.inn = INN_SPOTS[id];
// Who they are when they work, for the little scene you see from the street: a tool that moves now and then
const DOING = { rowan: { forge: 'hammer' }, mira: { shop: 'can' }, finn: { yard: 'axe' }, theo: { dock: 'rod' }, silas: { shore: 'rod' }, jasper: { stage: 'song' } };

// ---- the profile page ----
const ABOUT = {
  hazel: { story: 'She has kept the village book for thirty years: who was born, who left, what the harvest was. Lately she has been worried about the blank pages.', family: 'Silas is her younger brother.' },
  rowan: { story: 'Says little, repairs everything. He came for one winter, ten years ago, and never explained why he stayed.', family: 'No family here. Agnes has decided otherwise.' },
  mira: { story: 'Talks to seeds and expects an answer. She is trying to grow a blue rose, and everyone but her has given up on it.', family: 'Finn is her cousin. They grew up in the same treehouse.' },
  theo: { story: 'Never hurries. He knows every bend of the river and avoids talking about the sea, which took his father\'s boat.', family: 'Agnes is his mother.' },
  finn: { story: 'Builds first and measures later. He has forty plans for the village in a drawer, and shows them to nobody.', family: 'Mira is his cousin.' },
  clara: { story: 'Left a big hospital in the city for one room and a bell on the door. She looks after everyone and forgets lunch.', family: 'Her parents write from the city every week. She answers every other week.' },
  luna: { story: 'Runs the library and writes down the night sky. People think she is mysterious. She is mostly shy.', family: 'She came alone, with four crates of books. Silas carried them in.' },
  jasper: { story: 'Won the inn in a card game, he says. In truth he bought it with everything he had, and is a little afraid it shows.', family: 'Vesper, the singer, is his older sister. She taught him his four songs, and he burns her toast.' },
  agnes: { story: 'Feeds the village and runs it from behind the counter. Her door is open before the sun is up.', family: 'Theo is her son. Her husband was a fisherman, and the river still has him.' },
  silas: { story: 'Forty years a captain. He tells wonderful stories, and leaves one ship out of them.', family: 'Hazel is his older sister.' }
};
// ---- scenes. at: hearts needed. lines: [mood, text]. ask: two or three answers, each [what you say, points, mood, what they answer] ----
const SCENES = {
  hazel: [
    { at: 2, name: 'The village book', lines: [['calm', 'Come, sit. I want to show you something. This is the village book. Everyone who ever lived here is in it.'], ['calm', 'Here is your grandmother. "Arrived in the rain, with a goat." The goat has its own line.'], ['sad', 'And here is where the pages turn thin. After the hall went dark there is one name a year, and some years there is only the date. I kept writing the date, all the same.'], ['happy', 'I would like to write you in properly. What shall I put?']],
      ask: [['Arrived to stay.', 40, 'happy', 'Arrived to stay. There. The ink is hardly keeping up with my hand.'], ['Arrived with no goat.', 40, 'surprised', 'Ha! No goat. Your grandmother would be appalled. It goes in the book.']] },
    { at: 5, name: 'What an elder is for', lines: [['calm', 'They made me elder because I was the oldest one who came to the meeting. Did you know that?'], ['sad', 'For years I thought my work was to be the last one. To lock the door, and leave the key somewhere tidy.'], ['happy', 'Then you came, and now people quarrel about flower beds again. I have never been so happy to hear a quarrel.'], ['calm', 'When I am gone, somebody will have to write in the book.']],
      ask: [['You have years yet.', 30, 'happy', 'I do. And I mean to be difficult in every one of them.'], ['I would be honoured.', 30, 'happy', 'Good. Your spelling is terrible, I have seen your sign. We begin on Monday.']] }
  ],
  rowan: [
    { at: 2, name: 'Ten winters', lines: [['calm', 'You asked why I stayed. No. You did not ask. Everybody else did.'], ['calm', 'I was passing through. The bridge was out, so I fixed a hinge while I waited. Then another.'], ['calm', 'One morning there was bread on the anvil. Still warm. Nobody said anything about it.'], ['happy', 'So. I stayed for the bread.']],
      ask: [['Agnes?', 40, 'surprised', 'I did not say that. ...Yes. Do not tell her I know.'], ['That is a good reason.', 40, 'happy', 'Best one I have heard.']] },
    { at: 5, name: 'The bell', lines: [['calm', 'Look at this. Do not touch it, it is hot.'], ['surprised', 'It is a bell. For the dock. So a boat can hear the way home in fog. The old one cracked before I came, and they stopped talking about it.'], ['sad', 'I have made it three times. It rings wrong. My master could hear it before he poured. I have to guess.'], ['calm', 'Hit it. Tell me what you hear.']],
      ask: [['It sounds like home.', 30, 'happy', '...Hm. Then it is finished. Thank you, farmer.'], ['A little low, maybe?', 30, 'surprised', 'Low. Yes. LOW. It is too thick at the lip! Get out, I have work. Come back Tuesday.']] }
  ],
  agnes: [
    { at: 2, name: 'Four in the morning', lines: [['happy', 'You are up early! Or late. Either way you are holding this tray.'], ['calm', 'I like this hour. The whole village asleep, and all of them about to be hungry. It makes a person feel useful.'], ['calm', 'Theo used to sleep in the flour sacks right there. He looked like a small ghost.']],
      ask: [['Does he still help?', 40, 'happy', 'He helps by eating the ones that go wrong. Funny how many go wrong when he is here.'], ['You should rest more.', 40, 'happy', 'I will rest when people stop needing breakfast, love.']] },
    { at: 5, name: 'The blue door', lines: [['calm', 'People ask why my door is blue. It is boat paint. There was half a tin left.'], ['sad', 'He went out on a calm day. That is the part I could never forgive. It was such a calm day.'], ['calm', 'Theo was nine. He has not gone past the river mouth since, and I have never said a word, because I am glad, and I am ashamed that I am glad.']],
      ask: [['You could tell him that.', 30, 'surprised', 'Could I? ...Perhaps I could. Perhaps over bread. Everything is easier over bread.'], ['[Hug her]', 30, 'happy', 'Oh, now look. You have flour all over you. Good.']] }
  ],
  silas: [
    { at: 2, name: 'The admiral', lines: [['calm', 'Quiet. There. The big duck. He has been watching my sandwich for a quarter of an hour.'], ['surprised', 'He is flanking us! See the small one? A decoy. That is a naval manoeuvre!'], ['calm', 'I have lost one hat, two sandwiches and my dignity to that bird. What are your orders, sailor?']],
      ask: [['Give up the sandwich.', 40, 'sad', 'Struck our colours... Aye. A captain knows when he is beaten.'], ['Salute him.', 40, 'happy', 'By thunder, he stopped! He respects the salute! Forty years, and nobody thought of manners.']] },
    { at: 5, name: 'The ship he leaves out', lines: [['calm', 'There are eleven ships in my stories, and twelve on my wall. In all these years, nobody ever asked me why.'], ['sad', 'The twelfth is the Marigold. I turned back in a storm, and a small boat came after me, following my lamp. She was from here. She never came home.'], ['sad', 'So I came to live where I can see Agnes\'s window. She knows. She has always known. And she brings me bread, every week.'], ['calm', 'I do not know what to do with a kindness that size. I have never known.']],
      ask: [['Eat the bread. That is the answer.', 30, 'happy', '...Aye. Aye, I think it is.'], ['Theo should hear it from you.', 30, 'calm', 'Aye. All of it, and from me. You will stand next to me when I do. That is an order. ...Please.']] }
  ],
  mira: [
    { at: 3, name: 'The impossible rose', lines: [['happy', 'You came! Quick, before it closes. Look!'], ['calm', 'It is supposed to be blue. It is, um. It is grey. It is the greyest flower anybody ever grew.'], ['sad', 'That is number sixty-one. Finn stopped asking. Hazel pats my arm. I hate the arm pat.']],
      ask: [['I think it is beautiful.', 40, 'surprised', 'You do? You are not just... You do! Then it is not a failure, it is a Farmer\'s Grey. I am naming it.'], ['What will sixty-two be?', 40, 'happy', 'Yes! That is the right question! Sixty-two gets coffee grounds!']] },
    { at: 6, name: 'Behind the shop', lines: [['happy', 'I said there was a secret behind the shop. Close your eyes. No peeking. You are peeking.'], ['happy', 'There! It is your farm. In flowers. That is the barn, those are the hens, and the big sunflower is you.'], ['calm', 'When I was small I thought gardens were for looking at. Now I think they are how you say things when you are too scared to say them.']],
      ask: [['What does this one say?', 40, 'surprised', 'It says... um. It says watering is on Thursdays. And other things. Shh.'], ['Why am I the tallest?', 30, 'happy', 'Because you are the first thing I look for, silly.']] },
    { at: 9, name: 'Number seventy', lines: [['surprised', 'Do not breathe. Do not even blink. Look.'], ['happy', 'It is blue. It is BLUE. Not grey, not purple. It opened this morning and I ran the whole way, in one shoe.'], ['calm', 'I always thought that when it worked, I would want to show the world. But I only wanted to show you.']],
      ask: [['[Hold her hand]', 50, 'happy', 'Your hands are all soil. Good. So are mine.'], ['You did it, Mira.', 50, 'happy', 'We did. You asked about sixty-two. Nobody ever asked about the next one.']] }
  ],
  theo: [
    { at: 3, name: 'Nothing biting', lines: [['calm', 'Shh. Sit. We are not catching anything.'], ['calm', 'People think fishing is about fish. It is about having a reason to sit still that nobody argues with.'], ['happy', 'That heron has been here since I was a boy. Or it is her daughter. I never had the nerve to ask.']],
      ask: [['[Sit quietly]', 50, 'happy', 'See? You are a natural.'], ['What do you think about?', 40, 'calm', 'Mostly nothing. Sometimes bread. Lately... well. Mostly bread.']] },
    { at: 6, name: 'The boat in the shed', lines: [['calm', 'I want to show you something, and I do not want you to say anything nice about it.'], ['sad', 'It was my dad\'s spare. I patched it. I paint it every spring, and then I put the sheet back on.'], ['sad', 'It has never touched the water. I tell Mum I am saving it. She tells me that is sensible. We are both lying.']],
      ask: [['When you are ready, I will row.', 40, 'surprised', 'You would? ...You row like a farmer. We would go in circles. I would like that, I think.'], ['It does not have to touch the water.', 40, 'happy', 'No. It does not have to. Funny. That makes me want to try.']] },
    { at: 9, name: 'Past the bend', lines: [['surprised', 'We are past the bend. Did you see? We are past the bend and I did not even notice.'], ['calm', 'Mum stood on the dock and waved. She was crying, and she had packed ten sandwiches.'], ['happy', 'I always thought there was something out here waiting for me. It is only more river. And it is nice. And you are in it.']],
      ask: [['[Lean on his shoulder]', 50, 'happy', 'We are drifting. ...Let us drift.'], ['Ten sandwiches?', 50, 'happy', 'Six are for you. She likes you better.']] }
  ],
  finn: [
    { at: 3, name: 'Load-bearing', lines: [['happy', 'Hey! Perfect timing! Hold this beam! It is only a little bit load-bearing!'], ['surprised', 'Do not let go. I mean it. If you let go we get a skylight.'], ['calm', 'There. Nailed. You know, most people ask what it is before they hold it.']],
      ask: [['What is it?', 40, 'happy', 'No idea yet! But look how well it stands!'], ['I trust you.', 40, 'surprised', 'You... huh. Nobody says that near a ladder.']] },
    { at: 6, name: 'The drawer', lines: [['calm', 'Okay. Do not laugh. This is the drawer.'], ['calm', 'A bridge to the mountains. A bathhouse. A slide from the library to the inn. Forty of them. I draw them at night.'], ['sad', 'I am the funny one, you know? If I say I am building a chair and it falls over, everybody laughs, and it is fine. If I say I want to build something that lasts...']],
      ask: [['Build the bridge.', 40, 'surprised', 'You looked at it for ten seconds and you already... The bridge. Okay. Okay! The bridge!'], ['The slide, obviously.', 40, 'happy', 'I KNEW you were a person of taste.']] },
    { at: 9, name: 'Something that lasts', lines: [['calm', 'I made a bench. It is only a bench. But I measured it. Twice. I sanded the bottom, where nobody looks.'], ['happy', 'It does not wobble. I jumped on it. Rowan sat on it and said "Hm", and that is his highest prize.'], ['calm', 'It has room for two. I did that on purpose. I am telling you now because if I wait I will make a joke instead.']],
      ask: [['[Sit down next to him]', 50, 'happy', 'It holds. Look at that. It holds.'], ['No joke?', 50, 'happy', 'No joke. I am terrified. Please sit on the bench.']] }
  ],
  clara: [
    { at: 3, name: 'Doctor, heal thyself', lines: [['calm', 'Come in, sit, tongue out. ...You are not ill? Then why are you here?'], ['surprised', 'To see how I am? Nobody comes here for that. There is not even a form for it.'], ['sad', 'I am... I had an apple yesterday. I think it was yesterday.']],
      ask: [['Lunch. Now. Doctor\'s orders.', 50, 'happy', 'You cannot prescribe, you have no licence. ...Is that soup?'], ['An apple is not lunch.', 40, 'happy', 'I tell people that every day. It sounds much ruder from this side.']] },
    { at: 6, name: 'A letter from the city', lines: [['calm', 'They want me back. The hospital. Head of a whole floor. My mother has underlined "whole".'], ['sad', 'I was good there. I saw sixty people a day, and I could not have told you one of their names by evening.'], ['calm', 'Here I know that Finn is afraid of needles, and Silas hums when it hurts. Is that a career? My mother would like to know.']],
      ask: [['What would you like?', 40, 'surprised', 'I... would like to be asked that more often.'], ['It sounds like a life.', 40, 'happy', 'A life. Yes. I will write that. Underlined.']] },
    { at: 9, name: 'The bell on the door', lines: [['happy', 'I sent the answer. I said no, thank you. Then I closed the clinic for an hour. On a weekday!'], ['calm', 'Do you know what I did with it? I stood in the street and could not think of one thing I had to do. It was dreadful. It was wonderful.'], ['calm', 'And then I thought: I know exactly whose gate I want to walk to.']],
      ask: [['[Offer her your arm]', 50, 'happy', 'Your pulse is quick. So is mine. I will not write it down.'], ['The gate is always open.', 50, 'happy', 'Then I am going to be a terrible patient, and never leave.']] }
  ],
  luna: [
    { at: 3, name: 'Overdue', lines: [['calm', 'You have a book out. "Soils of the Valley". It is nine days late.'], ['surprised', 'You read it? All of it? Even the part about gravel?'], ['calm', 'Nobody has ever finished that one. I do not have a rule for this. I think I am supposed to give you a stamp.']],
      ask: [['The gravel was the best part.', 40, 'happy', 'The gravel IS the best part! ...Sorry. I shouted. In the library.'], ['Can I have the stamp?', 40, 'happy', 'It is an owl. I carved it. You are the first one to earn it.']] },
    { at: 6, name: 'The night book', lines: [['calm', 'You asked why my lamp is always on. This is why. Every night, the sky. Eight years of it.'], ['sad', 'I started when I could not sleep. I thought, if I write it down, then at least the night was for something.'], ['calm', 'People say I am mysterious. I am not. I just never know when it is my turn to talk.']],
      ask: [['It is your turn now.', 50, 'surprised', '...Then I would like to show you Tuesday. Tuesday had a comet.'], ['We can be quiet together.', 50, 'happy', 'That is the nicest thing anybody has ever not said to me.']] },
    { at: 9, name: 'A star with no name', lines: [['calm', 'Come to the window. Left of the chimney. The small one, a bit unsteady.'], ['surprised', 'It is not in any of the books. I checked for two years. It is not in ANY of them. That means I get to name it.'], ['calm', 'I practised how to say this and I have lost the page. So. It comes up over your farm. It always has.']],
      ask: [['[Take her hand]', 50, 'happy', 'Oh. That was the part I had written down. You skipped to the end.'], ['What will you call it?', 50, 'happy', 'I wrote your name. In pencil. I would like to use ink.']] }
  ],
  jasper: [
    { at: 3, name: 'Four songs', lines: [['happy', 'My best guest! Sit! What shall I play? I take requests, as long as it is one of four.'], ['calm', 'Truth is, my sister taught me these. She has a hundred. I have four, and good hair.'], ['calm', 'Do people notice, do you think? That it is only four?']],
      ask: [['Everyone knows. They sing along.', 40, 'surprised', 'They sing because they KNOW them? I thought they were being kind! ...That is so much better.'], ['It is very good hair.', 40, 'happy', 'It is! It is excellent hair! Your stew is free.']] },
    { at: 6, name: 'The card game', lines: [['calm', 'I will tell you something, and then I will pour you a drink and we will never mention it.'], ['sad', 'There was no card game. I bought this place. Every coin I had. I say I won it, because if it fails, then I only lost a joke.'], ['calm', 'Some nights nobody comes, and I wash clean glasses, so it looks busy from the street.']],
      ask: [['Light a lamp. I will come.', 50, 'surprised', '...You would walk all that way to sit in an empty inn? Then it would not be empty. Oh, that is clever.'], ['It is a real inn, Jasper.', 40, 'happy', 'Say it again, but louder, so the building hears.']] },
    { at: 9, name: 'The fifth song', lines: [['calm', 'So. The fifth song. I finished it. It took me for ever, and it is two minutes long.'], ['surprised', 'I have played for full rooms and never shaken like this. Look at my hand! Ridiculous.'], ['happy', '...That was it. That is the song. It is about somebody who comes home muddy every night, and the light that is on for them.']],
      ask: [['Play it again.', 50, 'happy', 'As many times as you like. I will put it first from now on.'], ['[Say nothing, and stay]', 50, 'happy', 'The room is empty and I have never had a better one.']] }
  ]
};
// What they say once you are together, and once you are married
const SWEET = {
  mira: { dating: ['I put your flower in the window. The front one!', 'I told my seedlings about you. They leaned.', 'Is it Thursday? I miss you on Thursdays. And the others.'], married: ['I planted something by the door. It is a surprise. It is a rose. I am bad at surprises.', 'Good morning! The hens said hello first, but I was close.', 'I used to walk home past your fields. Now I just walk home.'], vow: 'Seventy roses to get one right. You, I got right the first time.' },
  theo: { dating: ['Caught a big one. Let it go. Wanted to tell you, is all.', 'Mum set a place for you. She did not ask, she just set it.', 'The river is nice today. You would make it nicer.'], married: ['Coffee is on. No hurry. There is never any hurry.', 'I can hear the stream from the bed. Good house.', 'I fixed the gate. Slowly. You know me.'], vow: 'I am not much for words. I will be there in the morning. All of them.' },
  finn: { dating: ['I drew you a bridge! It goes from my place to yours! It is mostly road!', 'I told everyone. Sorry. I told the fountain too.', 'You make me want to measure things.'], married: ['I fixed the squeaky step! Now a different one squeaks!', 'We have a HOUSE. With a DOOR. I check it every morning.', 'I am building us a table. It has four legs so far. That is all of them!'], vow: 'I built a lot of crooked things before you. This one I am going to get straight.' },
  clara: { dating: ['I had lunch today. A whole one. I thought you would like to know.', 'I wrote about you in my letter home. Mother has underlined it.', 'Sit. Let me look at that hand. ...No, it is fine, I just wanted to hold it.'], married: ['Drink your water. Kiss me. In that order.', 'I slept eight hours. I am writing it up as a case study.', 'The clinic can wait ten minutes. I have decided.'], vow: 'In my professional opinion, I am going to be very happy.' },
  luna: { dating: ['I left a page for you in the night book. It only says "clear, and you were here".', 'I used the ink.', 'I talk more since I met you. Silas has complained.'], married: ['I moved the lamp to our window. The star comes up right over the barn.', 'You talk in your sleep. It is mostly turnips.', 'I like the sound of you being in the next room.'], vow: 'I have eight years of nights written down. I would like the rest of them to be ours.' },
  jasper: { dating: ['I played your song twice last night. By request. Mine.', 'Everyone at the inn is so pleased, it is unbearable. Agnes cried into the stew.', 'Come by late, when it is quiet. I will burn you some toast.'], married: ['I burned the toast. Welcome home.', 'I am writing a sixth song. It is about hens. They are very loud, love.', 'A house that does say goodnight. I did not know I wanted one.'], vow: 'I told everyone I won an inn in a card game. This is the first time I have really been lucky.' }
};
const CHORE_TEXT = { water: n => `watered ${n} ${n === 1 ? 'bed' : 'beds'}`, feed: () => 'filled the hay troughs', pet: () => 'spent the morning with the animals', wood: () => 'chopped some wood and left it in your bag', gift: () => 'left breakfast on the table for you' };

// ---- things ----
Object.assign(ITEMS, {
  inn_stew: { name: 'Kettle Stew', kind: 'food', sell: 60, eat: 85, desc: 'The house stew of the Crooked Kettle. Nobody knows everything that is in it.' },
  honey_bun: { name: 'Honey Bun', kind: 'food', sell: 35, eat: 40, desc: 'From Agnes\'s oven, still warm.' },
  bouquet: { name: 'Bouquet', kind: 'love', sell: 0, desc: 'For somebody who already likes you very much: eight hearts. Ask if they would like to be more than friends.' },
  pendant: { name: 'Tide Pendant', kind: 'love', sell: 0, desc: 'Silas\'s people wear one when they marry. For the one you are seeing, at ten hearts, once the farmhouse has its bigger bedroom.' }
});
Object.assign(HOUSE_NAMES, { inn: 'The Crooked Kettle', library: 'The library', bakery: 'The bakery', cottage: 'Silas\'s cottage' });
Object.assign(HOUSE_OWNER, { inn: 'jasper', library: 'luna', bakery: 'agnes', cottage: 'silas' });
const OWNER_HOUSE = Object.fromEntries(Object.entries(HOUSE_OWNER).map(([h, id]) => [id, h]));
VSHOPS.flowers.items = [{ id: 'bouquet', price: 500, one: true }];
Object.assign(VSHOPS, {
  inn: { name: 'The Crooked Kettle', items: [{ id: 'inn_stew', price: 260 }] },
  bakery: { name: 'Bakery', items: [{ id: 'honey_bun', price: 110 }] },
  cottage: { name: 'The sea chest', items: [{ id: 'pendant', price: 8000, one: true }] }
});
// Where the four stand on a festival; the others are in src/data/kitchen.js
Object.assign(FEST_SPOTS, { luna: [82, 19, 'left'], jasper: [73, 14, 'right'], agnes: [74, 20, 'up'], silas: [79, 20, 'up'] });
for (const id in VILLAGERS) { VILLAGERS[id].id = id; VILLAGERS[id].spots.fest = FEST_SPOTS[id]; }
// These work indoors whatever the weather; the rest only when it is wet
const INDOOR_WORK = ['clara', 'luna', 'jasper', 'agnes', 'silas'];
