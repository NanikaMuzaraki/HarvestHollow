"""Turns the portrait pictures in art/portraits-in/<name>/ into the small files the game loads.

    python tools/portraits.py            turned into pixel art like the rest of the game (the chosen look)
    python tools/portraits.py --smooth   smooth pictures, as Gemini painted them

Each person's folder may hold calm, happy, sad and surprised pictures and a page picture, named like that (any of .png .jpg .jpeg .webp).
Pictures still carrying Gemini's names are sorted by Gemini's name code: the set of four that share one code are the faces, in Gemini's order (the one
without a number is calm, then (1) happy, (2) sad, (3) surprised); a picture on its own, with a code of its own, is the page picture.
Each face is cut to the shape of the portrait frame (6 wide by 7 tall, a little room above the head) and saved as art/portraits/<name>-<mood>.webp,
twice the frame's size so it stays sharp on fine screens. The page picture is cut to 3 wide by 4 tall and saved as <name>-page.webp. It then writes src/data/portrait-files.js, the list of who has which picture:
anybody not on it keeps the portrait the game draws.
A picture named moods (moods.png ...) is a 2 x 2 sheet of the four faces, as Dreamina likes to make them: top left calm, top right happy,
bottom left sad, bottom right surprised. It is cut into four; a separate calm.png or happy.png ... wins over its corner of the sheet. Needs Pillow (python -m pip install pillow).
"""
import re, sys
from pathlib import Path
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
SRC, OUT, LIST = ROOT / 'art/portraits-in', ROOT / 'art/portraits', ROOT / 'src/data/portrait-files.js'
MOODS = ['calm', 'happy', 'sad', 'surprised']
W, H = 624, 728                      # the frame's picture is 312 x 364 on the page
PAGE = 624, 832                      # the villager page shows 312 x 416
TOP = .2                             # of the height cut away, this much comes off the top (the rest off the bottom), so the head keeps some room
PICS = {'.png', '.jpg', '.jpeg', '.webp'}
PIXEL = '--smooth' not in sys.argv
GRID = 4                             # pixel art: one art pixel is 4 x 4 of the big picture, so a face is 156 x 182 art pixels, like the drawn portraits
COLOURS = 64                         # and every picture of one person shares one small palette, so the colours do not jump when the mood changes

def moods_of(folder):
    files = sorted(p for p in folder.iterdir() if p.suffix.lower() in PICS)
    named = {p.stem.lower(): p for p in files if p.stem.lower() in MOODS + ['page']}
    sheet = next((p for p in files if p.stem.lower() == 'moods'), None)
    if sheet: named = {**{m: (sheet, i) for i, m in enumerate(MOODS)}, **named}
    if named: return named
    # Gemini's own names: "X.jpeg", "X (1).jpeg", "X (2).jpeg" ... share the code X
    num = lambda p: int(m.group(1)) if (m := re.search(r'\((\d+)\)$', p.stem)) else 0
    groups = {}
    for p in files: groups.setdefault(re.sub(r' \(\d+\)$', '', p.stem), []).append(p)
    got = {}
    for g in groups.values():
        g.sort(key=num)
        if len(g) >= 4: got.update({MOODS[i]: p for i, p in enumerate(g[:4])})
        elif len(g) == 1: got['page'] = g[0]
    return got

def fit(p, W=W, H=H):
    if isinstance(p, tuple):                             # one corner of a mood sheet, less a thin edge where the pictures meet
        sheet, i = p; im = Image.open(sheet).convert('RGB'); w, h = im.size[0] // 2, im.size[1] // 2; e = round(min(w, h) * .015)
        x, y = (i % 2) * w, (i // 2) * h; im = im.crop((x + e, y + e, x + w - e, y + h - e))
    else: im = Image.open(p).convert('RGB')
    w, h = im.size; k = W / H
    if w / h > k: cw = round(h * k); box = ((w - cw) // 2, 0, (w - cw) // 2 + cw, h)
    else: ch = round(w / k); y = round((h - ch) * TOP); box = (0, y, w, y + ch)
    im = im.crop(box)
    if (W, H) != PAGE: im = headroom(im)
    return im.resize((W, H), Image.LANCZOS)

ROOM = .07                           # a face needs at least this much plain background above the head
def headroom(im):
    # The background colour is read from the two top corners; the first row with much else in it is the top of the head.
    # If the head comes closer to the top than ROOM, background is added above it and the same height cut off below, so heads never touch the frame
    w, h = im.size; px = im.load(); n = max(4, w // 40)
    def avg(x0):
        c = [px[x, y] for x in range(x0, x0 + n) for y in range(n)]; return tuple(sum(v[i] for v in c) // len(c) for i in range(3))
    left, right = avg(0), avg(w - n)
    def bg(x): t = x / (w - 1); return tuple(round(left[i] * (1 - t) + right[i] * t) for i in range(3))
    far = lambda a, b: sum(abs(a[i] - b[i]) for i in range(3)) > 60
    top = next((y for y in range(h) if sum(far(px[x, y], bg(x)) for x in range(0, w, 2)) > w * .04), 0)
    add = round(h * ROOM) - top
    if add <= 0: return im
    out = Image.new('RGB', (w, h + add)); band = Image.new('RGB', (w, 1)); band.putdata([bg(x) for x in range(w)])
    out.paste(band.resize((w, add)), (0, 0)); out.paste(im, (0, add))
    return out.crop((0, 0, w, h))

# Shrinks each picture to the art grid, crisp edges first, then brings all of one person's pictures down to one shared palette with no dithering.
# The files stay small (156 x 182); the page shows them four times as large with sharp square pixels
def pixelate(pics):
    small = {m: im.filter(ImageFilter.UnsharpMask(2, 80, 2)).resize((im.width // GRID, im.height // GRID), Image.LANCZOS) for m, im in pics.items()}
    parts = list(small.values())
    sheet = Image.new('RGB', (sum(i.width for i in parts), max(i.height for i in parts))); x = 0
    for i in parts: sheet.paste(i, (x, 0)); x += i.width
    pal = sheet.quantize(COLOURS, method=Image.Quantize.FASTOCTREE)   # octree keeps colours true; median cut washed out small ones like violet eyes
    return {m: i.quantize(palette=pal, dither=Image.Dither.NONE).convert('RGB') for m, i in small.items()}

def main():
    OUT.mkdir(parents=True, exist_ok=True); have = {}
    for folder in sorted(d for d in SRC.iterdir() if d.is_dir()):
        got = moods_of(folder)
        if 'calm' not in got:
            if got: print(f'  {folder.name}: no calm picture, skipped')
            continue
        pics = {mood: fit(p, *(PAGE if mood == 'page' else (W, H))) for mood, p in got.items()}
        if PIXEL: pics = pixelate(pics)
        for mood, im in pics.items():
            if PIXEL: im.save(OUT / f'{folder.name}-{mood}.webp', 'WEBP', lossless=True, method=6)
            else: im.save(OUT / f'{folder.name}-{mood}.webp', 'WEBP', quality=86, method=6)
        have[folder.name] = [m for m in MOODS + ['page'] if m in got]
        print(f'  {folder.name}: {", ".join(have[folder.name])}')
    for old in OUT.glob('*.webp'):                       # a picture whose original was taken away goes too
        n, _, m = old.stem.rpartition('-')
        if m not in have.get(n, []): old.unlink()
    body = ',\n'.join(f"  {n}: [{', '.join(repr(m) for m in ms)}]" for n, ms in have.items())
    LIST.write_text('// Made by tools/portraits.py: who has a painted picture, and in which moods. Everybody else keeps the portrait the game draws.\n'
                    f'const PORTRAIT_FILES = {{\n{body}\n}};\nconst PORTRAIT_PIXEL = {1 if PIXEL else 0};   // 1: small pixel-art files, shown with sharp pixels\n', encoding='utf8')
    size = sum(f.stat().st_size for f in OUT.glob('*.webp'))
    print(f'{len(have)} people, {size // 1024} KB in art/portraits')

if __name__ == '__main__': main()
