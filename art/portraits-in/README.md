# Put the portrait pictures here

Each person has their own folder (`hazel`, `rowan`, `mira` ...). Put that person's five pictures from Gemini in it, named:

- `page.png`: the waist-up picture with their place behind them
- `calm.png`, `happy.png`, `sad.png`, `surprised.png`: the four faces

If you keep Gemini's own file names, that works too, as long as you save them in Gemini's order: the one without a number is calm, then (1) happy, (2) sad, (3) surprised.

After adding pictures, run `python tools/portraits.py` (or ask Claude) to put them in the game.

PNG, JPG or WEBP are all fine, and sizes don't matter: they get trimmed and resized for the game. These are the originals, not loaded by the game. The prompts are in `docs/portrait-prompts.md`.
