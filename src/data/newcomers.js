// The newcomers: seven more people, most of them at the Lantern Lodge. Same shape as src/data/folk.js.
// nook: where they are at home (in the room of OWNER_HOUSE). desk: [room, spot], where they work when it is wet, or always if they are in INDOOR_WORK
Object.assign(VILLAGERS, {
  cassian: {
    name: 'Cassian', role: 'Surveyor', bday: [3, 6],
    wear: { hat: 'none', extra: 'none', style: 'short', hair: 'brown', skin: 'fair', shirt: 'white', pants: 'black', tint: 'white' },
    work: 'survey', home: [64, 41], nook: [13, 2, 'down'], desk: ['inn', [13, 3, 'left']], spots: { survey: [68, 20, 'down'], square: [75, 19, 'right'] }, day: [[540, 'survey'], [1020, 'square', 1], [1200, 'home']],
    loves: ['gold_bar', 'berry_tart', 'morel', 'spice_tea'], likes: ['cheese', 'quartz', 'jade', 'hazelnut', 'trout', 'eggplant', 'inn_stew', 'raspberry'], hates: ['hay', 'slime', 'minnow', 'catfish'],
    lines: [
      ['Mind the tripod. It cost more than my education, and has been more use.', 'You must be the farmer. I have you down as "Parcel 114". It does not do you justice.', 'Is the mud always this... committed?'],
      ['I measured the square twice today. It came out warmer the second time. That is not a unit.', 'Jasper keeps burning my toast and calling it local tradition.', 'I own nine ties. Nobody here has mentioned a single one. It is oddly restful.'],
      ['I have stopped writing "Parcel 114". I just write your name now. The form objects.', 'I used to think a map was the truth about a place. Then I got lost here, and liked it.', 'Stand there a moment. No reason. You improve the view.']
    ],
    rain: 'Rain. My instruments are inside, my patience is inside, and so am I.', love: 'That is... You remembered. People do not usually bother to remember.', like: 'Excellent taste. Yours, I mean. Mine was never in doubt.', meh: 'How thoughtful. I shall find a drawer for it.', hate: 'Is this a gift, or a threat?',
    present: { at: 4, id: 'gold_bar', n: 1, text: 'My signing bonus from Greywater. I find I would rather you had it.' }
  },
  vesper: {
    name: 'Vesper', role: 'Singer', bday: [1, 24],
    wear: { hat: 'flowers', extra: 'none', style: 'long', hair: 'lilac', skin: 'fair', shirt: 'red', pants: 'plum', tint: 'red' },
    work: 'song', home: [64, 41], nook: [10, 2, 'down'], desk: ['inn', [12, 1, 'down']], spots: { stroll: [87, 47, 'down'], song: [64, 41, 'down'] }, day: [[720, 'stroll', 1], [1020, 'song'], [1315, 'home']],
    loves: ['strawberry', 'strawberry_cake', 'starstone', 'honey'], likes: ['melon', 'raspberry', 'holly', 'primrose', 'honey_bun', 'spice_tea', 'jade', 'berry_tart'], hates: ['stone', 'hay', 'eel', 'slime'],
    lines: [
      ['Look at you, all sunshine and dirt. Come and hear me sing tonight, darling.', 'Jasper is my little brother. Everything charming about him, I did first.', 'I never get up before noon. The morning and I have an understanding.'],
      ['The whole coast knew my name, once. Here the ducks know it. The ducks are a better audience.', 'You are staring. Do go on.', 'Red is not a colour, darling, it is a decision.'],
      ['I look for you by the door before the first song. If you are not there I sing it slower.', 'I flirt with everybody. You I only talk to. Do you see the problem?', 'Without the lights and the dress I am terribly ordinary. You are one of three people who know that.']
    ],
    rain: 'Rain on the roof is the only drummer who never rushes me.', love: 'Oh, you dangerous, wonderful creature. For me?', like: 'Darling. You do know how to make an entrance.', meh: 'Sweet of you. I will wear it if I can find out how.', hate: 'I am going to pretend this was meant for my brother.',
    present: { at: 4, id: 'starstone', n: 1, text: 'An admirer gave me this. I admired it for an hour. It suits you better.' }
  },
  kai: {
    name: 'Kai', role: 'Forest ranger', bday: [2, 10],
    wear: { hat: 'none', extra: 'scarf', style: 'short', hair: 'white', skin: 'tan', shirt: 'green', pants: 'brown', tint: 'orange' },
    work: 'trail', home: [79, 26], nook: [4, 2, 'down'], desk: ['lodge', [3, 3, 'right']], spots: { trail: [97, 12, 'down'], park: [76, 47, 'right'] }, day: [[420, 'trail'], [1020, 'park', 1], [1230, 'home']],
    loves: ['fish_stew', 'pike', 'yam', 'iron_bar'], likes: ['bread', 'cheese', 'corn', 'potato', 'morel', 'chanterelle', 'hazelnut', 'inn_stew', 'trout'], hates: ['egg', 'tonic', 'slime'],
    lines: [
      ['Hey, new neighbour! Need something heavy carried? Please say yes. It has been a slow day.', 'I cleared a landslide off the north trail this morning. Good warm-up!', 'You keep hens? Real ones? ...Loose?'],
      ['The scar? A bear. All right, a gate. It was a very big gate.', 'Best thing about the woods: nobody is ever in a bad mood at sunrise. Except owls.', 'I can lift a cow. The cow has to agree to it, though.'],
      ['I found a spot where you can see the whole valley. First thing I thought was, you should see it.', 'If a tree falls on your farm, call me. If a hen looks at me, I will also call you.', 'You make the day feel like it has the wind behind it. Is that a weird thing to say?']
    ],
    rain: 'Rain makes the trails slippery and the moss happy. I am on the side of the moss.', love: 'No way! Get over here, you are getting picked up and spun!', like: 'Oh, nice! You are the best.', meh: 'Hey, thanks! I will find it a good home.', hate: 'Uh. Is it going to hatch?',
    present: { at: 4, id: 'morel', n: 6, text: 'From my secret spot. Second most secret. The first one I want to show you myself.' }
  },
  poppy: {
    name: 'Poppy', role: 'Beekeeper', bday: [0, 27], shop: 'hives',
    wear: { hat: 'bow', extra: 'freckles', style: 'tails', hair: 'honey', skin: 'peach', shirt: 'straw', pants: 'cream', tint: 'red' },
    work: 'hives', home: [79, 26], nook: [1, 3, 'down'], desk: ['lodge', [2, 5, 'down']], spots: { hives: [83, 46, 'up'], square: [78, 17, 'left'] }, day: [[480, 'hives'], [1020, 'square', 1], [1200, 'home']],
    loves: ['primrose', 'chamomile', 'melon', 'berry_tart'], likes: ['strawberry', 'raspberry', 'milk', 'pumpkin', 'snowdrop', 'fern', 'cranberry', 'honey_bun', 'crabapple'], hates: ['wing', 'stone', 'eel'],
    lines: [
      ['Hi! Hello! Do not move, there is a bee on your hat. He is called Gerald. He likes you!', 'I dropped a whole jar this morning. The ants are having a festival.', 'Do you want to smell my smoke? That came out wrong. It is for the bees!'],
      ['Every hive has its own hum. The left one is a B flat. The right one is a complaint.', 'I tripped on nothing today. Again! It is always the nothing!', 'I name them all. It is fifty thousand names. I am on the Geralds.'],
      ['The bees do a little dance when they find something good. I did it when I saw you coming. Did you see?', 'I made you a candle. It leans. So do I, when you are talking.', 'You smell like hay and tomatoes. That is not a complaint! That is my favourite thing!']
    ],
    rain: 'Bees stay in when it rains. They play cards. I have no proof, but they go very quiet when I knock.', love: 'EEE! Oh! Oh, I am going to cry, and then sneeze, and then cry!', like: 'For me? You are so nice! Gerald, look!', meh: 'Oh! Thank you! It is very... it is a thing! I like things!', hate: 'Eep. Um. It is looking at me.',
    present: { at: 4, id: 'honey', n: 5, text: 'The good honey, from the hive that hums. I only dropped one. There were six.' }
  },
  noor: {
    name: 'Noor', role: 'Tea seller', bday: [2, 26], shop: 'cart',
    wear: { hat: 'none', extra: 'scarf', style: 'long', hair: 'wine', skin: 'tan', shirt: 'teal', pants: 'plum', tint: 'straw' },
    work: 'cart', home: [79, 26], nook: [10, 2, 'down'], desk: ['lodge', [13, 5, 'down']], spots: { cart: [82, 18, 'down'] }, day: [[540, 'cart'], [1080, 'home']],
    loves: ['chamomile', 'honey', 'frostberry', 'eggplant_bake'], likes: ['fern', 'raspberry', 'cranberry', 'milk', 'eggplant', 'pinecone', 'jade', 'crabapple', 'berry_tart', 'bread'], hates: ['slime', 'catfish', 'copper_ore'],
    lines: [
      ['Sit. You have the shoulders of somebody who needs tea.', 'I read tea leaves. Yours say you will buy another cup. They are never wrong.', 'Eleven countries, one cart, no regrets. Well. One regret. He was a dentist.'],
      ['Kai drinks my strongest blend in one gulp, and then he runs. Just runs. I watch. For safety.', 'I was going to stay for a week. Then the wheel broke. Then I stopped fixing it.', 'People tell a tea seller everything. I know who broke the pavilion. I will never say.'],
      ['I blended one for you. Warm, a little stubborn, a sweetness that comes late.', 'I have said goodbye in nine languages. I am out of practice, and I would like to stay that way.', 'Give me your hand. No, I do not read palms. I only wanted your hand.']
    ],
    rain: 'Rain is the sky making tea. Badly, but it means well.', love: 'You have been paying attention. Do you know how rare that is? And how attractive?', like: 'Lovely. I can already taste what I will do with it.', meh: 'Everything goes in tea, if you are brave.', hate: 'Not this. Even I am not this brave.',
    present: { at: 4, id: 'spice_tea', n: 5, text: 'Your blend. I have not given it a name. I am being very obvious about it.' }
  },
  ash: {
    name: 'Ash', role: 'Lamplighter', bday: [3, 14],
    wear: { hat: 'none', extra: 'scarf', style: 'long', hair: 'white', skin: 'fair', shirt: 'teal', pants: 'denim', tint: 'white' },
    work: 'lamps', home: [79, 26], nook: [7, 2, 'down'], spots: { read: [82, 42, 'up'], lamps: [83, 20, 'up'] }, day: [[780, 'read'], [1080, 'lamps'], [1310, 'home']],
    loves: ['starstone', 'snowdrop', 'icefish', 'honey_bun'], likes: ['quartz', 'frostberry', 'winterroot', 'chamomile', 'milk', 'pinecone', 'spice_tea', 'leek'], hates: ['tomato', 'slime', 'hay'],
    lines: [
      ['You are up late. Or early. I lost track around a Tuesday.', 'Fourteen lamps. Fourteen matches. I have dropped one twice. We do not speak of it.', 'I do not hate the sun. We simply keep different hours.'],
      ['The lamp by the lake flickers when somebody lies near it. That is a joke. ...Mostly the ducks.', 'Luna lends me books about ghosts. I return them with corrections.', 'You talk to me as if I were not strange. It is very strange.'],
      ['I do your road last. It takes longer that way. I am not sure why I told you that.', 'I counted the lamps tonight and got fifteen. I had counted your window.', 'If I am smiling, do not point it out. It scares easily.']
    ],
    rain: 'The lamps need lighting in the rain too. That is rather the point of them.', love: 'Oh. I had a whole face prepared for this and it has stopped working.', like: 'That is kind. I will be quiet about it, but I will be pleased.', meh: 'Thank you. It is certainly an object.', hate: 'No. Thank you. But no.',
    present: { at: 4, id: 'quartz', n: 6, text: 'They hold light a little, if you leave them on a sill. Like some people.' }
  },
  gus: {
    name: 'Gus', role: 'Postman', bday: [1, 8],
    wear: { hat: 'cap', extra: 'pack', style: 'short', hair: 'white', skin: 'fair', shirt: 'white', pants: 'denim', tint: 'red' },
    work: 'post', home: [79, 26], nook: [13, 2, 'down'], desk: ['lodge', [2, 4, 'left']], spots: { post: [83, 12, 'left'], south: [76, 42, 'down'] }, day: [[480, 'post'], [780, 'south', 1], [1080, 'home']],
    loves: ['bread', 'inn_stew', 'corn', 'honey_bun'], likes: ['wheat', 'potato', 'egg', 'turnip', 'carp', 'cheese', 'spice_tea', 'leek', 'milk'], hates: ['wing', 'slime', 'stone'],
    lines: [
      ['Morning! No letters for you. I checked twice, in case you were hoping.', 'I run the lodge and the post. And Marjorie. Marjorie is my goose. She runs me.', 'Thirty-one years of post and I have never read a single postcard. Well. The front.'],
      ['Your grandmother wrote more letters than the whole village put together. Always blue ink.', 'Marjorie bit the man from Greywater. I told her off. I gave her a biscuit first.', 'Cassian gets a letter every week and never opens it in front of me. Poor lad.'],
      ['You were the best thing I ever picked up from that bus. Do not tell the parcels.', 'I keep your letters on top of the bag, so they stay dry.', 'When you came up that road with me, I thought: here we go, Gus. Here we go.']
    ],
    rain: 'Neither rain nor... no, that is the whole of it really. Just rain. I do not mind rain.', love: 'Well now! I am going to write a letter about this. To myself. So I get one.', like: 'That is grand, that is. Thank you.', meh: 'Much obliged!', hate: 'I will give it to Marjorie. She deserves it.',
    present: { at: 4, id: 'bread', n: 4, text: 'Baked it myself. Marjorie helped. There may be a feather.' }
  }
});
DATEABLE.push('cassian', 'vesper', 'kai', 'poppy', 'noor', 'ash');
INDOOR_WORK.push('vesper');
Object.assign(DOING, { vesper: { song: 'song' } });
Object.assign(HOUSE_NAMES, { lodge: 'The Lantern Lodge', hall: 'The Lantern Hall' }); Object.assign(HOUSE_OWNER, { lodge: 'gus' });
Object.assign(OWNER_HOUSE, { cassian: 'inn', vesper: 'inn', kai: 'lodge', poppy: 'lodge', noor: 'lodge', ash: 'lodge', gus: 'lodge' });
Object.assign(ITEMS, {
  honey: { name: 'Honey', kind: 'food', sell: 45, eat: 45, desc: 'From Poppy\'s hives in the park. It tastes of the whole valley.' },
  spice_tea: { name: 'Spiced Tea', kind: 'food', sell: 50, eat: 70, desc: 'Noor\'s own blend. It warms you to the elbows.' }
});
Object.assign(VSHOPS, { hives: { name: 'The hives', items: [{ id: 'honey', price: 130 }] }, cart: { name: 'The tea cart', items: [{ id: 'spice_tea', price: 210 }] } });
Object.assign(ABOUT, {
  cassian: { story: 'Sent by the Greywater Company to measure the valley. Charming, exact, and very careful not to need anybody. He has nine ties and nobody to have dinner with.', family: 'His mother writes every week. He keeps the letters in order and unopened.' },
  vesper: { story: 'She sang in every theatre on the coast, and then stopped in the middle of a season. She flirts like other people say good morning, so that nobody asks why.', family: 'Jasper is her little brother. She has a room at his inn, and says that she has forgiven the toast.' },
  kai: { story: 'Looks after the woods and the trails. Can carry a log under each arm, sleeps like a stone, cries at sunsets, and is afraid of hens.', family: 'Five younger sisters in the mountains. He knows how to braid hair.' },
  poppy: { story: 'Keeps the bees in the park. Talks fast, trips often, and has never once been in a bad mood for longer than a sandwich.', family: 'Raised by two aunts and a great many bees.' },
  noor: { story: 'Eleven countries with a tea cart. She came for a week, and has been here three years. The wheel is not really broken any more.', family: 'Cousins in every harbour. She sends all of them the same joke.' },
  ash: { story: 'Lights the lamps at dusk and puts them out at dawn. Dry, pale, and much kinder than he lets on. He walked in out of a snowstorm when he was six, towards the only light he could see. It was Wren\'s.', family: 'None that he remembers. Gus gave him a room at the lodge. Ask him, and he says the lamps, and he is only half joking.' },
  gus: { story: 'Has brought the post for thirty-one years, on foot, with a goose. He runs the lodge, and never puts anybody out on the street.', family: 'Marjorie. She is a goose.' }
});
Object.assign(SCENES, {
  cassian: [
    { at: 3, name: 'Nine ties', lines: [['calm', 'You have caught me at a weak moment. I am eating soup out of the pan.'], ['calm', 'At home there is a table for twelve. I have only ever used one end of it.'], ['surprised', 'Jasper sat down across from me last night. He just sat. He did not even want anything. Do people here do that?']],
      ask: [['[Sit down across from him]', 50, 'happy', '...I see. They do. Would you like the other half of the pan?'], ['All the time. It is awful.', 40, 'happy', 'Dreadful. I may have to extend my stay.']] },
    { at: 6, name: 'The unopened letters', lines: [['calm', 'My mother writes every week. There. Forty-three of them. I have them in order.'], ['sad', 'She will ask if I am happy. I have never lied to her, so I have not opened them.'], ['calm', 'I opened one this morning. It said the cat has got fat, and she loves me. That was the whole letter. Forty-three weeks I was afraid of a fat cat.']],
      ask: [['Read me the next one.', 50, 'happy', 'All right. "Dear Cassian. The cat is worse." Oh, this is going to be a wonderful evening.'], ['Write back. Now.', 40, 'surprised', 'Now? I have no... You carry a pen. Of course you carry a pen. "Dear Mother. There is somebody here I want to tell you about."']] },
    { at: 9, name: 'Off the map', lines: [['calm', 'I drew you something. It is a map. I am told I am good at them.'], ['surprised', 'You will notice it is inaccurate. Your farm is in the middle. The distances are nonsense. Everything is as far away as it feels.'], ['calm', 'The city is that dot by the edge. And this line, here, is me. It goes past everything, very straight, for years. And then it turns.']],
      ask: [['[Kiss him]', 50, 'surprised', '...I had a further remark prepared. It is gone. Do that again and I may lose the alphabet.'], ['Where does it go next?', 50, 'happy', 'I left that part blank. I thought we might draw it together.']] }
  ],
  vesper: [
    { at: 3, name: 'Before the first song', lines: [['happy', 'You! Zip your lips and hold this. It is only a hairpin, darling, do not look so frightened.'], ['calm', 'Look at my hands. Shaking. Every single night. Twenty years, and I have been sick in some very fine buckets.'], ['calm', 'They see the dress and think I was born brave. I was born in a fish market.']],
      ask: [['[Hold her hands until they stop]', 50, 'surprised', '...Well. That has never worked before. How very inconvenient of you.'], ['Then why do it?', 40, 'happy', 'For the second song. The second one is always heaven.']] },
    { at: 6, name: 'The night she stopped', lines: [['calm', 'Everyone wonders why I left the coast. You never asked. So now I have to tell you, it is itching.'], ['sad', 'A full house. Four hundred people on their feet. And I looked for one face, any face, that would be there in the morning. And there was not one.'], ['calm', 'So I took off the shoes and got on a bus. Jasper opened the door and said, "You are late, I burned your toast." I cried for an hour.']],
      ask: [['I will be there in the morning.', 50, 'surprised', 'Careful. I have had a thousand lovely things said to me. I never believed one until just now.'], ['He burned it on purpose?', 40, 'happy', 'He says so. He has been saying so since he was six.']] },
    { at: 9, name: 'No dress, no lights', lines: [['calm', 'Do not look at me yet. No paint, no red, my hair is doing something agricultural.'], ['calm', '...All right. Look. This is Vera. That is the name. Vesper was on a perfume bottle.'], ['sad', 'I have been adored by strangers all my life. I would like to find out if I can be loved by somebody who has seen me before coffee.']],
      ask: [['[Kiss her]', 50, 'happy', 'Oh. ...Well. Vera says hello. Vera would like an encore.'], ['Good morning, Vera.', 50, 'happy', 'Say it again tomorrow. And the day after. I am going to be so greedy about it.']] }
  ],
  kai: [
    { at: 3, name: 'The hen incident', lines: [['surprised', 'Do not laugh. There is a hen on the trail. She is standing in the middle. She KNOWS.'], ['calm', 'I have wrestled a boar. I have slept in a cave with a bat on my face. When I was four, a hen chased me into a well.'], ['sad', 'It was a shallow well. It was a very deep feeling.']],
      ask: [['[Stand between him and the hen]', 50, 'happy', 'You would do that? For me? ...You are the bravest person I know.'], ['What is her name?', 40, 'surprised', 'You think if I knew her name... "Hello, Beatrice." She blinked! We are talking! This is huge!']] },
    { at: 6, name: 'Strong enough', lines: [['calm', 'My dad used to say: Kai, you are the strong one, so you carry it. So I carried it. The wood, my sisters, all of it.'], ['sad', 'He got sick, and that I could not carry. I was the strong one and I just stood there with my big stupid arms.'], ['calm', 'I do not tell people that. They like the arms. The arms are easy.']],
      ask: [['[Hug him]', 50, 'sad', '...Give me a minute. Just one. Nobody ever does this from the other side.'], ['You stayed with him. That is carrying.', 50, 'happy', 'Huh. ...I am going to think about that on every trail, for about a year.']] },
    { at: 9, name: 'The most secret spot', lines: [['happy', 'Careful, last step. Here. Give me your hand. Okay, now look.'], ['calm', 'The whole valley. There is the river, there is the inn, and there is your roof. I come up here when I miss home. And one day I noticed I was not looking at the mountains any more.'], ['calm', 'I was looking at your chimney. To see if you were up.']],
      ask: [['[Kiss him]', 50, 'happy', 'Whoa. Okay. Okay! I need to sit down! I can lift a COW, and I need to sit down!'], ['I am usually up by six.', 50, 'happy', 'I know! I wave! Every morning! You can wave back now!']] }
  ],
  poppy: [
    { at: 3, name: 'Gerald is missing', lines: [['sad', 'I cannot find Gerald. I looked in the hive, and the other hive, and my shoe.'], ['surprised', 'Wait. Do not turn round. He is on your ear.'], ['happy', 'He LIKES you. He never sits on anybody! He sat on Finn once, but that was a mistake, and there was screaming.']],
      ask: [['Hello, Gerald.', 40, 'happy', 'He wiggled! That means hello! Or it means there are flowers behind you. Either way!'], ['[Stay very, very still]', 40, 'happy', 'You are so good at this! You would make a wonderful flower!']] },
    { at: 6, name: 'The quiet one', lines: [['calm', 'Can I tell you a not-funny thing? I will be quick.'], ['sad', 'People think I am silly. It is all right, I am, a bit. But sometimes I say a real thing, and they laugh, because they are used to it. And then I laugh too.'], ['calm', 'I know a lot about bees. I wrote a book. A whole one. I have not told anybody, because I think they would say "aww".']],
      ask: [['I would like to read it.', 50, 'surprised', 'The whole... Even the part about mites? It is sixty pages of mites. You nodded! You nodded at MITES!'], ['I am not laughing.', 50, 'happy', 'No. You are not. You have a very good listening face. I noticed it the first day.']] },
    { at: 9, name: 'What the dance means', lines: [['happy', 'Okay! So! When a bee finds the best thing, the very best one, she goes home and dances. And the dance says exactly where it is.'], ['surprised', 'I have been practising. I am going to do it, and you have to tell me what it says. Do not look at my feet.'], ['calm', '...I fell over. But if I had not, it would have pointed at you. It was always going to point at you.']],
      ask: [['[Help her up, and kiss her]', 50, 'surprised', 'Oh! ...Oh. You taste like toast. I am going to float into a tree.'], ['[Do the dance back]', 50, 'happy', 'You are TERRIBLE at it! It is the best thing I have ever seen in my life!']] }
  ],
  noor: [
    { at: 3, name: 'What the leaves say', lines: [['calm', 'Finish the cup. Turn it round three times. Now give it here.'], ['surprised', 'Oh my. A tall stranger. No, wait. That is a stem.'], ['happy', 'I will tell you a secret, since your eyes are so trusting. I cannot read a single leaf. I read people. The cup just gives them something to look at while I do.']],
      ask: [['So what do you read in me?', 50, 'calm', 'Somebody who came here to be alone, and is doing it very badly. I like it.'], ['That is cheating.', 40, 'happy', 'It is tea and good company for a small price. If that is cheating, I am a master criminal.']] },
    { at: 6, name: 'The wheel', lines: [['calm', 'You know my cart cannot leave. The wheel. Everybody knows about the wheel.'], ['sad', 'Finn mended it two years ago. I asked him to keep quiet. I roll it a finger back every morning, so it squeaks.'], ['calm', 'I have left eleven countries before any of them could leave me. I am very good at it. And I found out that I do not want to be good at it any more.']],
      ask: [['Then stay.', 50, 'surprised', 'Just like that. One word. I crossed two deserts to avoid that word, and you say it with straw in your hair.'], ['I will hide the wheel.', 40, 'happy', 'Bury it. Deep. Next to the turnips. Oh, I do like you.']] },
    { at: 9, name: 'The twelfth name', lines: [['calm', 'My grandmother gave me a book for my travels. I was to write one word from every place I loved. There are eleven.'], ['calm', 'The word for snow that has not decided yet. The word for a friend you eat with standing up. Beautiful words.'], ['surprised', 'I could not find the one for here. I have been looking for three years, and yesterday I wrote it down without thinking. It is not even a proper word. It is your name.']],
      ask: [['[Kiss her]', 50, 'happy', 'Mm. Warm. A little stubborn. A sweetness that comes late. I knew it.'], ['How do you say "home"?', 50, 'happy', 'In nine languages. But I would rather you showed me.']] }
  ],
  ash: [
    { at: 3, name: 'Fourteen lamps', lines: [['calm', 'You may walk with me, if you like. The rule is that nobody says anything until the fourth lamp.'], ['calm', '...'], ['surprised', 'That was the fourth. You did it. Most people make it to one and a half, and then they tell me about their knees.']],
      ask: [['[Say nothing. Smile.]', 50, 'happy', 'Now you are showing off.'], ['How are YOUR knees?', 40, 'happy', 'Ha. ...That noise was a laugh. I apologise, it is rusty.']] },
    { at: 6, name: 'The boy on the road', lines: [['calm', 'You have not asked where I come from. The others stopped asking. You never started. It is restful.'], ['sad', 'I was six. I was lost, in the snow. I remember nothing before that, only the dark, and then a light on a hill that did not move.'], ['calm', 'I walked at it. Your grandmother opened the door. She said "You are late for supper", as if she had been expecting me. So I light lamps. It seemed the least I could do.']],
      ask: [['You are still lighting the way.', 50, 'surprised', '...I will need a moment. There is something in the lamp. In my eye. In the lamp in my eye.'], ['What was for supper?', 50, 'happy', 'Turnips. Terrible ones. I had four bowls. It is still the best thing I have ever eaten.']] },
    { at: 9, name: 'The fifteenth', lines: [['calm', 'I said I counted fifteen lamps, and that one of them was your window. I made it sound like a joke.'], ['calm', 'I go past it last. If it is dark I am glad, because you are asleep. If it is lit I am glad, because you are not. I had not known that you could be glad in both directions.'], ['surprised', 'I am not good at the daytime. But I got up at noon today. On purpose. To see what you look like in it.']],
      ask: [['[Take his cold hands]', 50, 'happy', 'They have always been cold. ...They are not, now. How very odd. Do not let go.'], ['And?', 50, 'happy', 'And I have been wrong about the sun.']] }
  ],
  gus: [
    { at: 2, name: 'Marjorie', lines: [['calm', 'Stand still. She is deciding.'], ['surprised', 'She has sat on your boot! She does not do boots! That is a promotion, that is.'], ['calm', 'I found her in a parcel, you know. No address. Just "Fragile". I have never met anything less fragile in my life.']],
      ask: [['It is an honour, Marjorie.', 40, 'happy', 'She says you may go on. Well. She honked. I have learned to translate generously.'], ['She is heavy.', 40, 'surprised', 'Do not say that! She heard! Oh, now we will have to walk home the long way.']] },
    { at: 5, name: 'The letter with no address', lines: [['calm', 'There is one in the bottom of the bag. Thirty years I have carried it. "To whoever I turn out to be."'], ['calm', 'It is my own hand. I wrote it at twenty. I was going to be an explorer, or a violinist. I could not play the violin.'], ['sad', 'I never dared open it. In case he was disappointed.']],
      ask: [['He would have loved the goose.', 30, 'happy', '...He would. By heck, he would have! He always wanted a goose! Give me that letter opener.'], ['Open it on the lodge steps. All of us will come.', 30, 'happy', 'All of you? For a letter to me? Well. Well, now I shall need more chairs.']] }
  ]
});
Object.assign(SWEET, {
  cassian: { dating: ['I told my mother about you. She has replied by return of post. In capitals.', 'I bought a second chair for the soup.', 'I am wearing the tenth tie. You gave me a reason to buy one.'], married: ['Good morning. I measured the bed. There is exactly enough room, if you stop taking all of it.', 'I have mud on my cuffs, and I find that I do not mind. Do not tell the tailor.', 'You left your boots in the hall. I stepped over them and felt absurdly happy.'], vow: 'I have mapped a great many places. This is the first one I ever wanted to be lost in.' },
  vesper: { dating: ['I sang the last one at you. I hope everybody noticed.', 'Come here, there is something on your lip. Oh, no. It was only your lip.', 'Jasper says I hum now. In the mornings. It is a scandal.'], married: ['You saw me before coffee, and you are still here. Bold.', 'I sang to the hens. Standing ovation. They were standing anyway, but still.', 'Four hundred people never made as nice a noise as you do coming through that door.'], vow: 'I have had a thousand opening nights. You are the only one I want to wake up to.' },
  kai: { dating: ['I waved this morning, and you waved BACK. I told a tree about it.', 'I carved our names in a log. Then I felt bad and apologised to the log.', 'Want to race to the bridge? Loser gets carried home. Winner also gets carried home.'], married: ['I said good morning to the hens! All of them! From the window! But still!', 'I fixed the fence, chopped the wood, and braided the horse. We do not have a horse. I braided the neighbour\'s.', 'You sleep on my arm. I cannot feel it. Best arm in the world.'], vow: 'I can carry nearly anything. But I do not want to do it alone any more. I want to do it with you.' },
  poppy: { dating: ['I told the bees! All fifty thousand! It took all day!', 'I dropped four things today, and every time it was because I was thinking of you.', 'You are my best flower. I said it! I practised it in a jar!'], married: ['Good morning! I made toast! Then I dropped it! Then I made more!', 'Gerald has moved in. He is on your pillow. He says it is fine.', 'I woke up and forgot, and then I remembered that we are married, and I squeaked.'], vow: 'When a bee finds the best thing she goes home and dances. I am home now. I am going to dance every day.' },
  noor: { dating: ['Your cup is the blue one. Nobody else gets the blue one. There have been fights.', 'You make a woman want to unpack.', 'Stay for another cup. I will tell you a story. Then I will tell you a better one, closer.'], married: ['I burned my maps. Only the ugly ones. I kept the one with you on it.', 'Drink this before you go out, love. It has ginger, and opinions.', 'I woke before you and listened to the house. I have never owned a noise before.'], vow: 'Eleven countries, my love, and I had to break a wheel to find the right one.' },
  ash: { dating: ['I lit yours first tonight. It put the whole round out of order. I do not care.', 'You may hold my hand until the fourth lamp. And after it.', 'I smiled at Agnes. She dropped a tray. I blame you.'], married: ['I come home at dawn, and there is somebody in it. I still knock. I like the answer.', 'I kept your side warm. With a lantern. It is perfectly safe. Mostly.', 'Fourteen lamps and you. You are the only one I do not have to light.'], vow: 'I followed a light through the snow once, and it was a door. I did not think I would be given another.' }
});
Object.assign(FEST_SPOTS, { cassian: [71, 19, 'right'], vesper: [75, 16, 'right'], kai: [72, 17, 'right'], poppy: [79, 17, 'left'], noor: [83, 18, 'left'], ash: [72, 15, 'right'], gus: [78, 13, 'down'] });
Object.assign(DOING, {});
for (const id in VILLAGERS) { VILLAGERS[id].id = id; VILLAGERS[id].spots.fest = FEST_SPOTS[id]; }
