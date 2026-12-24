// More everyday talk for each villager: [line for strangers, line for friends]. Added to the end of their own lines in src/data/folk.js and the rest.
// Cassian, Lavinia and Ash talk formally on purpose (no "don't" or "it's"), everybody else talks like people.
// Nobody here mentions somebody who might not have arrived yet.
const BANTER = {
  hazel: ['I\'ve run that board for thirty years. Half the notes on it are mine. I just like getting replies.', 'Silas says I\'m bossy. I\'ve pinned it on the board, under "Complaints, ignored".'],
  rowan: ['Hm. ...That was a friendly one. You\'ll learn the others.', 'Finn asked me to smile for a drawing once. I did. He hasn\'t asked again.'],
  mira: ['I talk to my plants every morning. The ferns are good listeners. The cactus interrupts.', 'Finn bought me a sunflower once. From my own shop. With my own discount. It was very sweet.'],
  theo: ['I caught a boot yesterday. Same boot as last week. I think it\'s following me.', 'Mum thinks I don\'t eat enough. I think the fish don\'t bite enough. We\'re both right.'],
  finn: ['Measure twice, cut once! I measured three times and cut twice. It\'s a shelf now. It was meant to be a door.', 'Clara says I\'ve broken every bone in my left arm. Not true! I\'m saving the little ones.'],
  clara: ['If you feel dizzy, sit down. If Finn feels dizzy, I sit him down and hide the ladder.', 'Finn asked if he needed a cast. I said no. He looked so sad that I gave him a plaster with a duck on it.'],
  luna: ['I sorted the books by colour once. Nobody could find anything. It was the most beautiful week of my life.', 'Kai asked for a book with no words in it. I gave him a map. That was three days ago.'],
  jasper: ['Today\'s soup is "surprise". The surprise is that I don\'t know either.', 'Vesper says I sing like a kettle. I said thank you. It\'s the name of the inn.'],
  agnes: ['Free samples are on the tray. If you\'re Theo, they\'re not.', 'Jasper asked me how to make bread that doesn\'t burn. I said, "Leave the room."'],
  silas: ['I once sailed right round a storm. Hazel still says I went the long way.', 'I taught the admiral to march. He taught me to run. We\'re square.'],
  cassian: ['I have paced the village at four hundred and twelve steps across. Finn makes it "about one good run".', 'Mother writes to ask when I am coming home. I have told her the paperwork is extensive. It is one page.'],
  vesper: ['Applause is optional, darling. Flowers are compulsory.', 'Jasper wrote a song about me. He rhymed "Vesper" with "whisper". Nearly. I let him have it.'],
  kai: ['I ran up the north trail twice this morning. The second time was because I forgot why I went up.', 'I\'m not scared of hens. I just don\'t turn my back on them. They know what they did.'],
  poppy: ['Three stings today! That\'s a new low! I mean high! Oh, I never know which one is good!', 'Gerald went missing yesterday. Then I found him. Then I found out it was a different Gerald. It\'s fine, they\'re all Gerald.'],
  noor: ['A man once paid me for tea with a goat. I gave him change. Two chickens.', 'This blend is for nerves, this one is for sleep, and this one is for when Kai comes by. That one\'s for me.'],
  ash: ['People ask if I am afraid of the dark. I am not. The dark is afraid of the matches.', 'Poppy asked me to light a candle for her bees. I did. They were unimpressed. Bees have very high standards.'],
  gus: ['Marjorie delivered a letter herself once. To the pond. It\'s still there. So is she, most afternoons.', 'Thirty-one years and I\'ve only lost one parcel. It was a cake. It wasn\'t lost, exactly.'],
  bram: ['People ask me the time, I tell them, and then they check their own watch. As if I might be guessing.', 'Silas and I play chess on Thursdays. He cheats. I let him. It takes less time than winning.'],
  nia: ['My brother writes home that he eats vegetables. I\'ve watched him. A potato stops being a vegetable once it\'s chips.', 'Finn tried to help me lift a stone. Now we\'re both holding it, and only one of us is talking.'],
  imani: ['Quick quiz: how many seeds are in a pumpkin? Wrong. The answer is "go and count them, and bring me the pie".', 'I gave the class a spelling test. Finn spelled "carpenter" four different ways, and every one of them was confident.'],
  lavinia: ['Duchess does not chase mice. She waits for them to apologise.', 'I offered to help the innkeeper with his accounts. He has been hiding behind the bar for two days. I find that very promising.'],
  idris: ['On the ship the captain asked for less salt. So I gave him less salt. Then I gave him the rest at dinner.', 'Kai eats like the plate owes him money. I love cooking for that man.'],
  tobin: ['I\'m not clumsy! The floor keeps moving. It\'s probably the floor\'s fault.', 'Rowan said my newest bowl was "fine". FINE! I\'ve written it down. With the date.']
};
for (const [id, [first, friend]] of Object.entries(BANTER)) if (VILLAGERS[id]) { VILLAGERS[id].lines[0].push(first); VILLAGERS[id].lines[1].push(friend); }
