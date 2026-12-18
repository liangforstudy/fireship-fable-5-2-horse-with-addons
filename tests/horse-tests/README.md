# Horse test scripts

Headless Chrome tests used while building horse-main.html (Playwright + local three.js 0.170).

## Setup
    npm i three@0.170.0 playwright-core
    mkdir t && cd t && ln -s ../node_modules node_modules
    # test copy that exposes the step function (most step/pose tests need this one, saved as index.html):
    sed 's#https://cdn.jsdelivr.net/npm/three@0.170.0/#/node_modules/three/#g; s#window.horse = { #window.horse = { upd: updateHorse, #' ../horse-main.html > index.html
    # plain copy for live-page tests (live.js, live2.js, drawer.js, toast.js, load2.js), saved as live.html:
    sed 's#https://cdn.jsdelivr.net/npm/three@0.170.0/#/node_modules/three/#g' ../horse-main.html > live.html
    python3 -m http.server 8765

Scripts expect Chrome at /usr/bin/google-chrome, pages at http://localhost:8765/, and
require('/tmp/node_modules/playwright-core') - edit that path if your node_modules is elsewhere.
Screenshots are written to /tmp. Headless software rendering is slow (~1-20 fps), so live fps numbers
and frame-gap timings are not meaningful there; the stepped tests (fixed 60 fps) are.

## Movement and turns (index.html)
- step.js    - stepped at 60 fps: standing/walking/galloping turns, skid 180, rigid mode; heading, bend, hoof slip
- step2.js   - crossing steps (how far outside legs cross), spook timing
- step3.js   - step2 with the rider added; step4.js - with the Horse-like bare rider

## Gait fix (self-contained copies like gaitstop2.js; /tmp/t server on :8765, rendering stubbed)
- trans1.js    - gait changes without a slide (gallop/canter -> trot/walk/stand, trot -> gallop): longest stance, body
  sink, hoof slip, clean trot diagonals. `node trans1.js [page]` (default ../../gait-fix.html). ~11 s.
- slidestop1.js - sliding stop: canter / gallop -> Stand or Walk skids (one scrape sound, no steps in the skid),
  no slide for trot -> Stand, one gait down or the rider's stop; cancel with a faster gait; 180 during the slide. ~11 s.
- frontleg1.js - front-type section legs vs his own: hoof stays put while planted and lifts like his at the walk; fetlock
  drops like his; every hoof reaches the ground without floating or digging in > 5 cm, walk / trot / gallop.
  `node frontleg1.js [page] [sections] [gaits]`. ~1 min.
- stoplen1.js - long horse stop: body stop time the same for 0 / 3 / 10 / 30 sections, section legs still within 0.25 s
  of the body stopping, no snap while braking. `node stoplen1.js [page] [counts] [gaits]`. ~20 s.
- pulse1.js - amber pulse on the 90 / 180 / Spook buttons while their turn runs, and on Giddy up! until he's back on all
  fours; gone when done or cancelled. ~16 s.

## Crossing (self-contained copy like pulse1.js; /tmp/t server on :8765, rendering stubbed)
- crossing1.js - crossing-test.html 1.8.7-Crossing: nothing starts on load, keys 1-5 still gaits; recorder keeps nothing
  standing, ~30 frames a second walking with their hoof sounds; step back / forward gives the same frames and returns to
  live exactly; replay plays every recorded hoof sound once; camera keeps its offset on past frames; Walk over himself
  grows him to 60 sections and he goes across; main's Test scene buttons stop it; no haptic switches in Dev (iPhone UA).
  `node crossing1.js [page]`. ~40 s.
- crossdown1.js - Walk over himself: the stretch that went over stays up while his body is under it, then comes all the
  way down, smoothly. `node crossdown1.js [page] [sections]` (SHOT=1: pictures in /tmp). ~45 s.
- intro1.js - opening scene: only after a tap while loading; gallop > trot > walk > stand with the holds, one camera lap back to the start view; a gait key,
  steering, Giddy up! and a 90 end it, a camera drag / wheel ends only the orbit. `node intro1.js [page]`. ~1 min 40 s.
- divider1.js - phone divider: the viewer's bottom edge doesn't move when the handle is touched (grows) or let go and the
  drawer is touched (shrinks), what is in the drawer stays put, a drag moves the edge by as much as the finger. `node divider1.js [page]`. ~20 s.
- crossmore1.js - harder crossings: gallop with Cross = Keep going, a 90-section ring, backing up after the stretch came
  down; clearance, height steps. `node crossmore1.js [page] [fast,ring,back]`. ~2 min 30 s.
- crossangle1.js - Test scenes > Angle: Walk over himself at 30 / 45 / 60 / 90 / 120 / 150°; he goes over, comes down,
  finishes. `node crossangle1.js [page] [sections] [angles]`. ~75 s.
- scenes2.js - Test scenes Figure 8 (prints what Auto did in the middle), Stack 3 / Stack 4 (layers reached, Stand
  pressed, top layer rests on the stack). `node scenes2.js [page] [sections] [eight,stack3,stack4]`. ~2 min.
- handgrey1.js - Dev > Apple handover always shown, greyed while the basket is hidden. `node handgrey1.js [page]`. ~1 min.

## Rider (index.html; some need window.RU / window.RD exposed - see the sed lines inside the scripts)
- basket1.js - apple basket stays in the rider's reach (1.8.1): seat -> basket distance for 0 / 1 / 3 / 10 / 30 sections
  (stand, walk, gallop, 180), while growing with + / +10, and an apple from the basket at 30 sections; side views in
  /tmp/basket-<page>-n<N>.png. `node basket1.js [page]` (env PW, CHROME, REACH). ~2 min.
- handover1.js - apple handover picker (1.8.3): arm stretch and lips -> apple for Old / Meet halfway / Wait, then reach
  (pictures /tmp/handover-<mode>.png), and Giddy up! with the cart (hidden in the shafts, rears with 1 section and the
  cart stays hitched). Self-contained copy like pulse1.js. `node handover1.js [page]`. ~1 min.
- feedpulse1.js - Give apple amber pulse (1.8.1): press standing, press while walking (waits), press again (cancels),
  his own idle feeding. Self-contained copy like pulse1.js. `node feedpulse1.js [page]`. ~35 s.
- legs.js    - knee bend renders: stand, trot down/up, gallop (jockey stirrups)
- tail.js    - rider tail stays attached at the trot and gallop
- post2.js   - rising trot: rises per stride (expects 2 in 2 strides) + side filmstrip
- bounce.js  - Rising / Sitting / Bouncing: rises per stride and height range
- rag.js     - Rag doll: max height, pitch, roll, head snap, horse annoyance + filmstrip

## Saddle (index.html, rider on)
- saddle1.js - saddle on the back: stand / walk / trot / canter / gallop, steering turns, 90 / 180 / Spook, Giddy up!,
  for 0 / 1 / 3 sections; every 2nd frame measures in the saddle's frame the skin under it vs the saddle's underside
  (sink / float) and top (poke). `node saddle1.js [page] [counts]` (env SINK / FLOAT thresholds, default 4 / 6 mm).
  ~55 s. Treats the saddle as rigid - see docs/rider-saddle-types.md before using it on a fitted saddle.
  Fails on 1.7.9 (the bug): sink 80-100 mm, poke 30-55 mm.

## Hair (self-contained: no server or setup copy needed)
- springs.js - tail springs stepped at 60 fps (stop swing, turn fling, settling, no blow-up) at default / Push 0 / floppy
  settings, plus the Hair panel, Show hidden, no tooltips and Far shadows default. Prints timings for each part and
  the total. `node springs.js`; env `PW` = path to playwright-core, `GPU=1` to render on the graphics card.

- tailroot1.js - tail root fix (1.7.2-Wind): no NaN points / normals in the hair meshes, no tail root poking up over
  the tail head, upper dock has roots on its top and a bare underside (real horse), mane roots on the crest.
  `node tailroot1.js [page]` (default ../../wind.html; env PW, CHROME). ~11 s. Fails 4 of 6 on horse-main.html 1.7.2.
- tailjit1.js - tail jitter during Giddy up! (1.7.9-Wind): 0 / 1 / 30 sections, springs on and off; follows the tail
  tip (with its lock offset) per frame and prints jump / jerk (2nd difference) / rms in cm. Passes at jerk < 2.5 cm and
  rms < 0.5 cm with springs on. `node tailjit1.js [page]` (default ../../wind.html; env PW, CHROME). ~35 s.
  Offline (no CDN): point CHROME at a wrapper that adds --allow-file-access-from-files and serve three from /node_modules.
- tail.js is out of date: the rider is now built through the loading toast, which it never lets finish (it stubs
  requestAnimationFrame first), so its shots show no rider.

## Skin / camera (index.html from horse-skin.html)
- closefade1.js - close-up ghost strands (1.8.1-Skin): 10 sections, keep out + fade, camera behind his croup;
  checks the tube's open-end discs are set and that dropping what's seen through them changes the view (> 0.5 %).
  Pictures /tmp/closefade.png and /tmp/closefade_old.png (without). `node closefade1.js [page, default index]` ~33 s.
- legedge1.js - leg edge at the gallop (1.7.10-Skin): 5 sections, every gap at 0.5 / 1.08 m, gallops at 60 fps and
  measures how far the legs' trunk-riding edge sits from where the one skin's frames carry the same point (passes
  < 1 mm; main 1.7.10: 170 / 37 mm). Close-up to /tmp/legedge_<gap>.png. `node legedge1.js [gaps]` (env SIDE=-1 =
  picture from the other side). ~1 min.

## Show hidden buttons (live.html)
- showhidden1.js - v1.5 one "Show hidden buttons" system: walks no rider / riding / on foot / cart / springs off /
  Brain / long horse odd-even and checks every tagged control and hint is shown, hidden (Show hidden off) or greyed and
  unclickable (Show hidden on); F / J / V / gait keys do nothing while their button is hidden; with Show hidden on
  the layout never moves (hitch cart); the pressed control stays put; the switch starts off after a reload; source check that no `.disabled =`, `style.display`, rideOnly / off-now are left.
  Prints timings per part. `node showhidden1.js` ~55 s (2026-12-04: the 3D picture isn't drawn after load - the
  frame loop keeps running, so toast builds finish; was ~5 min). Env DRAW=1 draws as before; STALL=<s> (default 240)
  stops the run and names the stuck part if one part hangs. Env PAGE = page for the source check.

## Long horse walk <-> stand (1.7.1)
- stopstart1.js - trot then stop then walk off with body sections; back-type section legs and his own hind legs must
  settle into the standing pose (~2.6 deg by 2 s) and not snap when setting off (biggest one-frame jump ~10 deg).
  One case per run: `node stopstart1.js ../../horse-main.html ss.html 1 0` (sections, first step 0 = front / 1 =
  behind). ~1.5 min per case.

## Long horse canter / gallop and gait changes (1.7.2)
- gaitstop2.js - sets off into a gait, holds it, stops, then trot -> gait -> trot -> walk; prints the biggest one-frame
  jump of the replayed hind legs (vs his front legs) and the distance from standing after the stop. Run it with 0
  sections for the reference (no replay): 1.7.2 matches it at every gait. `node gaitstop2.js ../../horse-main.html
  gs.html 3 1 4` (sections, first step 0 front / 1 behind, gait 2-4). ~1 min per case; 3 cases in parallel ~2 min.

## Herd (one duplicate system, phase B / M4)
- herd1.js - Dev > Herd > + Add horse: horse 2 has 4 legs, 4 hooves, body + mane + tail, its own hair materials; he walks
  off and horse 2 stays put with its hooves planted; horse 2 starts an idle of its own. M4: Control > Horse 2 - add-ons
  unavailable (with the hint), horse 2 walks off under control while horse 1 stays and keeps running; H back to horse 1.
  Hair detail: horse 2 at ~40 m draws a quarter of its strands, no hair shadows; back as before. - Remove horse. Uses the stepped copy golden-mh.js
  writes. `node herd1.js [Rewrite.html]`. ~17 s.

- herdscale1.js - M5: Dev > Herd > Size 0.6 and 1.0 horses driven walk -> trot -> gallop: the small one is 0.6x tall,
  covers 0.6x the ground and its planted hooves slide no more than 0.6x the full-size one's. ~16 s.

## Items (characters and items step 2)
- hfstand1.js - saddle-up.html remodel R4: the small horse's Stand up / Down button - up on his hind legs (forehooves
  off the ground, hind planted, head up), stays up, no walking while up, back down. Saves /tmp/t/hfstand-*.png. ~31 s.
- hfoot1.js - saddle-up.html remodel R3: the Horse-like rider off the horse is the small horse - walk / trot / canter
  and turn with the rider joystick, stops when let go, the rider position follows him; Get on swaps back and mounts.
  Saves /tmp/t/hfoot-*.png. `node hfoot1.js [saddle-up.html]`. ~31 s.
- hfrider1.js - saddle-up.html remodel R1: Dev > Herd > Horse-form rider shows a 0.6x copy of him (rider.hb), not a
  herd horse, updated only while shown. Saves /tmp/t/hf-r1.png. `node hfrider1.js [saddle-up.html]`. ~13 s.
- saddleup1.js - saddle-up.html: Add rider plays the saddle up scene (walk in with the tack, saddle, girth, bridle, mount;
  tack item held -> worn; horse stands still); tapping again mid-scene jumps to the end. Sets window.__quickTack = false
  (the test copy pops the rider in otherwise). Saves /tmp/t/sad-*.png. `node saddleup1.js [saddle-up.html]`. ~30 s.
- saddlefit1.js - saddle-up.html (Saddle types): the saddle sits on his back - stand, gaits, turns, 90 / 180 / Spook, Giddy up!
  for 0 / 1 / 3 sections; skin vs the drawn saddle's underside / top every 2nd frame (sink <= 4, float <= 6, poke <= 0 mm;
  body-side known cases printed, not counted). Needs the stepped copy golden-mh.js writes. SHOT=1: pictures at each
  scenario's worst frame, /tmp/t/fit-*.jpg. `node saddlefit1.js [saddle-up.html] [counts] [saddle type]`. ~3-5 min.
  saddleup1.js / unsaddle1.js take env SADDLE=treeless (etc.) to play the scene with that saddle.
- unsaddle1.js - saddle-up.html: Delete rider plays the unsaddle scene (stages in order, tack held, walks ~12 m off, then
  rider and tack gone); tapping again mid-scene jumps to the end; Add rider afterwards puts the tack back. Saves
  /tmp/t/uns-*.png. Needs the stepped copy golden-mh.js writes. `node unsaddle1.js [saddle-up.html]`. ~30 s.
- items1.js - the tack set item: worn on his back with the rider added (5 parts show together), then through a whole
  Snack (Apple): worn -> held by the rider -> ground -> held -> worn, saddle back on his body. 2c: stash apples are
  items (one eaten, the rest inside), the picked apple inside -> held -> eaten, basket + feed apple are items; Golden
  light: stool none -> held -> ground -> held -> none, flashlight inside -> held -> inside. Uses the stepped copy
  golden-mh.js writes, so run golden-mh.js on the page first. `node items1.js [Rewrite.html]`. ~17 s.

## Multi-horse rewrite golden test (M0) - for Rewrite.html
- export1.js - export.html Dev > Export GLB: standing horse (every body vertex, 11 parts, valid GLB with POSITION / NORMAL /
  COLOR_0 / _REST, hooves on y = 0, his own frame, coat colours, matches CPU skinning of the live mesh in the same frame) and the
  two-legged pushmi-pullyu (two Body parts, cut-away skin left out, pose in extras, one pair of legs down). .glb files and
  page shots in /tmp/export1-*. `node export1.js [page]`. ~1 min 45 s.
- golden-mh.js - records how the main page moves so each rewrite step (M1-M3) can prove it moves exactly the same.
  `node golden-mh.js record ../../horse-main.html` writes the baseline into the folder `golden-rewrite/`;
  `node golden-mh.js check ../../Rewrite.html` compares; `node golden-mh.js list` names the scenarios; add a comma list
  (`... check ../../Rewrite.html gaits,rider`) to run only some. Needs the /tmp/t server on :8765 (Setup above).
  ~3 min for all 14, two at a time (env JOBS).
- Baseline in the repo: **Rewrite.html 2.0.01-Rewrite with phase C1** (re-recorded 2026-12-13 after the user saw both heads
  glancing; main 2.0.01 no longer matches it - the glances are the difference). Before: main **1.8.27** (re-recorded 2026-12-13; main 1.8.28 checked: matches, 161 s; first recorded from 1.8.19 on 2026-12-12). `golden-rewrite/<scenario>.json.gz` + a few
  `<scenario>--<moment>.png` renders. Re-record only on purpose (a deliberate change of motion), and say so in the commit.
- Scenarios (each in its own fresh page): gaits (walk-gallop, gallop turn, skid 180, stop, standing turn, Giddy up!,
  spook) · slide (sliding stops, gallop -> trot) · rider (rising trot, gallop, get off, walk back, get on) · cart ·
  long (3 sections, Brain gait, turn, stop, Giddy up!) · pushmi (backing steps, short steps, trot, 180 hands the lead
  over) · seal (legless galumph) · pmx (every Dev > Pushmi transition button, on and off) · bench (Walk over himself,
  12 sections, coming down) · scene (Stuck between halves) · idle (one-head Groom / Rest a hoof / Stretch / Sit / Lie down / Roll, get up) · pmidle (Nuzzle, Sit, Lie down, Apple basket) · duffle (Snack, Apple scene start to end) · replay (Dev > Replay: step back, step forward, back to live).
- What it saves: every frame every hoof's world position (all hoof meshes in the scene); every 5th frame every bone of
  his body, his state, the tail springs, rider, cart, every section's group + bones, the pushmi-pullyu's bones and PM
  numbers, the transition state; renders from a fixed camera beside him. Check: numbers within 2e-4 (env TOL), renders
  mean diff <= 0.35/255 and <= 0.2% pixels off by > 40 (env PIX). A failing render saves this run's picture in /tmp.
- How it stays repeatable (it matches itself exactly, 0 error, run after run): the page's own loop runs with no time
  passing (__dt = 0) while things load and grow (rider, sections, pushmi parts, test scenes), then it is stopped and
  stepped at 60 fps with rendering stubbed; a frame the browser still had queued is dropped; Math.random is re-seeded
  before every stepped frame and every click, so timers, async builds and events can't shift the numbers.
- For the rewrite: the script reads `window.horse.ANIMALS[0]` when it exists (else today's globals), and needs the
  page to keep `window.horse` (setGait, rearUp, spook, turnBy, pmSet, riderRoot, rfToggle, RF, toggleCart, CART,
  LONG, PM, BENCH, benchStart, sceneGo, SCENE, REC, recGo, refreshAvail, canUse) and the button ids it clicks
  (tL tR tU tack lp1 pmShort pmxWipe pmxRear pmxSpread pmxPinch). Within one frame the rewrite must draw random
  numbers in the same order as today, or tail swishes / idles will differ.
- Known: the rider's walk-off timers after getting off (RF.timers) run on wall-clock setTimeout; the rider scenario
  has matched every run so far, but if it ever flickers, that's why.

## Long horse and grass
- corner1.js  - long-horse-test.html, Cornered by his own body (1.7.11-Long): 180 / Spook / 180 from a walk / ring
               (trot, left held 40 s) / 90x2 (90, wait, 90) / chan + chanwalk (his body laid out as a 2.2 m channel with a
               dead end, gallop / walk in; chanwide = 4.4 m; 30+ sections; measured until Auto first clips; prints the
               top speed in the gap; env MODES = picker moves to run, e.g. jump,stoop,push,back,untangle; XLOG=1 prints
               the planned move)
- scene1.js   - long-horse-test.html: the drawer's Test scene buttons for every Cornered option (60 fps, seeded):
               gallop-<none|near|over|past> = Gallop at himself with that Stop; stuck-<tight|narrow|wide>-<180|spook|walk>
               = Stuck between halves then that move. Prints closest clearance (3D, < 0.75 m = clipping), what he did,
               when Stop fired and how fast, top speed over his body, how he ended. `node scene1.js "" 60` ~200 s;
               args: [page] [counts] [scenes] [modes]; AT=1 prints when / where the closest moment was; SHOTS=1 saves
               top views. Known FAILs (2026-12-05): every stuck-tight / stuck-narrow 180 and Spook (he turns into his body).
               Moves also lr / rl (hold ◀ ▶ alternately, 5 s each). FAST=1: Cross = Keep going.
- standturn1.js - long-horse-test.html: ◀ ▶ held while standing turns him on the spot, eases in against his body and
               rests touching it (never into it), walking on goes along it. ~25 s.
- queue1.js   - live.html from long-horse-test.html: + / +10 / - pressed during the first section build queue up
               (+ then +10, +10, - = 20 sections). ~40 s. in Cornered = Clip and Auto, for each section count; smallest distance between two
               parts of his body > 3 m apart along it (passes >= 0.75 m), side picked and why, heading error, gait
               after. Top views in /tmp/corner_*.png. Renders are stubbed while stepping, so it's quick: `node corner1.js
               [page] [counts] [moves]` (default 3,10,30; env PW, CHROME). ~30 s per count (100 sections ~90 s).
- long2.js, long4.js - triangle counts with N body sections, with the whole body in view
- grass.js, grass2.js, grass3.js - old vs new grass triangles, side-by-side look, cell visibility/counts
- wave1.js   - long-horse-test.html: P1 body wave on his own spine (croup/withers swing and order, lift), Stand
               flat; wave on vs off at Canter and Gallop
- long5.js   - long-horse-test.html (saved as index.html with the same sed lines): leg order F B F B for 1-6 added
               pairs in both odd modes, topline height along the whole back with the biggest step (expect < 2 cm at
               the gallop; ~4 cm standing is the withers ridge on front-type sections),
               side/top shots in /tmp/long5_*.png
- rear1.js   - horse-rearing-up.html (saved as rear.html with the index.html sed lines): rearing on a long horse with
               0-3 sections, One skin and Pieces, at the peak - his end level and on the ground, every pair's hooves
               down, no sharp V along the body, no skin holes, no errors; side / end / waist shots. `node rear1.js tag`
               (~7 min for 0-3)
- skinlook1.js - horse-skin.html (index.html): One skin with Relief / without / Pieces from the same camera at near,
               mid and far, standing; prints mean brightness and local contrast of the coat. `node skinlook1.js tag 7`
               -> /tmp/look_<tag>_*.png (~1 min)
- lod.js     - detail-level colour match (mean RGB of the same section at each level)
- aq.js      - Node-only simulation of the Auto quality controller on jittery fps (counts quality changes)

## UI (live.html)
- drawer.js  - split drawer: phone (collapsed strip, open, collapse on tap) and desktop (drag, saved %)
- toast.js   - background-loading toast states for Add rider / Clothes / X-ray (compares with old.html)
- live.js, live2.js - page loads without errors, dashboard readout; with sections and rider
- load2.js   - loading screen sits above the drawer
- err.js     - loads a page and prints any script errors
- shot.js    - hind-leg hole close-ups (takes page name and output prefix)
- pose*.js   - assorted pose renders (bend, skid, rider variants, gallop crouch, crossing, spook)

Long horse 1.2.x (long-horse-test.html, saved as index.html with the usual sed lines plus
`s#window.horse = { WAVE, BRAIN, LONG#window.horse = { upd: updateHorse, WAVE, BRAIN, LONG#`):
- gaps1.js      - gap sliders: segment positions, F to F / B to B rows hidden or greyed, belly join shown or not
- brain1.js     - Brain gait start-up order for both First step settings
- flicker1.js   - back-pair leg flicker (frame-to-frame jumps per gait)
- joins1.js     - close-ups of the front and end joins (node joins1.js <tag>)

Continuous skin 1.7-Skin (horse-skin.html, saved as index.html with the usual sed lines; the page exposes window.THREE_):
- skin1.js      - build times and triangle counts, no script errors, hole check (rays fired at the skin all round
                  along its whole length must all hit), and One skin vs Pieces shots of the front / middle / end joins
                  standing, walking, galloping and turning: /tmp/skin_<tag>_*.png. `node skin1.js <tag>` (~8 min headless)
- skinload1.js  - live.html: first section through the real + button - longest frame gaps, toast positions and the
                  time of each build step; then skin rebuild time growing to 200 sections and moving a gap slider
                  (~35 s headless)
- joinstop1.js  - the same joins from above
- gallop1.js    - four frames across a gallop stride (body wave)

## Brain gait, long horse sliding legs (1.7.4)
- brainslip1.js - how far each leg pair's hoof slides along the ground before that pair starts stepping (it waits in
  its standing pose). Expect <= ~0.25 m per pair (1.7.3: up to 3.5 m, 12 sections at the walk).
  `node brainslip1.js 12 0 1` (sections, first step 0 front / 1 behind, gait 1-4). ~25 s per case.

## Text selection
- sel1.js - UI text (version number, hints) selects (Selection API + mouse drag on desktop); the game view, buttons and
  sliders don't, and `selectstart` isn't cancelled on UI text; no page errors. Desktop + phone viewport.
  `node sel1.js [url]` (default http://localhost:8765/live.html). ~75 s (most of it page load).

## UI (live.html)
- ui1.js - 1.8.7 UI redesign: drawer and Dev order, Dev starts closed, Info overlay + camera info, floating ◀ ▶ steer, slider ↺ reset, iPhone haptic switches, and the amber pulse on a pressed Test scene / + while its build runs (toggles like Add rider / Hitch cart don't pulse).

## Pushmi-pullyu (stepped copy pm.html; /tmp/t server on :8765)
- pmtrans1.js - Dev > Pushmi transitions: Ring / Poof / Rear and land each turn it on and off and end cleanly; Ring: starts
  at the waist, kick, ring sliding back, tail in, lands with no hinge left; off: back head rears, ring slides to the waist. Stepped copy saved as /tmp/t/pushmi-pullyu.html (or pushmi-backing.html). `node pmtrans1.js [page]` ~30 s.
- shortkick1.js - pushmi-short-kick.html 1.8.41-ShortKick: Ring out hold / drop sliders, 1 -> 2 at the defaults (0.15 s hold, 0.20 s drop) and
  2 -> 1 with the sliders at 0.30 / 0.40; lands smoothly with one thump, ends with no hinge left. Stepped copy saved as /tmp/t/sk.html. `node shortkick1.js` ~20 s.
- sel2.js - a selection in the drawer stops at its visible edge (no drawer scroll, no hidden text) when dragged over
  the 3D view, desktop and phone. Plain copy saved as live.html. `node sel2.js [url]` ~80 s.
- pmbtn1.js - 1.8.10: Pushmi-pullyu button uses Wipe by default and the last pressed Dev transition; the drawer stays
  put through a Wipe / Poof; double tap on a drawer heading scrolls to the top (not on a button); loading text not
  selectable once loaded. Plain copy saved as /tmp/t/horse-main.html. `node pmbtn1.js [page]` ~2 min headless.
- pmcam1.js - pushmi-pullyu.html 1.8.17-Pushmi: camera on a 180 - stays on its end (short, also stretched / squeezed),
  flies to the new leader (5 / 11 sections, pull-back, same angle and distance after), cuts (12 / 30), two 180s in a row,
  Spook at a gallop, off eases back, Snap (old) still jumps; runs the real main loop (frame) with rendering stubbed.
  `node pmcam1.js [page]` on pm.html. ~21 s.
- pushmi1.js - pushmi-pullyu.html P1a: toggle on / off, the back front stands mirrored behind him, its planted hooves slip
  no more than his own front hooves at walk / trot / canter / gallop, it steps, no NaN, back on all fours after Stand,
  sections / cart unavailable while on and it unavailable with a section. ~18 s.

## Pushmi seal crawl (in horse-main.html since 1.8.9; stepped copy saved as seal.html - the pushmi-seal.html fork was deleted 2026-12-11)
- pmseal1.js - legless seal galumph: phase / tip / arch / sink / surge per frame, side views /tmp/seal0..11.png; stopping
  (slip < 1 cm a frame, arch back to 0), backing up flips the leading end, Pushmi off resets. ~50 s.

## Transition recorder (recorder.html; self-contained copy like crossing1.js; /tmp/t server on :8765, rendering stubbed)
- pmreplay1.js - P7 replay Phase 0: the first Ring press builds the second horse, ring and puffs behind the toast and the
  recording is kept (objects appended); frames kept all through Ring / Spread / Pinch on and off; the oldest frame shows
  the second horse / ring / puffs hidden with no cut; a mid-transition frame shows exactly its recorded pushmi uniforms
  after drawn frames; bar names the transition; rec() / show() hooks; live PMX untouched; back to live exact.
  `node pmreplay1.js [page]`. ~15 s.
- pmreplay2.js - P7 replay Phases 1-2: every frame kept during Ring / Pinch (and Spread) on and off, shown again, matches
  what was live when it was kept (objects' world matrices and visibility, pushmi uniforms, the ring's fade; ~1 mm),
  plus Spread's / Poof's puffs (place, fade, size, within their storage steps); Poof run through pmx.start.
  The newest kept frame is skipped (it is the back-to-live point). `node pmreplay2.js [page] [wipe,pinch,spread,poof]`. ~15 s.
- pmreplay3.js - Record puffs OFF: Poof and Spread on / off store no puffs per frame; replayed Poof matches live exactly,
  replayed Spread closely (count 10%, centre 8 cm, size 10% - measured 2% / 2.5 cm / 1%); step back / forward timed;
  back to live exact; on again stores them. `node pmreplay3.js [page]`. ~15 s.
- pmreplay4.js - P7 replay Phase 5: EVERY transition in PMX_T, on and off - each kept frame's state against live (as
  pmreplay2) and screenshots of every 12th kept frame, live vs replayed from the same camera (mean < 0.35 / 255,
  < 0.2% of pixels off by > 40). Rendering stubbed except the screenshots. `node pmreplay4.js [page] [keys]`. ~75 s.

## Animations (animations.html; plain copy in the /tmp/t server on :8765)
- anim1.js - pushmi idles pose set A: each idle bends both necks, Nuzzle's noses meet, Lie down sinks him onto his belly and he gets up, Sit tips him with straight standing legs, walking off ends it, the saddle blocks
  idles (buttons hidden), Random idles starts one by itself. ~6 min.

## Duffle bag (duffle-bag.html, plain copy in /tmp/t)
- duffle1.js - 🍎 Snack: Apple / Empty / Golden light each run to the end without errors; gets off, saddle off and back exactly,
  flaps open and hidden again, one apple out (Apple, Golden), the mouth reaches his hand, the flashlight's light comes on.
  Screenshots /tmp/duf_*.png (SHOTS=0 to skip). `node duffle1.js [apple|empty|golden]`. ~16 min for all three (~6 min each).
- anim2.js - pushmi Lie down is a pose; on his back (only from lying, back to lying after): Apple basket and Thumb war roll him over (both halves upside down), basket on the belly, an apple
  in a mouth, High five: the hooves meet above his belly with a clop and he rolls back by himself. ~6-16 min.
- anim3.js - one-head horse idles: Groom / Rest a hoof / Stretch and look back bend the neck (a hind heel up), Sit (hind end
  down, chest up), Lie down (kneeling: front knees on the grass; hind legs beside the belly, tail on the grass), Lie down stays down, Roll from lying (on his back, tail on the grass, back to lying), Walk while lying gets up in place first; horse vs pushmi buttons; a rider blocks them. ~9 min.
- anim4.js - Dev > Replay with the idles: Groom (only the neck moves) is recorded, scrubbing back shows it, back to live;
  Apple basket's crunch is recorded and a recorded frame shows the apple in a mouth. ~4 min.
- anim5.js - Pushmi-pullyu transitions while lying (1.8.40-Anim): one-head lying -> Pop -> pushmi lying and back with Squeeze,
  both ways with Magic - the idle never ends, he never rises or moves; Ring / Camera hidden while lying; the Pushmi-pullyu button with
  Last pressed = Ring plays Pop; unavailable while getting up. ~3.5 min.
- anim6.js - the same while sitting (1.8.41-Anim): one-head Sit -> Pop -> pushmi Sit (back half sits) and back with Squeeze, both
  ways with Magic - the Sit holds, the back end stays down, no move; a pushmi sitting on his front end flips the ends silently,
  then Squeeze gives a horse sitting on his hindquarters. ~3.5 min.
- duffle2.js - no shaking while he unzips / zips: the rider's wrists' motion reversals per frame (< 3%, no jump > 2 cm). ~4 min.
- duffreplay1.js - Dev > Replay with the Snack (AGENTS.md section 9): each scene is recorded from the stop to back in the saddle
  (no gap > 0.1 s, end frame kept), every kept frame shown again = live (objects incl. parent changes, zip / leather uniforms,
  slack skin, teeth, light, gone apples, reins), pictures live vs replayed (desktop viewport), back to live exact, crunches
  recorded. `node duffreplay1.js [page] [apple,golden,empty]` (DBG=1 lists differing objects). ~2 min for all three.

## Bug fixes on main (bugs-fixes-on-main.html, plain copy in /tmp/t saved as fix.html)
- fixmain1.js - finger scrolling the drawer up over the 3D view never jumps back; sliding the drawer handle keeps the menu in place (part scrolled) or moves it with the drawer (at the top); the mouse over the menu moves the look pointer. ~2 min.

## Slim body (writes its own copy into /tmp/t)
- slimbody1.js - slim-body.html 2.0.04-Slim: Classic default = one-head horse classic, the pushmi-pullyu slims (waist up >= 12 cm at
  the join, back half too, ears on the heads, replay hook, Slimness 0.5 half-way, classic again as one horse, free herd horse stays
  classic); Body Slim saves + reloads, topline unchanged, waist / join pinched, ears, rider ankles. `node slimbody1.js [page]`. ~110 s.
