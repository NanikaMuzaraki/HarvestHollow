// The people who come later, because somebody opened the hall and lit it again. Same shape as src/data/folk.js.
// from: how many parts of the story are done before they are in the village (arrived in src/systems/village.js). Bram, Nia and Imani come before the lantern is lit, the other three after.
// And at the end: Hazel's own story, which nobody tells the player about, and what everybody says about a home with more than two in it.
Object.assign(VILLAGERS, {
  bram: {
    name: 'Bram', role: 'Clockmaker', bday: [2, 15], from: 2,
    wear: { hat: 'none', extra: 'beard', style: 'short', hair: 'white', skin: 'tan', shirt: 'straw', pants: 'brown', tint: 'orange' },
    work: 'clock', home: [94, 26], nook: [1, 2, 'down'], desk: ['school', [1, 3, 'down']], spots: { clock: [92, 26, 'down'], square: [82, 20, 'left'] }, day: [[540, 'clock'], [1020, 'square', 1], [1200, 'home']],
    loves: ['gold_bar', 'inn_stew', 'hazelnut', 'bread'], likes: ['copper_bar', 'cheese', 'egg', 'potato', 'spice_tea', 'perch', 'jade', 'quartz', 'crabapple'], hates: ['slime', 'hay', 'wing'],
    lines: [
      ['Bram. I mend clocks. This one stopped at ten past four, nineteen years ago. I know, because I was standing under it.', 'If you hear ticking, that is my coat. All of my pockets are somebody\'s watch.', 'I lived here once. I am finding out how much of me still does.'],
      ['Hazel said good morning to me today. She said it to the hedge beside me. It is progress.', 'A clock does not mind being stopped. It is people who make a fuss about it.', 'Finn asked if I could make a clock that adds an hour. I said that everybody asks that.'],
      ['You are punctual. I do not mean the time. I mean that you came along when you were needed.', 'I set your grandmother\'s kitchen clock five minutes fast, once. She never noticed. She was only never late again.', 'Sit down. We have time. I checked.']
    ],
    rain: 'Damp makes them run slow. Me too.', love: 'Well. That has wound me right up. Thank you.', like: 'Very kind. Just the thing.', meh: 'I am sure it has a use. Most things do.', hate: 'I will not put that anywhere near a mainspring.',
    present: { at: 4, id: 'gold_bar', n: 1, text: 'It was going to be a watch case. I would like it to be yours instead.' }
  },
  nia: {
    name: 'Nia', role: 'Stonemason', bday: [0, 9], from: 5,
    wear: { hat: 'none', extra: 'freckles', style: 'tails', hair: 'white', skin: 'tan', shirt: 'red', pants: 'denim', tint: 'red' },
    work: 'wall', home: [94, 26], nook: [4, 2, 'down'], desk: ['school', [4, 4, 'down']], spots: { wall: [97, 20, 'left'], square: [73, 20, 'right'] }, day: [[510, 'wall'], [1050, 'square', 1], [1200, 'home']],
    loves: ['iron_bar', 'ruby', 'inn_stew', 'omelette'], likes: ['stone', 'quartz', 'jade', 'corn', 'trout', 'cheese', 'bread', 'leek', 'fern'], hates: ['minnow', 'primrose', 'slime'],
    lines: [
      ['You are the farmer? Kai writes about you. He draws, mostly. You have very big hands in the drawings.', 'I came to see if my brother eats. He eats. So now I am mending your wall.', 'Do not sit on that. It is a wall in the morning. Right now it is an opinion.'],
      ['There are five of us at home. I am the second. The second one learns to talk loudly.', 'Rowan and I had a whole conversation today. "Hm," he said. "Hm!" I said. I like him.', 'Kai is afraid of hens. I am not supposed to tell anybody. I have told everybody.'],
      ['A dry wall has no mortar. Every stone stays because the others lean on it. I am not talking about the wall.', 'I put your stone in the middle. The good one. Do not make a face, it is a compliment.', 'I was going to go home in the autumn. I did not say which autumn.']
    ],
    rain: 'Rain is good for a wall. It shows you where you were lazy.', love: 'Oh, you are GOOD. Who told you? Was it Kai? I will hug him until he squeaks.', like: 'Ha! Nice. I will take it.', meh: 'I can put something on top of it.', hate: 'What did I ever do to you?',
    present: { at: 4, id: 'stone', n: 90, text: 'The best ones out of three walls. I carried them over myself. You are welcome.' }
  },
  imani: {
    name: 'Imani', role: 'Teacher', bday: [2, 23], from: 8,
    wear: { hat: 'none', extra: 'none', style: 'curly', hair: 'black', skin: 'dark', shirt: 'orange', pants: 'plum', tint: 'orange' },
    work: 'class', home: [94, 26], nook: [7, 2, 'down'], desk: ['school', [8, 2, 'down']], spots: { class: [94, 26, 'down'], read: [86, 47, 'up'] }, day: [[540, 'class'], [960, 'read', 1], [1170, 'home']],
    loves: ['crabapple', 'honey_bun', 'chamomile', 'berry_tart'], likes: ['strawberry', 'raspberry', 'milk', 'holly', 'spice_tea', 'quartz', 'melon', 'hazelnut', 'primrose'], hates: ['wing', 'catfish', 'hay'],
    lines: [
      ['Good morning! Sit anywhere. Oh, you are only passing? People who are only passing learn the most.', 'I teach grown people who were told that they were too old for it. Nobody is too old for it.', 'My sister is the doctor. She fixes what they break. I explain why they should not have done it.'],
      ['Kai read a whole page out loud today. Then he cried, then Finn cried, then we had no more class.', 'Clara was born forty years old. I love her. She has alphabetical soup.', 'I took the city out of my shoes when I got here. It was mostly gravel.'],
      ['You ask good questions. You do not even notice. You just stand there with a cabbage, being interested.', 'I put a gold star on the board for you. It is nobody\'s business why.', 'I used to count the minutes to the last bell. Here I keep forgetting to ring it.']
    ],
    rain: 'Rain on the school roof! Everybody writes better. It is a fact. I made it up, but it is a fact.', love: 'Full marks! Full marks, and I never give those!', like: 'Oh, that is thoughtful. Good work.', meh: 'It shows effort.', hate: 'See me after class.',
    present: { at: 4, id: 'honey_bun', n: 4, text: 'Somebody left these on my desk every day for a week. I think it was Agnes. Help me.' }
  },
  lavinia: {
    name: 'Lavinia', role: 'Cassian\'s mother', arrive: 'Cassian\'s mother', bday: [0, 19], from: 16,
    wear: { hat: 'bow', extra: 'none', style: 'long', hair: 'white', skin: 'fair', shirt: 'purple', pants: 'black', tint: 'purple' },
    work: 'tea', home: [64, 41], nook: [6, 1, 'down'], desk: ['inn', [9, 4, 'right']], spots: { tea: [69, 42, 'left'], walk: [80, 47, 'down'] }, day: [[600, 'tea'], [900, 'walk', 1], [1080, 'home']],
    loves: ['spice_tea', 'strawberry_cake', 'milk', 'jade'], likes: ['primrose', 'berry_tart', 'raspberry', 'trout', 'cheese', 'honey', 'holly', 'icefish'], hates: ['slime', 'stone', 'hay'],
    lines: [
      ['You must be the farmer. Stand up straight, dear. There. You were hiding quite a nice person.', 'This is Duchess. She is not fat. She is a cat and a half.', 'I came for a weekend. I have brought nine trunks. One must be prepared for a weekend.'],
      ['My son wears a jumper now. A jumper! He looks ten years younger. I have not said so, it would frighten him.', 'The innkeeper burned my toast. I sent it back. He burned it again, with feeling.', 'Agnes and I disagree about pastry. It is the best friendship I have had in years.'],
      ['I had a table for twelve, and I set it for two, and one of us was always at the office. Do not ever do that, dear.', 'Duchess has chosen your lap. You may not move until Thursday.', 'You are family. I have decided. There is no form for it.']
    ],
    rain: 'Rain. We shall sit by the fire, Duchess and I, and judge people.', love: 'Oh, my dear. Come here and be kissed on both cheeks.', like: 'What good manners you have.', meh: 'How rustic!', hate: 'Duchess, do not look. It is a farming thing.',
    present: { at: 4, id: 'jade', n: 3, text: 'From a brooch I never liked. My mother-in-law gave it to me. I feel lighter already.' }
  },
  idris: {
    name: 'Idris', role: 'Ship\'s cook', arrive: 'a ship\'s cook', bday: [1, 28], from: 18,
    wear: { hat: 'none', extra: 'beard', style: 'short', hair: 'black', skin: 'tan', shirt: 'white', pants: 'red', tint: 'red' },
    work: 'pots', home: [94, 26], nook: [10, 2, 'down'], desk: ['school', [12, 1, 'up']], spots: { pots: [84, 27, 'up'], shore: [90, 47, 'down'] }, day: [[600, 'pots'], [960, 'shore', 1], [1260, 'home']],
    loves: ['bass', 'eel', 'chanterelle', 'spice_tea'], likes: ['tomato', 'corn', 'egg', 'leek', 'trout', 'pike', 'potato', 'honey', 'morel', 'cheese'], hates: ['minnow', 'hay', 'slime'],
    lines: [
      ['Have you eaten? No, do not answer. I can see it. Sit.', 'I cooked on ships for twelve years. On a ship nobody can leave the table. It makes you honest.', 'Noor is my cousin. She told every harbour that I snore. It is the sea that snores. I join in.'],
      ['I followed the light up the river. I was only looking for somewhere to boil water.', 'Jasper let me into his kitchen for one hour. We are both still recovering.', 'Everybody here says "I am not hungry", and then they eat like wolves. I love this village.'],
      ['I made too much again. By accident. And by accident it is what you like.', 'When I taste something good now, I look round to see where you are.', 'Twelve years I slept in a bed that moved. Now it stands still, and I lie there grinning.']
    ],
    rain: 'Soup weather. Every weather is soup weather, but this one admits it.', love: 'You brought me THIS? Marry me. I am joking. Partly. Give me the big pan.', like: 'Ah, beautiful. That goes straight into the pot.', meh: 'With enough garlic, perhaps.', hate: 'My friend. My heart. No.',
    present: { at: 4, id: 'inn_stew', n: 3, text: 'My own, not Jasper\'s. Do not tell Jasper. Tell everybody else.' }
  },
  tobin: {
    name: 'Tobin', role: 'Glassblower', bday: [3, 24], from: 19,
    wear: { hat: 'none', extra: 'freckles', style: 'curly', hair: 'black', skin: 'deep', shirt: 'teal', pants: 'black', tint: 'teal' },
    work: 'glass', home: [61, 26], nook: [8, 3, 'up'], desk: ['forge', [4, 2, 'left']], spots: { glass: [65, 27, 'up'], square: [72, 20, 'right'] }, day: [[570, 'glass'], [1080, 'square', 1], [1230, 'home']],
    loves: ['quartz', 'frostberry', 'melon', 'starstone'], likes: ['jade', 'ruby', 'milk', 'raspberry', 'honey', 'corn', 'cranberry', 'snowdrop', 'bread'], hates: ['wood', 'eel', 'slime', 'hay'],
    lines: [
      ['Mind the... yes. That was glass. It is all right, I have eleven more. Ten.', 'I am Rowan\'s brother. The small one. I am taller than him. I am still the small one.', 'Do I talk too much? Rowan says "hm". At home that was a whole letter from him.'],
      ['He kept every one of my letters. In the box with the good nails. He never said! Ten years!', 'You cannot hurry glass and you cannot leave it. You just have to stay with it and keep breathing.', 'I gave Ash a green lamp glass. He looked at it for an hour, and said "Adequate". I am going to frame it.'],
      ['I made a glass today, and it came out the colour of your field at six in the morning. I was not even trying.', 'Everything I make, I hold up to the light. And then I look for you, to show you.', 'I dropped a vase when you waved. Wave again. I have more vases.']
    ],
    rain: 'Listen to it on the glass! Every pane has its own note. Come here, this one is a B.', love: 'Oh. OH. Hold it up. No, higher. Look what it does!', like: 'That is so nice. You are so nice. I am going to drop it, I am so pleased.', meh: 'It is very... solid!', hate: 'I will put it outside. Far outside.',
    present: { at: 4, id: 'quartz', n: 8, text: 'The clear ones. I kept them back from the furnace. They already looked like something.' }
  }
});
DATEABLE.push('nia', 'imani', 'idris', 'tobin', 'hazel');       // Hazel only after her third scene: isDateable in src/systems/romance.js
INDOOR_WORK.push('imani');
Object.assign(DOING, { nia: { wall: 'hammer' } });
Object.assign(HOUSE_NAMES, { school: 'The old school', station: 'The waiting room' }); Object.assign(HOUSE_OWNER, { school: 'bram' });
Object.assign(OWNER_HOUSE, { bram: 'school', nia: 'school', imani: 'school', idris: 'school', lavinia: 'inn', tobin: 'forge' });
Object.assign(FEST_SPOTS, { bram: [77, 20, 'up'], nia: [73, 20, 'up'], imani: [77, 13, 'down'], lavinia: [72, 19, 'right'], idris: [84, 20, 'left'], tobin: [75, 20, 'up'] });
Object.assign(ABOUT, {
  bram: { story: 'He mended every clock in the valley, and then every station clock along the coast. When he heard that the hall was open again he got on the next bus, with one bag, and most of it was springs.', family: 'He was married to Hazel once. They fell out badly, the year after the storm, and signed the papers by post. They are learning to be friends. She still corrects his spelling.' },
  nia: { story: 'Builds walls without mortar, and says what she thinks the same way. She came for a week to see if her brother was all right, and found a wall that needed her.', family: 'Kai is her big brother. She is the second of his five younger sisters. The other four write to ask if the wall is finished.' },
  imani: { story: 'She taught in a city school with forty desks and no window. Now she has eight chairs, a stove, and pupils of twenty to seventy. Kai is learning to read. Silas is learning not to interrupt.', family: 'Clara is her older sister. Their parents now write two letters a week, one to each, to see if the stories match.' },
  lavinia: { story: 'She has run a grand house, three charities and a very quiet dinner table. She came to see her son for a weekend. The weekend is going well.', family: 'Cassian is her only child. Duchess is her cat, and will not be called fat.' },
  idris: { story: 'Twelve years a cook on cargo ships. He saw the light from the river mouth on a bad night, walked towards it, and asked where the kitchen was.', family: 'Noor is his cousin. They had not been in the same harbour for six years.' },
  tobin: { story: 'Blows glass, drops some of it, and is delighted by the rest. He was fifteen when his brother left home, and he has written to him every month since.', family: 'Rowan is his older brother. He sleeps at the forge now, and Agnes counts two for breakfast.' }
});
ABOUT.hazel.family = 'Silas is her younger brother. She was married once, to a clockmaker. They fell out after the storm, and he left on the bus.';
ABOUT.rowan.family = 'A younger brother, far away, who writes every month. Agnes has decided that he has a family here as well.';
ABOUT.kai.family = 'Five younger sisters in the mountains. He knows how to braid hair. Nia, the second one, does not believe that he eats.';
ABOUT.clara.family = 'Her parents write from the city every week. She answers every other week. Her sister Imani is a teacher, and tells them the rest.';
Object.assign(SCENES, {
  bram: [
    { at: 2, name: 'Ten past four', lines: [['calm', 'Look up. Ten past four. It has said that for nineteen years, and twice a day it was right.'], ['calm', 'I used to wind it every Sunday. When I left I thought: somebody will see to it. And nobody did. They thought that I had stopped it on purpose.'], ['surprised', 'Finn offered to fix it when he was twelve. Hazel told him to leave it alone. She never told him why.']],
      ask: [['She was waiting.', 40, 'surprised', 'For me? No. ...For somebody to come and wind the thing. Perhaps that is the same.'], ['Shall we wind it together?', 40, 'happy', 'Take the other handle. Gently. There. Do you hear that? That is the sound of being forgiven by a clock.']] },
    { at: 5, name: 'What we fell out about', lines: [['calm', 'You never asked what happened with Hazel and me. Everybody else did, before I had my coat off.'], ['sad', 'The light went out, and people were leaving. I said: let us go too. She said: somebody has to stay. We were both right. We said it louder and louder, for a year. Then I took the bus.'], ['calm', 'That was nineteen years ago. We are good friends now, and very bad at being married. We both laughed about it on Sunday.'], ['calm', 'But I owe her one thing. I promised to bring her a star. A real one, from the very bottom of the mine. I never even went down. If somebody else did, and found her in the evening, when her work is done... well. She has been the village elder for so long that nobody asks how Hazel is.']],
      ask: [['Would you mind?', 30, 'happy', 'Mind? I would wind every clock in the valley to make that evening longer. Go on. She likes to be asked.'], ['You are a good friend to her.', 30, 'happy', 'I am a late one. But I am told that the light stays on for those.']] }
  ],
  nia: [
    { at: 3, name: 'A good stone', lines: [['calm', 'Pick one. From the pile. No, do not think, just pick.'], ['surprised', 'Huh. Everybody takes the big one. You took the ugly one with the flat side.'], ['happy', 'That is the one that holds up the corner. My dad could see it straight away as well. Took me six years.']],
      ask: [['It looked like it wanted a job.', 50, 'happy', 'HA! Yes! That is it exactly! They all want a job! You are hired.'], ['I just liked it.', 40, 'surprised', 'That is the same thing. Do not tell the other masons.']] },
    { at: 6, name: 'The second one', lines: [['calm', 'When Dad got ill, Kai carried everything. Everybody saw that. He is very easy to see.'], ['sad', 'I was sixteen. I did the cooking, and the bills, and the little ones\' hair. And when somebody thanked us they thanked Kai. He always said "thank Nia". They thought that he was being modest.'], ['calm', 'I am not cross. I just talk loudly, so that I am in the room.']],
      ask: [['I see you, Nia.', 50, 'surprised', '...Say that again. Quietly. I want to hear if it works when it is quiet.'], ['Thank you, Nia.', 50, 'happy', 'Oh, that is not fair. I have dust in my eyes. I work with dust! It is always dust!']] },
    { at: 9, name: 'The gap in the wall', lines: [['calm', 'It is finished. Three hundred and twelve stones. Walk along it with me.'], ['surprised', 'There. You found it. Yes, there is a gap. No, I did not run out.'], ['calm', 'You leave a gap when you want a gate. I build walls so that things stay out. I have never in my life left one of these. It is about as wide as you are. I measured you when you were not looking.']],
      ask: [['[Walk through it and kiss her]', 50, 'happy', 'It fits! I mean, of course it fits. I am extremely good at this. Do it again.'], ['Then I will come through every day.', 50, 'happy', 'You had better. I am putting a bench on this side.']] }
  ],
  imani: [
    { at: 3, name: 'Eight chairs', lines: [['happy', 'Hold this end. The blackboard goes up today. Left. Your other left.'], ['calm', 'I had forty children in the city, and the bell rang every fifty minutes. I knew their marks. I did not know who was hungry.'], ['calm', 'Here I have eight chairs. Yesterday Silas brought his own, and it was nine. I cried in the coal cupboard. Happily. It is a good cupboard for it.']],
      ask: [['May I bring a tenth?', 50, 'happy', 'You may sit at the front. I shall pretend that it is because you are short-sighted.'], ['What do you teach them?', 40, 'happy', 'Reading, sums, and that they were never stupid. The third one takes the longest.']] },
    { at: 6, name: 'The little sister', lines: [['calm', 'Clara got the prizes. I got "Imani is lively". For eleven years. It is on every report.'], ['sad', 'When she left for one room and a bell on the door, our parents asked me to talk sense into her. So I came to see. I had a speech.'], ['surprised', 'And there she was with flour on her nose, laughing. I had not heard that for ten years. I threw the speech in the river. Then I thought: what is MY one room?']],
      ask: [['You found it.', 50, 'happy', 'I did. It has a leak, and a clock that ticks like a horse. I would not swap it for a palace.'], ['Lively is a compliment.', 50, 'surprised', '...Would you write that down? And sign it? I would like to post it to several people.']] },
    { at: 9, name: 'Homework', lines: [['calm', 'I set them an essay. "Something I am afraid to say out loud." Kai wrote about hens. It was very moving.'], ['surprised', 'And a teacher should not set what she would not do herself. So I did mine. Here. No, do not read it now! ...Yes. Now. Quickly.'], ['calm', 'It is one line. I know. I started it nine times. "I look up every time the door opens, and it is only good when it is you."']],
      ask: [['[Kiss her]', 50, 'happy', 'That is... I have no red pen for that. That was perfect. No corrections.'], ['Full marks.', 50, 'happy', 'You read it twice! I saw your eyes go back! Oh, I am going to be unbearable all week.']] }
  ],
  lavinia: [
    { at: 2, name: 'Duchess decides', lines: [['calm', 'Sit there. Do not look at her. She will come to you, or she will not, and then we shall know what sort of person you are.'], ['surprised', 'Good heavens. She is on your knee. She bit a bishop.'], ['calm', 'I wrote to my son about her every week for a year. One cannot simply write "I miss you". So I wrote that the cat was fat.']],
      ask: [['He knew.', 40, 'happy', 'Did he? He is a clever boy. He gets it from the cat.'], ['You could write it now.', 40, 'surprised', 'After all this time? ...Pass me that napkin. And your pen. "Dear Cassian. The cat is well. I missed you."']] },
    { at: 5, name: 'The other end of the table', lines: [['calm', 'We had a table for twelve. His father sat at one end, with a newspaper. I sat at the other. Cassian sat in the middle, with excellent manners.'], ['sad', 'I thought that quiet meant that everything was well. One can be so tidy that nobody finds out one is lonely.'], ['happy', 'Last night at the inn somebody threw a potato. At me! I threw it back. I am sixty-eight. I have never enjoyed a dinner more.']],
      ask: [['Who threw it?', 30, 'happy', 'My son, dear. My SON. I have kept the potato.'], ['There is always a chair for you.', 30, 'happy', 'I know. I have had it reupholstered. I hope that nobody minds.']] }
  ],
  idris: [
    { at: 3, name: 'Too much salt', lines: [['calm', 'Taste. Tell me the truth. On a ship they always say it is good, because I know where they sleep.'], ['surprised', 'Too much salt? You SAID it! Out loud! Twelve years, and nobody ever said it!'], ['happy', 'I have been making it wrong since a storm off the cape. I dropped the box in and thought: well, that is the recipe now.']],
      ask: [['Let us make it again.', 50, 'happy', 'Together? Take the knife. No, hold it like... you have done this before. I am in danger here.'], ['I still want a second bowl.', 40, 'happy', 'You are lying to a cook to be kind. I should be angry. I am getting you the big spoon.']] },
    { at: 6, name: 'The empty place', lines: [['calm', 'On a ship you set the table for everybody on board. And one more. For whoever is still out there.'], ['sad', 'My father sailed. I set that place for him every night until I was grown, and then I went to sea to look for him in every port. I found eleven good soups. I did not find him.'], ['calm', 'When I saw the light over the river I was so tired. And I thought: somebody down there has set one more place. I did not know who for.']],
      ask: [['For you.', 50, 'surprised', '...Do not say things like that when I am holding a hot pan. Say it again when I have put it down.'], ['We can set one for him here.', 50, 'sad', 'You would do that? ...The blue bowl. He would have liked the blue bowl.']] },
    { at: 9, name: 'The dish with no name', lines: [['happy', 'Close your eyes. Open your mouth. Trust me, I am a professional.'], ['calm', 'It has the smoke from the hill in it. And your field. And the honey from that girl who talks to her bees. I have made it eleven times this month. Noor asked what it is called, and I went red. I do not go red! I have a beard!'], ['calm', 'I have cooked for thousands of people. I never before cooked something just to see one face.']],
      ask: [['[Kiss him]', 50, 'happy', 'Mmh. ...Needs nothing. No salt. No, nothing at all. Perfect.'], ['What is it called?', 50, 'happy', '"Stay." That is all. It is a dish for two, it is called Stay, and it is not on any menu.']] }
  ],
  tobin: [
    { at: 3, name: 'Breathe out', lines: [['happy', 'You want to try? Really? Here, hold the pipe. Now breathe out. Slowly. As if you were telling it a secret.'], ['surprised', 'Look! LOOK! It is round! Well, it is a shape! Your first one!'], ['calm', 'You always keep the first one. That is the rule. Mine looks like a potato. Rowan carried it all the way here in his coat, when he left. I only found that out last week.']],
      ask: [['Then you keep mine.', 50, 'surprised', 'Your FIRST one? You cannot just... I am going to put it in the window. In the MIDDLE of the window.'], ['It looks like a turnip.', 40, 'happy', 'It does! It is the best glass turnip I have ever seen! It is the only one!']] },
    { at: 6, name: 'Every month', lines: [['calm', 'I wrote to him every month. A hundred and twenty letters. He answered four times. One of them said "Good."'], ['sad', 'I used to think that I talk so much because nobody was talking back. And then I thought: maybe he went away because I talk so much.'], ['surprised', 'I asked him. Yesterday. I just asked! And he put down the hammer and said, "I read them out loud. To the fire. It was the best part of the month."']],
      ask: [['I like how much you talk.', 50, 'surprised', 'You... nobody has ever... I have nothing to say. Oh no. This has never happened before.'], ['That is a very long speech for Rowan.', 50, 'happy', 'I KNOW! I counted! Sixteen words! I have written them all down!']] },
    { at: 9, name: 'Two in one', lines: [['calm', 'Do not laugh. I made something, and it went wrong, and I like it more than anything I ever got right.'], ['surprised', 'It was going to be two lamps. They touched in the fire. You cannot take them apart now, they would break. So it is one lamp, with two flames.'], ['calm', 'Rowan looked at it for a very long time, and he said, "Give it to them, then." I had not even told him about you. I had only told him for about six hours.']],
      ask: [['[Kiss him]', 50, 'happy', 'I did not drop it! Did you see? I did not drop it! ...Can we put the lamp down, and do that again?'], ['Let us light both.', 50, 'happy', 'One for you and one for me. Look. You cannot even tell which is which.']] }
  ]
});
Object.assign(SWEET, {
  nia: { dating: ['I told my sisters about you. All four wrote back. One of them only wrote "FINALLY".', 'Come here. You have hay on you. No, I am not taking it off. I just wanted you to come here.', 'Kai hugged me so hard that my back clicked. He says you are his favourite too.'], married: ['I straightened your fence. And your shed. And the hens are in a better order now.', 'I got up early to look at our wall. OUR wall. Then I looked at it again.', 'You talk in your sleep. I talk back. We agreed on a new gate.'], vow: 'Every stone stays because the others lean on it. So lean on me. I do not move.' },
  imani: { dating: ['The whole class sighed when you walked past. I gave them extra sums.', 'I wrote your name in the margin of my lesson plan. Then in the other margin.', 'Clara asked if I am eating well. I said I am eating lunch with YOU. She underlined it.'], married: ['Good morning! Today we learn how to stay in bed for five more minutes.', 'I rang the bell for breakfast. It was only for us. I still rang it.', 'You left a note on my pillow with a spelling mistake in it. I am never going to correct it.'], vow: 'I have taught people a great many things. You taught me to look up from the desk.' },
  idris: { dating: ['Open. Chew. Now say my name. I like how it sounds with garlic.', 'Noor has bet the whole harbour that I would fall in love. She is rich now.', 'I set the table for two and one more. It looked like a house.'], married: ['Breakfast is on the table. So is second breakfast. I was happy, and it got out of hand.', 'The floor does not move, and there is somebody warm next to me. I may never go to sea again.', 'I fed the hens soup. They have formed a queue.'], vow: 'All my life I set one more place at the table. I did not know that it was yours.' },
  tobin: { dating: ['I only dropped two things today! One of them was me!', 'Rowan said "Good". About US. He said it twice!', 'I made you a glass flower. It has a bubble in it, where I laughed.'], married: ['I woke up and the sun came through all the bottles on the sill, and right onto your nose. I did not move for an hour.', 'I made us two cups. They do not match. They like each other, though.', 'I told the whole forge about breakfast. Rowan said "hm". It was a jealous one.'], vow: 'You cannot hurry glass, and you cannot leave it. You just stay, and keep breathing. I would like to stay.' }
});
Object.assign(KNOWN, {
  bram: 'He is no longer ten past four about anything. He winds the school clock on Sundays, and Hazel holds the ladder.',
  nia: 'You know now who did the cooking, and the bills, and four small heads of hair. There is a gap in her wall exactly as wide as you are.',
  imani: 'Her reports said "lively" for eleven years. Yours is the only one that she has framed.',
  lavinia: '"The cat is fat" always meant "I miss you". She has kept the potato.',
  idris: 'He still sets one more place at every table. The blue bowl is for his father.',
  tobin: 'A hundred and twenty letters, all read out loud to the fire. His first glass, the one like a potato, stands on the anvil.'
});
Object.assign(AFTER, {
  bram: { from: 15, lines: ['The hall is lit and the clock is right. I hardly know what to complain about.', 'Hazel and I had tea. We argued about the sugar. It was wonderful.'] },
  nia: { from: 15, lines: ['I built the step in front of the hall. Everybody stands on it, and nobody notices it. That is how you know it is good.'] },
  imani: { from: 15, lines: ['I read the charter with my class. Silas wanted to sign it as well. So now it has a second page.'] },
  lavinia: { from: 21, lines: ['My son danced at the long table. He counts under his breath. So did his father.', 'I have sold the table for twelve. It was far too short.'] },
  idris: { from: 21, lines: ['Thirty people at one table, and nothing left over! I kissed the pot.', 'There was one empty chair at the supper. Somebody will come for it. Somebody always does.'] },
  tobin: { from: 21, lines: ['The hall has a pane from me in every window now. In the evening the whole square turns green and gold.', 'Rowan made the hooks and I made the glass. It says "Brothers" on the frame. Very small. HE put it there.'] }
});
// More that people say about those who came: { id: [parts done, words, and until when if it would sound odd later] }
const LATER = {
  hazel: [[2, 'The clockmaker is back. He is wearing the same coat. I have nothing to say about it. It is a terrible coat.', 15], [21, 'I wrote six new names in the book this year. I had to turn a page, and I sat there and looked at it.']],
  kai: [[5, 'My sister is HERE! Nia! She checked behind my ears! In front of a TREE!', 15], [8, 'I read a sign today. All by myself. It said "Wet paint". It was right!']],
  clara: [[8, 'My little sister has put a school in the old school. She did not even ask me if it was sensible. It is very sensible.']],
  silas: [[2, 'So Bram is back. Good. I had nobody left to lose at chess to.', 15], [8, 'I have homework. At my age! I am going to need a bigger hat.']],
  finn: [[2, 'The school clock is going again! I was never allowed to touch it! Bram let me hold the SPRING!', 15], [5, 'Nia says my workshop leans. I said it is resting. She laughed so hard that she fixed it.']],
  cassian: [[16, 'My mother has arrived. She has rearranged the inn. Jasper thanked her. I do not know what is happening.', 21], [16, 'The cat is not worse. The cat is magnificent. I take back forty-three weeks.']],
  jasper: [[16, 'Cassian\'s mother sent my toast back. Nobody ever sends it back! She cares! I burned her another one!']],
  noor: [[18, 'Idris followed the light, and never thought that I might be under it. Six years! I hit him with a tea towel, and then I cried on his apron.']],
  rowan: [[19, 'My brother is here. He talks. All day. ...Leave the door open. I like to hear it.']],
  agnes: [[19, 'Two brothers at the forge now, and only one of them says thank you out loud. The other one mended my oven.']],
  gus: [[16, 'Nine trunks and a cat in a basket. Marjorie took one look at the cat. They have an understanding now. I do not want to know the terms.']]
};

// ---- Hazel. There are no hints in the menus: it begins once the lantern burns, she has told her two stories and Bram has told both of his.
// The third scene is there after 5 PM for somebody who has a starstone with them. It is taken, and from then on she can be courted like the others.
SCENES.hazel.push(
  { at: 5, secret: 1, after: 1020, takes: 'starstone', name: 'A star, as promised', lines: [['calm', 'The board is done for today. If somebody has lost a goat, it can wait until morning. What have you got there?'], ['surprised', 'That is... You went all the way down for that? Nobody goes all the way down. I was promised one of these once, you know. I was thirty, and I believed it.'], ['calm', 'He is a dear friend, and we were hopeless. I have not been cross about it for years. I only thought that I had missed my turn.'], ['calm', 'Everybody asks the elder something. Where the key is, what the date was, who is right. Do you know, you are the first one in a very long time who has just stood here?']],
    ask: [['I came to see Hazel. Not the elder.', 50, 'surprised', '...Oh. Then I had better find out if she is in. Give me your arm. We will go once round the fountain, slowly, and let them talk.'], ['How are you, Hazel?', 50, 'happy', 'How am I. How AM I. Sit down. That is going to take the whole evening, and I should like it to.']] },
  { at: 7, secret: 1, name: 'The page I skipped', lines: [['calm', 'I have written down every wedding and every baby in this valley for thirty years. In my best ink. I was looking for something today, and I found that I had left a page out.'], ['calm', 'It was mine. I had written "Hazel, elder", and then nothing. As if it had been finished.'], ['surprised', 'So I picked up the pen, and do you know what came out? "Laughed so much on Tuesday that the tea went cold." That is not a record of anything! It is in the BOOK now!']],
    ask: [['What shall we put for today?', 50, 'happy', '"Good company. Sunset adequate." No. Cross that out. "Sunset lovely. Did not look at it much."'], ['It belongs there.', 50, 'surprised', 'You think so? ...Then I shall need a thicker book.']] },
  { at: 9, secret: 1, name: 'Forty steps round the fountain', lines: [['calm', 'I am going to say this once, and I have practised it on the board, so please do not interrupt.'], ['calm', 'I am not young. I am set in my ways, I correct people\'s letters, and I have been on my own so long that I talk to the kettle. You should know what you are getting.'], ['happy', 'But I wake up now and the first thing I think is not "what has to be done". It is "I wonder if they have had breakfast". And I have not felt like that since before the clock stopped.']],
    ask: [['[Take her hand and dance]', 50, 'happy', 'Here? There is no music! ...There is now. Jasper is hiding behind that hedge with a fiddle, the wretched boy. Oh, never mind him. Left foot first.'], ['[Kiss her]', 50, 'surprised', 'In front of the notice board! ...Well. It is where one puts important news.']] }
);
SWEET.hazel = { dating: ['The whole village knows. I wrote it on the board myself, to save time.', 'Silas asked if your intentions are honourable. I said I hope not entirely.', 'I bought a new shawl. It is the same colour as all the others. But I bought it for a reason.'], married: ['I said good morning to the kettle, and somebody answered. I nearly dropped the kettle.', 'I corrected your shopping list. It said "turnips" four times. I left the heart at the bottom.', 'Your grandmother would say that she saw it coming. She would be insufferable about it. I do miss her.'], vow: 'I have written everybody else\'s happy day into that book for thirty years. Move over, please. This one is mine.' };

// ---- a home with more than two in it (openHearth in src/systems/romance.js): what the newest one says at the wedding ----
const HEARTH = {
  mira: 'There is room for more than one flower in a bed. Any gardener will tell you that!', theo: 'I asked everybody at your table first. They passed me the bread. So.', finn: 'I am building a longer bench! I ALREADY BUILT IT!', clara: 'I made a list of questions, and everybody answered every one of them honestly. That is rarer than love.', luna: 'I looked it up. A constellation is just stars that agreed to be drawn together.', jasper: 'A song with one voice is nice. Have you ever heard one with harmonies?',
  cassian: 'I have always wanted a table where somebody else was already sitting.', vesper: 'I do not share a stage, darling. A home, it turns out, is a different thing.', kai: 'More people to carry home! I have two arms! I have a BACK!', poppy: 'Nobody ever asked a hive why there are so many of them!', noor: 'Many cups, one pot. I have been saying it for years.', ash: 'One lamp lights another, and it is not any dimmer for it.',
  nia: 'A wall with two stones is not a wall. I like these people. I leaned on all of them, and nobody moved.', imani: 'We all put our hands up, and then we all said yes. Best class I ever had.', idris: 'You know that I cannot cook for two. I have never once managed it.', tobin: 'More people to show things to! Every single morning!', hazel: 'I shall need more lines on the page. How very nice.'
};
for (const id in VILLAGERS) { VILLAGERS[id].id = id; VILLAGERS[id].spots.fest = FEST_SPOTS[id]; }
