// Everything the player can put down. A new processing machine only needs an entry here, an item, a recipe or shop entry, and a sprite.
const MACHINES = {
  sprinkler: { name: 'Basic Sprinkler', solid: true, water: [[0, -1], [1, 0], [0, 1], [-1, 0]] },
  chest: { name: 'Storage Chest', solid: true, slots: 24 },
  jar: { name: 'Preserves Jar', solid: true, minutes: 360, takes: 'crops', make: id => ITEMS[id].kind === 'crop' ? id + '_jar' : null },
  press: { name: 'Cheese Press', solid: true, minutes: 300, takes: 'milk', make: id => id === 'milk' ? 'cheese' : null }
};
const RECIPES = [
  { id: 'chest', cost: { wood: 20 } },
  { id: 'jar', cost: { wood: 30, stone: 15 }, needEarned: 1000 },
  { id: 'press', cost: { wood: 45, stone: 25 }, needEarned: 2500 }
];
const COOP_COST = { coins: 600, wood: 40 }, HEN_COST = 250, MAX_HENS = 4, BRIDGE_COST = { coins: 1000, wood: 60 }, TROUGH = 20;
const BARN_COST = { coins: 1500, wood: 80, stone: 40 }, COW_COST = 800, MAX_COWS = 4;
// Equipment for the coop and the barn. Both work with storage chests standing just outside the building's gate
const UPGRADES = {
  feeder: { name: 'Auto Feeder', cost: { coins: 700, stone: 30 }, desc: 'Every night it tops up the trough with hay from the chests outside the gate.' },
  collector: { name: 'Auto Collector', cost: { coins: 1000, wood: 40 }, desc: 'Eggs and milk go straight into the chests outside the gate.' }
};
const SHOP_SUPPLIES = [{ id: 'sprinkler', price: 220 }, { id: 'hay', price: 12 }];
