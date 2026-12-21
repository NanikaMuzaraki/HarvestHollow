// Everything the player can put down. A new processing machine only needs an entry here, an item, a recipe or shop entry, and a sprite.
const MACHINES = {
  sprinkler: { name: 'Basic Sprinkler', solid: true, water: [[0, -1], [1, 0], [0, 1], [-1, 0]] },
  chest: { name: 'Storage Chest', solid: true, slots: 24 },
  jar: { name: 'Preserves Jar', solid: true, minutes: 360, make: id => ITEMS[id].kind === 'crop' ? id + '_jar' : null }
};
const RECIPES = [
  { id: 'chest', cost: { wood: 20 } },
  { id: 'jar', cost: { wood: 30, stone: 15 }, needEarned: 1000 }
];
const COOP_COST = { coins: 600, wood: 40 }, HEN_COST = 250, MAX_HENS = 4, BRIDGE_COST = { coins: 1000, wood: 60 }, TROUGH = 20;
const SHOP_SUPPLIES = [{ id: 'sprinkler', price: 220 }, { id: 'hay', price: 12 }];
