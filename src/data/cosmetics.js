// What a farmer can wear. Only looks: nothing here changes how the game plays. How each thing is drawn is in src/art/people.js.
// price: coins, paid once per farmer. No price means free. The first entry of a part is what is used when something unknown turns up.
const WEAR = {
  hat: { name: 'Hat', items: { straw: { name: 'Straw hat' }, none: { name: 'No hat' }, cap: { name: 'Cap', price: 100 }, beanie: { name: 'Bobble hat', price: 150 }, bow: { name: 'Bow', price: 150 }, flowers: { name: 'Flower crown', price: 250 }, cat: { name: 'Cat ears', price: 400 }, frog: { name: 'Frog hat', price: 500 }, wizard: { name: 'Wizard hat', price: 800 }, crown: { name: 'Golden crown', price: 5000 }, petals: { name: 'Blossom wreath', price: 2500, prize: 'blossom' }, sailor: { name: 'Sailor cap', price: 2500, prize: 'fishfry' }, leaves: { name: 'Leaf crown', price: 2500, prize: 'harvest' }, snowcap: { name: 'Lantern hat', price: 2500, prize: 'lantern' } } },
  extra: { name: 'Extra', items: { none: { name: 'Nothing extra' }, freckles: { name: 'Freckles' }, beard: { name: 'Beard' }, glasses: { name: 'Glasses', price: 100 }, scarf: { name: 'Scarf', price: 200 }, pack: { name: 'Backpack', price: 300 } } },
  style: { name: 'Hair', items: { short: { name: 'Short hair' }, long: { name: 'Long hair' }, tails: { name: 'Pigtails' }, curly: { name: 'Curly hair' }, wavy: { name: 'Wavy hair' }, bun: { name: 'Bun' }, ponytail: { name: 'Ponytail' }, messy: { name: 'Messy hair' }, crop: { name: 'Cropped hair' }, coils: { name: 'Coils' } } },
  hair: { name: 'Hair colour', swatch: 1, items: { brown: { name: 'Brown' }, black: { name: 'Black' }, blond: { name: 'Blond' }, auburn: { name: 'Auburn' }, grey: { name: 'Grey' }, pink: { name: 'Pink' }, blue: { name: 'Blue' }, mint: { name: 'Mint' }, white: { name: 'White' }, lilac: { name: 'Lilac' }, honey: { name: 'Honey' }, wine: { name: 'Wine red' } } },
  eyes: { name: 'Eyes', swatch: 1, items: { brown: { name: 'Brown' }, green: { name: 'Green' }, blue: { name: 'Blue' }, grey: { name: 'Grey' }, violet: { name: 'Violet' }, amber: { name: 'Amber' }, teal: { name: 'Teal' }, rose: { name: 'Rose' }, ice: { name: 'Ice blue' } } },
  face: { name: 'Face', words: 1, items: { firm: { name: 'Strong' }, soft: { name: 'Soft' } } },      // only in the portrait
  skin: { name: 'Skin', swatch: 1, items: { peach: { name: 'Peach' }, deep: { name: 'Deep' }, fair: { name: 'Fair' }, tan: { name: 'Tan' }, dark: { name: 'Dark' }, warm: { name: 'Warm' } } },
  shirt: { name: 'Shirt', swatch: 1, items: { red: { name: 'Red' }, straw: { name: 'Yellow' }, teal: { name: 'Teal' }, purple: { name: 'Purple' }, green: { name: 'Green' }, orange: { name: 'Orange' }, blossom: { name: 'Pink' }, white: { name: 'White' } } },
  pants: { name: 'Overalls', swatch: 1, items: { denim: { name: 'Denim' }, green: { name: 'Green' }, plum: { name: 'Plum' }, brown: { name: 'Brown' }, red: { name: 'Red' }, black: { name: 'Black' }, rose: { name: 'Rose' }, cream: { name: 'Cream' } } },
  tint: { name: 'Hat and scarf colour', swatch: 1, items: { red: { name: 'Red' }, teal: { name: 'Teal' }, orange: { name: 'Orange' }, purple: { name: 'Purple' }, green: { name: 'Green' }, straw: { name: 'Yellow' }, blossom: { name: 'Pink' }, white: { name: 'White' } } }
};
// What the first, second, third and fourth farmer on a farm arrive in
const FIRST_WEAR = [
  { hat: 'straw', extra: 'none', style: 'short', hair: 'brown', eyes: 'brown', face: 'firm', skin: 'peach', shirt: 'red', pants: 'denim', tint: 'red' },
  { hat: 'straw', extra: 'none', style: 'short', hair: 'black', eyes: 'brown', face: 'firm', skin: 'deep', shirt: 'straw', pants: 'green', tint: 'teal' },
  { hat: 'straw', extra: 'none', style: 'short', hair: 'blond', eyes: 'brown', face: 'firm', skin: 'fair', shirt: 'teal', pants: 'plum', tint: 'orange' },
  { hat: 'straw', extra: 'none', style: 'short', hair: 'auburn', eyes: 'brown', face: 'firm', skin: 'tan', shirt: 'purple', pants: 'brown', tint: 'purple' }
];
const wearItem = (part, id) => Object.hasOwn(WEAR, part) && typeof id === 'string' && Object.hasOwn(WEAR[part].items, id) ? WEAR[part].items[id] : null;
const cleanOwned = l => Array.isArray(l) ? [...new Set(l)].filter(q => { const [part, id, more] = String(q).split('.'), it = wearItem(part, id); return it && it.price && !more; }) : [];
// Always a complete, known outfit. With "owned", things that were never paid for are swapped for the usual ones
function cleanWear(w, look = 0, owned = null) {
  const o = {}, base = FIRST_WEAR[look & 3];
  for (const part in WEAR) { const id = w && w[part], it = wearItem(part, id); o[part] = it && !(it.price && owned && !owned.includes(part + '.' + id)) ? id : base[part]; }
  if (!wearItem('face', w && w.face)) o.face = o.style === 'long' || o.style === 'tails' ? 'soft' : 'firm';      // outfits from before there was a choice
  return o;
}
const ownsWear = (f, part, id) => !wearItem(part, id).price || (f.owned || []).includes(part + '.' + id);
