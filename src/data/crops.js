// days: watered days until ripe. again: days until the next harvest of a crop that keeps giving. sell: normal quality.
const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
const DAYS_IN_SEASON = 28;
const CROPS = {
  turnip:      { name: 'Turnip',      season: 0, days: 4,  seed: 20,  sell: 38,  energy: 8,  jar: 'Pickled Turnip' },
  potato:      { name: 'Potato',      season: 0, days: 6,  seed: 40,  sell: 78,  energy: 10, jar: 'Pickled Potato' },
  cauliflower: { name: 'Cauliflower', season: 0, days: 9,  seed: 70,  sell: 165, energy: 16, jar: 'Pickled Cauliflower' },
  tomato:      { name: 'Tomato',      season: 1, days: 8,  seed: 55,  sell: 52,  energy: 9,  jar: 'Tomato Relish', again: 4 },
  corn:        { name: 'Corn',        season: 1, days: 10, seed: 110, sell: 74,  energy: 12, jar: 'Corn Relish', again: 4 },
  pumpkin:     { name: 'Pumpkin',     season: 2, days: 13, seed: 95,  sell: 290, energy: 20, jar: 'Pumpkin Butter' },
  cranberry:   { name: 'Cranberry',   season: 2, days: 7,  seed: 130, sell: 58,  energy: 6,  jar: 'Cranberry Jam', again: 5, yield: 2 },
  winterroot:  { name: 'Winter Root', season: 3, days: 8,  seed: 35,  sell: 88,  energy: 12, jar: 'Pickled Winter Root' },
  radish:      { name: 'Radish',      season: 0, days: 5,  seed: 30,  sell: 62,  energy: 9,  jar: 'Pickled Radish' },
  strawberry:  { name: 'Strawberry',  season: 0, days: 8,  seed: 100, sell: 72,  energy: 10, jar: 'Strawberry Jam', again: 4 },
  wheat:       { name: 'Wheat',       season: 1, days: 4,  seed: 10,  sell: 24,  energy: 3,  jar: 'Malt Syrup' },
  melon:       { name: 'Melon',       season: 1, days: 12, seed: 80,  sell: 250, energy: 22, jar: 'Melon Jam' },
  eggplant:    { name: 'Eggplant',    season: 2, days: 6,  seed: 30,  sell: 56,  energy: 9,  jar: 'Pickled Eggplant', again: 5 },
  yam:         { name: 'Yam',         season: 2, days: 9,  seed: 60,  sell: 150, energy: 14, jar: 'Candied Yam' },
  frostberry:  { name: 'Frostberry',  season: 3, days: 9,  seed: 80,  sell: 44,  energy: 7,  jar: 'Frostberry Jam', again: 4, yield: 2 },
  cabbage:     { name: 'Snow Cabbage', season: 3, days: 11, seed: 70, sell: 190, energy: 16, jar: 'Sauerkraut' }
};
const QUALITY = [{ name: '', mult: 1 }, { name: 'Silver', mult: 1.25 }, { name: 'Gold', mult: 1.5 }, { name: 'Iridium', mult: 2 }];
