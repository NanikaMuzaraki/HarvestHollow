// Saves the portrait the game draws for everybody who has no picture yet, as a guide for making one:
// art/drawn-portraits/<name>.png (waist up, in its frame) and art/drawn-portraits/<name>-faces.png (the four moods side by side).
//   node tools/drawn-portraits.mjs
import { launch } from './shot.mjs'; import { pathToFileURL, fileURLToPath } from 'node:url'; import { mkdirSync, writeFileSync, readdirSync, unlinkSync } from 'node:fs'; import { join } from 'node:path';
const root = fileURLToPath(new URL('..', import.meta.url)), out = join(root, 'art/drawn-portraits'); mkdirSync(out, { recursive: true });
for (const f of readdirSync(out)) if (f.endsWith('.png')) unlinkSync(join(out, f));
const b = await launch();
try {
  const p = await b.page(pathToFileURL(join(root, 'index.html')).href);
  const list = await p.eval(`Object.keys(BUST).filter(id => !PORTRAIT_FILES[id]).map(id => [id, BUST[id].name])`);
  for (const [id, name] of list) {
    const pics = await p.eval(`await (async () => {
      const load = u => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = u; });
      const fig = await load(figureURL('${id}', 'calm'));
      const faces = await Promise.all(MOODS.map(m => load(portraitURL('${id}', m))));
      const c = document.createElement('canvas'), w = faces[0].width, h = faces[0].height; c.width = w * 4 + 30; c.height = h; const g = c.getContext('2d');
      g.fillStyle = '#2a2230'; g.fillRect(0, 0, c.width, c.height); faces.forEach((f, i) => g.drawImage(f, i * (w + 10), 0));
      return [fig.src, c.toDataURL('image/png')];
    })()`);
    const save = (f, u) => writeFileSync(join(out, f), Buffer.from(u.split(',')[1], 'base64'));
    save(`${id}.png`, pics[0]); save(`${id}-faces.png`, pics[1]);
    console.log(`  ${name} (${id})`);
  }
  console.log(`${list.length} people in art/drawn-portraits`);
} finally { b.close(); }
