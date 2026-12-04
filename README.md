# Fireship’s Fable 5.2 Realistic horse

Based on the Realistic horse from fireship's youtube video https://youtu.be/1FurWDiK9A4 [typescript.dev](https://typescript.dev) but something seems off...

Soon: (when this game is near completion) an achievement system that is designed to encourage you to explore what I have added into this game!

Achievements so far (planned, see [the roadmap](docs/horse-roadmap.md#achievements-user-2026-12-03)):
- **Self-service** - make the horse eat an apple from the cart he's pulling himself.

If my game inspires you, Ideas welcome! Just send me an issue or a pr!

## What is this about ?

A playable, procedural horse in a single HTML file (three.js): walk, trot, canter, gallop and turns, a rider, a two-wheel cart full of apples, and an apple-feeding idle.

**Play it:** https://liangforstudy.github.io/fireship-fable-5-2-horse-with-addons/

| File | What it is |
|---|---|
| `horse-main.html` | The horse page (main page; renamed from horse-turns.html, which now only redirects here) |
| `rider.html` | Rider fork for getting on/off work; merged into `horse-main.html` as 1.3 (kept as the rider test page) |
| `long-horse-test.html` | Working copy for long horse / horseback polish changes; merged into `horse-main.html` as 1.4 (F B F B legs, his own hindquarters at the back, gap sliders, Brain gait, body wave). New long horse work starts here again |
| `horse-skin.html` | Working copy for the long horse's continuous skin (one skin instead of overlapping pieces), the Camera close-up setting (fade / keep out) and X-ray on long horses (1.7-Skin) |
| `horse-rearing-up.html` | Working copy for rearing on a long horse (1.7.2-Rear, work in progress): the first section takes the place of his hindquarters while he rears, the rest of the line stays standing |
| `tests/horse-tests/` | Headless Chrome tests for gaits, poses, grass, LOD, drawer |
| `tests/claude-session/` | Tests for the cart and apple feeding, with reference renders |

See each tests folder's README for how to run them.

See [docs/horse-roadmap.md](docs/horse-roadmap.md) for what's done and what's next. Planned to be brought into [Mixmo](https://github.com/liangforstudy/mixmo).

## How it was extracted

1. Opened the typescript.dev page in Microsoft Edge and pressed F12 to open DevTools.
2. Went to the **Network** tab and reloaded the page to capture every request (HTML, scripts, assets).
3. Gave that network data to Claude, which pulled out the horse's code and assets and rebuilt them as a standalone HTML file.

MIT licence for the additions.

## Plans
- `AGENTS.md` - rules for the AI agents working on this repo (read first)
- `docs/horse-roadmap.md` - shared roadmap and coordination rules for everyone working on the horse pages
- `docs/long-horse-roadmap.md` - long horse details (words, done list, separation, X-ray, tests)
- `docs/horse-types-plan.md` - horse types: breeds and other similar-bodied animals, for the horse and the rider
