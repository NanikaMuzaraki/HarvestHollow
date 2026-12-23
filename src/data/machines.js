// Everything the player can put down. A new processing machine only needs an entry here, an item, a recipe or shop entry, and a sprite.
// water: tiles it waters every morning. reach: tiles it works on. power: how many machines a power source can run. needs: 'power' if it only runs with power.
// lv: what one upgrade (a level) costs and does
const ring = r => { const o = []; for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x || y) o.push([x, y]); return o; };
const MACHINES = {
  sprinkler: { name: 'Basic Sprinkler', solid: true, water: [[0, -1], [1, 0], [0, 1], [-1, 0]] },
  sprinkler2: { name: 'Quality Sprinkler', solid: true, water: ring(1) },
  sprinkler3: { name: 'Advanced Sprinkler', solid: true, water: ring(2) },
  tower: { name: 'Irrigation Tower', solid: true, water: ring(3), needs: 'power' },
  chest: { name: 'Storage Chest', solid: true, slots: 24 },
  jar: { name: 'Preserves Jar', solid: true, minutes: 360, takes: 'crops', make: id => ITEMS[id].kind === 'crop' ? id + '_jar' : null, lv: { cost: { coins: 800, stone: 20 }, text: 'Works 40% faster.' } },
  press: { name: 'Cheese Press', solid: true, minutes: 300, takes: 'milk', make: id => id === 'milk' ? 'cheese' : id === 'goat_milk' ? 'goat_cheese' : null, lv: { cost: { coins: 1000, stone: 25 }, text: 'Works 40% faster.' } },
  belt: { name: 'Conveyor Belt', solid: false },
  harvester: { name: 'Auto Harvester', solid: true, slots: 6, needs: 'power', reach: lv => ring(2 + lv), lv: { cost: { coins: 2000, stone: 40 }, text: 'Reaches one tile further: 7 by 7.' } },
  planter: { name: 'Auto Planter', solid: true, slots: 4, needs: 'power', reach: lv => ring(2), lv: { cost: { coins: 1500, wood: 40 }, text: 'Also tills the grass in its reach before it plants.' } },
  windmill: { name: 'Windmill', solid: true, power: 3, reach: () => ring(4) },
  waterwheel: { name: 'Waterwheel', solid: true, power: 6, reach: () => ring(4), wet: true },
  solar: { name: 'Solar Panel', solid: true, power: 2, reach: () => ring(3), sunny: true }
};
// needEarned: coins sold before it can be built. needEng: engineering level
const RECIPES = [
  { id: 'chest', cost: { wood: 20 } },
  { id: 'jar', cost: { wood: 30, stone: 15 }, needEarned: 1000 },
  { id: 'press', cost: { wood: 45, stone: 25 }, needEarned: 2500 },
  { id: 'belt', n: 5, cost: { wood: 5, stone: 5 }, needEng: 1 },
  { id: 'sprinkler2', cost: { stone: 25, coins: 400 }, needEng: 2 },
  { id: 'windmill', cost: { wood: 60, stone: 20 }, needEng: 3 },
  { id: 'harvester', cost: { wood: 40, stone: 60, coins: 2000 }, needEng: 4 },
  { id: 'sprinkler3', cost: { stone: 50, wood: 20, coins: 900 }, needEng: 5 },
  { id: 'planter', cost: { wood: 60, stone: 40, coins: 1500 }, needEng: 5 },
  { id: 'waterwheel', cost: { wood: 90, stone: 30 }, needEng: 6 },
  { id: 'solar', cost: { stone: 40, coins: 1500 }, needEng: 6 },
  { id: 'tower', cost: { stone: 80, coins: 3000 }, needEng: 7 }
];
const COOP_COST = { coins: 600, wood: 40 }, HEN_COST = 250, MAX_HENS = 4, BRIDGE_COST = { coins: 1000, wood: 60 }, TROUGH = 20;
const BARN_COST = { coins: 1500, wood: 80, stone: 40 }, COW_COST = 800, MAX_COWS = 6;
// Who can live in the barn, and what they give. every: how many days between two times
const BARN_KINDS = {
  cow: { name: 'Cow', price: COW_COST, item: 'milk', every: 1, gives: 'Milk every morning', colour: '#87553a', names: ['Daisy', 'Buttercup', 'Clover', 'Bramble', 'Hazelnut', 'Maple', 'Peony', 'Rosie'] },
  goat: { name: 'Goat', price: 650, item: 'goat_milk', every: 1, gives: 'Goat milk every morning', colour: '#4c6a8f', names: ['Thistle', 'Nettle', 'Pickle', 'Juno', 'Sorrel', 'Bandit', 'Fennel', 'Olive'] },
  sheep: { name: 'Sheep', price: 950, item: 'wool', every: 2, gives: 'Wool every second day', colour: '#985a9f', names: ['Woolly', 'Nimbus', 'Dumpling', 'Pudding', 'Barley', 'Mitten', 'Cotton', 'Truffle'] }
};
const barnKind = c => BARN_KINDS[c && c.kind] || BARN_KINDS.cow;
// Equipment for the coop and the barn. Both work with storage chests standing just outside the building's gate
const UPGRADES = {
  feeder: { name: 'Auto Feeder', cost: { coins: 700, stone: 30 }, desc: 'Every night it tops up the trough with hay from the chests outside the gate.' },
  collector: { name: 'Auto Collector', cost: { coins: 1000, wood: 40 }, desc: 'Eggs, milk and wool go straight into the chests outside the gate.' }
};
const SHOP_SUPPLIES = [{ id: 'sprinkler', price: 220 }, { id: 'hay', price: 12 }];
// Engineering: experience from building machines and from what they do. Each level makes machines 3% faster; some recipes wait for a level
const engLevel = (s = S) => Math.min(10, Math.floor(Math.sqrt((s.eng || 0) / 10)));
const engXp = l => 10 * l * l;
const ENG_PERKS = { 1: 'Conveyor belts', 2: 'Quality sprinklers', 3: 'Windmills', 4: 'Auto harvesters', 5: 'Advanced sprinklers and auto planters', 6: 'Waterwheels and solar panels', 7: 'Irrigation towers', 8: 'Every power source runs one more machine' };
