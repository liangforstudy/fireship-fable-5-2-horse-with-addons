# AGENTS.md - read this before you change anything

Several AI agents work on this repo at the same time. These are the rules (set by the user, liangforstudy).
What's next (plans only): [docs/horse-roadmap.md](docs/horse-roadmap.md). Where things stand: [docs/horse-status.md](docs/horse-status.md). What's done: [docs/horse-done.md](docs/horse-done.md).
Who does what and merge order: [docs/coordination.md](docs/coordination.md).
Long horse details: [docs/long-horse-roadmap.md](docs/long-horse-roadmap.md). Horse types: [docs/horse-types-plan.md](docs/horse-types-plan.md). Saddle types (after the rewrite): [docs/rider-saddle-types.md](docs/rider-saddle-types.md).

## 1. The pages

| File | What it is | Who edits it |
|---|---|---|
| `horse-main.html` | **Main page.** Version **2.0.04** (2026-12-13: bugs-fixes-on-main.html merged - scaled horses' legs no longer folded; 2.0.03: M5 - Dev > Herd > Size, horses of another size; 2.0.02: Rewrite.html merged - characters + items, duplicates with their own minds, Dev > Herd (+ Add horse, Control, Remove), hair / forelock / quality sliders; 2.0.01: rider a character of his own; 2.0: the multi-horse rewrite M1-M3 - animal object, PLAYER, TYPES.horse, add-ons per animal; moves exactly as 1.8.28). Forks older than 2.0 rebase with tests/rewrite-tools/ (wrap.js / pass3.js / player.js on the fork first, then three-way). Version number at the bottom (`<div id="ver">Version 1.x</div>`). Renamed from `horse-turns.html` on 2026-12-03 (every doc updated; `horse-turns.html` is now only a redirect here for old links, and the saved settings still use the `horseTurns` localStorage prefix so nobody's settings reset). | Only at merge time, when the user asks (or when the user asks for work straight on main). |
| `rider.html` | Rider off/on fork (getting on/off, rider on foot), label `1.7.9-Rider` (= `horse-main.html` 1.7.9; rider-1.3 was merged into main as 1.3, rebased 2026-12-04). | The agent given the rider off/on role. |
| `long-horse-test.html` | Long horse path / clipping fork (agent 1), label `1.8.4-Long` (= `horse-main.html` 1.8.4, which merged the Test scenes / Cross toggle / elbow cap / wider hump on 2026-12-06; 1.8.0 merged on 2026-12-05: "Cornered by his own body": steer away on 180 / Spook, the fence (v2: looks ahead, squeezes through channels slower the narrower they are, stuck timer), walked 90s, queued + / - while loading, the rest of the ladder (jump, stoop, push aside, back up, untangle), path-growth and bunching fixes, crossing himself at a walk, standing ◀ ▶ turns that ease in against a body, walking on / resting on his own body, the Cornered debug picker). | Agent 1 (long horse path / clipping, since 2026-12-04). |
| `horse-skin.html` | Continuous skin + camera close-up fork (long horse), label `1.8.2-Skin` (= `horse-main.html` 1.8.2, which merged the close-up strands fix on 2026-12-06). Skin merged as 1.7.7, agent 2's Fade / leg edge / loading fixes as 1.7.11 (2026-12-04). | The agent given the long horse continuous skin role (agent 2). |
| `horse-rearing-up.html` | Long horse rearing ("Giddy up!" in the app) fork, label `1.7.9-Rear`. Merged into `horse-main.html` as 1.7.8 (2026-12-04); now the same as main (1.7.9). | The agent working on long horse rearing (since 2026-12-03 evening: the skin agent). |
| `wind.html` | Wind fork (hair springs, breeze, gusts, tail and mane hair), label `1.7.10-Wind` (= `horse-main.html` 1.7.10; Giddy-up tail jitter fix merged as 1.7.10, 2026-12-04). | The agent given the wind role. |
| `gait-fix.html` | Gait fix fork (agent 3: gaits, stopping, amber pulse on the 90 / 180 / Spook / Giddy up! buttons, front-type section legs), label `1.7.13-Gait` (= `horse-main.html` 1.7.13; merged 2026-12-05; old gait work merged as 1.7.5). | The agent given the horseback polish (gait fix) role. |
| `crossing-test.html` | Crossing fork (agent 6): Walk over himself test scene (Dev → Test scenes), its Side / Low test camera with a Blender-style snap (Dev → Camera, numpad 1 / 3 / 0), and the replay recorder (Dev → Replay: step back / forward, scrub, slow motion, up to 60 s at 30 fps, only while a leg moves, sounds replayed), label `1.8.8-Crossing` (= `horse-main.html` 1.8.8; merged 2026-12-07). | The agent given the Crossing role. |
| `pushmi-pullyu.html` | Pushmi-pullyu fork: a head at both ends, two halves each facing its own end (short and long, uneven halves allowed), label `1.8.48-Pushmi` (= `horse-main.html` 1.8.25, rebased 2026-12-13 + both heads bend into a turn) + soft waist (no step / seam at the join when he rears) + Let the rider decide! fixes (saddle, rider and basket flicker together, apple cancelled at once) + X-ray on both ends + 180 skids when moving + no turning two-headed on the move + Ring out / Ring in both ways, odds as partition bars + 2x2 Ring look grid + Ring off pops open with a bounce + Ring kick balanced (head down, faster ring) + Ring skins Glow / Gold (Gold casts a shadow, Glow lights the ground) + the horse's shadow through the Ring portal + Ring is a portal (see through it to the other side; ears, eyes, hooves and tail cut per pixel too) + Ring off hind legs no longer spin round + no second rider when the rider was added first + the rider feeds the head he faces - the back head when riding backwards - and the other head only glances round, curious; no feeding while Let the rider decide! flickers, 2026-12-10, not merged. Before that 1.8.26-Pushmi, MERGED into main 1.8.19 on 2026-12-10, user approved: transition odds + reins follow the rider + ends rules + transition buttons grey out: Dev > Pushmi transitions' buttons grey out instead of hiding (the drawer jumped), and the drawer keep-place anchor never picks something that can hide; ends rules (docs/horse-roadmap.md P5 "Ends rules": the rider faces the lead except for the lead changes in `PM_RIDE_BACK` (so far: 180, where he rides backwards), decide stopping picks the lead, `pmEnd()` is the one place that says which end is which); the reins and bit rings now go to the head the rider faces and are redrawn after the lead flips, so on Let the rider decide! they flicker with him (also fixes reins on his own head after a 180 with the rider on the back end); Dev > Pushmi transitions has two editable bar graphs, 1 → 2 and 2 → 1, for how often the Pushmi-pullyu button picks Ring / Pop (Squeeze) / Magic / Camera - drag a bar, or the handle between two bars; sorted most often on the left; default Camera 10%, the rest 30% each; a Random (odds) / Last pressed switch. Before that 1.8.21-Pushmi (= `horse-main.html` 1.8.16 + the camera on a 180 + transition renames, 2026-12-10: Rear and land → Camera, Spread → Magic, Pinch → Pop (one head) / Squeeze (two heads); camera on a 180: stays on its end when short, flies to the new leader with 1-11 sections, cuts with 12+; before that 1.8.16, 2026-12-10: Pinch, Neck squeeze / stretch, Squeeze band, transitions registry merged into main, user asked; before that: the Pinch transition and the Dev > Squeeze band test, 2026-12-10, not merged yet; Spread merged into main as 1.8.12 on 2026-12-10: a wipe from his middle out, branching down the legs, puffs riding the cuts; replaces the Poof button. Pushmi-pullyu + backing + seal merged into main as 1.8.9 on 2026-12-09, user approved). Plan: docs/horse-roadmap.md, "Pushmi-pullyu". 1.8.21-Pushmi merged into main 1.8.17 (2026-12-10, user approved). 1.8.46-Pushmi merged into main 1.8.20 (2026-12-12, user approved). | The agent given the Pushmi-pullyu role. |
| `pushmi-short-kick.html` | Fork of `pushmi-pullyu.html` (2026-12-11, user said yes to the third option): Ring kicks only over the legs - he kicks while the ring passes the stretch with the legs, then lands while it glides on over the back head's neck and his tail (Out: up first, lands past his hind legs; In: rears as the ring nears the legs). The kick follows where the ring is, not the clock. Ring out (both ways): Dev > Pushmi transitions sliders under the odds hint, Ring out hold (how long he keeps the kick up once the ring is past his hind legs, default 0.15 s) and Ring out drop (how long the legs take to come down, default 0.20 s) (user, 2026-12-12). Label `1.8.41-ShortKick` (= pushmi-pullyu.html 1.8.38 + Ring kicks only over the legs + Ring out hold / drop sliders). Test: tests/horse-tests/shortkick1.js. Title `Horse - short kick`. MERGED into main 1.8.22 (2026-12-12, user approved; double kick deleted). | The agent given the Pushmi-pullyu role. |
| `animations.html` | Animations fork (user, 2026-12-11): pushmi-pullyu idle animations, copied from `pushmi-pullyu.html` 1.8.39. Pose set A: Nuzzle, Lean and giggle, Stretch and peek; set B base pose: Lie down (a pose: kneels, sinks onto his belly and stays down until moved; gets up first); Sit (one end sits with its front legs folded like a dog's hind legs, the other stands straight, body tipped); on his back, only from lying and back to lying: Apple basket, High five (rolls over, legs folded in the air; High five: the heads peek at each other, a front hoof from each end meets above his belly with a clop); the heads don't follow the pointer during an idle; one-head horse idles: Groom, Rest a hoof, Stretch and look back, Sit, Lie down (a pose: stays down until moved; gets up first), Roll (only from lying); Dev > Pushmi idles buttons + Random idles (one plays after 8-15 s standing still); never with a rider added (seated or on foot - the saddle stays on); pushmi idles short pushmi-pullyu only, horse idles one-head horse without cart / sections; moving ends one (Lie down: he gets up). Pushmi-pullyu transitions while lying or sitting: Pop / Squeeze and Magic play lying down / sitting and he stays down as the other horse (Ring / Camera hidden meanwhile; only from the plain lying / sitting pose). Sit too (1.8.41): horse Sit <-> pushmi Sit with the back half sitting; a pushmi sitting on his front end flips the ends silently first (pmFlip, like the old 180). Label `1.8.41-Anim` (= pushmi-pullyu.html 1.8.39 + idles + transitions while lying or sitting). Title `Horse - animations`. MERGED into main 1.8.23 (2026-12-12, user approved). Plan: docs/horse-roadmap.md, "Pushmi-pullyu idle animations". Dev > Replay records the idles (an idle counts as movement; the crunch is replayed). Tests: tests/horse-tests/anim1.js, anim2.js, anim3.js, anim4.js, anim5.js, anim6.js. | The agent given the Animations role. |
| `horse-texture.html` | Texture fork (2026-12-09): dents in the model smoothed out and painted back as shade (coat shader `aDent` / `DENT`), on the normal and long horse; next, hip bulges on the long horse's back-type sections with position / height sliders. ON HOLD (user, 2026-12-09: not comfortable with it yet; not merged). Label `1.8.8-Texture` (= `horse-main.html` 1.8.8 + the crossing / test scene work pushed straight to main on 2026-12-09). | The agent given the texture role (user, 2026-12-09). |
| `pushmi-backing.html` | Pushmi-pullyu backing steps fork (user, 2026-12-09): the back half steps like a horse backing up instead of the front legs' forward step played backwards; Backing steps toggle to compare. Label `1.8.19-Backing` (= `horse-main.html` 1.8.19, updated 2026-12-11; seal merged in, then into main 1.8.9 on 2026-12-09). Title `Horse - pushmi backing`. | The agent with the Pushmi-pullyu role. |
| `recorder.html` | Transition recorder fork (user, 2026-12-10): replay support for the pushmi-pullyu transitions (Dev > Replay works through Ring, Spread, Pinch, Poof, Rear and land). Label `1.8.17-Recorder` (= `horse-main.html` 1.8.17, rebased 2026-12-10; + replay Phase 0: the recorder appends new objects, the pushmi shader values and PMX's state are recorded, cuts aren't recomputed while looking back, registry rec() / show() hooks; Phases 1-3: the ring's fade, Spread's / Poof's puffs; Ring, Pinch, Spread and Poof replay frame for frame; Record puffs off = puffs made again instead of stored; Phase 5: replay rule for new transitions above PMX_T, pmreplay4.js checks every one). Plan: docs/horse-roadmap.md, P7 "Replay support for transitions". MERGED into main 1.8.18 (2026-12-10, user approved); label now `1.8.18-Recorder` (= main 1.8.18). | The agent with the Pushmi-pullyu role. |
| `duffle-bag.html` | Duffle bag fork (user, 2026-12-11): 🍎 Snack - he stops, gets off, puts the saddle on the ground and unzips the horse's back like a duffle bag (hidden zip along the backbone, flaps of his own coat lined with lighter leather). Scenes, equal chance: Apple (feeds one from the secret stash: real-looking apples packed in a deep bag, heaped above the rim, refills only on reload), Empty (finds nothing, shrugs), Golden light (empty bag, light floods out; just a flashlight at the bottom; puts it back, zips up and leaves). Then zips up, saddles up, gets back on. Dev > Duffle bag: play each scene, Refill stash. Normal horse only so far (not pushmi-pullyu / long horse / cart). Label `1.8.21-Duffle` (= `horse-main.html` 1.8.21, updated to main 2026-12-12, user allowed; was 1.8.19-Duffle). Title `Horse - duffle bag`. Not merged. Plan: docs/horse-roadmap.md, "Duffle bag". Test: tests/horse-tests/duffle1.js. MERGED into main 1.8.21 (2026-12-12, user approved; merge fix: rfFoot used an undefined D, now DUF - fixed here too by the update to main). 1.8.21-Duffle b (2026-12-12): Snack replay (section 9) - the whole Snack records and replays exactly; the recorder keeps who holds what (objects that change parent) and has the shared `REC_X` hook list; not merged yet. 1.8.21-Duffle c (2026-12-12): the bag's throat (no gap between the hole in his skin and the pill, no grass seen through it) and a smooth slot in the pill (no stepped cross shape). Rebased onto main 1.8.25 (2026-12-13, user asked): label `1.8.25-Duffle`. 1.8.25-Duffle MERGED into main 1.8.26 (2026-12-13, user approved); label now `1.8.26-Duffle` (= main 1.8.26). | The agent given the Duffle bag role (Claude, 2026-12-11). |
| `bugs-fixes-on-main.html` | Bug fixes on main (user, 2026-12-12): fixes for bugs found on the main page go here first, not straight into main; merged into main when the user approves, then the next fix starts from that main. Label `1.8.23-Fix` (= `horse-main.html` 1.8.23 + iPhone: scrolling the drawer with the finger over the 3D view no longer jumps (the text-selection hold only runs while a selection is really dragged) + he looks at the mouse while it is over the menu + sliding the drawer handle leaves the menu where it is on screen, except when scrolled to the top, where it moves with the drawer). Title `Horse - bug fixes on main`. Test: tests/horse-tests/fixmain1.js. MERGED into main 1.8.24 (2026-12-13, user approved). Refreshed from main 2.0.03 (2026-12-13, user OK): label `2.0.03-Fix` = main 2.0.03 + scaled horses' (M5) legs no longer folded (hoof locks converted through his own matrix inside the scale wrapper; found in saddle-up.html). MERGED into main 2.0.04 (2026-12-13, user approved); label now `2.0.04-Fix` (= main 2.0.04). Tests: herdscale1.js (hoof check), herd1.js, golden-mh 14/14. | Whoever the user asks to fix a main-page bug. |
| `pushmi-waist-fix.html` | Waist fix fork (user, 2026-12-18: the two-legged pushmi-pullyu waist bug as its own fork): squeezed past the closest point (a pair of legs going in), each half's trunk reached past the join and the two coats fought in a box at his waist (docs/look/pushmi-two-leg-waist-overlap-2026-12-16.png). Cause: the soft waist cuts each half on its rest x, but the skin near the waist slides back over the join with the standing pair (`uPmSlide`). Fix: while a pair of legs is going in (`uPmLegIn` / `uPmMeme` > 0, varying `vPmTk`) the join plane cuts too, so each half ends at the join; nothing changes otherwise (rearing keeps the rest-x cut). Forked from `horse-main.html` 2.0.04, label `2.0.04-Waist`, title `Horse - waist fix`. Test: pmwaist1.js (each half drawn alone, counts trunk pixels past the join: main ~20%, fork < 1%); golden-mh 13/14 - only the seal picture changes, on purpose (the golden picture has the box). Not merged. | The agent given the Waist fix role (Claude, 2026-12-18). |
| `Rewrite.html` | Multi-horse rewrite fork (user, 2026-12-12 name; started 2026-12-13): M1-M5 of docs/horse-roadmap.md "Multi-horse rewrite". Forked from `horse-main.html` 1.8.28; M1-M3 MERGED into main as 2.0 (2026-12-13, user approved); label now `2.0.03-Rewrite` (= main 2.0.03, merged 2026-12-13: M5 size; 2.0.02: characters + items, one duplicate system A-D, M4 herd, hair sliders, manual quality). Next: Characters and items (roadmap). Was label `1.8.28-Rewrite`, title `Horse - Rewrite`. Every step must match the M0 golden baseline (tests/horse-tests/golden-mh.js). Rename tools: tests/rewrite-tools/. Code freeze on the other forks while M1-M3 run (duffle-bag.html holds its open work, user 2026-12-13). | The agent given the Rewrite role (Claude, 2026-12-13). |
| `saddle-up.html` | Saddle up / unsaddle fork (user, 2026-12-13): Add rider plays a scene - Anthro walks in carrying the tack set, or the small horse-form rider whistles and the main horse trots in; he saddles the horse in a realistic order (hooves for the horse form), mounts; Remove rider plays it in reverse; the horse watches curiously; the scene can be skipped. Forked from `horse-main.html` 2.0.03, label `2.0.03-Saddle`, title `Horse - saddle up`. Plan: docs/horse-roadmap.md, "Saddle up / unsaddle". Also the Saddle types work (user, 2026-12-18): the saddle fitted to his back every frame (skinned pad / flaps / girth + fitted anchor, `sadFit`), then Treeless / English / Western; plan docs/rider-saddle-types.md, test saddlefit1.js. Not merged. | The agent given the Saddle up role (Claude, 2026-12-13) and the Saddle types role (Claude, 2026-12-18). |
| `slim-body.html` | Slim body fork (user, 2026-12-15): Stage A of docs/horse-roadmap.md "Slim body and bendy spine". Rule (user): the regular horse and the long horse stay classic; the pushmi-pullyu (and later the small horse-form rider in saddle-up.html) is slim. With Horse > Body = Classic (default) the one-head horse is classic and the pushmi-pullyu slims: slim offsets per vertex are worked out in the background after load (`slimPrep` / `slimWork`), blended on the CPU into his and his back half's own buffers (`slimApply`; free herd horses keep the classic ones), with the waist profile (`pmProfBlend`). Pop / Squeeze (PMX style `pinch`) hands the volume over with squash and stretch (a bulge runs back along his barrel, crosses the join and settles in the second half; reversed going back); Ring, Camera, Magic and Poof blend evenly. Dev > Slim body > Slimness 0-1. Replay: `REC_X.slim`. Body = Slim (kept for now, moves to Dev later, user): slim all the time (reloads; `horseTurnsBody` / `?body=slim`). Also: the rider's ankles never further in than his knees (Body Slim), the Apple basket sits on the slim waist, `pmSmooth` on skinned vertices only (threw the far ear under the jaw; latent on main). Forked from `horse-main.html` 2.0.04, label `2.0.04-Slim`, title `Horse - slim body`. Tests: slimbody1.js; golden-mh: everything but the pushmi scenarios matches (their pictures + the heads reaching for the lower basket change on purpose). Not merged. | The agent given the Slim body role (Claude, 2026-12-15). |
| `export.html` | Export fork (user, 2026-12-16): Dev > Export GLB saves him exactly as drawn this frame (pose, both pushmi-pullyu halves, legs pulled into the body, tucks, smoothing; skin the shader cuts away is left out) as a .glb for sculpting / painting in the user's 3D Editor or Blender: one object per part (body, ears, eyes, hooves; no hair), metres, his own frame (x forward, y up), vertex colours from the coat, `_REST` = each vertex's standing-horse position, pose in `asset.extras`. How: shared shader chunks carry an `EXP_CAP` branch, compiled only into export copies of the materials; each vertex is drawn as one point on its own pixel of a float target and read back. Parts: Horse / Body skin only. Save file / Share…. Forked from `horse-main.html` 2.0.04, label `2.0.04-Export`, title `Horse - export`. Tests: export1.js; golden-mh 14/14 (moves and looks exactly like main). Not merged. | The agent given the Export role (Claude, 2026-12-16). |
| `steampunk.html` (to come) | Repair / maintenance mode fork (user, 2026-12-12): copied from `duffle-bag.html`; steam splits him in half to reveal a Victorian steampunk robot horse, the rider oils the joints and tightens a screw. Plan: docs/horse-roadmap.md, "Repair / maintenance mode". | The agent given the Duffle bag role (Claude). |
| `seal.html` (to come) | Seal to seed (user, 2026-12-12): the legless seal shrinks into a neck, two heads, the noses, a bean, then a seed, and grows back (reverse first, then sprout from the soil, then corn plant). Not copied yet: waits until the pushmi forks are merged into main, then copied from that main. Plan: docs/horse-roadmap.md, P6 "Seal to seed". | The agent given the Seal role. |
| `horse-types.html` (to come) | Horse types / breeds fork. | The agent given the horse types role. |
| `horse-turns.html` | Redirect only (old address of the main page). Don't put work in it. | Nobody. |
| `index.html` | Landing page. | Small edits only, called out in the commit. |

Live on GitHub Pages: `https://liangforstudy.github.io/fireship-fable-5-2-horse-with-addons/<file>.html`

## 2. How every agent works

1. **No branches, no PRs.** Push straight to `main`, so the user can open your page live on GitHub Pages.
2. **New area of work = new fork file.** Copy the current main page into your own renamed HTML file
   (e.g. `wind.html`), give it its own version label (e.g. `1.5-Wind`), set its page title to `Horse - <fork name>` (e.g. `<title>Horse - Recorder</title>`;
   the main page stays `Horse`), add it to the table above, and edit only that file.
3. **Bugs on the main page** go in `bugs-fixes-on-main.html` (user, 2026-12-12), not straight into `horse-main.html`
   and not into an unrelated fork: keep it equal to main plus the open fixes, merge when the user approves.
4. **Edit only your own file** (and your own section of the roadmap docs). Never edit another agent's fork.
5. **Pull before you push** (`git pull --rebase`); others push to `main` all the time.
6. **Merge into the main page only when the user approves.** Three-way merge: base = the main-page version your fork
   started from, ours = your fork, theirs = the current main page. The main page then gets the next version number
   (1.5 -> 1.6) and your fork stays as your working copy. After someone else's merge, rebase your fork onto the new
   main page the same way.

## 3. Roles

**You have no role by default.** Only the user or the main agent tells an agent its role. Until you're told, don't
assume one from the files or the roadmap: ask which role you have before you start a fork or change any page.

Roles that exist so far (for reference once you've been given one):
- **Horse types:** breeds and other animals (shapes, proportions, coats).
- **Wind:** hair springs, breeze, gusts.
- **Long horse:** body sections, leg pattern, joins, LOD.
- **Horseback polish:** spine wave, gait life (breathing, nods, transitions, dust, sounds).
- **Rider off/on:** rider build, rider controls, mount/dismount, rider-on-foot gait.
- **Pushmi-pullyu:** a head at both ends, the two halves, lead switching, steering modes (separation comes after the rewrite).
- **Animations:** idle animations (pushmi-pullyu pose sets A / B first), in `animations.html`.
- **Duffle bag:** 🍎 Snack, the rider unzipping the horse's back (secret apple stash), in `duffle-bag.html`.
- **Seal:** seal to seed and growing back, in `seal.html` (planned).
- **Saddle up:** the Saddle up / unsaddle scene (Add / Remove rider), in `saddle-up.html`.
- **Saddle types:** the saddle sitting on his back at all times, and the three realistic saddles with their bridles (Treeless, English, Western), in `saddle-up.html` (docs/rider-saddle-types.md).
- **Slim body:** the slim barrel - the pushmi-pullyu's slim waist and its hand-over, Body Classic / Slim - in `slim-body.html` (roadmap Stage A).
- **Export:** Dev > Export GLB (the horse as drawn, for sculpting / painting in 3D Editor), and bringing sculpts / paint back, in `export.html`.
- **Waist fix:** the two-legged pushmi-pullyu waist overlap, in `pushmi-waist-fix.html`.
- **Crossing:** the Walk over himself test scene, its test camera, and the replay recorder (step back / scrub / replay).

Anything outside your role = a small change only, called out in the commit message.

## 4. Shared hot spots

Main loop, drawer UI (markup and CSS), keydown handler, horse root and spine bone transforms, saddle anchor,
version number. If you touch one, **name it in the commit message** so the merge knows.
The main page's version number changes only at merge time; forks use their own labels.

## 5. Hiding or greying controls - ONE system only

If a button, slider or hint should be hidden or greyed out because it doesn't apply right now, it **must** go
through the "Show hidden buttons" system. Rule: unavailable = hidden normally, greyed out and unclickable while
"Show hidden buttons" is on. Hints follow the same rule. With "Show hidden buttons" on, nothing ever appears or
disappears - things only switch between normal and grey, so the layout never moves (easier to debug). The switch
starts off on every load and is not remembered.

**Never** hide or grey a control by itself: no own CSS class, no bare `disabled`, no `style.display`, no
`hidden` attribute. Otherwise "Show hidden buttons" can't see it.

How (main page 1.5 and forks based on it - block "ONE Show hidden buttons system" near the top of the script):
1. Add a rule to `AVAIL`, e.g. `cart: () => CART.on`.
2. Tag the element: `data-when="rule"` (several rules = all must be true), or `data-why="rule"` for a hint that
   explains why something is unavailable (it applies while the rule is false; can be combined with `data-when`).
   Never add or remove elements, or change a hint's text to empty, to show / hide it.
3. Call `refreshAvail()` after the state changes (it also runs every 12 frames and after every click/key).
4. In key handlers, check `canUse(button)` first, so a key does nothing while its button is hidden.

Exception (user, 2026-12-07): Dev > Apple handover is opted out: always shown, only greyed (`data-grey="rules"`).
Also opted out (user, 2026-12-10): Dev > Pushmi transitions' Ring / Camera / Magic / Pop buttons. An opted-out control can also carry `data-when`: `data-grey` greys it, `data-when` still hides it the normal way (animations.html 1.8.40-Anim: Ring / Camera hidden while he lies).
Only use `data-grey` where the user asks for it.

Forks still based on 1.4 or older: use only the `.na` class until you rebase onto 1.5.
Test: `tests/horse-tests/showhidden1.js`.

## 6. Page rules (the user's standing rules for single-file HTML pages)

- One self-contained HTML file. three.js from the jsDelivr ESM CDN (not bundled). If it can't load (offline), show
  an in-page message instead of crashing.
- Runs on a phone browser (iPhone). Follow Apple's Human Interface Guidelines: touch targets at least 44 px.
  Exception (user, 2026-12-07): small helper buttons that sit beside a control, like a slider's ↺ reset, may be
  22 px (class `small`). Only for small buttons like that - main controls stay at 44 px.
- Text inputs: `font-size: 16px` (stops the iOS zoom on focus).
- No `alert` / `confirm` / `prompt` - use in-page messages or confirmations.
- A stray extra touch must not steal a two-finger drag/pinch already in progress.
- Long work (building parts, compiling shaders) goes through the loading toast, built in steps, not a frozen page.
- Design target: realistic (Red Dead Redemption 2 / Unreal Engine 5 look and motion), using any shortcut that
  gets the look on a phone.

## 7. Tests

Headless Playwright tests live in `tests/horse-tests/` (setup and list in its README). Run the ones that cover the
code you changed, add one for new behaviour, and report how long they took. Note any test you couldn't run.

**Screenshots:** take screenshots of the horse with desktop Chrome in Playwright (a desktop viewport) - in mobile
view the horse is too small to judge. Anything else (UI, drawers, buttons) can use mobile, unless you are
troubleshooting a desktop issue.

## 8. Commits and docs

- Commit as the user: name `liangforstudy`, email `36067395+liangforstudy@users.noreply.github.com`.
- Commit message: what changed, the hot spots touched, tests run. End with the attribution lines your harness gives you.
- When you finish something, move it out of the roadmap: add it to `docs/horse-done.md` (what it is, version, tests)
  and leave only what's still open in `docs/horse-roadmap.md` / `docs/long-horse-roadmap.md`. Assignment changes go in
  `docs/coordination.md`. Don't create other plan docs.
- Status logs (main page version, what's left in order, bug reports and their state) go in `docs/horse-status.md`,
  not in `docs/horse-roadmap.md` or `docs/horse-done.md` (user, 2026-12-12). The roadmap holds plans only.
- Keep `docs/horse-status.md` to ONE SCREEN. Rewrite it to the current state when things change (version, forks,
  next steps, open bugs) - never append a dated log entry. Finished work goes to `docs/horse-done.md`, not here.
- Don't read `docs/horse-done.md` top to bottom: it's a big archive. Search it (grep) for the part you need.
- Licence: MIT.

## 9. Replay rule - every new animation must record (user, 2026-12-12)

Any new animation, scene or transition (pushmi transitions, idles, the duffle bag Snack, steampunk repair, seal to
seed, and anything later) must show in Dev > Replay exactly as it ran, and the fork that adds it does the recording
work in the same fork, before it asks to merge. The agent who owns the animation owns its replay.
1. **It counts as movement.** The recorder only keeps frames while something moves (`recFrame`). Add a busy check
   like `recPmxBusy` / `recIdleBusy` (e.g. `recDufBusy = () => DUF.on`) so a scene where the hooves stay still is
   still recorded, including the frame it ends on.
2. **Objects:** build them ahead of time (loading toast), hidden, and add them to the scene - objects and bones are
   recorded already. Don't create objects in the middle of the animation. An object may change parent mid-way (put down,
   picked up): the recorder keeps who holds what per frame (`REC.mv` / `f.pa` in `recFill`, duffle-bag.html 1.8.21-Duffle b).
3. **Everything else** (shader uniforms, material opacity, cloth / puff buffers, canvases, text) goes through
   `rec(exact)` / `show(d)` hooks: `rec()` returns what to keep this frame (undefined = nothing showing), `show(d)` puts
   it back (d undefined = its resting state). Pushmi transitions use their `PMX_T` entry; anything else registers in
   one shared list beside it (`REC_X`, added in duffle-bag.html 1.8.21-Duffle b with the Snack's entry `DUF_REC` - copy it
   from there if your fork doesn't have it yet; same rec / show shape, keys must not clash with `PMX_T`'s).
4. **While looking back** (`REC.pos >= 0`) the animation's own code doesn't run: never compute what it shows from
   live state then. Random numbers that shape what it shows come from a seed if they should be made again, not stored.
5. **Test:** a replay test that plays it, steps back through it and fails if a replayed frame differs from live
   (like `pmreplay4.js`). Run it with the animation's other tests.
