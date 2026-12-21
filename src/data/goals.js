// The first-days guide. The first unfinished one is shown; anything already done is ticked off by itself.
const GOALS = [
  { id: 'till', text: 'Till 5 patches of grass', hint: 'Hold the hoe (1) and click the grass beside you', max: 5, now: s => s.stats.tilled, reward: 0 },
  { id: 'plant', text: 'Plant 5 seeds', hint: 'Choose the turnip seeds (5) and click tilled soil', max: 5, now: s => s.stats.planted, reward: 0 },
  { id: 'water', text: 'Water 5 patches', hint: 'Hold the watering can (2). Fill it at the pond', max: 5, now: s => s.stats.watered, reward: 0 },
  { id: 'sleep', text: 'Go to bed', hint: 'Press E at the farmhouse door', max: 1, now: s => s.stats.nights, reward: 50 },
  { id: 'harvest', text: 'Harvest a crop', hint: 'Water every day. Pick ripe crops with E or a click', max: 1, now: s => s.stats.harvested, reward: 50 },
  { id: 'ship', text: 'Sell something', hint: 'Put it in the shipping bin beside the house', max: 1, now: s => s.stats.shipped, reward: 50 },
  { id: 'sprinkler', text: 'Set up a sprinkler', hint: "Buy one at Elara's stall, 8 AM to 6 PM", max: 1, now: s => s.stats.sprinklers, reward: 100 },
  { id: 'coop', text: 'Rebuild the old coop', hint: 'Look at the ruin behind the fence. Trees give wood', max: 1, now: s => s.coop.built ? 1 : 0, reward: 0 },
  { id: 'egg', text: 'Collect an egg', hint: 'Buy a hen from Elara and keep hay in the trough', max: 1, now: s => s.stats.eggs, reward: 100 },
  { id: 'jar', text: 'Make some preserves', hint: 'Build a preserves jar under Crafting (C)', max: 1, now: s => s.stats.made, reward: 150 },
  { id: 'link', text: 'Let a jar work from a chest', hint: 'Put a chest right beside a jar and fill it with crops', max: 1, now: s => s.stats.autoMade, reward: 200 },
  { id: 'bridge', text: 'Repair the bridge', hint: 'The south field is waiting across the stream', max: 1, now: s => s.bridge ? 1 : 0, reward: 0 }
];
