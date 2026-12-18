# Horse done log

What's DONE and what each finished piece is about, moved out of the roadmaps on 2026-12-04 (user's ask).
Plans and open work: [horse-roadmap.md](horse-roadmap.md), [long-horse-roadmap.md](long-horse-roadmap.md).
Who does what: [coordination.md](coordination.md). Newest first within each part.
Where things stand (status log): [horse-status.md](horse-status.md).

## Main page versions (horse-main.html)

- Version 1.8.28 (2026-12-13, user asked on main): Dev > Pushmi transitions' odds bar editor (tap a slice: number box,
  Set / Cancel) is now built on the tap and removed on Set / Cancel instead of hidden with style.display (AGENTS.md section 5).
  Tests: showhidden1.js all pass; live check: tap opens one row, Set applies (Ring 30% -> 50%) and removes it, Cancel removes it.

- Version 1.8.11 (2026-12-10, user asked on main): the Ring transition rebuilt (was Wipe; the Pushmi-pullyu button's
  default). On: the ring grows out from under the skin at his waist while he kicks back (back half hinged up 28 deg
  about the waist, hind legs straight out behind), slides back along him - his hindquarters, hind legs and tail go
  into it, the back head's half comes out of it in the air (neck stretched out level) - then the back half lands on
  the back head's forelegs (thump), the neck lifts and the ring fades past its nose. Off: the back head rears up
  (38 deg, whinny), a ring fades in past its nose and slides to the waist swallowing it, his hindquarters come back
  out of it with the hind legs hanging down, he lands (thump) and the ring shrinks back under the skin. The ring never
  touches the grass. Both bodies are cut on the ring's plane (coat shader:
  second plane uPmClip2 / uPmAnd / uPmAll, legs cut too). Tests: pmtrans1.js (Ring checks rewritten) 44 s, pmbtn1.js
  154 s (waits for the longer Ring), showhidden1.js 44 s, pushmi1.js 15 s (its two "off" checks with sections fail on
  1.8.10 too - not from this).
  Then (user, same day): the back head's forelegs fold forward along its body while it's up (coming out of the
  ring, and while it rears), and his hind legs come back out of the ring stretched out behind like the kick; all of
  them unfold to land. pmtrans1.js 45 s.
  Then the ring tilts with the hinge so it sits square to his backbone (the cut tilts with it); it still never
  goes into the grass. pmtrans1.js 43 s.
  Then the back head's mane slides out through the ring like the body (its own copy of the mane material with the
  clone's cuts, pmManeMat) instead of showing all at once past it. pmtrans1.js, pushmi1.js.
- On main after 1.8.10 (2026-12-10, user asked on main; version number not changed): taps and selections on the 3D
  view stay off the drawer. A touch / click whose point is inside the view's box but that the browser sends to the
  drawer (iOS can hit-test fixed panels out of step after the page itself scrolls) is dropped, and the page itself is
  kept from scrolling. A text selection in the drawer stops at its visible edge: dragged up / left over the view it no
  longer scrolls the drawer or selects the text hidden behind the view. Waiting on the user to check on the iPhone.
  Tests: sel2.js (new; the tap guard can't be made headless) 83 s, sel1.js 93 s, showhidden1.js 43 s, pmbtn1.js
  141 s, drawer.js 139 s.
- Version 1.8.10 (2026-12-10, user asked on main): the Pushmi-pullyu button turns him on / off with a transition -
  Wipe (the ring) by default; pressing Wipe / Poof / Rear and land in Dev > Pushmi transitions makes that one the
  button's transition (marked on; not remembered over a reload). With body sections, where Wipe can't run yet, the
  button uses Poof. Double tap on the drawer (headings, hints, empty space - not a control) jumps it back to the top.
  Fixes: the drawer no longer jumps when a transition swaps him after the press (Keep place now holds the pressed
  control while it is on screen, else whatever is at the top of the drawer, instead of only for 2 s after a press);
  the loading screen is fully hidden once loading is done (its invisible text could be selected through the view).
  Tests: pmbtn1.js (new) 118 s, pmtrans1.js 32 s, showhidden1.js 37 s, drawer.js 108 s, sel1.js 75 s (now waits for
  loading to finish - before, its drag landed on the loading screen).
- On main after 1.8.8 (2026-12-08, user asked on main; version number not changed): opening scene - gallop, trot, 5 s
  later walk, then stand, with the camera going once round him (INTRO) once he has come to a standstill (2026-12-08; it used to circle while he galloped). It opens on a low side-on shot (azimuth 21.6 deg, elevation 1.1 deg, 7.37 m); without the tap the camera stays at the default. The player can take over at any time: driving
  the horse ends it, moving the camera ends only the orbit. It only plays if the screen is tapped
  while loading (or ?intro in the address); otherwise he starts standing.
  Test: intro1.js. Also: new loading text that sizes itself; the phone drawer no longer jumps when touched after the
  divider, and at its top the tall divider pushes it down (divider1.js).
- Version 1.8.7 (pushed 2026-12-07, user-approved draft, on main): UI redesign. Drawer: Controls (was Move), Horse (X-ray,
  Sound), Rider, Accessories (Basket, Cart), Long horse (Body sections, Legs), Info (fps, Auto quality, camera info +
  Copy), Dev (collapsed, starts closed every load: Test scenes, Camera, Long horse extras, Horse extras, Hair, Show
  hidden buttons), About above the version. Viewer: Info button + panel (fps, camera info, Copy), floating ◀ ▶ steer
  (hold; hidden while the joystick drives the rider, rule steerFloat). Per-slider ↺ reset (like Mixmo). iPhone / iPad
  haptic tick on buttons (Mixmo switch trick, no Android vibrate; no tick when a tap does nothing). The pressed button
  pulses amber while the build it started runs (Test scenes, + / - sections); only the one you pressed. On / off toggles
  (Add / Delete rider, Clothes, Anthro, Basket, Hitch cart, X-ray) don't pulse. Tests: drawer.js (phone gait tap -> ▶ arrows), showhidden1.js (opens Dev), new ui1.js.
- Version 1.8.6 (pushed 2026-12-06, user asked on main): Handover row + its hint hidden while Basket is off (new AVAIL
  rule `basket`, through the Show hidden buttons system; greyed with Show hidden buttons on).
- Version 1.8.5 (pushed 2026-12-06, user asked for it straight on main): the amber pulse on 90 / 180 / Spook / Giddy up! /
  Give apple now fades back to normal (0.7 s ease-out from wherever the pulse was) when it stops, instead of snapping off.
  One helper setBusy() replaces the three .busy toggles (turnUI, updateRear, feed). Tests: pulse1, feedpulse1 passed.
- Version 1.8.4 (pushed 2026-12-06, user approved: "merge agent 1 work over main"): long-horse-test.html merged (three-way:
  base main 1.8.0, ours long-horse-test.html 1.8.0-Long, theirs main 1.8.3; only the version label clashed). Brings:
  in-game Test scenes (Gallop at himself + Stop picker, Stuck between halves + Gap picker; they grow his body to the
  length they need), Cross toggle (Slow down / Keep going), the 30 deg elbow cap on standing ◀ ▶ turns (partial fix
  for the join squeezing into itself), wider / gentler hump over a stretch he crosses (partial fix for the stoop +
  jump clip), Stand calls off Back up / Untangle (details in the agent 1 entries below). Hot spots: main loop
  (updateHorse: sceneTick, speed target, standing turn), drawer UI (Cross toggle, Test scene rows), setGait,
  cornerFence, crossUpdate, version number. Tests on 1.8.4: handover1 (47 s), pulse1 (19 s), feedpulse1 (27 s),
  basket1 (116 s), closefade1 (40 s), showhidden1 (51 s), standturn1 (28 s), scene1 at 60 gallop / walk-on (60 s)
  + FAST=1 (29 s), corner1 10 / 30 (108 s) - all passed. Fork: long-horse-test.html 1.8.4-Long (= main).
- Version 1.8.3 (pushed 2026-12-06, user asked for it on main after 1.8.2):
  - Apple handover picker (rider section, "Handover"; user: "Both, with buttons so that I can choose"). The bug: his hand
    went straight for the horse's mouth while the head was still coming round, so the arm stretched to 1.74x its length
    (still 1.43x with the head fully round); there since the feature, not from 1.8.1. Meet halfway (default): the hand
    only goes 0.9 of the arm's reach toward the mouth and the horse's neck and head bend to it (feedHeadIK: CCD over
    head / neck3 / neck2 / neck1, per-bone limits, blended in and out) - no stretch. Wait, then reach: the hand holds the
    apple by his thigh until the head is round, the head comes half the way, then he reaches (max stretch 1.24x; the
    timeline after the reach is 0.8 s later). Old: as before. The long reach to the cart keeps its stretch in every mode.
  - Giddy up! with the cart hitched when he has 6+ legs (1+ body sections): the cart is behind his sections, so his
    front can rear (user). New AVAIL rule `rear` (`!CART.on || LONG.n > 0`) on the Giddy up! button; rearUp() checks it,
    so Space and tapping the horse follow it too. Plain horse in the shafts: hidden as before (it already did nothing).
  - Hot spots: drawer markup (Handover row + hint, data-when="rear" on Giddy up!), AVAIL, rearUp, updateFeed, updateTack
    (feedHeadIK after the horse's pose: head / neck bones), version number.
  - Tests: new handover1.js all passed (55 s: Old 1.74x, Meet 1.00x, Wait 1.24x; lips within 1.6 / 3.3 / 2.8 cm of the
    apple at the bite; shafts hide Giddy up!; 6 legs + cart rears, cart moves at most 0.4 cm a frame); pulse1.js (21 s),
    feedpulse1.js (34 s), showhidden1.js (54 s) all passed.
- Version 1.8.1 (pushed 2026-12-06, user asked for it straight on main as 1.8.1, no fork):
  - Basket within the rider's reach: it sat on the hips bone, which the long horse carries to the far end of the line,
    so with sections the basket rode at his tail (up to 33 m from the rider at 30 sections). Now it sits on the loin,
    right behind the cantle (horse x -0.39, BASKET.X / BASKET.Y), which stays with his front half however long he is
    and while sections are being added. Plain horse: about the same spot as before (8 cm further forward).
  - Give apple pulses amber like 90 / 180 / Spook / Giddy up! (same .busy class + turnPulse) instead of the old
    "Stand still first" toast: from the press, through the wait while he's moving (he feeds as soon as he stands still;
    press again while it waits to cancel), until the apple is eaten. His own idle feeding pulses it too (user).
  - Hot spots: drawer CSS (.busy selector), the Give apple click handler, updateFeed, buildBasket (basket now on
    B.loin), version number. Rider hint text updated.
  - Tests: new basket1.js (0 / 1 / 3 / 10 / 30 sections, stand / walk / gallop / 180, growing 0 -> 22 while walking,
    apple from the basket at 30 sections) all ok, 119 s (main 1.8.0 fails it: 33.6 m at 30 sections); new
    feedpulse1.js all passed, 32 s; pulse1.js all passed, 19 s; showhidden1.js all passed, 51 s.
- Version 1.8.0 (pushed 2026-12-05, user approved: "agent 1 can merge whatever he has done so far as main v1.8.0"):
  long-horse-test.html merged (three-way: base main 1.7.12, ours long-horse-test.html 1.7.12-Long, theirs main 1.7.13).
  Brings "Cornered by his own body": steer away on 180 / Spook (wall-following), the fence (looks ahead, squeezes
  through gaps slower the narrower they are, stuck timer), walked 90s, queued + / - while sections load, the ladder
  (Auto: go round -> across (walk on his back over a stretch lying across, or push aside a too-narrow gap) -> untangle
  -> clip; picker: Auto / Steer / Jump / Stoop / Push / Back up / Untangle / Clip), crossing himself at a walk,
  standing ◀ ▶ turns that ease in against a body and stop touching it, walking on his back / resting on it when
  stopped, the path-growth fix (his body cut chords across turns at a slow walk) and sections lining up behind him
  while he stands (details in the agent 1 entries below). 6 clashes, all in updateLong and the version: 1.7.13's
  section height offsets (yOff, groundPair, join easing) now add his lift over his own body; groundPair measures from
  his back where he's over his body and ignores his front's climb; crossPose's fold / crouch uses 1.7.13's 6-bone
  front legs (as rearBend). Hot spots: main loop (updateHorse: speed target, turning, backing up, root lift / pitch;
  updateLong: path recording, sections, hips), solveAllLegs (front fold), drawer UI (Cornered picker, Long horse
  buttons' handler), version number. Tests on 1.8.0: corner1.js 3 / 10 / 30 / 100 all ok (278 s), standturn1 (21 s),
  frontleg1 (2 s), stoplen1 (19 s), pulse1 (15 s), legedge1 (35 s), queue1 (34 s), rear1 (331 s), showhidden1 (40 s),
  sel1 PASS desktop + phone (70 s) - all passed. Fork: long-horse-test.html 1.8.0-Long (= main).
- Version 1.7.13 (pushed 2026-12-05, user approved): gait-fix.html merged (three-way: base main 1.7.12, ours gait-fix.html
  1.7.12-Gait, theirs main 1.7.12; main unchanged since base, no clashes). Brings: amber pulse on 90 / 180 / Spook /
  Giddy up!, the slow stop fix (section legs ease to a square stand as the body brakes), front-type sections with his
  real front legs, ground the stance, and the gallop join step fix (details in the agent 3 entries below). Hot spots:
  drawer UI (CSS .busy pulse), updateLong, poseTrunk (stores offF / offH), version number. Tests on 1.7.13:
  frontleg1.js (74 s), stoplen1.js (38 s), legedge1.js (56 s), pulse1.js (29 s), showhidden1.js (65 s), sel1.js PASS
  desktop + phone (85 s), rear1.js (6.9 min) - all passed. Fork: gait-fix.html 1.7.13-Gait (= main).
- Version 1.7.12 (pushed 2026-12-05, user approved): text can be selected again (user, iPhone: nothing could be
  selected, not even the version number). The 1.7 iOS guard turned selection off for the whole page (CSS on html /
  body / *, plus a selectstart listener that also threw on text-node targets). Now only the 3D view, the toast, the
  splitter and the controls (buttons, labels, selects, sliders, checkboxes) block selection and the long-press
  callout; hints, the version number and readouts select and copy normally. Double-tap guard unchanged. Hot spots:
  drawer CSS (top of the style block) and the iOS guard block. Tests on 1.7.12: sel1.js PASS desktop + phone (86 s;
  fails on 1.7.11 as expected); showhidden1.js all passed (46 s). drawer.js times out on a tap, the same on 1.7.11
  (stale test). Forks pick it up on their next rebase (steps in coordination.md).
- Version 1.7.10 (pushed 2026-12-04, user approved): wind.html merged (three-way: base main 1.7.9, ours wind.html
  1.7.9-Wind, theirs main 1.7.9; no clashes) - smooth tail during Giddy up! on a plain and a long horse (details:
  "Wind: tail jitter during Giddy up!" below). Tests on 1.7.10: tailjit1.js all passed (39 s); tailroot1.js all
  passed (16 s); springs.js all passed (22 s); showhidden1.js all passed (6.5 min); rear1.js 0-3 sections all passed
  on the same code as 1.7.9-Wind (8.0 min). Fork: wind.html 1.7.10-Wind (= main).
- Version 1.7.9 (pushed 2026-12-04, straight on main - user's ask): Camera close-up "Fade what's in the way" is off by
  default (CAMF.between false, its pill starts unlit, shader uniform 0). Not saved between visits, as before. Test:
  showhidden1.js all passed (4.9 min); a quick check that it starts off and turns on when tapped, no errors. Forks
  horse-skin.html / horse-rearing-up.html / long-horse-test.html = main (1.7.9-Skin / -Rear / -Long).
- Version 1.7.8 (pushed 2026-12-04): horse-rearing-up.html merged (user: 1.7.7 still reared a long horse the old way -
  his end tipped up ~58 deg, the first pair lifted ~77 cm). Main unchanged since 1.7.7, so the merge is the rear fork
  as it was. Brings "Giddy up!" (rearing renamed in the app), the centaur rear on a long horse (line stays level, his
  end level), the 3 nearest pairs crouch 100 / 65 / 30 % with front-type pairs matched to hind ones, Giddy-up crouch
  (9 deg) / Giddy-up spread (3) sliders. Tests on 1.7.8: rear1.js all passed 0-3 sections (6.4 min); skin1.js 0 holes
  stand / walk / gallop / turn (8.1 min); showhidden1.js all passed (4.7 min); brainslip1.js PASS (31 s);
  tailroot1.js all passed (11 s); slidestop1.js all ok (10 s); stopstart1.js 1 section: same as 1.7.6 (32 s).
  Forks: horse-rearing-up.html 1.7.8-Rear and long-horse-test.html 1.7.8-Long (= main).
- Version 1.7.7 (pushed 2026-12-04): horse-skin.html merged (three-way: base main 1.7.2, ours horse-skin.html
  1.7.2-Skin, theirs main 1.7.6; only the version line clashed). Brings: the long horse's continuous skin ("Body: One
  skin / Pieces", One skin default), Camera close-up (Fade default), X-ray for the skin, the coat look fixes (muscle
  swells kept, coat mottling and hair grain keep their contrast across gaps) and the Relief switch (crease between
  units + rib hint, on by default). Details: docs/long-horse-roadmap.md, skin sections. Tests on 1.7.7: skin1.js 0
  holes stand / walk / gallop / turn, no errors (6.3 min); showhidden1.js all passed (3.8 min); brainslip1.js 12
  sections walk PASS (24 s); tailroot1.js all passed (11 s); slidestop1.js all ok (10 s); stopstart1.js 1 section,
  both leads: 2.3 deg by 2 s, biggest jump 9.9 deg - same as 1.7.6 (27 s each). Forks rebased: horse-skin.html
  1.7.7-Skin (= main), horse-rearing-up.html 1.7.7-Rear and long-horse-test.html 1.7.7-Long (rear fork re-merged
  with base = the old 1.7.2-Skin, since it already had the skin; only the version line clashed).
- Handover (2026-12-03 13:50): the user hands the remaining bug fixes to the next agent (ask the user for your role
  and the bug list). Then the multi-horse rewrite (plan approved, below), starting with M0 - see tests/horse-tests
  README for why golden-mh.js hung and how to fix it.
- horse-rearing-up.html 1.7.2-Rear (2026-12-03 15:25, work in progress): long horse rearing. Main rears about a hip
  that has moved to the end of the line, so the back folds at the cut and (1 section) his end hindquarters tip up 50
  deg. Here the first section sits in his body's frame while rearing (legs under his hip, crouched like his own hind
  legs), the path is held, sections behind stay at standing height with standing legs, end hindquarters stay level.
  Still open: a V-shaped dip at the joint behind the first section (the continuous skin in horse-skin.html may smooth
  it), and the tail flicks out with 1 section.
- Version 1.7.4 (pushed 2026-12-03 19:15): Brain gait, very long horse, sliding legs fix (built straight on main,
  user's ask). A leg pair waits for its turn in its standing pose, which rides along with the body, so it slid: pair k
  started k x 0.22 s after setting off, and with 12 added pairs the last one slid ~3.5 m at the walk before its first
  step (First step: front legs slightly worse, the forelegs take the first turn). The start ripple now also runs on
  distance: every pair has started by the time the body has moved BRAIN_REACH = 0.25 m, so on a long horse the wave
  runs faster down the body. Worst slide before a pair starts: 3.48 -> 0.25 m (walk), 0.86 -> 0.25 m (gallop).
  Changed code: brainUpdate only (no hot spots). Test: tests/horse-tests/brainslip1.js. Still open, found while
  testing: front-type section legs slide during their stride too (plain sine swing, not matched to ground speed) -
  waits for the multi-horse rewrite ("Long horse foot planting" under its steps, user 2026-12-03); sections added
  while standing still bunch up at the end of the short saved path until he walks (not decided yet).
- Version 1.7.3 (pushed 2026-12-03 19:00): wind.html 1.7.2-Wind merged (main unchanged since 1.7.2, so a straight
  copy). Tail root fix: the solid black wedge was NaN normals on the top 3 points of every tail strand (Strands bug,
  which also made the mane float above the crest - both fixed); the dock arches out a little then down; long hair roots
  on the top and sides of the dock from the tail head, underside bare, like a real horse; coat ends at the dock with a
  soft edge. Details in "Wind: tail root fix". wind.html stays as the wind working copy (now 1.7.3-Wind).
  For forks based on 1.7.2 (horse-skin.html, horse-rearing-up.html): rebase onto 1.7.3. Changed code: Strands.add
  (side / normal per point, optional root fade), defineAnatomy (DOCK line, dock is two round cones on tail0),
  buildHorse (dockDark dock colour, tail strand roots). No hot spots, no bone or UI changes.
- Version 1.7.2 (pushed 2026-12-03 14:12): long horse canter / gallop and gait-change
  fix (1.7.1 only covered walk <-> stand). The replayed back pairs read one bin past the recording, which still held
  the pose from a stride ago - after a gait change that's the old gait (pops of 60-74 deg at canter / gallop -> trot,
  70 deg walking off a canter). And at canter / gallop 2-3 phase bins pass per frame and all got the same pose, so
  replayed legs moved in jerks. Now each bin holds the pose at its exact phase (interpolated between frames) and the
  replay blends into his live pose instead of reading past the recording. Biggest one-frame jumps now equal his own
  unreplayed hind legs at every gait (tests/horse-tests/gaitstop2.js); stopstart1 unchanged (2.6 deg, walk-off 9 deg).
- Version 1.7.1 (pushed 2026-12-03 13:45): long horse walk <-> stand fix. After a
  trot, stopping left the 2nd leg pair (the back-type section, white sock) frozen mid-stride (~16 deg off standing,
  forever) - the replay of recorded hind poses stops with the phase and its age fade waited up to 30 s. Now every
  replayed pair eases into his standing legs as he slows, and when he sets off old recorded poses are ignored
  (per bin), so the 30-44 deg one-frame snap is gone (now ~10 deg = normal hoof flick). Both first-step settings,
  odd and even counts. Test: tests/horse-tests/stopstart1.js; flicker1 unchanged.
- Version 1.7 (pushed 2026-12-03 12:35): Brain gait is the default; iOS guard (no
  double-tap zoom, no text magnifier / callout on the UI); Show hidden buttons: with it on, nothing appears or
  disappears (only normal / grey, layout never moves - fixes the Hitch cart hint jump), starts off on every load (not
  remembered), and the control you pressed stays put when others hide / show.
- Version 1.6 = 1.5 + the long horse Flank tuck toggle from 1.4.1-Long, merged
  2026-12-03 11:40; the toggle and its hint follow Show hidden: they only apply with body sections).
  1.5 = 1.4 + one "Show hidden buttons" system, built straight on main.
- Merged so far: rider work (1.3), long horse + horseback polish (1.4). Wind and rider are incomplete on purpose:
  they wait for the multi-horse rewrite (user, 2026-12-03).
- Everything in the forks is merged (Flank tuck, commit d943209, went in as 1.6).
- NEXT: the multi-horse rewrite - plan approved below ("Multi-horse rewrite - PLAN") (several horses with their own skeleton, legs, state, gait engine and tail springs;
  includes horse types T0). Then wind and rider carry on, horse separation, rider as a second horse (types T8).
  Continuous skin (long horse) doesn't depend on it and can go before or alongside.
- Continuous skin + Camera close-up + X-ray on long horses: built in horse-skin.html (1.7.2-Skin, 2026-12-03), waiting
  for the texture fix (the One skin lost the coat's texture look, user 2026-12-03) and merge approval; Camera
  close-up default set to Keep out + See-through (would go into horse-main.html as the next
  version; user picks the number). Handed over 2026-12-03 15:55 - see "Handover" in docs/long-horse-roadmap.md.
- rider.html (rider-1.3) and long-horse-test.html stay as working copies; both are still based on 1.3 / 1.4, so they
  rebase onto the current main page (1.7.4) before new work.
- Horse types: own fork (e.g. horse-types.html), plan in docs/horse-types-plan.md; its T0 step is done inside the
  multi-horse rewrite.
- 1.4 history: long-horse-test.html rebased onto 1.3 (0bdee00), merged as 1.4 (2b6eba2) - added the long horse block
  (LONG, sections, joins, gap sliders), BRAIN, WAVE, restoreHips() at the start of updateHorse, hips bone moved to the
  end of the line while LONG.n > 0. Rider merged as 1.3 (30347c7).


## Crossing test + replay recorder (agent 6, crossing-test.html 1.8.8-Crossing, 2026-12-07) - DONE, merged as Version 1.8.8
Built with the user in one chat (2026-12-06 / 07) as an artifact, then added as a fork on main 1.8.7.
- Walk over himself (Dev → Test scenes, next to main's two scenes; Repeat + Across rows show while it runs): grows him to
  60 sections (a longer body stays), lays his body so a stretch lies across his way 6 m ahead, he settles 0.8 s then
  walks over it. The whole body streams over the crossing (top) and under it (bottom) until his tail has passed; Repeat
  lays it out again. Across: Stoop + jump (forces planCross('auto') ~4.5 m out, Auto might go round) / Jump / Stoop / Auto.
  Main's own Test scene buttons stop it and hand the camera back to Free. Nothing starts on load (user).
- Test camera (Dev → Camera, only while it runs): Side (from the side of the horse going over) and Low (low beside the
  stretch underneath), fixed on the crossing point, drag = swing round it (left / right fixed the right way round), up /
  down = height, pinch / scroll = closer; each view keeps its angle until Reset views. Switching snaps there in 0.26 s
  like Blender's numpad (orbit blended the short way between test views, pose blended to / from Free); the view button
  on the player or numpad 1 / 3 / 0 (not 1-5, those are the gaits). Grass, ground, shadows and section LOD centre on the
  crossing while a test view shows. Info's camera text / Copy describe the test camera. Split screen (both views) is kept
  in the code, not offered, for a picture-in-picture view later (user).
- Replay recorder (Dev → Replay, first subsection, above Test scenes; works in any scene and normal play): player row
  (view button, ❙◀ / ▶ ❚❚ / ▶❙, scrub bar, live / still / -0.42 s), Record slider 0 (off) - 60 s with an MB estimate
  (~21 B per object per frame; 60 sections ≈ 98 MB for 60 s), Speed ¼× ½× 1×. Keeps 30 frames a second of watching
  (every stepped frame), only while a hoof has moved > 1 mm since the last kept frame (standing still is cut out).
  A kept frame = every scene object's position, 16-bit rotation, visibility (+ scale / hand-set matrices where used) and
  the moving shader values (hair time / wind / gust / strands / clumps, grass sway). Past frames are only put back,
  never simulated; the live frame is kept at full precision when you leave it, so coming back is exact. Play from a past
  frame runs the recording forward and then he carries on live. On past frames the game camera stays locked on him (no
  lag; the lagged follow looked worse, user) and the skin's cut discs are worked out from the shown frame (both were the
  scrub jitter). Hoof, skid and whinny sounds are kept with their frames and played again going forward one frame at a
  time. Keys: , . (and ← → while paused).
- No haptic tick on any button in the Dev drawer (user); elsewhere as main.
- 1.8.7.2 (user): a stretch that went over his body comes down (1.2 s) once nothing of him is left under it, instead of
  the rest of him climbing over nothing (the lift stayed written on the path until his tail passed it). Path points of
  one crossing share a `hop` (hopUpdate / hopK / ptLift); back up if his body comes back under it; the walk limit ends
  too. Walk over himself runs 4 m longer to show it. Test: crossdown1.js. Harder crossings: crossmore1.js.
- 1.8.7.3 (user): the phone divider's top edge stays at the bottom of the viewer; touching the handle grows it downward
  only (was: both ways, into the viewer). Dragging no longer jumps the divider to the finger. Test: divider1.js.
- 1.8.7.4 (user): the version also shows at the top of Info, copied from `#ver` (edit only that line).
- 1.8.7.5 (user, frames 990 - 1000 of Walk over himself): he starts coming down as his rump reaches the line and is down
  0.29 s later (was: 1.2 s, starting 1.5 m later).
- 1.8.7.6 (user): Apple handover moved from the Rider section to its own Dev section; greyed while the basket is hidden
  (no rider, or Basket off), never hidden: opted out of Show hidden buttons (`data-grey`). (Main had it in Rider until 1.8.8.)
- 1.8.8 (user: merge, recording on at the start): main had not changed since 1.8.7, no conflicts. If his body comes back
  under a stretch that came down (backing up) it rises in 0.5 s. Main loop: the frame's own `dt` is now `rdt`, and `dt` =
  his time (0 while paused); the stepped tests patch either name. scene1.js: 22 stuck-between-halves turns clip, the
  same 22 as on 1.8.7.
- Tests: crossing1.js (new, 37 s, all passed), showhidden1.js on crossing-test.html (50 s, all passed), drawer.js (2 min 25 s, no errors).

## Version 1.7.6 (user, 2026-12-03 19:45): tail Stiffness and Push default to 3.00 (were 1.00)
- Hair panel sliders and HAIR.k / HAIR.g start at 3 / 3 (not saved, so every load starts there). gait-fix.html
  follows as 1.7.6-Gait. springs.js: "default" case is now 3 / 3 (old 1 / 1 kept as "1x"); all passed (15 s):
  at 3 / 3 the tail swings ~3x further on a stop from a gallop and ~4x in turns, no blow-up, settles at rest.

## Ground the stance (agent 3, gait-fix.html 1.7.12-Gait, 2026-12-05) - merged as 1.7.13

- Gallop float left over from the front-leg fix: front-type pairs landed 3-4.5 cm high, and (found with a new
  every-vertex hoof check) their toes also dipped 5-9 cm into the ground, back-type up to 12 cm. User's pick:
  "ground the stance".
- groundPair (updateLong, after each section's legs are posed): while one of a pair's hooves is down (its lowest point,
  from a ring of sole points, within ~3 cm of the ground, fading out by 12 cm where both are in the air), the section
  is nudged up or down so that hoof meets the ground line (a standing hoof's lowest point). The nudge is eased
  (GROUND_EASE 0.04 s) so it never pops; standing still nothing moves; faded out while rearing (rearBend does that).
- Trade-off measured (10 sections, gallop): quicker ease = less dip but more jolt in the body. 0.04 s: hooves dip at most
  2-4 cm for a moment as they land (was 5-12), the fetlock drops like his own (15.9-16.9 vs 16.0 cm), section vertical
  speed max 2.2 m/s (1.53 before; instant 3.95 = jolty, 0.06 s = 2.05 but dips 3-5 cm).
- Found, not changed: his own hind hoof digs ~11 cm into the ground at the gallop (also on main).
- Hot spots: none of the shared ones (updateLong section heights only).
- Tests: frontleg1.js tightened (fetlock vs his own, no floating, no digging past 5 cm, every vertex of the hoof) - all
  passed (58 s; 1.7.11-Gait without grounding fails 11); stoplen1.js all passed (23 s); legedge1.js all passed (43 s);
  rear1.js 0-3 sections, One skin + Pieces all passed (6.3 min). Shots: project files agent3-front-legs/gallop-ground-stance.png.

## Gallop join step fix (agent 3, gait-fix.html 1.7.12-Gait, 2026-12-05) - merged as 1.7.13

- User's shots (50 sections, gallop, One skin): a step / notch in the skin where his front body meets the first
  section, and further along the line. Caused by the front-leg + ground-the-stance work: each section got its own
  height offset (his body height a little later + the stance nudge), up to 12-19 cm at the gallop, so neighbours and
  his front body / hindquarters no longer lined up. Main doesn't have it.
- Fix (updateLong, just before brainOwnLegs): the offsets are eased along the line from his front body (0) to his
  hindquarters (LONG.endOff, also used for LONG.end.y). A neighbour may differ by SEC_STEP 1.5 cm at the two joins,
  growing to SEC_STEP_MID 5 cm three sections in. What the body can't take moves into the legs: the shoulder blade /
  hip bones slide in their section by the rest, at most LEG_SLIDE 10 cm, so the hooves still meet the ground.
- Measured (10 sections, 60 fps, worst over 5 s): front join step walk 1.5 / trot 1.1 / canter 1.5 / gallop 1.8 cm
  (was ~12 at the gallop); worst neighbour step 3.7 / 5.0 / 5.0 / 6.5 cm; leg root slide 1.4 / 3.4 / 7.0 / 10 cm.
  Screenshots: front join matches main 1.7.12 frame for frame; mid-line legs stay attached.
- Hot spots: none of the shared ones (updateLong section heights, section leg root bones).
- Tests: frontleg1.js all passed (66 s), stoplen1.js all passed (35 s), legedge1.js all passed (54 s), rear1.js all
  passed (6.1 min), joins1.js + gallop1.js shots ran clean (54 s / 30 s).

## Giddy up! pulse + rebase onto main 1.7.12 (agent 3, gait-fix.html 1.7.12-Gait, 2026-12-05) - merged as 1.7.13

- Rebased three-way (base main 1.7.11, ours 1.7.11-Gait, theirs main 1.7.12): only the version line clashed; 1.7.12's
  text-selection fix came in cleanly. Label now 1.7.12-Gait (user).
- Giddy up! pulses amber like the 90 / 180 / Spook buttons (user: consistency), from the press (including the wait while
  he slows to a stand) until he's back on all fours. Same `.busy` class and `turnPulse` animation, set in updateRear.
  Hot spots: drawer UI (CSS comment only), main loop untouched.
- Tests: pulse1.js all passed (16 s; now also Giddy up! standing and from a trot, and checks Giddy up! doesn't pulse
  during turns); sel1.js PASS desktop + phone (77 s); stoplen1.js all passed (22 s); frontleg1.js all passed.

## Front-type section legs copy his real front legs (agent 3, gait-fix.html 1.7.11-Gait, 2026-12-05) - NOT merged yet

- Bug (user, iPhone shot, walk, 10 sections, One skin): the front-type pairs on the body sections looked lighter than
  his own front legs. Cause: they were a 3-bone sketch swinging on a sine (updateLong "front-type legs"): no stance,
  so the hoof slid along with the body (1.5-2 m/s while down at the walk; his own 0.07), no fetlock / pastern, no
  shoulder blade, a sculpted stand-in hoof.
- Fix (user's pick: copy his real legs): front-type sections get his own front-leg joints (shoulder blade, arm,
  forearm, cannon, pastern, hoof - 6 bones a side, from REST) and his real hooves, and replay his recorded front legs
  a little later (BRAIN.D), the same way back-type pairs replay his hind legs. recordHind now records 20 bones (8 hind
  + 12 front, LEG_REC); the shoulder blade is kept in his body's frame with its glide (scapP). replayHind(S, delay,
  seq, front) handles both, including the slow-stop settle. Skin weights (Pieces and One skin) map each leg tag to
  its own bone; rearBend uses the arm / forearm / cannon and the hoof bone.
- Gallop: a pair replaying a stance from a moment ago sat at his body's height NOW, so at the gallop front-type pairs
  floated up to 11 cm and back-type sank up to 7-11 cm (back-type: old bug). Each section (and his hindquarters at the
  end) now rides his withers / croup height (poseTrunk's offF / offH, recorded with the legs) from when its legs moved,
  plus a smoothed offset to his back's height so nothing moves while he stands. Now: walk and trot land within 2 cm
  of his own legs (trot exact), gallop back-type within ~1.5 cm, front-type 3-4.5 cm high (still open).
- Hot spots: horse root / spine (poseTrunk only stores offF / offH in state, nothing else changed there). Not touched:
  main loop, drawer UI, keydown, saddle anchor.
- Tests: new frontleg1.js all passed (54 s; on main 1.7.11, 17 "lands like his own leg" checks fail); stoplen1.js all
  passed (22 s); legedge1.js all passed (41 s; updated for the 12 leg bones); rear1.js 0-3 sections, One skin + Pieces all passed (6.4 min; his hind hooves back at 8.0 cm standing)
  (rear1.js updated for the hoof bone). Shots: project files agent3-front-legs/ (walk and gallop before / after).

## Slow stop on a long horse (agent 3, gait-fix.html 1.7.11-Gait, 2026-12-05) - NOT merged yet

- Repro first (stepped 60 fps, 0 / 3 / 10 / 30 sections, walk / trot / gallop): the body stops at the same moment for
  every count (0.53 / 1.03 / 0.98 s), so the stop itself doesn't get longer. What kept going: after the body stopped,
  his own hind legs square up for 1-2 s and every back-type pair copied that shuffle (replayHind blended into his live
  legs), so a long horse had many legs still stepping (to 2.8-3.0 s after the gallop).
- Fix (user's call: distance based, a pair steps only while its part of the body moves): as the body brakes, each
  section pair eases into his squared-up standing pose (`LONG.squareH`, kept in recordHind once his hind legs have
  been still for 0.4 s, eased so it never pops) instead of his live legs. The ease follows his braking but takes at
  least 0.3 s (`LONG.settleS`), so the last 0.1 s of a gallop stop doesn't snap them. His own hind legs still square
  up once. Also fixed: a pair with no recorded bin ahead read his live pose directly. Hot spots: none of the shared
  ones (recordHind / replayHind only; brainUpdate untouched).
- Result: section legs are still within 0.25 s of the body stopping at every count (were 1.4-2 s after it).
  gaitstop2.js 3 sections gallop, 2 s after the stop: back pairs 0.0 deg from standing (was 47.3).
- Tests: new stoplen1.js all passed (20 s); stopstart1.js 3 sections (49 s, walk-off jump 24.8 deg = unchanged);
  gaitstop2.js 3 sections canter + gallop (87 s, jumps unchanged); slidestop1.js all ok (15 s); trans1.js all ok (16 s).
- Not changed: front-type section pairs (they already stop with the body, but straighten in mid-air; see the "lighter
  F pairs" item in horse-roadmap.md).

## Amber pulse on the 90 / 180 / Spook buttons (agent 3, gait-fix.html 1.7.11-Gait, 2026-12-05) - NOT merged yet

- gait-fix.html is a fresh copy of main 1.7.11 (its old gait work was merged as 1.7.5), labelled 1.7.11-Gait.
- While a 90, 180 or Spook turn runs, its button pulses amber: a quick ramp up (~0.15 s) then a slow fade (~0.95 s),
  repeating until the turn is done or called off (press it again), then it's back to normal. It's a CSS animation
  (`turnPulse`) on the `.busy` class that `turnUI()` already set, so no new hide / grey mechanism. The 180 at speed
  pulses through the slow-down too; a Spook at speed is a 180 and lights the 180 button. With "Reduce motion" on
  the phone it shows steady amber instead. Hot spot: drawer UI CSS.
- Test: tests/horse-tests/pulse1.js (90 left / right, 180 standing and at a gallop, Spook, cancel) - all passed, 17 s.

## Test session follow-ups: elbow cap, scenes from 0 sections, Cross toggle, wider hump (agent 1, long-horse-test.html 1.8.0-Long, 2026-12-06) - DONE, merged as Version 1.8.4
- User's bug: ◀ to touch his body, then ▶, turned his front unit as a rigid stick on the body behind (up to 130 deg),
  so the join folded into a sharp elbow that squeezed into itself. Partial fix until the whole-body solver: standElbow
  stops a standing ◀ ▶ turn 30 deg (ELBOW) from the line of his body 0.5-2.5 m behind, easing in over the last 15 deg,
  every Cornered option. Straightening up is always free.
- User's bug: Test scenes were hidden at 0 sections. Now always shown; pressing one adds sections first (sceneGo:
  Gallop at himself 55 m, Stuck between halves 40 m). Gallop layout keeps ~18 m of the crossed stretch beyond him
  (was ~6 m: his rump ended up being what he crossed).
- User's ask: Cross toggle (Long horse drawer): Slow down (walk over himself, as before) / Keep going (crosses at the
  speed he's at; CORNER.slow gates the walk caps in crossUpdate and the hump speed target).
- User's crossing clip (stoop + jump at a walk, the two bodies meeting at the crossing): reproduced from the side.
  Partial fix: the hump over the crossed stretch is wider and gentler (CROSS_PAD 0.45 -> 0.8 m flat past each side,
  CROSS_LJ 1.0 -> 1.4 m ramps), closest gap between the bodies 1.0-1.2 m -> 1.3-1.4 m. Legs still reach down to his
  back on top (by design); skin-on-skin contact needs the whole-body solver.
- User: 180 / Spook from a stand will be rebuilt on the ◀ ▶ standing-turn system (in the rewrite), so the
  channel 180 / Spook clip is left for that.
- Tests: standturn1 PASS (27 s, open-ground turn now stops at the 30 deg elbow), scene1 at 60: gallop / walk-on scenes
  all ok (142 s) + FAST=1 (Keep going) ok (30 s), corner1 10 / 30 all ok (103 s), showhidden1 PASS (49 s), scenes from
  0 sections grew to 53 / 39 sections and started (50 s). Hot spots: main loop (updateHorse: speed target, standing
  turn), drawer UI (Cross toggle, Test scene rows), crossUpdate.

## Test scenes: gallop at himself, stuck between halves (agent 1, long-horse-test.html 1.8.0-Long, 2026-12-05) - DONE, merged as Version 1.8.4
- User's ask: 2 in-game tests to pick the best ladder option and find bugs. Long horse drawer (Show hidden rule
  `sceneLen`: about 40 m of body, 40+ sections): Test scene: Gallop at himself / Stuck between halves; Stop: Don't / Just
  before (chest 3 m from it) / Legs over (a front hoof over his real body) / Legs past (both front hooves clear beyond
  it after that); Gap: Tight (~1 m between his bodies) / Narrow (1.6 m) / Wide (3.8 m). Laid out from where he stands,
  in his heading: gallop = a stretch of his body across his way (8-25 m ahead, sized so it's still there when he
  arrives), he starts at full gallop; stuck = corner1's channel with him standing well inside it, dead end ahead.
- Bug fixed: Back up / Untangle started backing (then walked on) after you'd pressed Stand at his body; now they only
  start while he still wants to go, and Stand calls off a back-up in progress.
- Found, not fixed: a 180 or Spook in a Tight or Narrow channel goes through his body in every option (he starts the
  turn before any rung; closest 0.0-0.3 m). Steer / Back / Untangle / Push at a gallop go off along his body instead of
  over it (so Stop never fires). After crossing at a walk he stays at a walk until his whole body has crossed (with
  200 sections that's minutes) - question for the user.
- Tests: new scene1.js at 60 sections: all gallop and walk-on scenes ok, 22 FAILs = the 180 / Spook in a channel bug
  (199 s); 40 and 200 sections spot checks ok (91 s); showhidden1 PASS (40 s). Hot spots: main loop (updateHorse
  calls sceneTick), drawer UI (Test scene rows), setGait (Stand clears CORNER.R).

## Over his own body: walk on his back, rest on it when stopped (agent 1, long-horse-test.html 1.7.12-Long, 2026-12-05) - DONE, merged as Version 1.8.0

User (2026-12-05, with a drawing): legs prefer not to touch his body. Walking or faster, the pairs going over step with
straight legs and plant their hooves on top of his back (a bit of raised ground); standing still, what's over his
body sinks till the belly rests on the stretch under it and the legs over it fold, lower legs along its top (never a
straight leg standing on his back while idle); if there are no legs there, the belly sits on it.
- The hump written on the path is now hoof height on his back (`HOOF_TOP` 1.40 m, minus the stretch's crouch, plus
  its own lift on a second crossing), with 1.0 m step-up / step-down ramps starting 0.45 m before it. No more tucked
  legs in the air: the sections (and his own front / hind legs) keep stepping, lifted.
- Standing (`CORNER.restW`, eased over 0.7 s): every lift L becomes L - `BELLY` (0.85 m: belly on the stretch's top)
  and the pairs that were on top fold (`restFold`: sections `K.fold`, his front via `foldF`, his hind legs). Walk on
  and it all stands back up. Standing mid-crossing no longer times out.
- Found and fixed on the way: planning a crossing looked only as far as the fence (6.5 m at a walk), so it didn't see
  a stretch just past where he lands (100-section ring); it now looks 14 m. A push no longer skips the braking, a
  push never shoves a stretch onto another one, Auto prefers going over a stretch lying across the way to pushing,
  and backing up eases his heading round a kink in the path instead of snapping it.
- Hot spots: main loop (updateLong path recording + sections + hips, crossUpdate front lift / fold), solveAllLegs
  (front fold).
- Tests: corner1.js now measures clearance in 3D (one body over the other counts its height); 3 / 10 / 30 / 100 all
  ok (243 s); forced jump / stoop / push / back / untangle on 180, Spook, chan at 30 ok except chan untangle 0.74 m
  (known, pass mark 0.75); standturn1 all passed (21 s). Screenshots: agent1-cornered/over-*.png.

## Standing ◀ ▶ turns ease in against a body (agent 1, long-horse-test.html 1.7.12-Long, 2026-12-05) - DONE, merged as Version 1.8.0

- Rebased onto main 1.7.12 (text selection), label 1.7.12-Long.
- Bug (user, 2026-12-05): holding ◀ ▶ while standing only stepped his hooves in place, the front never turned
  (regression vs main 1.7.12). Cause: the "walked 90s" speed scaling for 90 / 180 also scaled the standing steer to
  zero. Fixed: only 90 / 180 walk their turns.
- User's idea: turning on the spot toward a body, the closer the side of his head / chest gets, the slower he turns,
  creeping until it rests against it skin to skin, never into or across it; turning away is full speed
  (`standTouch`; chest / poll / muzzle vs body samples of 0.3 m radius; `BODIES` list so other animals can join).
  The fence stays out of it while turning on the spot.
- Walking on from resting against his body, he steps round to the free way and walks along beside it (the fence and
  its braking clamp let him turn ~0.6 rad/s from a stand instead of none, which had left him stuck -> untangle).
- Hot spots: main loop (updateHorse standing turn, omegaF run-on while easing in), version label.
- Tests: new standturn1.js PASS (22 s: open ground turns 129 deg in 2 s; both ways into the channel stop at -0.01 /
  +0.01 m surface gap and rest there; away 48 deg/s; walking on goes along, 7.3 m, no move across); corner1.js
  3 / 10 / 30 / 100 all ok (264 s); forced moves 180 / Spook / chan ok except the known chan untangle 0.70 m;
  queue1 PASS (32 s); showhidden1 all passed (42 s); sel1 PASS (73 s).

## Crossing himself at a walk (agent 1, long-horse-test.html 1.7.11-Long, 2026-12-05) - DONE, merged as Version 1.8.0

- User (2026-12-05): "Maybe he slows down when crossing himself? (Unrealistic to gallop ... with sharp hooves over his
  body.)" (also the answer to the stoop / jump at speed question: slow to a walk, then cross). He brakes to a walk by
  the time his front reaches the stretch, and walks until every pair has gone over / under it (any hop or stoop still
  on the path within his length: `humpCheck`, `CORNER.hump` in the speed target). Then he picks his gait back up.
- Crossing the same spot again (ring): a stretch still up on an earlier hop doesn't crouch (it sank onto the one under
  it), and he hops over it that much higher (hop + its lift + the crouch it skipped).
- Hot spots: main loop (updateHorse speed target).
- Tests: corner1.js 3 / 10 / 30 / 100 all ok (316 s; now also checks the speed when his front is over his body and
  the fastest while his body crosses: 5 km/h everywhere); forced jump / stoop / push / back on 180, Spook, chan at
  30 ok. Known: forced untangle in chan = 0.71 m (his chest swings out while backing round the channel's U-bend; was
  0.79 before the path-growth fix), forced untangle in channarrow (1.56 m) walks into a gap too narrow (only Auto /
  Push handle that one). queue1 / showhidden1 not rerun (no UI change).

## Cornered by his own body: the rest of the ladder (agent 1, long-horse-test.html 1.7.11-Long, 2026-12-05) - DONE, merged as Version 1.8.0

User (2026-12-05): "he will try to jump over it, or the body stoops down first instead of him trying to slow down
first. And yes, do the rest as well."
- **Across first.** When the fence finds his own body ahead and no way round it, Auto now goes across instead of
  braking: stoop + jump (the stretch dips 0.35 m, he hops 0.55 m) for a stretch lying across his line, or push aside
  for a gap too narrow to squeeze (< 1.7 m). Then untangle when he's truly stuck (1.5 s), then clip.
- **Jump** (picker): the lift is written on the path where he takes off, so every leg pair behind hops at the same
  spot, one after another (a ripple down his body). His front pitches about the cut point J, not his feet (root
  offset / lift keep J on the line); the front legs fold (the wFK hack in solveAllLegs), each pair tucks over it.
- **Stoop** (picker): the stretch across his line crouches (legs bend, hooves stay down, deepest on his line,
  eased in over 0.6 s) and he steps over it with a small hop.
- **Push aside** (picker): stretches running beside him within 0.95 m are shoved outward (eased in over 0.8 s) and
  stay shoved until his tail has passed; he walks through.
- **Back up / refuse** (picker): his bum reverses ~2.5 m along his own path, then he stands and waits for the player.
- **Untangle** (picker, and Auto's rung after across): backs along his own path (up to 14 m) until a free way of 6 m
  opens ahead, then walks out that way.
- **Stop and wait** folded into Steer: Steer never goes across, so he brakes and waits for the player.
- Forcing a move in the picker skips going round, so each one can be watched, also during a 180 / Spook (he turns
  into his body and does that move; push follows the wall with the gap shoved wider).
- **Path fix (also on main, merge needed):** the path point at the cut point slid along instead of being kept when
  he moved under 2 cm a frame (1.2 m/s at 60 fps, a walk on a 120 Hz iPhone), so the path stopped growing and his
  body cut a straight chord across turns. P[0] now stays once it's 5 cm past the point before it.
- **Sections bunching while he stands** (user's fix idea): past the end of the saved path, sections carry on
  straight back along its last stretch instead of piling up at the end.
- Hot spots: main loop (updateHorse: speed target, backing up, root lift / pitch), solveAllLegs (front fold),
  updateLong (path recording, section lift / stoop / tuck, hips), drawer UI (Cornered picker buttons + hint).
- Tests: corner1.js 3 / 10 / 30 / 100 sections all ok (304 s; Auto stoop + jumps the ring and the channels); forced
  jump / stoop / push / back / untangle on 180 + Spook at 30 all ok (44 s); queue1.js PASS (36 s); showhidden1.js
  all passed (49 s). Screenshots: Realistic horse project files agent1-cornered/ladder-*.png.
- Stoop / jump at a trot / gallop: user chose slow to a walk first (see "Crossing himself at a walk" above). Bar:
  believable in his world, never floaty or popping.

## Squeeze speed + queued section presses (agent 1, long-horse-test.html 1.7.11-Long, 2026-12-05) - DONE, merged as Version 1.8.0

- **Squeeze speed** (user, 2026-12-05): squeezing between two stretches of his own body, the narrower the gap the slower
  he goes: full speed at 2.6 m (centre to centre) or wider, down to walk speed (1.5 m/s) where it only just fits (1.7 m),
  eased in between (`FEN.SQ0 / SQ1` in `cornerFence`). A 2.2 m gap tops out at 17 km/h, a 4.4 m gap is full gallop.
  (Correction to step 1b: its channel test was really 4.4 m wide; corner1.js chan is now 2.2 m, chanwide 4.4 m.)
- **+ / +10 / - queue while the first sections load** (user, 2026-12-05): presses during the first build used to be
  dropped (`changeLong` returned while `longBusy`). Now they add up in `longWant`, the count label shows the total
  asked for, and the build ends on that count. Drawer UI hot spot (Long horse buttons' handler).
- Tests: corner1.js 3 / 10 / 30 / 100 sections all ok (298 s; chan 17 km/h top speed then stops 3.0 m short, chanwide
  40 km/h); new queue1.js PASS (38 s; + then +10, +10, - during the build = 20; FAIL on the step 1b page: 1);
  showhidden1.js all passed (49 s).

## Cornered by his own body, step 1b: the user's 200-section bugs (agent 1, long-horse-test.html 1.7.11-Long, 2026-12-05) - DONE, merged as Version 1.8.0

Fork rebased onto main 1.7.11 first (three-way: base main 1.7.10, ours 1.7.10-Long, theirs main 1.7.11; only the
version line clashed). Bugs the user found on the iPhone with 200 sections (2026-12-04 23:22), reproduced headless:
- **Crawl at 2 km/h, Auto never fired:** the fence wanted 1.3 m each side; his strands were 2.2 m apart, so it held him
  at its 0.6 m/s "heading into a wall" crawl forever, and the ladder only existed inside a 180 / Spook move. Fix: the
  gap shrinks to fit (middle of the channel when both sides are closer than 1.3 m), so a channel that fits his body is
  walked or galloped through at full speed.
- **Gallop through a dead end:** the fence only saw the single nearest body point, which in a channel is always a side
  strand. Fix: rays from his chest (two bodies wide) over every body sample within his stopping distance + head; his
  speed is capped so he can always stop before his body straight ahead (braking curve of updateHorse), and blocked
  ahead he turns to the nearest free direction (walking round it, never spinning on the spot).
- **Stuck timer (start of the ladder):** held to a stop for 1.5 s while asked to move = cornered. Auto then clips
  through (at least 2.5 s, then until his front is clear); Steer waits for the player. Untangle and the middle moves
  will plug in here.
- **90 + 90 = the old spin:** with body sections (Cornered not Clip) a 90 from a stand is now walked (he walks the
  turn, then stops, like the cart), and turning waits until he's moving. The fence now also runs during 90 / 180
  walking turns.
Hot spots: main loop (`updateHorse`: fence on every turn, long-horse turn rate scaled by speed), `turnBy` (walked 90s).
Tests: corner1.js 3 / 10 / 30 / 100 sections, now with 90x2, chan (gallop into a 2.2 m channel with a dead end) and
chanwalk: all ok (280 s + 100 s rerun of the 100-section fixes). Gallop: stops 3.0 m (root) before the dead end, then
Auto clips; old fence galloped through it. 90x2 Clip 0.03 m vs Auto 2.86 m. Ring now gets cornered at ~19 s (the
player holds left into his own coil) and Auto clips (0.77-0.84 m before that). showhidden1.js on the fork: all passed (47 s).

## Cornered by his own body, step 1 (agent 1, long-horse-test.html 1.7.10-Long, 2026-12-04) - DONE, merged as Version 1.8.0

Fork refreshed from main 1.7.10 first (it was 1.7.9 with no own changes). Plan: docs/coordination.md, "Cornered by his
own body". Hot spots touched: main loop (`updateHorse`: speed target + turn command), `turnBy` / `spook` /
`cancelTurn` / `turnUI` (turn buttons), drawer UI (Long horse section, one new row + hint), `window.horse` exports.
`brainUpdate` and the path code are NOT changed (the path still records the cut point).
- **Self-hitbox grid** (`CORNER`, `selfGrid`, `selfNear`): samples of his body along the path every 0.25 m, from 1.2 m
  behind the cut point to his rump, in 1 m cells. When the saved path is shorter than the horse it carries on
  straight back. Each sample keeps a horse id (0 for now) for a 2nd horse after the rewrite.
- **Steer away** on a 180 or Spook with body sections (`startCorner`, `cornerUpdate`): he scans once (`pickSide`), then
  commits. Pocket test first: if his chest already faces his body, the loop through his back, his body and the touch
  point says which side is the pocket, and he takes the other one. Otherwise he weighs the free space left vs right,
  then flips a coin. He walks slowly (0.65 m/s, Spook 0.9), turns that way until his chest finds his own body, then
  walks beside it at a 1.3 m gap (centre to centre) at up to walk speed, and peels away past his tail end. A normal
  turn then squares him onto the main direction and he goes back to his gait (Stand after a standing 180). At speed he
  slows to 1.8 m/s first, with no skid. Loop exit (walked 1.4x his length + 20 m, or turned more than a full circle):
  Auto drops to Clip for now (untangle comes next). Steer just stops him. Pressing the lit button or steering cancels it.
- **Fence** (`cornerFence`): when he's moving, not in a corner move, and steering (or drifting) into his own body, he
  slides along it. Turning further into it is capped, and he can always turn away. Looks ahead 0.9 s, and slows
  toward 0.6 m/s when he's heading into it, so he can pivot round. This is what stops a long ring crossing itself.
- **Cornered (debug)** row in Long horse: Auto (default) / Steer / Clip. Clip = the old on-the-spot turn, no fence.
  Shown only with body sections (`data-when="longHorse"`).
- Test: tests/horse-tests/corner1.js (new). 3 / 10 / 30 / 100 sections x 180 from a stand, Spook, 180 from a walk and
  "ring" (trot with left held 40 s), each in Clip and Auto. Smallest distance between two parts of his body more than
  3 m apart along it: Clip 0.00-0.03 m on every standing 180 / Spook, and on the ring from 30 sections up. Auto
  0.95-2.9 m everywhere (100-section ring 0.95 m, 180s 1.25-1.41 m). Heading 0.0 deg off, gait back to where it was.
  All ok in 196 s. showhidden1.js on the fork: all passed (256 s; it now takes env PAGE / CHROME).
  Screenshots: project files agent1-cornered/.
- Not done yet: untangle, the middle moves (stoop, jump, push aside, back up, stop and wait last), the standing spot
  turn with the arrows (it still pivots on the spot and can swing his front into his body), sections bunching
  while he stands, and the Giddy-up hindquarters drop.

## Skin / camera: Fade, leg edge, loading (agent 2, horse-skin.html 1.7.10-Skin, 2026-12-04) - DONE, merged as Version 1.7.11

Merged 2026-12-04 (user: "see if you can safely merge to main"). Main was still 1.7.10 (base = theirs), so the
three-way merge is the fork as it is; horse-main.html = 1.7.11, horse-skin.html = 1.7.11-Skin (= main). On 1.7.11:
legedge1.js all passed (48 s), showhidden1.js all passed (4.7 min). Checked before merging (user's report of an F-pair animation
regression): with 3 sections at walk / trot / gallop the leg bones match 1.7.10 to 1e-4 rad and the legs' surface to
< 1 mm - the user then put that report with the gait agent (agent 3).

horse-skin.html refreshed first: plain copy of main 1.7.10 (the fork had nothing of its own since the 1.7.7 merge).
- Close-up Fade hid the legs: the fade was a plain ball round the camera (`Fade starts at`, 1 m), so every part within
  1 m dissolved - the legs right under or beside the camera too; the neck and head stayed only because they're usually
  further away. Now every coat vertex knows how deep its own part is (`aThick`: from the surface straight in to the
  deepest point of the shape's distance field, read off the grid meshField already fills; the tube's ring radius for
  the one skin), and the shader fades a part only while the camera is inside it or within half the "Fade starts at"
  distance of its surface. Legs the camera isn't at stay solid. "Fade what's in the way" is unchanged. Parts without
  the attribute (ears) fade by distance as before. Costs ~0.25 s more on the headless horse build (2.0 -> 2.3 s).
- Faint leg edge at the gallop with 0.5 m gaps: near each joint the one skin's tube blends between the neighbouring
  sections' frames; with short gaps (and at the first section's front, at every gap) that blend reaches under the
  legs, while the legs' edge rode only its own section, so it drifted out of the tube when the sections tilted in the
  gallop wave (up to 17 cm at 0.5 m gaps, 3.7 cm at 1.08 m). Now in One skin mode each section's end bones carry the
  neighbours' frames (`skinNeighbours`, each frame) and `legVariant` gives the trunk-riding edge the tube's own blend
  weights. Pieces mode is unchanged (stretchJoints still owns the end bones there).
- ~1.2 s loading freeze: the old section-piece sculpt (buildLongShapes) is now the generator `longSteps`, 14 steps
  (3 kinds x 3 detail levels, his cut, 4 joins) behind the "Growing body sections" toast; longest step ~0.33 s
  headless (was one ~1.4 s block). `buildLongShapes` still runs them all at once for direct setLongCount calls.
- Hot spots: main loop (updateLong calls skinNeighbours), coat shader (makeCoatMaterial), nothing in the drawer.
- Tests: new legedge1.js (leg edge vs tube at the gallop, gaps 0.5 / 1.08: 0.00 mm, was 170 / 37 mm on main, ~1 min);
  skinload1.js (prints the 14 steps now) first section no frame gap past ~1.2 s headless (main: 2.3 s), ~1 min;
  skin1.js 0 holes stand / walk / gallop / turn, no script errors (11 min); showhidden1.js all passed (5.3 min).
  Not run: the other long horse tests (stopstart1, gaitstop2, rear1) - the gait / rear code is untouched.
  Screenshots: Realistic horse project files agent2-fade/ (Fade before / after, leg edge before / after).

## Wind: tail jitter during Giddy up! (agent 5, wind.html 1.7.9-Wind, 2026-12-04) - DONE, merged as Version 1.7.10

wind.html rebased first: three-way merge, base = main 1.7.3, ours = wind.html 1.7.3-Wind, theirs = main 1.7.9 (wind
only differed by title and label) -> 1.7.9-Wind. tailroot1.js and springs.js all passed after the rebase.

Causes found (measured frame by frame at a fixed 60 fps):
1. The rear's balancing tremble (`0.03 * sin(9t)` on rearR in updateRear) switched on at 0.9 s and off at 1.6 s in one
   frame - a ~3 % jump of the whole rear pose. The tail's inertia (2nd difference of the hips' position) read it as a
   4-8 m/s2 shove and flicked: the two jolts, plain horse and long horse alike. Now it fades in / out (0.8-1.0 s,
   1.45-1.65 s). Outside the wind role, small; rear pose = root / spine bones hot spot.
2. Long horse: the tail read its inertia from where his hips would be under him, not where they are (the end of the
   line), and the dock still turned back by the full rear pitch (~57 deg) although updateLong keeps his hindquarters
   level - the tail stuck out stiffly behind him through the whole rear. Now: `tailSample()` (first line of
   updateHorse, main-loop hot spot) reads the hips at the end of last frame, and the hang takes the rear part out on a
   long horse.
3. The hips' acceleration for the tail (and the hair locks) is smoothed in two stages (~12 Hz) instead of one at 20 Hz,
   so a one-frame step in the pose (leg re-solve, a crouching pair) no longer gets through as a flick. Stops and turns
   still fling the tail (springs.js unchanged).
4. Springs off: a swish started at full speed in one frame; it eases in over 0.12 s now.

Result, tailjit1.js (tail tip incl. its lock offset, Giddy up! from a stand; jerk = biggest 2nd difference per frame):

| Case | before (main 1.7.9) jump / jerk / rms cm | after (1.7.9-Wind) |
|---|---|---|
| 0 sections, springs on | 10.58 / 7.70 / 1.18 | 3.22 / 0.66 / 0.23 |
| 0 sections, springs off | 5.18 / 4.83 / 0.53 | 6.01 / 1.84 / 0.36 |
| 1 section, springs on | 5.97 / 4.54 / 0.81 | 3.84 / 1.19 / 0.30 |
| 1 section, springs off | 5.84 / 3.96 / 0.70 | 5.76 / 1.90 / 0.37 |
| 30 sections, springs on | 6.18 / 4.86 / 0.82 | 3.91 / 1.12 / 0.30 |
| 30 sections, springs off | 4.61 / 3.41 / 0.66 | 5.83 / 1.90 / 0.37 |

(Springs off, the biggest one-frame move is a swish - fast, but smooth now.) Seen but left for the long horse role:
on a short long horse (1-3 sections) his own hindquarters drop ~4.5 cm in ~0.1 s at the start of the crouch and stop
dead (`rw = sstep(0, 0.12, rearR)` in updateLong), and rise the same way at the end; the tail now rides over it.
Filed as a bug for the long horse agent (agent 1) in horse-roadmap.md and coordination.md.

Tests on 1.7.9-Wind (headless, software rendering): tailjit1.js new, all passed (34 s; 9 of 9 checks fail on main
1.7.9); rear1.js 0-3 sections all passed (8.0 min); tailroot1.js all passed (16 s); springs.js all passed (22 s).

## Rider: rebase onto 1.7.9 (agent 4, rider.html 1.7.9-Rider, 2026-12-04)
- rider.html rebased from rider-1.3 onto horse-main.html 1.7.9 (three-way; rider-1.3 was merged into main as 1.3 and
  never changed after, so main 1.3 is the real base and only the label clashed). Now = main 1.7.9 + rider title.
  Tests: showhidden1.js 130 pass / 0 fail (4 min 6 s); legs.js 49 s, post2.js 2 rises in 2 strides 47 s, bounce.js
  Rising 2 / Sitting 4 / Bouncing 4 rises 47 s, rag.js 48 s (all patched to build the rider before stubbing the frame
  loop); tail.js not run (out of date).
- New test saddle1.js: saddle vs back gap / overlap across gaits, turns, Giddy up! and 0 / 1 / 3 sections. Before
  numbers on 1.7.9 in docs/rider-saddle-types.md. The saddle and stirrup bugs themselves wait for the rewrite.

## Gait fix (gait-fix.html, 1.7.3-Gait, user 2026-12-03 19:02) - DONE, merged as Version 1.7.5
- Merged 2026-12-03 19:45 (user approved): three-way merge, base 1.7.3, ours gait-fix.html, theirs main 1.7.4 (Brain
  gait slide fix). Only conflict: the version line. gait-fix.html rebased onto it as 1.7.5-Gait.
  Tests on 1.7.5: trans1 all ok (12 s), slidestop1 all ok (11 s), step / step2 same as before (13-14 s), brainslip1
  12 sections walk and gallop PASS (17-18 s), gaitstop2 n=3 gallop same as the fork (23 s). stopstart1 n=3:
  walk-off jump 24.8 deg - already 22.0 on main 1.7.4 before this merge (1.7.3: 9.1), so it comes from the Brain
  ripple change, not the gait fix; for whoever owns Brain gait next.
Plan: Realistic horse project doc claude/gallop-stop-and-trot-fix-plan.md. Fork of horse-main.html 1.7.3.
- Gallop -> trot legs (and every slow-down / speed-up): the footfall offsets used to slide with speed while hooves
  were planted (canter -> trot moves FR's by 0.44 of a stride in ~0.55 s), which nearly froze that leg: it stayed
  down ~0.55 s, got dragged ~2.6 m behind and the front sank 20 cm, then the hind end 20 cm. Now each leg keeps its
  own offset (L.off, set at touchdown) and its swing speeds up or slows down (0.65x-1.6x) to land on the new pattern's
  beat. Safety net: a planted leg stretched past its reach, late in its stance, is picked up if its partner is down;
  a swinging leg whose partner is stretched hurries down. Long horse front-type sections follow his own forelegs'
  live offsets (LEG_OFF).
- Sliding stop: Stand or Walk picked at a canter / gallop (v > 5) skids like the 180 at speed - same scrape + thud,
  braking, haunches, braced legs, rider leaning back (shared startSlide / slowing()). Stand stops in ~1 s; Walk
  slides down to walking speed and walks on. No slide: trot -> Stand, one gait down (S / Down / Slower), in the
  shafts, while rearing, the rider's "Stopping to get off" (setGait(..., noSlide)). Trot / Canter / Gallop during the
  slide calls it off (the skid lets go fast); 180 during it turns it into the 180 with no second sound. In any skid
  the gait keys are held (no run-down through canter / trot / walk), the stride clock nearly stops, and hind hooves
  slide along under him (fronts at 0.92 of his speed, was 0.8 for all).
- Tests: tests/horse-tests/trans1.js (main 1.7.3: 7 of 8 cases fail, 20 cm sinks; fork: all ok, sinks <= 3 cm,
  ~11 s) and slidestop1.js (9 cases, all ok, ~11 s). step.js / step2.js output identical to main (~15 s each);
  gaitstop2.js n=3 gallop and stopstart1.js n=3 no worse than main (~25-30 s each); showhidden1.js all passed (258 s).
- Hot spots touched: main loop (updateHorse: braking, skid, gait sampling, stride clock), setGait.

## Wind: tail root fix (assigned to the wind agent, user 2026-12-03) - DONE, merged as Version 1.7.3
Built 2026-12-03 in the new wind fork (wind.html, label 1.7.2-Wind, from horse-main.html 1.7.2).
- Real cause of the black wedge: a bug in the shared `Strands` class (`side[j] || side`, `nrm[j] || nrm`). When one
  side or normal is passed for the whole strand, the first points read a number instead of an array, so they got NaN.
  Tail: the top 3 points of all 1000 strands had NaN normals and rendered pure black (the solid wedge with the hard
  edge). Mane: the first 2 points of every lock had NaN positions, so the mane started a few cm above the crest
  (floating); forelock: 3rd point. Fixed (checks whether it got one per point). The rider's tail was not affected.
- Dock: now arches out from the croup a little and then turns down (`DOCK` line, two round cones on tail0; the bones
  didn't move, so the springs, golden numbers and the rider's topline are untouched), so the hair stands off the
  buttocks before it falls.
- Dock colour (`dockDark`): like a real bay, the body coat ends where the dock leaves the croup (soft, noisy edge) and
  the whole dock is dark: top and sides under the tail hair, underside bare dark skin.
- Roots, the way a real horse grows them (user 2026-12-03: "the goal is to be realistic"): the long hair roots on the
  top and sides of the dock, the top ones starting up on its rounded cap at the tail head and lying back along it; the
  underside (facing the buttocks) is bare, with hair only near the dock's end. No spike (highest root 1.497, lying
  flat on the cap; main 1.508). Each strand has a short soft fade from a hint of the coat to black at the root (new
  optional `root` argument of `Strands.add`), the ones near the tail head are finer. Same random draws per strand.
  (First pushed version had it the other way round - bay dock top, hair on the sides and underside - as the
  diagnosis suggested; from behind that read as a bald bay knob.)
- Tests: tests/horse-tests/tailroot1.js (new; passes on wind.html, 4 of 6 fail on horse-main.html 1.7.2 as expected,
  ~11 s), springs.js on wind.html all passed (~18 s; same numbers as main, turnSide varies run to run on both). Looked at
  stand / trot / gallop, rear and 3/4 close-ups, the mane, and the rider's tail (same as on main). Long horse: loads
  with 2 sections, no errors (not looked at closely).
- Hot spots: none. Shared code touched: `Strands` (mane, tail, rider tail all use it).
- Also checked moving (vs main): irritated swish frames, turn at the trot, stop from a gallop - the hair stays on the
  dock and swings with it, no gap, wedge or spike.
Original diagnosis (from the iPhone picture):
Seen on the iPhone (horse-main.html 1.7.2, standing, side view): the top of the tail looks wrong. Diagnosis from the
picture and the code (not yet tested):
1. Solid black wedge at the top: buildHorse() paints the whole dock (bone tail0) black from close to the croup, and
   all 1000 tail strands root in that small area (cx0 -0.888..-0.98, cy0 1.50..1.26), so the top is solid black
   with a hard edge, while lower down the strands spread (Rm up to 0.12) and look thinner and greyer.
2. A small spike above the tail head: the highest roots start at y 1.50, about 4 cm above the dock's top (1.46).
3. The dock points almost straight down (RC tail0 from [-0.89, 1.46] to [-0.975, 1.27]), so the hair hangs like a
   flat sheet against the buttocks instead of arching out a little and then falling.
Fix idea: keep the top of the dock in the body coat colour (bay), root the hair on the sides and underside of the
dock only (none above it), give the dock a slight outward arch, and thin the black in gradually at the top.
Code: defineAnatomy (RC 'tail0'), buildHorse (dock colour loop and tail Strands), the tail spring chain (CLUMP).
Shared hot spot: none, but tail0 is skinned with the hips - check the rider's tail lying on the topline still fits.


## Done (2026-11-21)
- Turn buttons like Mixmo (90° left/right, 180°, Spook; keys Q E R T). Every turn ends square on a main direction.
- Front-led turning: the front sets the heading, the hips trail. Spine bend into turns (Bend switch = rigid fallback).
- Standing turns: "Back pivots" (turn on the haunches) or "Front first". Outside legs cross over in front of the inside legs.
- 180° at speed: skid (sits back on the haunches, hooves slide, scrape sound), turn on the spot, resume the gait.
- Spook: fast 180 on the haunches, then trots off (stands still if ridden).
- Hind-leg hole above the hock filled (gaskin/Achilles web).
- Rider: "+ Add rider" / "Delete rider". Saddle, pad, flaps, girth, stirrups, reins to the bit.
  - Sculpted with the horse's distance fields: an anthro bay matching his horse (star, black points, near-side sock).
  - Body: Anthro / Horse-like. Clothes on / off (off = horse build with hooves). Each combination builds on first use.
  - Ridden horse: slower turns, neater crossing, head flexed toward the turn, no cursor-following.
  - Rider posts at the trot (rising trot), crouches like a jockey at the gallop, leans into turns, leans back in the skid.
- Repo (2026-12-02): published as [liangforstudy/fireship-fable-5-2-horse-with-addons](https://github.com/liangforstudy/fireship-fable-5-2-horse-with-addons),
  MIT, playable on GitHub Pages. No source repo or licence was found for the typescript.dev original; it is credited
  in the README.

- Rider legs bend (2026-11-28): feet stay in the stirrups, knees bend as the hips move (rising trot), jockey rides
  with shorter stirrups and knees up; stirrups and leathers follow the feet. All rider bodies.
- Rider's tail base follows his hips (rising trot, jockey crouch); the rest lies on the horse's rump.
- Trot styles (2026-11-28, user's idea): Rising (one rise per stride, hips forward and up), Sitting (hips absorb it),
  Bouncing (a beginner who doesn't rise: thrown up every beat, lands late with a thump, head nods).
- Rag doll (user's idea, Mr Bean / crash test dummy): flung by every beat (up to ~30 cm), springy landings, body
  wobbles and rolls, head snaps, legs dangle out of the stirrups. Works at every gait. The horse gets annoyed by
  Beginner and Rag doll: ears pinned back, irritated tail swishes, head tosses. Arms are still part of the body mesh
  (could flail if split off later; user chose to skip it). At the gallop the beats kick him while he's still in the
  air, so he floats up like a helium balloon - user loves it, kept as is. Possible later option: thrown off and
  dragged along the ground by the reins.
- Everything from the long-horse test moved into horse-main.html (2026-11-28): the cheaper grass, the body sections
  (+/- buttons, detail by distance, far shadows) and the performance dashboard (fps, triangles, draws, resolution,
  grass) with Auto quality (grass first, then resolution). long-horse-test.html was retired then; revived on
  2026-12-03 as the long horse working copy (see Coordination).
- Auto quality calmed down (flashing fix): lowers only after 3 s of low fps, raises only after 8 s of high fps, rests
  4 s after a change, stays down a minute if a raise backfired; grass density changes fade in over ~2 s.
- UI moved into a collapsing split drawer (user's drawer skill, 2026-11-28): viewer on top with only the speed
  readout; controls in a drawer grouped Move / Horse / Rider / Long horse / Performance / About. Phone: starts as a
  collapsed strip, tap to open, tap elsewhere to collapse, drag to resize (saved). Desktop: side panel with a drag
  divider. Resize-flicker fix: draw right after every resize and resolution change.
- Background loading (2026-11-28): Add rider, Clothes, Body type, X-ray and the first Long horse sections show a toast
  with a progress bar; the rider is built in steps with frames in between, and new shaders compile off screen
  (compileAsync) before the parts appear. X-ray uses its own pre-compiled see-through material; its toast says
  "Giving it a skeleton…".
- Loading screen ("Sculpting a horse from math") now sits above the drawer instead of under its divider.
- Test scripts: horse-tests.zip has 31 headless tests (movement, rider, long horse and grass, UI) with a README.
- By v1.2: human rider (default) + Anthro option, apple basket / Give apple, two-wheel cart (C), hair springs.
- Cart (2026-11-28): "+ Hitch cart" (key C). Two-wheel wooden cart with iron tyres and shafts, heaped with ~250
  apples (a mound with a layer of apples on top). Harness: breast collar, backband with tug loops on the shafts
  (its top is hidden under the saddle when ridden), traces. Trails like a trailer, swings at most 12 deg in the
  shafts, pitches with the horse's bob, wheels roll separately, low wheel rumble. In the shafts: turns no tighter
  than 6 m, spine bend max 11 deg, no turning on the spot (turn buttons from a stand walk the turn, then stop), the
  180 at speed is a wide U-turn (no skid), Spook = the 180, no rearing. Unhitch parks the cart where it is,
  tipped forward on its shaft tips. With long-horse sections it hitches to the last section (harness hidden).
  Walk and trot only in the shafts (Canter/Gallop greyed out; hitching at speed drops to a trot).
  Tail and mane can't enter the cart: a soft collider in the hair shader pushes hair that would end up inside
  onto the front board or over its top (measured: at walk/trot up to ~25% of tail vertices clipped before).
  Turns can be called off: press the lit turn button again (any time), or Stand (with the cart).
  Bed front sits just behind the tail (about 1.2 m behind the saddle), as close as the hind legs and tail allow.
- Apple idle (2026-11-28): when standing with a rider (every ~7-15 s, or "Give apple"), he twists round, takes an
  apple, holds it out; the horse turns his head round to his right, takes it with a crunch, chews (ears pricked),
  turns back. Moving off cancels it.
  - Basket (user's idea): woven wicker basket on the croup behind the saddle (on the hips bone, tied to the cantle).
    "Basket" switch (off by default when the rider is added). The apple appears in his hand down inside the basket
    where the walls hide it (user's idea), so the basket never empties. Same in the cart's heap.
  - Basket off + cart hitched: he reaches all the way to the cart; the arm stretches smoothly as far as needed
    (user's idea). No basket and no cart: no apple. Give apple is greyed out then.
  - The rider's arms are skinned (shoulder, elbow, wrist bones; two-bone IK, stretch past full reach); the reins
    follow the hands. Arms are their own mesh (no armpit web when they swing or stretch).
  - Sound (softened 2026-11-28): a crunchy bite (burst of tiny cracks over a juicy thump), then one crunch per jaw
    cycle while he chews, each softer and wetter.
- rider.html created (2026-12-03): copy of horse-main.html 1.2, title "Horse - Rider (getting on/off)".
- Version 1.3 (2026-12-03): rider work merged into horse-main.html (see Coordination). Smoke test on horse-main.html:
  add rider, get off, get back on, no errors.
- Version 1.4 (2026-12-03): long horse and horseback polish merged into horse-main.html (P0 and P1 below). Checked
  headless: rider on a 3-segment Brain-gait long horse, gallop, get off and on - no errors; long5, wave1 and
  flicker1 tests unchanged. Long horse words, details and tests: docs/long-horse-roadmap.md.

## Version 1.5 - One "Show hidden buttons" system (user, 2026-12-03): DONE in horse-main.html 1.5
Built straight on the main page (user asked). The forks (rider.html, long-horse-test.html, and any new ones) take
it over at their next rebase. Test: tests/horse-tests/showhidden1.js (all pass, ~3 min headless).

As built: block "ONE Show hidden buttons system" near the top of the script (AVAIL rules: rider, seated, riderOff,
onfoot, apples, fastGaits, springs, brain, oddFF, oddBB; refreshAvail(); canUse()). Unavailable elements get `.na`
(+ inert, aria-disabled); "why" hints whose control is fine get `.gone`. Also runs every 12 frames and after every
click / key / pointer-up. The on-screen joystick and Get on button (on foot) follow it too, so with Show hidden on
they show greyed on the viewer when he isn't on foot. Show hidden is saved (localStorage horseTurns.showAll).
Hints: user chose that hints grey out as well (hidden normally, greyed with Show hidden on), including the "why"
hints (Give apple: no apples in reach; Hitched: canter and gallop don't apply).

The rule: a control that doesn't apply right now is HIDDEN normally and shown GREYED OUT (can't be pressed) while
"Show hidden buttons" is on. Every control obeys this rule; nothing hides or greys itself on its own.

Why: in 1.4 four separate systems do this, and only some of them follow the button:
- `.rideOnly` (rider controls): hidden when there's no rider, greyed with Show hidden. Follows the button.
- `.na` (gap sliders FF / BB, Brain's lead button): follows the button.
- `.off-now` (Hair sliders while tail springs are off): always greyed, never hidden. Ignores the button.
- Bare `button.disabled` (Give apple with no apples in reach, Jump off / Get on by rider state, Canter / Gallop
  with the cart, Steer): always greyed, never hidden. Ignores the button.

Plan:
- One helper, e.g. `setAvail(el, ok, why)`: marks a control (button, slider row, hint, whole group) available or
  not, with an optional reason. It only adds or removes one class (`na`) and sets `aria-disabled`; CSS does the
  rest: `body:not(.showAll) .na { display: none }`, `.na { opacity: .35; pointer-events: none }`.
- Conditions are named rules in one table, e.g. `{ rider: () => riding, springs: () => HAIR.on, cartGait: ... }`;
  a control lists its rule with `data-when="rider"` (several allowed). One `refreshAvail()` runs the table after any
  state change (add/delete rider, hitch, get off/on, toggles), so no control is forgotten.
- Move everything over: `.rideOnly` -> `data-when="rider"`, `.off-now` -> `data-when="springs"`, the four
  `disabled` cases -> rules. Remove the old classes and the bare `disabled` toggles.
- Reasons: the "why" text (feedWhy, cartWhy) shows only while its control is unavailable and Show hidden is on
  (or always, if the user prefers - ask), so the hint lines follow the same rule.
- Keyboard keys follow the same rules (F, J, V, C, gait keys do nothing while their button is unavailable).
- Show hidden buttons state is saved (localStorage, try/catch) so it stays on across reloads.
- Test: a headless test that walks every state (no rider / riding / off, cart on/off, springs on/off, long horse
  odd/even, Brain on/off) and checks, for each control, hidden with Show hidden off, greyed and unclickable with
  it on, normal when it applies. Plus a grep check: no `.disabled =`, `style.display` or old classes left in the
  page.
- Shared hot spot (drawer UI): call it out in the commit message.


## Horseback polish - done parts

### P0 - Long horse back: DONE (1.2.1-Long), in horse-main.html 1.4
- F B F B leg rule with odd-count toggle (F B B / F F B); his own hindquarters always at the back.
- Joins without seams: body cut at his slimmest point (x = -0.35), cut edges tucked into rounded joins, skin
  stretched across each joint (end bones pulled onto the neighbour).
- Grown past the plan (user's requests): shoulders (withers ridge + shoulder blades) and ribcage on front segments -
  overrides the plan's "no repeated withers bumps" (horse-train design, so it can split up later); ribcage behind
  back segments; belly in front of his own hind legs unless a back pair is in front of them; hoof-to-hoof gap
  sliders (Belly F-B 1.18, Coupling B-F 1.02, F-F 1.08, B-B 1.06; F-F and B-B only for odd counts); back-pair leg
  flicker fixed; Brain gait with slight body stretch between pairs.
- Test: tests/horse-tests/long5.js (plus gaps1, brain1, flicker1, joins1, joinstop1).

### P1 - Gallop body wave: DONE (1.2.3-Long, commit 9010c94), in horse-main.html 1.4
- Along the long horse's segments: ~4.5 cm hump, full at the gallop, half at the canter, held at zero at both
  ends; it rides with each pair's timing (Brain or Old), so the hump runs with the legs.
- On his own spine (normal horse too): croup rises as the hind legs push off, then the withers (loin and chest
  bones, on top of the spine flex and Bend); neck pumps against the withers so the head stays steadier; 3 cm lift
  while all four hooves are off the ground; fades in the skid. "Body wave" toggle in the Horse section.
- Test: tests/horse-tests/wave1.js - Stand flat; gallop with the wave on: croup swing ~10 cm, withers ~21 cm,
  withers follow the croup by ~6 frames, 3 cm lift (off: no lift, smaller swing). Also gallop1.js (stride frames).
- Saddle untouched (it rides the body bone, which the wave doesn't bend).


## Rider off/on - done parts

### Status: first pass in rider.html (2026-12-03, commit d00c259)
- Code in one marked block "RIDER ON FOOT + GETTING ON / OFF" (state object RF, functions rf*), plus small hooks:
  riderRoot group (all rider parts; child of tack while riding), solveRiderLegs(jk, feetW, stirOn) takes world foot
  targets, updateTack hands over to rfUpdate when he's off, camera follows camTarget() (horse or rider, eased).
- On foot: "Anthro" body walks / runs upright (arm swing, bob, lean); "Horse-like" body on all fours (hands step as
  forelegs, head lifted). Joystick (bottom-left) + "Get on" button on screen; WASD + Shift on keyboard, camera-relative.
  Oval collision so he can't walk through the horse.
- F = Get off / Get on. Off: if moving, horse stops first ("Stopping to get off…"), then the dismount clip (2 s) on
  the near side. On: from within 4 m he walks himself to the ring at the left shoulder, turns to face the horse, then
  the mount clip (2.6 s; 3 s for Horse-like, who stands up first): left foot into the stirrup, hands to withers and
  saddle, two little bounces, spring up and lean over, turn forward, right leg arcs over the rump, sit.
- J = Jump off at speed: vaults clear to the near side, lands running (Horse-like drops to all fours); the horse
  slows down riderless (gait steps down, Stand after ~3 s).
- V = Steer horse or rider while he's off. Reins rest on the neck to the pommel while he's off.
- Delete rider while he's off snaps him back first, then removes him.
- Headless test (Playwright) ran off -> walk/run -> walk-up + mount -> gallop -> jump, both bodies, no errors.
- Known rough spots: Horse-like all-fours pose is crouchy (short arms vs long legs); mount is the dismount reversed
  in places; no horse brace / saddle roll yet; facing is the horse (not the rear) at the start pose.
- Not done yet: clumsy Beginner / Rag doll versions, thrown off, v1.5 horse AI, teleport debug buttons (not needed).

### rider-1.3 (user, 2026-12-03)
- DONE (commit 499ef35): rider's tail uses the main horse's hair system. Sculpted tail cut to a short dock; the hair
  is ~600 skinned ribbons on a 5-bone spring chain (block "RIDER TAIL", state RT, buildRiderTail / rtUpdate), 16 locks
  with their own offsets, same hair shader (strand flick, gusts) and the Hair sliders (Stiffness, Push, Strands,
  Breeze, Gusts) apply. Riding: lies along the horse's topline to its tail head (riderCtx.topline). Off the horse:
  hangs behind him, carried out and streaming as he runs, odd lazy swish. Tiny shared changes:
  makeHairMaterial(amount, clumpOff) and Strands.mesh(mat, parent, skel) take optional args (defaults unchanged).
- MERGED into horse-main.html as Version 1.3 (commit 30347c7).
- LATER - user chose Option 1 (the proper way), after the other agents finish: make the horse code run several
  horses (today B, legs, state, the gait engine and tail springs are page-wide singletons), then the Horse-like rider
  is a scaled-down second horse that mirrors the main one (same shapes, proportions, markings; user: "more or less
  mirror the main horse", current legs too long). Off the horse he walks / trots / canters on four legs with the real
  gait engine. Also sets up more breeds, the pushmi-pullyu and long horse separation. Open question for then: his
  riding pose (sitting in the saddle) on that horse body.


# Long horse - done (from long-horse-roadmap.md)

## Done
- 1.2.1-Long (2026-12-03): F B F B leg rule with odd-count toggle; his own hindquarters at the back; joins
  without seams; gallop wave along the back; shoulders and ribcage on front segments; ribcage behind back segments;
  belly in front of his own hind legs unless a back pair is in front of them; skin stretches across joints; gap
  sliders (hoof to hoof): Belly (F to B) 1.18, Coupling (B to F) 1.02, F to F 1.08, B to B 1.06 (F to F / B to B
  only for odd counts, hidden or greyed otherwise); back-pair leg flicker fixed.
- 1.2.2-Long (2026-12-03): Gait toggle Old / Brain (Horse section).
  - Brain (user): his brain is in his head. When he sets off, a "First step" toggle picks which pair moves first:
    his front legs, or the pair behind them. Every pair starts after the pair in front of it and keeps time with
    it: a back pair has the same timing as the front pair ahead (like a real horse's hind legs), and each new unit
    starts 0.22 of a stride later. His own fore and hind legs join in the sequence.
  - The body between pairs stretches ever so slightly (user): a pair that hasn't started trails 6 cm, then
    catches up; while moving, each pair surges 2.5 cm with its stride.
  - Smooth: each pair eases in over 0.45 s; switching Old / Brain blends over 0.6 s.
  - "B to F gap" slider renamed "Coupling (B to F)".
- 1.2.3-Long (2026-12-03): P1 body wave on his own spine (normal horse too): croup rises as the hind legs push off,
  then the withers; neck pumps against it; 3 cm lift while all four hooves are off the ground; full at the gallop,
  half at the canter, fades in the skid; "Body wave" toggle. The segments' hump now follows each pair's timing.

- 1.3-Long (2026-12-03): long-horse-test.html rebuilt on horse-main.html 1.3 (rider work merged).
- v1.4 (2026-12-03): all of the above merged into horse-main.html (the main page). long-horse-test.html stays as
  the working copy for new long horse work (label 1.4-Long) and gets merged into the main page again when approved.


### Flank tuck: DONE (1.4.1-Long, 2026-12-03)
- "Flank tuck" toggle (Long horse section, on by default): in front of each pair of hind legs the belly line rises
  toward the leg like a real flank - his own flank shows through the back join, and back segments get the same
  tuck in front of the stifle. Off: the rounder belly from before (bulge in front of his own hind legs unless a
  back pair is in front of them).


### Continuous skin (next, user, 2026-12-03) - rewrite of the long horse body
- STATUS 1.7.2-Skin (2026-12-03, horse-skin.html, forked from horse-main.html 1.7, rebased onto 1.7.2) - built, waiting for the user's
  look and for merge approval:
  - One tube of skin from his front body (at the cut J) to his hindquarters. Each section type's trunk (barrel,
    topline, withers ridge, ribcage, flank tuck) is sliced into ring outlines every 1 cm; along a section the tube
    takes that outline, between sections it eases from one to the next, and at both ends it lands exactly on his own
    skin, which is now cut cleanly on the plane at J (triangles split, not dropped). The three join pieces are gone.
  - Legs and shoulder blades stay each section's own sculpted parts; the skin over their trunk is removed and their
    edge sinks smoothly under the tube (shading eased to the trunk's), riding the section frame like the tube.
  - Motion: one frame per anchor (his loin, each section, his hips). Rigid over each section's legs, blended across
    the gaps - gap sliders, gallop wave, Brain stretch, turns, flank tuck and odd counts all bend the one skin.
  - Pieces: one per anchor, end rings shared exactly; repeated pieces cached; 3 detail levels by distance (ring
    spacing 2 / 4 / 8 cm, same points round so neighbours always meet). Colour and fine hair grain eased across gaps.
  - "Body: One skin / Pieces" toggle (Long horse section, Show hidden rule longHorse) to compare; One skin default.
  - X-ray: the long body (skin, legs, joins) now goes see-through too (bones per segment still to do, see X-ray).
  - Camera close-up: new Camera section - Off / Fade / Keep out / Keep out + fade (default); fade style Dots /
    See-through / Cut-away, "Fade starts at" distance, "Fade what's in the way" (camera-to-target corridor). Works on
    everything wearing the coat (his body, the long body, rider). Keep out pushes the camera softly out of a line
    through the body.
  - Also fixed on the way: a narrow groove between the topline and the shoulder blade zigzagged in the mesh (old
    pieces too); the new leg parts take smoother shading normals there.
  - Test: tests/horse-tests/skin1.js (0 holes standing / walking / galloping / turning).
  - Fix (user's iPhone shots, 2026-12-03): a vertical line and a notch under the belly where the skin met his front
    body - the first section's hind thigh reaches ~6 cm forward of J, onto his slimmer flank. His front body is now
    cut 20 cm further forward (SKIN_FWD) so the tube carries that stretch, and each section's legs are made for their
    place (near the trunk they follow the real skin there - his own shape near the ends, the ease between sections -
    with its shading and colour). Back-type section legs also got real hooves (they ended in a bare pastern).
  - Loading (2026-12-03): the one skin is sculpted in 13 small steps behind the "Growing body sections" toast (each
    step ~0.3 s or less headless), and its shader compiles before the toast goes. Growing to 200 sections afterwards
    takes 1-54 ms per change. Fixed (old bug, user's iPhone shot): while the first section compiled, its pieces were
    drawn for a few frames at the world origin, inside the horse.
  - Very short gaps (0.5 m sliders): a hairline crack between two pieces (their frame blends overlapped) - fixed;
    a faint leg edge can still show at the gallop there, as sections overlap a lot. Long gaps (2.5 m) are clean.
  - Still open: the old section-piece sculpt before the skin is one ~1.2 s step (headless); faint groove where the
    shoulder blade meets the topline; fine hair grain doesn't quite continue where the first section's legs meet his
    front body.

#### Skin: user's look (2026-12-03 17:20, iPhone, 31 sections curled round, cart hitched, One skin)
- Camera close-up default set to Keep out + fade with the See-through style. Fade (the Dots screen-door style as
  default) needs more work than the user expected - open, not urgent.
- MERGED into horse-main.html as Version 1.7.7 (2026-12-04, user: "that's all for the skin! You can merge upstream").
  Tests on 1.7.7 in docs/horse-roadmap.md (Current status). horse-skin.html is now 1.7.7-Skin (= main).
- (was) NEEDS WORK before merging: the One skin has lost the coat's texture look - the long body reads smooth and flat next
  to his own body and to the old Pieces, which keep it. Likely causes (not yet checked): (a) the fine hair grain is
  the mix of two noise samples across a gap (hairAt at two offsets, mixed by aNx.z), and averaging two independent
  noises halves their contrast, so it washes out over every gap; (b) the tube is built from smooth ring outlines
  (1 / 2 / 4 / 8 cm by detail level), so the small muscle and surface bumps the sculpted pieces had are gone, and with
  them the shading detail; (c) mid-distance sections drop to the coarser levels. Compare One skin vs Pieces from the
  same camera at near / mid / far distance first.
- User's reference shots, same camera, 31 sections, standing (iPhone, 2026-12-03):
  [One skin](look/skin-one-skin-2026-12-03.png) vs [Pieces](look/skin-pieces-2026-12-03.png). In Pieces every unit
  still shows its own relief: shoulder and hip bulges with highlights, darker grooves between them and along the
  barrel, a richer, darker, more mottled coat. In One skin the same body is smooth, lighter and evenly lit, with only
  soft swells where the legs join. So the main loss is the shape relief and the shading it gives (cause b), with the
  washed-out grain (cause a) on top. Target: Pieces' relief and coat, without its seams.
- DONE (2026-12-03, skin agent) - what was found and changed:
  - Measured both bodies along their length (rays from the side, top and 45 deg): One skin and Pieces are the same
    shape to within a few mm, so cause (b) was wrong - the tube had not lost relief. Most of what reads as relief in
    Pieces is the overlaps themselves (rounded barrel ends, grooves where pieces meet) - the seams we removed.
  - Real loss 1: the section legs were sunk 7 mm under the tube and shaded like the tube over a 3 cm band above the
    trunk, which buried the soft outer slope of every shoulder, hip and thigh swell (small hard-edged bumps instead).
    Now the leg edge is still cut where it was (fc, so leg edges / rigid ranges / triangle counts are unchanged) and
    only a thin band above it sinks and takes the tube's shading.
  - Real loss 2 (cause a, confirmed): across every gap two sections' noises were averaged, halving the contrast of
    the coat's mottling (coatColor n1 / n2) and the fine hair grain. Both are now mixed with the contrast kept
    (mixNoise / coatColorMixed in JS, the same rescale in the skin shader).
  - User's choice (2026-12-03): add light anatomy on purpose, with an on/off switch. New "Relief" pill next to
    Body (Show hidden rule oneSkin = body sections + One skin), on by default: a soft crease in every gap between two
    sections (up to 2.5 cm on the sides, shallower on back and belly and in short gaps), and a faint 4 mm rib hint on
    the lower ribcage behind each pair of front legs. Carved in ringAt (reliefAt, RELIEF numbers), so pieces and the
    legs sitting on the tube follow it; part of the piece cache key. Never at his own cut ends.
  - Tests: skin1.js 0 holes stand / walk / gallop / turn (~8 min), new skinlook1.js (One skin + Relief / plain /
    Pieces from the same camera near / mid / far, ~1 min), showhidden1.js all passed (~5 min).
  - Waiting: the user's look on the phone (is the crease deep enough / too much).
- Relief customising - ON HOLD until after the multi-horse rewrite (user, 2026-12-03: these are add-ons, not bug
  fixes). Planned:
  - Sliders under the Relief switch: crease depth / width, crease on back and belly vs sides, rib depth / spacing,
    muscle (boost or flatten the shoulder and thigh swells).
  - Randomizer: dice + seed number; each unit gets its own small differences, same seed = same horse, with a
    strength slider (0 = every unit alike).
  - Per unit for now (one setting / pattern repeated on every unit). Shaping the whole body section by section
    needs a preset system first - later.
  - No saving between visits for now; if settings are saved later, it comes with a reset button (like Mixmo).
  - Painting the relief (raise / lower / smooth / erase brush in a Paint mode, later coat colour too) comes last,
    after the rewrite and after the sliders. The tube is addressed by (distance along the body, angle round), so a
    painted height map fits it directly.

#### Handover (2026-12-03 15:55) - for the next agent on horse-skin.html
See "Skin + rearing coordination" (below, before Rearing): rearing needs the skin, so the skin merges first.
Ask the user for your role first (AGENTS.md). State: everything above is pushed (last skin commit bfd3170); the fork is
1.7.2-Skin = horse-main.html 1.7.2 + the skin work. Not merged into the main page - the user decides.

Waiting on the user:
1. Their look on the phone (One skin vs Pieces toggle, gaits, gap sliders).
2. DONE (user, 2026-12-03 17:20): Camera close-up default = Keep out + fade, style See-through (was Fade + Dots).
   The user found Fade needs more work than expected - see "Skin: user's look (2026-12-03)" below.
3. Merge approval -> three-way merge into horse-main.html (base = horse-main.html 1.7.2, ours = horse-skin.html,
   theirs = main page at that time), next version number from the user. Main has the multi-horse rewrite next;
   merging before it starts saves that agent a merge.

Open items (small first): the old section-piece sculpt (buildLongShapes(false), ~1.2 s headless) is still one step -
split it per kind / detail level like skinSteps; real-phone fps check (skin piece ~4.3k tris per section at full
detail, plus legs: F 25k / B 31k at full detail, LOD 3 levels); faint leg edge at the gallop with 0.5 m gap sliders;
shoulder-blade groove; hair grain where the first section's legs meet his front body. Bigger: X-ray bones per segment,
horse separation (cut the one skin at a coupling; needs the multi-horse rewrite), legs growing out of the belly.

Where things are in horse-skin.html (search these names):
- Block "continuous skin (1.7-Skin)" (after setLongCount): SKIN state; sampleProfile / profAt (ring outlines r(angle)
  every 1 cm, angle 0 = up); skinSteps / buildSkinShapes (build in steps; the + button runs the steps with the toast,
  setLongCount() called directly builds all at once); buildSkinLegs (section legs minus the trunk skin, edges sunk);
  clipBody (his skin cut on two planes: front body ends SKIN_FWD = 0.20 m in front of J_CUT, hindquarters start at
  J_CUT; deltaF / deltaB = his cut edges vs the sampled outline); skinAnchors (his front, each section, his hips:
  outline range sa..sb, rigid range ra..rb from the legs' edges, outline ease pt, frame blend st, piece boundary m);
  skinBlend / ringAt (the tube's shape at distance s behind J); buildPiece (one piece of tube per anchor, 3 detail
  levels, shared end rings, cached by pieceKey); legVariant (each section's legs made for their place, cached in
  SKIN.legCache); rebuildSkin (runs from updateLong when SKIN.dirty); applyLongMaterials (X-ray).
- Frames: front = SKIN.holdF (child of loin, = his rest coordinates), back = SKIN.holdB (child of hips), sections =
  their root bone. The tube's skeleton per piece is [prev, own, next] frame with translation-only bone inverses.
- Coat material (makeCoatMaterial) has the camera fade (CAMF, FADE_GLSL) for everything wearing the coat, and a
  {skin: true} variant that eases the hair grain between sections (attribute aNx). camClose() runs in the main loop
  before render (Keep out push + fade uniforms).
- Drawer: "Body: One skin / Pieces" (Long horse, rule longHorse), Camera section (rule camFade).

Tests (tests/horse-tests, README): skin1.js (holes + One skin vs Pieces shots, ~8 min), skinload1.js (loading and
rebuild timings, ~35 s), plus long5 / gaps1 / gaitstop2 / stopstart1 / showhidden1. Headless gotchas found:
- python http.server on :8765 sometimes dies between runs - restart it in a loop (while true; do python3 -m
  http.server 8765; done) in /tmp/t.
- Stepped tests stub requestAnimationFrame; anything that awaits nextFrame() (X-ray's first toggle, the + button's
  build) then never finishes - give it a timer-based rAF for that step.
- Regenerate /tmp/t/index.html and live.html (README sed lines) from horse-skin.html after every edit.
- Why: each segment is its own overlapping piece of body, so close up you see seams: a vertical ridge where one
  segment's edge sits on the next, a faint line along the side where the back's top piece meets the barrel, a dimple
  where the end piece meets his own hindquarters, and smeared coat where the skin is stretched across a gap.
- Rewrite: one continuous skin from behind his shoulders to his hindquarters, along the whole chain. Its shape changes
  smoothly along the length (shoulder, ribcage, belly, flank, coupling); the legs and shoulder blades of each segment
  stay as they are and attach to it; the coat runs unbroken (no stretch smears).
- Keeps working: gap sliders, gallop wave, Brain gait, flank tuck, the stretch between pairs - they bend one skin
  instead of moving separate pieces. His own front and hindquarters still join on at the two ends (the only places
  left that need the cut-and-cover trick).
- Camera close-up fade (user, 2026-12-03): when the camera gets too close to part of the body, that part fades out
  the way AAA games fade a tree or wall that comes between the camera and the character - a dithered dissolve
  (screen-door pattern, no transparency sorting, cheap on phones) so you can see what's underneath. Works per
  stretch of skin, not per whole horse: only the few segments near the camera fade, the rest stays solid. Same
  for anything between the camera and what it's following (e.g. the long body hiding his head or the rider).
  The fade follows the camera smoothly (no popping), and the legs and shoulder blades of a faded stretch fade with it.
  Easier with the continuous skin (one material, fade by distance in the shader); X-ray can reuse the same idea.
- It's a setting, not forced (user, 2026-12-03): a "Camera close-up" choice in the drawer, so the camera behaviours
  can be compared:
  - Off - like today: the camera can go right up to and into the body, nothing fades.
  - Fade - the dithered dissolve above; the camera may overlap the body, the parts it's inside or too close to fade.
  - Keep out - the camera isn't allowed to overlap the body: it's pushed back out along its line (soft, like a
    collision spring arm), nothing fades.
  - Keep out + fade - pushed out where it can be, and whatever still blocks the view (e.g. the long body between
    the camera and his head) fades.
  - Extra options under it: fade style (dither dots / soft see-through / cut-away), how close before fading starts,
    and whether things between the camera and its target fade too (not only things touching the camera).
  - Default to be chosen by the user after trying them.
- Scope: only the long horse code in long-horse-test.html. Doesn't depend on the rider (saddle and rider sit on his
  own front body) or on the multi-horse refactor - but build it as one skin per horse, so horse separation later
  just cuts the skin in two. Do it before horse separation.


### Skin + rearing coordination (user, 2026-12-03: rearing needs the skin)
Two agents, two forks, both from horse-main.html 1.7.2: horse-skin.html (1.7.2-Skin, skin agent) and
horse-rearing-up.html (1.7.2-Rear, rearing agent). The rearing look is only final with the One skin, so they have to
come together. Read this before either of you starts.

Where they overlap (diff vs main, 2026-12-03): both edit `updateLong`, but not the same lines.
- Skin adds three hooks there: `rebuildSkin()` when SKIN.dirty (top), `setPieceLod` per section (after castShadow),
  and the end pieces instead of `stretchJoints()` (bottom). Everything else of the skin is its own block.
- Rearing changes the motion only: path held, `bob` faded, first section moved into `bodyFrame('loin', ...)`, leg
  poses (`LONG.live`, `LONG.standH`), `LONG.end.y`, rear pitch taken out of `_hq`. Plus `_Mr` and a few lines in
  `recordHind`. No skin code.
- Both also change the version label (line ~238) - keep main's number, the user picks the new one.
So a merge is small and mostly mechanical.

Why it should just work: the skin's tube follows frames, it isn't re-sculpted while moving. Front piece = SKIN.holdF
(child of loin, so it pitches up with the rear), each section = its root (the first section's root is the one rearing
puts in his body frame), back = SKIN.holdB (child of hips, which rearing keeps level). So the tube bends with
whatever rearing does - the V-shaped dip behind the first section becomes one 50 deg bend in the skin, across the
gap between the pitched first section and the level second one.

Who owns what (so nobody edits the other's code):
- Rearing agent: where the sections, legs and his ends are while rearing (all of the rearing lines above), the tail
  flick, the rearing test.
- Skin agent: how the tube looks across a joint (skinBlend / ringAt / frame blend `st`, piece frames). If the skin
  pinches, folds or shows its inside across the 50 deg bend, that's a skin fix, not a rearing one.
- The dip itself: rearing first tries it with One skin on; if the shape still dips (it's where the sections are, not
  the skin), the rearing options stand (share the bend over 1-2 sections, or pivot the first section nearer its back).
- Tail (look of the tail root): the wind agent, see horse-roadmap "Wind: tail root fix". The tail flick while
  rearing stays with the rearing agent (it comes from his hindquarters jumping between poses).

Order (proposed, waits for the user):
1. Skin agent: finish the user's look check (texture, see below; Camera default is set), then the three-way merge of horse-skin.html
   into horse-main.html (base 1.7.2) as the next version, with the user's approval. Also saves the multi-horse
   rewrite a merge.
2. Rearing agent: rebase horse-rearing-up.html onto that new main (three-way, base 1.7.2, theirs = new main), check
   the rear at the peak with 0-3 sections in One skin and Pieces, odd and even counts, then fix the dip / tail flick.
3. Skin agent, if step 2 shows skin faults at the bend: fix them in the skin block on its own fork, merge again.
4. Rearing merges into main when the user approves.
If the user wants rearing checked before the skin is approved: the rearing agent may make a local, unpushed test copy
(horse-skin.html + the rearing lines) just to look, then throws it away - no third fork, no pushing to someone
else's page.
Timing: both merges should land before the multi-horse rewrite starts M1 (code freeze on forks during M1-M3).
Tests to run together: skin1, skinload1, long5, gaps1, gaitstop2, stopstart1, showhidden1, plus the new rearing test.

### Rearing (horse-rearing-up.html, 1.7.2-Rear, work in progress, 2026-12-03)
- MERGED into horse-main.html as Version 1.7.8 (2026-12-04). Tests in docs/horse-roadmap.md (Current status).
  Open: the bowl back (bendy spine, multi-horse rewrite); pale patch at a deep crouch by a front-type pair.
See "Skin + rearing coordination" above before starting.
- UPDATE (2026-12-03 evening): the rearing agent stopped; the user gave the rearing role to the skin agent too.
  - Skin merged in: horse-rearing-up.html = 1.7.2-Rear + all of 1.7.2-Skin (three-way, base main 1.7.2, ours =
    rearing fork, theirs = horse-skin.html; only the version label clashed, kept 1.7.2-Rear).
  - New design (user, 2026-12-03): rearing on a long horse = a centaur for a moment. The line behind him stays a
    level horse body on its legs; his front body tips up today's 50 deg from the front of it like a centaur's torso.
    His back (loin) curves REAR_WAIST = 70 % of it, the skin joint the rest; his body is moved so the cut point stays
    where it stood at the front of the line. The first three pairs behind him bend (REAR_BEND 1 / 0.6 / 0.3 of
    REAR_CROUCH 0.3 rad, zig-zag at the three leg joints, rearBend()) and each such section drops just enough to keep
    its hooves on the ground. His hindquarters at the end stay level (the back's curve is taken out too).
  - Replaced from the old rearing work: the first section no longer sits in his body frame crouched like his own
    hind legs (that made the 50 deg V behind it - sharing the bend between its two joints, or tipping the next
    section up too, still left a hard step or a hump). Kept: path held, bob faded, standing pose LONG.standH, his
    end level.
  - Test: tests/horse-tests/rear1.js (0-3 sections, One skin and Pieces): peak reached, his end level and on the
    ground, every pair's hooves on the ground, no sharp V along the body, no skin holes, no errors - all passed
    (7.2 min). Also skin1.js 0 holes walk / gallop / turn on this page (8.7 min), showhidden1.js all passed (5.8
    min), stopstart1.js 1 section front first: 2.6 deg by 2 s, biggest jump 9.1 deg (0.7 min), as before.
  - Still open: a faint light lip on top at the waist (where his body's skin meets the tube); the tail flick check
    by eye (rear1 tail tip jump is 3.7 cm/frame, same as with no sections); merge into main when the user approves.
  - User's look (iPhone, 2026-12-03 20:07): NOT smooth - the waist where his tipped-up front meets the line folds in
    a notch on top and a corner underneath. Tried (not pushed): front body REAR_REACH 0.3-0.5 m ahead of the line +
    back curve REAR_WAIST 0.85 - rounder, but the waist turns into a thin stretched tube, like a second neck.
- REARING DESIGN - OPEN, waiting for the user's drawing (2026-12-03 20:33). Nothing more is built until then.
  - User's references: the normal single horse rearing (0 sections) looks smooth because his back stays straight and
    the whole bend happens at the hip, inside the thick round croup and thighs; the underside runs in one curve from
    the belly into the crouched hind legs.
  - Agent's reading so far: the corner should sit inside something thick and round (a hip / rump), not on the thin
    cut between his body and the line. Ideas raised: (a) the line grows a rounded croup-and-thigh mass at the waist
    while he rears; (b) the first section plays his hindquarters (pitched with him, crouched under him, like the
    old rearing agent's version) and gets a rounded rump, with the rest of the line joining from the back of it.
  - User's corrections (20:33): the backbone DOES curve - like a bowl, or a skateboard / Red Bull ramp (the user will
    draw it). And the line does NOT just come straight back out of his rump level (the user's quick paint-over isn't
    the final picture). The user will perfect the drawing and come back.
  - Open questions for the user (asked 20:27): does the rump shape show only while rearing or always; the rear part
    has no tail (his real tail stays at the far end) - fine?; odd counts where the first section has front-type legs:
    crouch those, or use the first section with hind legs?
  - Kept meanwhile (pushed, works): the centaur version above - every hoof on the ground, his end level, no holes
    (rear1.js all passed); only the waist look is wrong.
  - User's drawing (2026-12-03 22:32): docs/look/rear-bowl-drawing-2026-12-03.jpg. Agent's reading: the topline is
    one long bowl / ramp - the line behind nearly level (slight sag mid-way), sweeping up into his upright front with
    no corner; a round thigh / hip mass (grey outline) fills the inside of the bend on the belly side; the first pair
    crouches under it (hoof forward); the pair behind stands straight. Proposed build: the first section's skin bends
    smoothly along its whole length while rearing (front end follows his tipped body, back end the level line),
    the inside swells into a round thigh / hip, first pair crouched, no back curve / reach tricks, pairs behind
    straight (drop the 60 / 30 % bend). Asked: odd counts (front-type first pair crouches or not); keep the sag or not.
    Waiting for the user's go-ahead.
  - User's 2nd and 3rd drawings (22:42): docs/look/rear-bowl-drawing-long-2026-12-03.jpg (long line) and
    rear-bowl-drawing-6legs-2026-12-03.jpg (1 section). Read: every hind-type pair crouches (hoof forward) with a
    round hip / thigh mass over it - including his own hind pair at the end; front-type pairs stand straight; a small
    bump over each hip mass. User confirmed (22:43): the back DIPS slightly between the pairs (like a real horse's
    back between withers and croup), and a gentle dip just before the front rises - keep it.
  - User (22:46-22:52): pairs crouch under the load whatever their type, but ONLY the 3 pairs nearest the load,
    sloping down (the 100 / 60 / 30 % idea), none from the 4th pair on - adjustable in the app with a slider.
  - BUILT (2026-12-03 ~23:15, horse-rearing-up.html, copied into long-horse-test.html 1.7.6-Long):
    - His back stays straight (REAR_WAIST 0, the loin curve is gone).
    - The bowl: his front sits REAR_REACH (0.4 m at the top) ahead of the front of the line, so the skin between
      him and the first pair sweeps up in one long curve; the first pair is at the bottom of it.
    - Crouch: the REAR_SPREAD (3) pairs nearest him bend, 100 / 65 / 30 % of REAR_CROUCH (0.3 rad = 17 deg at each
      leg joint), none after; his own hind pair crouches too when it's one of the nearest (1-2 sections). Hooves
      stay on the ground (each crouched pair drops by however much its legs shortened).
    - Drawer, Long horse group: Rear crouch (0-46 deg, default 23 since 23:40), Rear spread (1-6 pairs) sliders
      (Rear reach removed 23:40), Show hidden rule longHorse; not saved.
    - Tests: rear1.js all passed (6.7 min), showhidden1.js all passed (5.5 min).
    - Not done yet: the round hip / thigh mass at the bottom of the bowl (to add if the bowl still looks thin),
      the dip between pairs (comes from the crouch for now).
  - User's look (23:12): (1) the legs bent only as he went up and came down, not during the rear; (2) the part in
    the air "mysteriously extends" while rearing. Talked through (23:13-23:17): a smooth arc needs body length that
    isn't there today (the gap in front of the first pair is ~11 cm). Options: A) share the turn over the loin, the
    gap and a tipped first section (three gentler bends); B) a real bendy spine with joints along each section;
    C) borrow length from the gap behind. USER CHOSE B, for the multi-horse rewrite agent - written up in
    docs/horse-roadmap.md under the rewrite steps ("Long horse bendy spine - the rearing bowl").
  - FIXED (23:40): (1) the hind-type pairs' crouch folded the leg the wrong way - it straightened the already-bent
    hind leg and lifted the section 14 cm, so mid-rear they looked unstressed (the bend seen at the start / end was
    the blend with his own rearing hind legs). Now they fold properly (stifle forward, hock back); default crouch
    REAR_CROUCH 0.4 rad (23 deg) at each joint - a hind-type pair sinks ~23 cm, a front-type one less. (2) The reach
    trick is gone (REAR_REACH 0, the Rear reach slider removed): nothing stretches; the waist is the tight bend again
    until the bendy spine. rear1.js now also checks the nearest pair really crouches at the peak.
  - User (23:47): rearing is now called "Giddy up!" in the app (the button, its hint, the Space key line, the
    Giddy-up crouch / Giddy-up spread sliders) - "rear" was confusing next to the back (rear) legs. Code names stay
    (rearUp, state.rear, REAR_*). Giddy-up crouch default 9 deg (user). Fixed: only the hind-type pairs looked
    stressed - at the same angle a front leg sank ~10x less (0.3 cm vs 8 cm at 9 deg). Now every pair sinks the same
    for its share: hind-type pairs bend by the slider, front-type pairs bend as far as it takes (bisection) to sink
    REAR_SINK 0.52 m per rad like a hind pair would. At 9 deg, 3 sections: 8.0 / 5.3 / 2.2 cm (100 / 65 / 30 %).
    Open: at a deep crouch (~23 deg) a small pale patch (the skin's inside) shows on the belly by a front-type pair.
    Tests: rear1.js all passed (7.1 min), showhidden1.js all passed (5.5 min).
Problem on main (user's iPhone screenshot): his body pitches up 50 deg about his own hip, but on a long horse his
hindquarters have moved to the end of the line. So the front rears about the cut point J, every section stays level
(they only rise and fall with J: `bob`), and the back folds sharply at the cut. With 1 section his hindquarters at the
end also tip up 50 deg (`_hq` = the loin's world tilt, rear pitch included), and nothing crouches under him.
Done so far (all inside `updateLong` / `recordHind`, blend `rw` = sstep(0, 0.12, rearR) while state.rear >= 0):
- The first section sits in his body's frame: `bodyFrame('loin', J_CUT + SEC_OV - SEC_X1)`. A section's legs are his
  own hind legs moved forward by HIND_DX 1.10 and that frame is 1.08 behind, so its legs land within 2 cm of his
  real hip. They take his live hind pose (`LONG.live`), crouched under him like a normal horse rearing. A front-type
  first section (odd count, FFB) keeps its legs upright (upper bone turned back by the rear pitch).
- The path is held (the cut point swings back as he goes up and would fold the path on itself).
- Sections behind: `bob` fades out, back-type legs go to a stored standing pose `LONG.standH` (recorded while he
  stands still and isn't rearing; `BRAIN.snapH` follows the crouch because he's still during the rear).
- His own hindquarters at the end: rear pitch taken out of `_hq`, height `J_Y`, legs standing.
Still open (updated 2026-12-04; the V dip, the skin merge and the test are done - see the newer notes above):
- The tail flicks out sideways with 1 section (his hindquarters jump between poses at the start / end of the rear) -
  not checked by eye since the centaur rear; rear1.js's tail tip jump is ~4 cm / frame, like with no sections.

## Skin / camera: close-up ghost strands (agent 2, horse-skin.html 1.8.1-Skin, 2026-12-06) - DONE, merged as Version 1.8.2

User (iPhone, keep out + fade, 10 sections, camera just above his croup): dithered strands through his body, "they are
part of his body". Cause: fading his hindquarters opens a view into the long body's tube, which is open at both ends
(his front body and his hindquarters cover them normally); its far wall, the section legs' tops tucked into it and
the shoulder / thigh rims showed through as rings and strands. Fork refreshed from main 1.8.0, then 1.8.1 (three-way).
Hot spots: coat shader (FADE_GLSL / FADE_FRAG / vertex part of the coat material), `camClose` (calls the new
`fadeCuts`, runs from the main loop), section build (`meshField`, `buildHorse`, `sculpt`, `clipBody`, `buildPiece`,
`legVariant`, `setBodyVariant` carry a new `aCore` attribute). Main loop, drawer, keys, root / spine, saddle: not touched.
- Each vertex gets the deepest point of its part inside the shape (`aCore`, by climbing the field's slope inward in
  `meshField`); the fade measures the camera's distance to the surface against that core, so a part fades as a whole
  instead of in slices. Ears: distance only.
- The tube (w = 3) fades a whole ring at a time (by the camera's distance to its centre line); section legs blend
  into that near the trunk (`legVariant`: w = 3 - how far above the trunk).
- `fadeCuts`: the tube's two open ends as discs (16-angle outline, 95 % of the skin) riding his loin and hips; any of
  the tube or what's tucked into it seen through a disc is dropped (the legs below stay).
- Build cost: one skin + horse build ~7 % longer (core search); skinload1 first section 20.1 s vs main 19.4 s (headless).
- Before / after: /mnt/project-files/agent2-fade/before-after-croup.jpg. Views away from the cut ends match main
  (fade0 views B, D, E: 0 differing pixels; A / C only a slightly different dither on his own body).
- Tests: new closefade1.js (discs set + they drop 1.2 % of the croup view) 33 s, legedge1 35 s, skinload1 36 s,
  showhidden1 (PAGE=horse-skin.html) 42 s, basket1 97 s, feedpulse1 23 s: all passed.
- Not fixed: camera over his withers looking back - the first sections' shoulder / hip rims show as arcs through his
  faded front body (same on main).
- Merged into horse-main.html as Version 1.8.2 (2026-12-06, user approved). Three-way: base main 1.8.1, ours the fork,
  theirs main 1.8.1 (unchanged since the fork's refresh), so the result is the fork with the label changed;
  horse-skin.html = 1.8.2-Skin (= main). On 1.8.2: closefade1 41 s, showhidden1 49 s, legedge1 42 s - all passed.

## Loading screen text size (straight on main, 2026-12-08)
- Title auto-fit capped at 30 px (was 64 px, too big on PC; 50 px first, then 30 px at the user's request); title letter spacing back to the original .08em. iPhone size unchanged by the cap. Checked with Playwright screenshots (PC 1864x920: 30 px; iPhone 390 wide: 12.9 px).

## Crossing and leg fixes (straight on main, 2026-12-09)
- Leg-pair guard: partner legs (both fronts / both hinds) never land on the same beat; the second hoof waits until it is ~0.1 stride behind (no floaty bound).
- Gallop away after crossing: the side-wall check ignores stretches of his body running across his line, so the stretch under his back no longer holds him at a walk.
- Stacks of 3+: each layer resting sinks onto the rested layer under it (hop `depth`), instead of standing upright on air.
- Figure 8: before deciding there's no way round, he looks wider (±1.6 rad) for a way he can brake into, instead of going across.
- Several bodies in the way: stretches up to 2.6 m apart count as one jump (was 2.2 m, so 2.2-2.6 m gaps were neither a single jump nor room to land); widest jump 7 m (was 4.5).
- Tests: crossdown1 30 s, crossmore1 128 s, corner1 (10 sections) 32 s, trans1 10 s - all passed.

## Test scenes: angles, figure 8, stacks; Shape view (straight on main, 2026-12-09)
- Test scenes > Angle (30-150°) for Gallop at himself and Walk over himself; the stretch crosses his way at that angle.
- Going straight he now takes crossings down to ~25° (was ~41°; refused 30° as a side wall); turning onto his body (a ring) keeps ~41° (0.9 there broke crossmore1's ring).
- New scenes: Figure 8 (trots into the middle of an 8 of his body), Stack 3 / Stack 4 (circles at a trot with Cornered = Jump until 3 / 4 layers, then Stand).
- Horse > Shape view: the rainbow normals view (surface direction as colour, no textures) to tell dents in the model from marks in the coat; patches the shared shader chunks so skinning and shader bends still apply.
- Tests: crossangle1 75 s, scenes2 123 s (new), crossmore1 ring 81 s, crossdown1 26 s, corner1 n=10 34 s - all passed.

## Pushmi-pullyu P1a - the short pushmi-pullyu (pushmi-pullyu.html 1.8.8-Pushmi, 2026-12-09)
- Long horse > Pushmi-pullyu button: a head at both ends. His back half (croup, hind legs, tail) is cut off at the waist
  (PM.W = -0.26, horse space) and a second front stands there turned round: a clone of his skeleton, body mesh and mane,
  mirrored about the waist, with its own coat material. Both bodies are clipped on one plane at the waist (2.4 cm overlap,
  no crack when he bends); his hind legs fold away to the hip so a swinging hoof can't poke through.
- The clone copies his pose each frame (head, neck, chest...); its forelegs have their own IK (solveLeg / applyLeg now
  take a frame) and footfalls on the hind legs' beats: hooves planted in the world, carried along the way he travels in
  the swing, so the back half walks backwards without sliding; standing, a hoof far from under him steps back.
- P1a only: unavailable with body sections or the cart, and those are unavailable while it's on (Show hidden buttons
  rules pmOk / noPm). Rider stays on his own front for now.
- Hot spots: drawer UI (Long horse section: button + hints, data-when on the section buttons and the cart), the end of
  updateHorse (pmUpdate), solveLeg / applyLeg signatures (default = his own frame, no change for him).
- Tests: pushmi1.js (new) 18 s, showhidden1.js on pushmi-pullyu.html 51 s - all passed.
- Fix (user's screenshot, 2026-12-09): in Dev > Replay the back half vanished (only its head, mane and hooves showed) -
  the waist cut was still taken from the live horse. pmPlanes() now runs in drawView, from the horse as drawn.

## Pushmi-pullyu P1b step 1 - drag to squeeze / stretch (pushmi-pullyu.html 1.8.8-Pushmi, 2026-12-09)
- Drag the back head (head, neck or chest) toward him to pull the halves closer, away to stretch them: the waist PM.W
  moves between -0.42 and +0.06 (was fixed at -0.26). The camera doesn't orbit while dragging; a second touch is
  ignored. The back front's hooves step back under it as the waist moves.
- Hot spots: canvas pointer handlers (capture listeners on the view, before OrbitControls / the bench ones).
- Tests: pushmi1.js passed; drag checked by hand in headless Chrome (mouse drag both ways, camera unmoved).
- Changed the same day (user): the drag in the view clashed with tapping him for Giddy up!, so it's gone. Instead the
  new **Pushmi-pullyu** drawer section (the button moved there from Long horse) has a **Squeeze / stretch jog**: a
  spring-back knob, left = closer, right = apart, speed by how far from the middle (0.35 m/s of waist at full push),
  back to the middle on release. Show hidden rule pmOn. Hot spots: drawer UI (new section, .jog CSS).
  Tests: pmjog1.js (new) ~25 s, pushmi1.js 13 s, showhidden1.js on pushmi-pullyu.html 41 s - all passed.

## Pushmi-pullyu P1b step 2a - long pushmi-pullyu, first cut (pushmi-pullyu.html 1.8.8-Pushmi, 2026-12-09)
- Default waist is now 0 (user's pick from the Squeeze / stretch, 2026-12-09 - the shorter body), was -0.26.
- Body sections work with the pushmi-pullyu: the back front goes to the end of the line instead of his hindquarters
  (placed from LONG.end facing away along the path, pushed 0.35 m into the last section, PM.endIn), clipped there; his
  hindquarters' joins / end skin piece are hidden while it's on. The clone keeps its own copy of the whole body geometry
  (his is swapped to the cut / clip variant with sections) and its hips stay home.
- Squeeze / stretch past the stretch end snaps sections in (2.5 a second at full push, through changeLong with its
  loading toast), squeezing takes them out, and at 0 sections carries on squeezing the waist. The section buttons stay
  greyed while it's on (length is on the knob). Cart still not with it.
- For now every section pair still faces his front head (step 2b turns the back half's pairs round), and there's a
  small step in the topline where the back front meets the last section.
- Hot spots: end of updateLong (pmUpdate call), updateHorse (pmUpdate only without sections), setLongCount / changeLong
  (pushmi guards removed).
- Tests: pushmi1.js 12 s (long checks added), pmjog2.js (new) ~60 s, showhidden1.js 39 s - all passed.
- Camera info (floating i button, and Copy camera info) shows the pushmi-pullyu's waist value, sections and head-to-head
  length while it's on (user, 2026-12-09), so a length can be read off and picked. Checked by hand in headless Chrome.

## Pushmi-pullyu P1b step 2b - back half faces the back head (pushmi-pullyu.html 1.8.8-Pushmi, 2026-12-09)
- Two halves, each counted from its own head: front half ceil(n/2) sections, back half the rest; types run B F B ...
  away from each head (sectionType with the pushmi-pullyu on).
- Back-half pairs face the back head: each leg chain is mirrored front to back about its own top joint (shoulder blade
  / hip), so the body tube, skin and joins are untouched; their replayed stride is read backwards (replayHind), so the
  planted hooves stay put while the body walks away from that head (planted share at walk / trot about the same as the
  front half's). In One skin the mirrored leg meshes get a mirrored mesh frame so their faces aren't inside out.
- Tried first and dropped: mirroring the whole section (the one skin's pieces aren't symmetric about the section, so a
  band opened between the halves).
- Known: in Pieces mode the back-half legs look inside out (the section mesh there is barrel + legs in one); rearing
  (Giddy up!) still poses back-half pairs facing front (P4).
- Hot spots: sectionType, layoutLong, replayHind.
- Tests: pushmi1.js 14 s, showhidden1.js 36 s, frontleg1.js on pushmi-pullyu.html 45 s (pushmi off: long horse
  unchanged) - all passed.
- Fix (user, 2026-12-09): both heads look at the mouse. The back head copied his look (turned the wrong way for it);
  pmLook swaps it for its own, worked out from its own frame with the same factors as poseSecondary. Checked with
  pmlook1.js (new, by eye: cursor left / right, both heads turn to it); pushmi1.js passed.

## Pushmi-pullyu P1b leftovers (pushmi-pullyu.html 1.8.8-Pushmi, 2026-12-09)
- Topline step where the back head meets the last section: One skin now keeps its end piece (it ends in his own
  outline at the cut, like the tube's front end) and the back head's cut sits exactly on it (PM.endIn 0); Pieces keeps
  the 0.35 m overlap. A faint crease is left at that join.
- Pieces mode: back-half sections (barrel + mirrored legs in one mesh) get PM.revMat, a coat drawing both sides without
  turning the normals round, so the mirrored legs aren't inside out.
- One skin: mirrored legs ride the tube where they end up (legVariant / skinAnchors with x mirrored about the leg's top
  joint; piece key includes it). Their thigh / shoulder muscle still shows as a bulge on the tube (the tube's outline
  is the unmirrored section's).
- Ears: left as they are (user) - both heads' ears follow the front head.
- Tests: pushmi1.js 12 s, frontleg1.js on pushmi-pullyu.html (pushmi off) passed, showhidden1.js 35 s.

## Pushmi-pullyu camera on a lead switch (pushmi-pullyu.html 1.8.17-Pushmi, 2026-12-10) - NOT merged yet
- User: on 180 the camera snapped to the other end of him (it follows his root, and pmFlip moves his root to the other
  end: about 4 m with 3 sections, the whole line with more; short with the waist stretched / squeezed, up to 0.8 m).
- Now (PMC, pmCamFlip / pmCamFly / pmCamPull): short (no sections) - the camera stays on the end it was on (camTarget
  follows the clone's root, which is where his was), nothing moves at the switch; a second 180 hands back, turning the
  pushmi-pullyu off (or adding sections) eases back to him. 1 to 11 sections (PM_CAM_JUMP, user's limit) - it flies to the
  new leading head like a game switching character: the point it looks at eases from where it was to him (tracking him
  as he sets off), same angle, pulling back half way (by 0.35 x gap / distance, at most x2.2), 0.6 s + 0.04 s a metre,
  at most 1.5 s; a 180 mid-flight starts a new flight from where it is. 12+ sections - one cut to him, same angle and
  distance. Spook at speed does the same. Dev > Pushmi transitions > Camera on 180: Stay / fly / jump | Snap (old).
- Replay: kept frames hold the camera's point and pull-back (f.cf / f.cz), so scrubbing over a 180 shows the flight.
- Hot spots: main loop (camera block: pmCamFly / pmCamPull), camTarget, drawer UI (Dev row + hint, the 180 hint),
  recorder (recFill / recFrame / recGo), window.horse (PMC, REC, frame).
- Tests: pmcam1.js (new, 37 checks, 21 s): short at waist 0 / -0.3 / 0.2 moves 0.0 cm at the 180, stays on that end
  walking off, eases back when off; Snap (old) jumps 60 cm; 5 / 11 sections fly 6.1 / 12.7 m (biggest frame 18 / 29 cm,
  pull-back x1.29 / x1.60) and land with the same angle and distance; two 180s in a row; Spook at a gallop; 12 / 30
  sections cut 13.8 / 33.6 m in one frame.

## Pushmi-pullyu P2 - switching the lead (pushmi-pullyu.html 1.8.8-Pushmi, 2026-12-09)
- User's picks: 180 flips the lead (with the pushmi-pullyu on, 180 / R / a spook at speed hand the lead to the other
  head instead of turning round); the rider stays on the end he got on and rides backwards when it trails.
- pmFlip: he (the simulated horse) takes the back head's frame and the clone his old end - same picture, heads stay
  put (under 5 cm at the switch). Planted hoof spots swap between the two front pairs, he restarts from a stand and
  sets off toward the new leading head at the same gait. With sections the path is rebuilt from the back head's cut to
  his old one, so the line trails the new leader. The saddle / rider move to whichever body is his end (pmTack).
- Known: the reins still run to his simulated head (the leading one) - with the rider on the trailing end they cross
  the whole body. "One head steers" (the second steering mode) is P3.
- Hot spots: turnBy (one line), tack parent.
- Tests: pushmi1.js 12 s (P2 checks added), pmrider1.js (new, by eye), showhidden1.js.

## Pushmi-pullyu P4 - Giddy up! + legs no longer vanish at the waist (pushmi-pullyu.html 1.8.8-Pushmi, 2026-12-09)
- Legs vanished when they swung past the waist into the other half (user): the waist cut is now a discard in the coat
  shader (pmClipPatch, uniform uPmClip) that spares front-leg vertices (aLegW = skin weight on hum..hoof), not a
  clipping plane; shadows get the same cut (customDepthMaterial). His hind legs stay cut with the trunk.
- Giddy up! (user: the leading half rears, the other half takes the load and crouches). Short: the halves hinge at the
  waist like a mitred pipe elbow - he tips up by the rear angle about the waist's middle, the other half stays level,
  and both are cut on the plane halfway between, so the joint stays closed. Both sink PM_CROUCH (0.16 m). Long: his
  line rears as before; the back head stays level at the end of the line (no sinking, so it stays joined). The back
  head's neck doesn't tuck like his, and its planted legs bend under the load (user: they bend) - knee + fetlock.
- Hot spots: coat material (shader patch, its own cache key), bodyMesh depth material, setBodyVariant (aLegW only on
  the whole body).
- Tests: pushmi1.js 13 s, showhidden1.js 39 s, frontleg1.js (pushmi off) passed; pmrear1.js (new, by eye).
- Legs criss-crossing when squeezed (user's idea, 2026-12-09): from the side they still cross, but from the front the
  back pair goes round the outside of his front pair - its hooves are placed PM_WIDE (0.11 m) further out, fading in
  as the waist squeezes in (none with sections). Tests: pushmi1.js (squeezed check added) passed.

## Pushmi-pullyu backing steps, first pass (pushmi-backing.html 1.8.8-Backing, 2026-12-09)
- New fork (user). Back-half swing: hoof lifts 0.55 of the front's height, knee bends 0.28 as much, fetlock does the
  bending; lands toe first (psi < 0), stance rolls toe -> flat -> heel (psi > 0) to push off backwards. Walk / trot:
  each back-half leg steps with his front leg on the other side (diagonal pairs, like backing up); canter / gallop keep
  the hind beats. Backing steps button (Pushmi-pullyu section) switches to the old steps to compare.
- Checked by eye: canter frames old vs new (bk.js grids) - the folded knee dragging low is gone.
- Short steps (switch, on by default, user 2026-12-09): the back pair keeps its own clock - steps 0.6 as long (at most
  0.85 m) and so quicker, diagonal pairs; at canter / gallop a quick braced scramble (strides no quicker than 0.32 s),
  and whatever the steps can't cover is dragged (planted hooves slide). Measured (stepped, 4 s): walk 0.85 m steps, no
  slide; trot 1.1 m, slide 1.8 m/s; canter 6.7 m/s and gallop 16.7 m/s of slide - i.e. at canter / gallop it is mostly
  skidding, there is no backwards gait that keeps up. Hoof stays within 0.3 m of under him (0.9 at gallop).
  Tests: showhidden1.js on pushmi-backing.html 39 s passed; pmback1.js frames by eye.

## Pushmi-pullyu transitions, dev versions (pushmi-pullyu.html 1.8.8-Pushmi + pushmi-backing.html 1.8.8-Backing, 2026-12-09)
- Dev > **Pushmi transitions**: three quick test buttons, each turns the pushmi-pullyu on (or off when it's on).
  - **Wipe:** a glowing ring slides from where the back head's nose will be up to the waist (1.1 s). Behind it the
    back head grows in (its forelegs grow down as the ring passes their shoulders, starting before his hind legs fold
    away, so he never stands on two), in front of it his hindquarters, hind legs and tail are still there. It moves
    the existing waist cut (pmxPlanes shifts the uPmClip planes). Off: the ring slides back out. Short pushmi-pullyu only.
  - **Poof:** a white puff cloud (Minecraft mob poof) hides the swap.
  - **Rear and land:** Giddy up!, and the swap happens as his front comes back down; swaps straight away where Giddy
    up! isn't available.
- Rebase-friendly (user): one self-contained block (`PMX`, before pmClipPatch) that adds its own AVAIL rules
  (pmxOk, pmxWipe); the only hooks outside it are one line at the end of pmPlanes, one line in frame() and the Dev
  markup block. The same patch is in both pushmi forks, byte for byte.
- Tests: pmtrans1.js (new) on pushmi-pullyu.html 28 s and pushmi-backing.html 27 s, pushmi1.js 14 s, showhidden1.js
  on pushmi-pullyu.html 45 s and pushmi-backing.html 43 s - all passed. Mid-Wipe screenshots checked by eye.
- Second pass (user, 2026-12-09 19:04):
  - **Wipe:** the back head's neck stretches out level along his body (PMX_NECK, head turned nose-first) so the ring
    passes round it, and lifts back up once the ring is past its base. Its mane, ears and eyes (not on the cut
    material) show when the ring reaches them (ears / eyes with the head, mane with the neck).
  - **Poof:** only the back half puffs - his hindquarters and the back head's front, the part that changes.
  - **Rear and land:** the camera swings in beside his chest and head, a little ahead of him (0.6 s), so his back half
    is out of the picture; the swap happens there as his front comes down, then the camera swings back (0.9 s). Laid
    over the game camera as an offset that is taken off again each frame, so the follow camera carries on underneath.
  - Before and after: 3-way merges checked - horse-main unchanged since the pushmi fork (36dd7d8); pushmi-backing.html
    = a clean 3-way merge of pushmi-pullyu.html (base 2aa3be3), also after the backing agent's 9b78c8b.
  - Tests: pmtrans1.js (neck and camera checks added) pushmi-pullyu 36 s / pushmi-backing 36 s, showhidden1.js
    pushmi-pullyu 55 s / pushmi-backing 52 s - all passed. Side-view Wipe frames and the Rear camera checked by eye.
- Third pass (user, 2026-12-09 19:32), made on pushmi-pullyu.html and 3-way merged into pushmi-backing.html
  (base = pushmi-pullyu.html before the change; no conflicts):
  - **Rear and land camera:** keeps where the camera sits from its target when the rear starts and puts it back there
    exactly (it had come back higher and further away).
  - **Poof, second design:** the puffs start on his back at the waist and stream back along the back half and up the
    back head's neck to its head, growing as they go (150 puffs, each its own fade); the swap happens once the stream
    reaches the neck (0.42 s). Open: his hind legs and tail still vanish at the swap without a puff over them.
  - **Wipe, 1 head -> 2 heads:** the back head's neck lifts slowly (1.3 s, smootherstep) once the ring is past its
    base, and the wipe waits for it; 2 -> 1 unchanged (user: fine).
  - Tests: pmtrans1.js (camera-back and smooth-neck checks added) pushmi-pullyu 45 s / pushmi-backing 46 s,
    showhidden1.js 54 s / 52 s - all passed. Poof stream checked by eye from the side.
- **Pushmi-pullyu seal crawl** (pushmi-seal.html, 1.8.8-Seal, user 2026-12-09): legless he moves like a seal on land instead of the old even wiggle - lunge (leading end + chest + neck rear up, body surges forward), lands on the chest, middle humps up (both halves arch about the waist as mirror images, PM.arch / pmArchM) and drags the back end in; lifted so the lowest end stays on the ground; about one galumph a second at full crawl. Test pmseal1.js (~50 s), pmcrawl1.js (~22 s).
- **Transition replay, Phase 0 - groundwork** (recorder.html, 1.8.16-Recorder, user 2026-12-10; P7 "Replay support for
  transitions"). Dev > Replay no longer breaks on the transitions' plumbing:
  - The recorder's object list only grows: a new object (the second horse on first use, the ring, the puffs) is added
    to the end instead of wiping the recording; frames from before it show it hidden. Only an object leaving the
    scene (body rebuilt) starts over.
  - "summoning the horse…" also builds the ring and Poof's / Spread's puff objects (hidden) and compiles them.
  - Recorded per frame: the pushmi shader values - waist cut, the transitions' second cut, Spread's leg cut, waist /
    leg-in / neck squeeze shading, squeeze band (both bodies; shadows and mane share them). Frames from before the
    second horse was built get its built-with values. The cuts are computed before the recorder keeps a frame (they
    had lagged a frame), and not recomputed while looking back (recorded values win).
  - PMX's own plain state (style, t, dir, off, k...) kept with each frame (not written back to the live PMX); the bar
    says which transition ran and how far in ("−2.87 s · Pinch on 0.98 s").
  - Registry entries can have rec() / show(data, pmx) hooks for anything that isn't an object, bone or listed uniform.
  - Frames are kept while a transition runs (and the frame it ends in, and while puffs drift), even with every hoof still.
  - Tests: pmreplay1.js (new) 15 s, crossing1.js 31 s, pmprep1.js 89 s, pmreg1.js 4 min 18 s - all passed.
- **Transition replay, Phases 1-2 - Ring and Pinch** (recorder.html, 1.8.16-Recorder, user 2026-12-10). Ring: its fade
  (material opacity) kept through the registry's rec() / show() hooks; the hinge, legs and ring placement were already
  objects / bones. Pinch: nothing more needed after Phase 0 (hindquarters slide, neck length, looking up, tail are bones;
  the waist / neck shading is in the recorded uniform list). Checked frame by frame: every kept frame of Ring, Pinch and
  Spread, on and off, replays as it was live (largest difference 0.15 mm / 1.4e-4, from the compact rotations).
  Tests: pmreplay2.js (new) 13 s (fails as it should with the ring hook taken out), pmreplay1.js 15 s, pmreg1.js
  4 min 8 s - all passed.
- **Transition replay, Phase 3 - Spread and Poof puffs** (recorder.html, 1.8.16-Recorder, user 2026-12-10). Both puff
  clouds kept per frame through their registry entries' rec() / show(): only the puffs showing, position in mm from
  where he stands, fade / shade / size as bytes (~11 bytes a puff, up to ~10 KB a frame while Spread's 900 run, nothing
  otherwise); the back-to-live frame keeps full copies so coming back is exact. Spread's leg cut was already in the
  uniform list (Phase 0). Changing Dev > Spread puffs rebuilds the cloud, which starts a new recording.
  Tests: pmreplay2.js (puffs and a Poof run added; fails as it should without the puff hooks) 15 s, pmreplay1.js 14 s,
  pmreg1.js 4 min 12 s - all passed.
- **Dev > Replay > Record puffs** (recorder.html, 1.8.16-Recorder, user 2026-12-10). On (default): puffs stored per
  frame as in Phase 3. Off: nothing stored but a seed (and Poof's time); the replay makes them again. Each puff draws its
  random numbers from its own repeatable stream (the run's seed + the puff's number), so a re-run makes the same puffs.
  Poof is redrawn from seed + time (exact). Spread is run again from the start of the Spread over the recorded frames, in
  60-a-second sub-steps with the cuts worked out from the transition's time (as live: each step puffs with the cut from
  the step before); stepping forward carries on from the last frame worked out (~0.5 ms), stepping back runs again
  (~10-15 ms). Measured against live: puff count within 2%, cloud centre within 2.5 cm, size within 1%; back to live
  exact. Frames now carry an id (frames are reused) and the waist position.
  Tests: pmreplay3.js (new) 13 s, pmreplay2.js 17 s, pmreplay1.js 17 s, pmspread1.js 76 s, pmreg1.js 4 min 33 s,
  showhidden1.js 50 s - all passed.
- **Transition replay, Phase 5 - every transition, now and later** (recorder.html 1.8.17-Recorder, user 2026-12-10;
  rebased onto main 1.8.17 first: Camera / Magic names, Pinch-out). The rule for new transitions written above PMX_T
  (objects / bones, the recorded uniform list, or rec() / show(); objects built in "summoning the horse…"; nothing
  computed from the live PMX while looking back; seeded random numbers to make things again). New test pmreplay4.js
  runs every PMX_T entry (whatever it has), on and off: every kept frame's state against live, and screenshots (every
  12th kept frame, rendered live and replayed from the same camera). Now: Ring, Camera, Magic, Pinch, Poof all match
  (worst picture 0.22 / 255 mean, 0.07% pixels; state 0.17 mm). Fails as it should with the ring fade hook taken out
  (0.45-0.53 / 0.4%). Tests: pmreplay4.js 74 s, pmreplay1-3 15 / 13 / 13 s - all passed.
- **Main 1.8.18: merge recorder.html (transition replay)** (2026-12-10, user approved). Three-way merge: base = main
  1.8.17 (52e58c8), ours = recorder.html 1.8.17-Recorder, theirs = main (unchanged since 1.8.17) - no conflicts. Main
  now replays every transition in Dev > Replay (Phases 0-3 + 5 above, Record puffs button). Tests on horse-main.html:
  pmreplay1 16 s, pmreplay2 14 s, pmreplay3 13 s, pmreplay4 69 s, crossing1 29 s, showhidden1 46 s, pmspread1 69 s,
  pmreg1 4 min 23 s - all passed. pushmi-pullyu.html (1.8.22-Pushmi, transition odds) is based on 1.8.17 and needs
  rebasing onto 1.8.18.
- **Main 1.8.19: merge pushmi-pullyu.html 1.8.26-Pushmi** (2026-12-10, user approved). Three-way merge: base = main
  1.8.18 (f72a251), ours = pushmi-pullyu.html, theirs = main (unchanged since 1.8.18) - no conflicts, so 1.8.19 = the
  pushmi page with title "Horse". In it: Dev > Pushmi transitions odds bar graphs (1 -> 2, 2 -> 1; Random (odds) / Last
  pressed); reins and bit rings follow the rider's head and redraw after lead flips (Let the rider decide!); ends rules
  (rider faces the lead except PM_RIDE_BACK lead changes - so far 180; decide stopping picks the lead; pmEnd()); the
  Ring / Camera / Magic / Pop buttons grey out instead of hiding (the drawer jumped; user expects it fixed, not yet
  tried on the phone) and the drawer keep-place anchor never picks something that can hide. Tests on horse-main.html:
  showhidden1 36 s, handgrey1 15 s, pmreplay1 10 s, err 12 s - all passed.
- **Cleanup: deleted forks pushmi-seal.html and pushmi-pinch-out.html** (2026-12-11, user asked). Both were already
  merged into main (seal galumph in 1.8.9, Pinch one to two from the tail root in 1.8.17), so nothing was lost; their
  AGENTS.md rows (Pushmi-pullyu role) are gone. Their tests stay and now run on horse-main.html (pmseal1.js,
  pinchout1.js). Same day: pushmi-backing.html updated to main 1.8.19, title "Horse - pushmi backing".
- **Let the rider decide! fixes** (pushmi-pullyu.html 1.8.39-Pushmi, 2026-12-11, user): the rider vanished on every
  other frame, so the saddle and basket looked like they didn't flicker with him. Cause: the back head's Ring extras
  (pmxExtras) collected anything under the clone, including the saddle / rider when he sat that end, and cut / hid them;
  now pmNotClone() skips the tack, basket, bit rings and apple mouth. The hop moved before updateTack (pmDecideTick) so he
  is posed on the end he's on; the basket now goes to the rider's end too (pmTack). Pressing Let the rider decide! cancels
  apple feeding at once (endFeed, arm and head snap back). Checked with desktop Playwright screenshots (6 frames).
- **Pushmi 180 skid, no transform on the move, Shape view toast** (pushmi-pullyu.html 1.8.39-Pushmi, 2026-12-11, user):
  pressing 180 while moving skids to a stand with the 180's scrape (from any speed), then the other head takes the lead
  and he sets off again at his old gait (pmFlipWait; press again during the skid to call it off). The Pushmi-pullyu
  button can't turn him two-headed while he moves (rule pmOk + hint pmStillOk); Dev > Pushmi transitions still can.
  Shape view shows a loading toast ("Hallucinating in rainbow…") while every shader recompiles. Checked headless: skid
  12 -> 0 m/s with skid 1.0, then flip and gallop resume.
- **Rider tail and Giddy up! reins on the pushmi-pullyu** (pushmi-pullyu.html 1.8.39-Pushmi, 2026-12-11, user): the
  rider's tail (seated) no longer clips into the other head's neck - rtOtherNeck() adds the neck's rider-facing surface to
  the croup line it rests on, so it lies up against the neck. On Giddy up! the reins stay on his hands: they're redrawn
  every frame after both halves are posed (pmReinsAfter). Checked with desktop Playwright screenshots.
- **X-ray on the pushmi-pullyu** (pushmi-pullyu.html 1.8.39-Pushmi, 2026-12-11, user): X-ray used a plain see-through
  coat without the pushmi shader, and the back head's body never changed. Now, while he's a pushmi-pullyu, X-ray turns
  his own coat and the back head's see-through in place (same materials, so the waist smoothing, squeeze / grow / shrink,
  legs into the body and Ring keep working) and shows the back head's skeleton too (xrayPmSync, a loading toast while it
  recompiles). Checked with desktop Playwright screenshots: both ends see-through with skeletons, while squeezing, and
  back to normal when X-ray is turned off.
- **Soft waist** (pushmi-pullyu.html 1.8.40-Pushmi, 2026-12-11, user): when he rears (one half up, one crouched) the
  hard join showed a step under the belly and a seam down the side. Now, near the cut, each half's skin is pulled part
  way to where it would sit if it rode the other half (half way at the cut, none 18 cm in), so both halves meet at the
  same points and the waist bends over a stretch. Done in the body shader (uPmWeld / uPmWZ, pmWeld() each frame before
  drawing), so squeeze, Ring, X-ray and shadows keep it; legs untouched; off during transitions and with body sections.
  Pushmi-pullyu drawer: Soft waist toggle (on) + width slider (4-40 cm). Checked with desktop Playwright renders of the
  same frame on / off (rearing: seam and belly step gone; straight: identical). Squeezing: no change - the ripples there
  are the P6 fold shading, not the join.
- **Pop wrinkles** (pushmi-pullyu.html 1.8.41-Pushmi, 2026-12-11, user: reuse the squeeze wrinkles for Pop): while his
  hindquarters slide in on Pop (one head -> two), before the second head exists, the P6 squeeze folds bunch round his
  waist. There's no cut yet, so they use a fold plane of their own (uPmFoldP, both sides of it), driven through the same
  spring by how fast the rump slides in (pmxPopFolds), and carry on into the growing out after the swap; cleared at the
  swap and in pmxEnd. Checked with desktop Playwright renders of the same Pop frame with / without.
- **Soft waist hole fix** (pushmi-pullyu.html 1.8.42-Pushmi, 2026-12-11, user: a hole in his back at the join when he
  rears): the bend itself was right (measured: it moves each half onto its partner within ~2 cm), but each half was
  still cut by the world-space waist plane, which on a rear slices the bent skin ~20 cm away from where the halves meet.
  With the soft waist on, each half's body is now cut where the bend meets instead (rest x = W, 1.2 cm overlap; ears /
  eyes and legs keep the old cut). Checked with desktop Playwright renders of the same frame on / off: rearing seen from
  above (hole gone, back and belly continuous) and from the side, and squeezed (unchanged).
- **Soft waist 32 cm, Let the rider decide! hints removed** (pushmi-pullyu.html 1.8.43-Pushmi, 2026-12-11, user): the
  soft waist width now defaults to 32 cm (was 18); the two Let the rider decide! hint lines and the "180 (or R)" hint under them are gone from the drawer (1.8.44).
- **Soft waist: stiff back + hinge bend; Legs up first hint; puffs -> smoke; decide hint** (pushmi-pullyu.html
  1.8.45-Pushmi, 2026-12-11, user: the soft waist's top looked rubbery when rearing): Stiff back - along his topline the
  bend reaches only ~35% as far as under the belly (by height between the trunk's top and belly lines, pmProf), so the
  spine stays stiff and the withers / croup keep their shape. Hinge bend - the blend is a screw (turn round an axis
  through a point + slide along it, weldHinge) applied part way, instead of a straight-line slide, so he keeps his
  thickness; the two halves still meet exactly (D^0.5 / D^-0.5). Both on by default, each with a toggle in the
  Pushmi-pullyu drawer. Legs up first got its own clear hint. "Can't decide which way the rider should face?" hint above
  Let the rider decide!. Pushmi transitions' puffs are called smoke in the UI (Record smoke, Magic smoke, hints).
  Tests: desktop Playwright renders of the same rearing frame (off / straight blend / stiff back + hinge, side and from
  above); showhidden1.js on this page 41.7 s - 1 FAIL that was already there (the odds editor's style.display, e233e11).
- **Soft waist defaults** (pushmi-pullyu.html 1.8.46-Pushmi, 2026-12-11, user): width 18 cm, Stiff back on, Hinge bend
  off (Soft waist itself stays on).

## Characters step 1: Anthro, the rider, as a character - main 2.0.01 (2026-12-13, user asked "as v2.0.01")
- `A.rider = { name: 'Anthro', type: TYPES.horse, form: 'anthro', horse: A }`, pushed onto ANIMALS (now the list of
  characters; the horse stays ANIMALS[0]). User: the rider is Anthro, a smaller horse that wears clothes; Anthro is a
  form any animal type can take.
- His own state moved off the horse onto him (tests/rewrite-tools/sub.js, 595 refs): riderRoot -> rider.root,
  riderArms -> arms, riderUp -> up, riderHead -> head, riderLegs -> legs, riderBody -> body (anthro / equine build),
  riderCtx -> ctx, handMk, clothesOn, RF -> rider.rf (on-foot controller), RT -> rider.tail (his tail springs),
  trotStyle. Stay on the horse until step 2 (items): tack, reins, bitMk, basketOn, riderAdded, feed.
- Tests: golden 14/14 match, 157 s; showhidden1 all passed, 42 s; duffreplay1 16 ok, 108 s.
- Fix in Rewrite.html (2.0.01-Rewrite b, user): the two old rider body types are the two rider forms, Anthro and Horse;
  rider.body renamed rider.form ('anthro' / 'equine', values unchanged so the button and saved settings still work), the
  wrong fixed `form: 'anthro'` label from step 1 removed. Golden 14/14 match, 156 s; showhidden1 passed, 39 s; Horse
  rider built, got off and walked on all fours, no page errors. Not merged yet.
## Main 2.0.03 (2026-12-13, user approved): Rewrite.html with M5 merged (straight copy); golden 14/14 match on main.
  saddle-up.html forked from it (label 2.0.03-Saddle, Saddle up role: Claude).

- M5 scale per animal (Rewrite.html, 2026-12-13, merged as main 2.0.03): makeAnimal(src, x, z, yaw, scale) - a horse of another
  size lives in a wrapper (invisible parent scaled by `scale`, standing where he's put); inside it his code runs exactly
  as a full-size horse's, so legs, gait speeds, leg IK and hair scale together (geometric: world speed x scale, same
  stride timing) and no foot slide is added. Camera target and hair distance use a wrapped horse's world spot; Remove
  takes the wrapper. Dev > Herd > Size (0.5-1.2) sets the next horse's size. Test herdscale1.js (new): 0.6x tall, 0.6x
  ground covered, worst planted slide 13.8 cm vs full-size 57.7 cm (the measure also catches skids). Golden 14/14
  match, 172 s; herd1 passed; showhidden1 passed.

## Main 2.0.02 (2026-12-13, user approved, user picked 2.0.02)
- horse-main.html = Rewrite.html (main was still 2.0.01, the fork's base: a straight copy; title Horse, Version 2.0.02):
  rider forms, characters steps 1-4, items 2a / 2c, one duplicate system A-D (makeDuplicate, + Add horse, both heads
  and sections with a mind of their own), M4 (Control, Remove horse, culling, hair detail by distance), Mane / Forelock
  / Tail density, manual Grass / Resolution / Shadows. Golden (recorded from the fork) 14/14 match on main, 157 s.
  Rewrite.html label now 2.0.02-Rewrite. Next: M5 (scale per animal).

- Forelock on its own (Rewrite.html, 2026-12-13; user: the forehead hair thins at mane 0.95 and is gone at 0.9 - the
  forelock strands were the last ones in the mane's buffer, so they were cut first; at the 0.45 default it was gone and
  he looked different). The forelock is its own mesh (same hair material, userData.forelock) with Hair > Forelock: 0 =
  none, 0.5 = the thinned look it had at mane 0.95 (46% of its strands), 1 = all (default). Golden re-recorded (renders:
  forelock back), check matches; herd1 updated (4 skinned meshes, 3 hair materials on a free horse), all passed;
  showhidden1 passed. Picture: Forelock 0 / 0.5 / 1.
- Mane / Tail density + manual quality (Rewrite.html, 2026-12-13). User's iPhone picks: mane 0.45, tail 0.25 - now two
  sliders (Hair > Mane density / Tail density, those defaults; HAIR.maneDens / tailDens; free horses' copied hair keeps
  userData.mane). Info > with Auto quality off (rule manualQ, user: "maybe I can manually turn them off"): Grass slider
  (grassQ.target), Resolution slider (pixel ratio, 0.5 to the device's max), Shadows on / off (sun.castShadow); turning
  Auto quality off still starts from full grass and resolution. Golden re-recorded (renders: fewer strands; bones /
  hooves / springs unchanged), check matches; herd1 updated (horse 1 draws its density share), all passed; showhidden1
  passed. Picture: from behind, all strands vs 0.45 / 0.25.
- Hair > Density slider (Rewrite.html, 2026-12-13; user's iPhone, one horse, same camera: ~58 fps side-on, ~50 fps
  with the tail / mane facing the camera - "been an issue since day 1... less hair?"): 0.25-1 (default 1, not saved,
  like the other Hair sliders), multiplies every horse's strand share (herdHairLod; also with one horse). Measured: the
  hair is only ~35k of ~840k triangles from behind (grass is most of the rest), so the cost is overdraw - many thin
  strands over the same pixels, each lit in full - which fewer strands do cut but a desktop test can't measure: the
  user checks fps on the iPhone. Next ideas if needed: cheaper hair lighting, or fewer wider strands built at load.
  Golden 14/14 match, 168 s; showhidden1 passed.
- M4 fps, round 2 (user's iPhone, 2026-12-13: 11 horses still ~20 fps, stable, even with only 2 on screen; res x1.75).
  Measured: the movement code is cheap (~0.11 ms per extra horse per frame on the test machine), so the cost was drawing:
  every free horse's meshes had frustumCulled off (copied from the pushmi clone), so all of them were drawn every frame,
  and all cast shadows. Now: free horses are culled off camera (fixed bounding sphere round the whole horse for the
  skinned parts), and bodies stop casting shadows past 25 m from the camera (hair already past 20 m). Draw test, 11
  horses, 800x600: looking at 2 - 5.98M -> 2.27M triangles, 91 -> 59 draws; all in view - 6.07M -> 3.10M, 128 -> 105.
  Golden 14/14 match, 182 s; herd1 all passed; showhidden1 passed. Idea kept for later (user): far horses swap strand
  hair for one solid tail / mane chunk (like the rider's tail before rider-1.3, commit 499ef35).
- M4 fps (user's iPhone, 2026-12-13): 2 horses ~40 fps, 10 horses ~20 fps. Then (user: "good idea for the hair
  strands approach"): herdHairLod - with 2+ horses, a horse's mane and tail draw all strands < 10 m from the camera, half
  < 20 m, a quarter beyond, and stop casting hair shadows past 20 m; the controlled horse always keeps all (free horses
  own their hair geometry wrapper, makeDuplicate opt.all). And Dev > Herd > - Remove horse (user: "no way to delete
  horses"; rule herd): removes the controlled free horse (control back to horse 1) or the newest, disposes what it owned.
  Tests: golden 14/14 match, 158 s; herd1.js all passed (16 checks), 18 s; showhidden1 passed, 42 s. To re-check on the
  iPhone: fps with 10 horses.
- M4 Control: Horse 1 / Horse 2 (Rewrite.html, 2026-12-13, not merged): Dev > Herd > Control - a pill per horse
  (herdUI, rebuilt when a horse is added), H = next horse; setControl(C) sets PLAYER.animal (the joystick, keys, buttons
  and camera follow it), clears held keys, shows its gait. The frame loop now runs every horse (horse 1 + free horses)
  besides the controlled one. New availability rule h1 (controlling horse 1) on Add rider, Snack, Hitch cart, Pushmi-
  pullyu and the long horse +/- buttons, with a data-why hint ("horse 1's only for now"). Left for the user: the fps
  check on the iPhone with two horses (Info > fps).
  Tests: golden 14/14 match, 159 s; herd1.js all passed (11 checks), 16 s; showhidden1 passed, 40 s.
- One duplicate system, phase D1 (Rewrite.html, 2026-12-13, NOT merged; golden re-recorded for the Stuck scene after
  the user's look - "I'll polish the leg idles later"; full check 14/14, 176 s): long horse sections get a small life of their own, cheap version (user: yes). secLife(A, S, K, kind): while he
  stands still (no idle, not rearing), each section on its own random clock (first after 2-12 s, then every 4-16 s)
  shifts its weight off one hoof for ~1.4 s: a hind pair cocks a hind hoof onto its toe (hock + fetlock flex), a front
  pair flexes a knee and lifts a front hoof a little (SEC_LIFE angles). Section bone chains checked in the browser:
  front 6 per side (+2 markers), hind 4 per side (+2). No breathing per section yet (One skin would ripple at the joins;
  with the bendy spine). Golden: only the Stuck scene differs (a long body standing), as intended; showhidden1 passed.
- One duplicate system, phase C1 (Rewrite.html, 2026-12-13, NOT merged; golden RE-RECORDED from the fork after the
  user saw both heads glancing - "I'll tweak the glances later"; record 166 s, check 176 s, matches): both heads glance about on their own when nobody points (user: "the front head also glances about as
  well" - his look code got the same glances, also for the one-head horse and free horses; not while ridden). Back head - pmLook picks its own glance every 2-6 s
  (straight ahead / down at the grass to a side / off to a side; less at speed) - and its ears flick on their own timers
  and follow its own look (were his ears, copied). The pointer still wins; idles still take the head. Golden: the
  pushmi scenarios now differ on purpose (pm channel), the rest matches. Picture: 6 shots 2 s apart.
- One duplicate system, phase B = M4 "+ Add horse" (Rewrite.html, 2026-12-13, not merged; user: yes).
  B1: every per-animal starting value is a factory (FRESH, 39: state, legs, gait, springs, wave, brain, idle, rider, pm,
  long, cart, feed, X-ray ...), today's horse built from them once (no change). B2: `makeAnimal(src, x, z, yaw)` - a free
  horse: makeDuplicate with every mesh (mane and tail too, opt.all) and its own hair materials (makeHairMaterial now keeps
  its uniforms on material.userData.hairU), fresh state from FRESH, its own legs (makeLeg), the tail springs' fixed
  per-clump settings shared; on ANIMALS with `free: true`. The frame loop runs updateAnimal for every free horse too.
  Dev > Herd > + Add horse (addHorse; window.horse.addHorse) puts one 3.2 m to his side (more go further out).
  Fixed for it: 9 idle helpers (pmIdleOk, hIdleOk, pmIdleStart, pmLying(Down), hLying(Down), hfT, idleOkNow) picked
  PLAYER.animal themselves - now an optional last parameter (A = PLAYER.animal), calls with an animal pass it
  (tests/rewrite-tools/animarg.js, 21 calls) - so horse 2 starts its own idles.
  Not yet: no AI (he only stands and idles), no Control: Horse 1 / Horse 2 switch, no fps check on the iPhone.
  Tests: golden 14/14 match, 190 s; herd1.js (new) all passed, 17 s; showhidden1 passed, 46 s; picture: horse 2 sits
  while he stands.
- One duplicate system, phase A (Rewrite.html, 2026-12-13, not merged): `makeDuplicate(A, D, opt)` - D gets its own
  bones (B, boneList), skeleton (skel), body mesh (mesh) and mane on its own root (group), sharing A's geometry and
  materials; hooks opt.bodyGeo / maneMat / mark / other. pmBuild now calls it for the back half (A.dup) and keeps only the
  pushmi parts (hidden hooves, waist cut, its forelegs). Golden 14/14 match, 164 s; showhidden1 passed.
- Step 4a, sections as chained duplicates (Rewrite.html, 2026-12-13, not merged): every long horse section is a
  duplicate of him - `{ name: 'section', type: A.type, duplicateOf: A, chained, ... }` - chained to the one ahead
  (the first section to him; set in layoutLong). The section's old `type` ('F' / 'B': which body it wears) is now `kind`
  (page: 17 refs), so `type` means the animal type everywhere. 10 tests that read a section's type now read
  `(S.kind || S.type)` (work on main too). Sections stay in A.long.sections (up to 200, grown not removed), not ANIMALS.
  Tests: golden 14/14 match, 161 s; showhidden1 passed, 40 s; crossdown1 (5 ok, 24 s) and frontleg1 (67 ok, 47 s) pass on
  both Rewrite.html and main 2.0.01.
- Renamed twin -> duplicate (user, 2026-12-13: "more like duplicate, just in case we need a whole herd of them for the
  corn seed part"): A.twin -> A.dup = { name: 'duplicate', duplicateOf: A, conjoined: A, ... } (123 refs). Duplicates are
  copies of the main horse made as many times as needed: the pushmi back half (conjoined), the long horse sections
  (chained, step 4), a herd (corn seed, free). Golden 14/14 match, 161 s; showhidden1 passed, 39 s.
- Step 3b (Rewrite.html, 2026-12-13, not merged): tests/rewrite-tools/linkfn.js (riderfn.js for any link) - the
  functions that use the horse only to reach the twin now take the twin (T): pmRevMat, pmxNeck, pmxPinchLook. The rest
  of the pushmi code works with both halves (waist, steering, lead, transitions) = the conjoined link, so it keeps the
  horse + A.twin. Golden 14/14 match, 164 s; showhidden1 passed, 40 s.
- Step 3a, the twin (Rewrite.html, 2026-12-13, not merged): the pushmi-pullyu's back half is a horse character of its
  own, `A.twin = { name: 'twin', type: TYPES.horse, conjoined: A, ... }`, on ANIMALS (horse, rider, twin). Its body
  moved off the join state A.pm (tests/rewrite-tools/twin.js, 121 refs): root -> twin.group, bones -> B, list ->
  boneList, body -> mesh, mat -> coatMat, legs (its forelegs), revMat. A.pm stays the join (on, W, K, lead, transitions,
  waist cut uniforms ...) and his own parts hidden while two-headed (hide, tailMeshes); it keeps read-only stand-ins
  (PM.root / .bones / .legs ...) so tests and the golden harness still read them.
  Tests: golden 14/14 match, 163 s; showhidden1 passed, 41 s; items1 passed, 19 s; anim1 (pushmi idles, served as
  animations.html) 12 PASS, 414 s.
- Step 2c, items: apples, basket, flashlight, stool (Rewrite.html, 2026-12-13, not merged). New item states 'eaten'
  (used up) and 'none' (not in the world). Each stash apple (56) is an item inside the horse's 'stash' (the pile entry
  itself); grabbed -> held in the rider's hand, bitten -> eaten; Refill and replay put them back. The flashlight: inside
  the stash, held, back inside. The step stool (Empty / Golden light): held as it comes from behind his back, ground
  while he stands on it, held as he picks it up, then none. The basket: worn on the horse's croup while it shows. The
  feed apple (basket / cart): held, then eaten (or none if he gives up). dufStoolPose now takes the rider (its local hand
  variable renamed H). Tests: golden 14/14 match, 158 s; items1.js all passed, 18 s; showhidden1 passed, 38 s;
  duffreplay1 all passed, 107 s.
- Step 2a, items: the tack set (Rewrite.html, 2026-12-13, not merged): `ITEMS`, `makeItem(kind, parts)`,
  `itemAt(item, 'worn' | 'held' | 'ground' | 'inside', by, slot)`, `itemShow(item, show)`; window.horse.ITEMS. The tack
  set = saddle + 2 reins + 2 bit rings (the bridle part), built with the rider, worn on the horse's 'back'; setTack shows
  / hides it as one item. Snack: saddleOff -> held by the rider ('hands'), unzip -> 'ground', saddleOn -> held, home ->
  worn. The horse character got `name: 'horse'`. Today there is no bridle mesh: bit rings + reins only, all shown only
  with a rider - so "bridle comes off with the saddle" already holds.
  Tests: golden 14/14 match, 161 s; showhidden1 passed, 38 s; duffreplay1 all passed, 108 s; items1.js (new) all
  passed, 17 s.
- Step 1b (Rewrite.html, 2026-12-13, not merged yet): tests/rewrite-tools/riderfn.js - functions that use the horse
  only to reach his rider now take the rider (R): skinLegs, rfKey, rfQuadHand, rfSetRoot, rfUI, dufRiderOrder.
  The other rider functions use both (where he sits, saddle, reins, mount / dismount, on-foot walking near the horse)
  and keep the horse + A.rider: that is the riding link. dufStoolPose skipped (already uses a local R).
  Golden 14/14 match, 158 s; showhidden1 passed, 39 s; Horse rider builds / gets off / walks, no page errors.
- Was next (step 1b): the rider's own functions take him instead of the horse; then step 2, items / tack sets.

## Main 2.0: multi-horse rewrite M1-M3 merged (2026-12-13, user approved, user picked 2.0)
- horse-main.html = Rewrite.html (main was still 1.8.28, the fork's base, so a straight copy; title Horse, Version 2.0).
  Rewrite.html label now 2.0-Rewrite. Golden check on main 2.0: 14/14 match, 163 s.

## M3 add-ons per animal (Rewrite.html 1.8.28-Rewrite, 2026-12-13)
- Moved onto the animal (old -> new): tack, riderRoot, riderArms, riderUp, riderHead, riderLegs, riderBody, riderCtx,
  reins, handMk, bitMk, clothesOn, riderAdded, basketOn, trotStyle, RF -> rf, RT -> rt, FEED -> feed, FD -> fd,
  CART -> cart, LONG -> long, PM -> pm (pushmi-pullyu back half), X-ray: xray, xrayMat, boneLines, boneLinesPm,
  xrayBusy, xrayPmK. ~2,400 references. window.horse keeps its old keys (CART, LONG, PM, RF, RT, FEED ...).
- Then pass 3 again: 43 more helpers take the animal (rider mount / jump / legs / reins, feed, X-ray ...); then pass 4:
  3 more entry points + 169 handler references read PLAYER.animal.
- Still shared on purpose: PMX (the transition player), DUF (the Snack scene), REC (replay), SND, the sculpt buffer.
  5 coat calls in coatColorMixed (a colour helper with no animal) keep coatColor.
- Tests: golden 14/14 match (0 error; it now reads the cart / sections / pushmi from the animal), 167 s; showhidden1 all
  passed, 40 s; duffreplay1 16 ok, 114 s; crossing1 17 ok, 27 s (both made rewrite-aware - they injected the old names
  `reins` / `horse`; still pass on main).
- M3 done: next is the merge into the main page (user approves, user picks the version), then the merge of the
  duplicate pushmi-pullyu / long horse code (own re-record), then M4.

## M2 Types T0: TYPES.horse (Rewrite.html 1.8.28-Rewrite, 2026-12-13)
- `const TYPES = { horse: { name, anatomy: horseAnatomy, coat: coatColor } }` near the top; every animal points at
  its type (`A.type = TYPES.horse`), window.horse.TYPES exposed.
- Data moved into the type (old -> new): BONE_DEFS -> bones, GAITS -> gaits, KEYS -> keys, WX / HX / SPAN / BMAX /
  FRONT_SHARE -> wx / hx / span / bmax / frontShare, HOOF_H / G_X / TOE_X / HEEL_X -> hoofH / gX / toeX / heelX;
  read as A.type.x (all uses were at load or inside functions that take the animal).
- defineAnatomy(A) is now horseAnatomy(A), called as A.type.anatomy(A); the coat painter is A.type.coat(...) in the
  6 calls that have an animal (buildHorse, mane / tail, sections, pushmi back half); 5 calls inside the long horse's
  mixed-coat helpers keep coatColor until M3 puts the sections on the animal.
- Kept as the horse sculpt's / painter's own internals (move with them when T1 adds a second type): head frame
  (POLL / HP / EYE / MUZZLE ...), DOCK, coat colours C_*. The sculpt buffer `prims` stays shared (rider uses it too).
- Tests: golden 14/14 match incl. renders (0 error), 194 s; showhidden1 all passed, 45 s; live, drawer, load2, queue1
  pass. toast, ui1 (Dev order, drawer order, haptic switch), pmreg1, pmrider1 fail - identically on main 1.8.28
  (old tests not kept up with the UI), not caused by the rewrite.

## M1 pass 4: the controlled horse (Rewrite.html 1.8.28-Rewrite, 2026-12-13, user: "yes")
- `const PLAYER = { animal: A }`: the animal the joystick, keys, turn buttons and drawer act on and the camera follows
  (window.horse.PLAYER). tests/rewrite-tools/player.js: the 45 entry-point functions (setGait, rearUp, spook, turnBy,
  frame, the transition registry, Snack, idles, long horse / cart updates ...) start with `const A = PLAYER.animal;`,
  147 references in handlers and callbacks read PLAYER.animal; the 48 load-time references (building him) keep
  A = ANIMALS[0]. Today PLAYER.animal is ANIMALS[0], so nothing moves differently; M4's Horse 1 / Horse 2 switch
  only has to change PLAYER.animal.
- golden-mh.js: the frame patch no longer needs a line break after `function frame(now) {` (main checks the same).
- Tests: golden 14/14 match (0 error), 166 s; main 1.8.28 gaits + idle still match (22 s); showhidden1 all passed, 44 s.

## M1 pass 3: functions take the animal (Rewrite.html 1.8.28-Rewrite, 2026-12-13)
- tests/rewrite-tools/pass3.js: 197 functions now take `A` as their first parameter (solveLeg(A, L, ...),
  poseTrunk(A), updateLegStates(A, ...), brainUpdate(A, ...), the idle, pushmi and rider helpers ...) and every call
  passes it. updateHorse renamed updateAnimal(A, dt).
- 45 functions use the animal but stay as they are: they are entry points used as values (window.horse API, buttons,
  the transition registry, the frame loop, setGait / rearUp / spook / turnBy, updateLong / updateCart, two generators).
  They work on the module's A = ANIMALS[0]; in M4 they pick the controlled animal (PLAYER.animal) instead.
- Tests: golden 14/14 match (0 error), 159 s; showhidden1 all passed, 41 s.
- Then pass 4 (PLAYER.animal, user asked). Next: M2 (TYPES.horse).

## M1 pass 2: the rest of his own state (Rewrite.html 1.8.28-Rewrite, 2026-12-13)
- Found with tests/rewrite-tools/uses.js (what updateHorse / updateLegStates / solveLeg / poseTrunk / poseSecondary /
  updateRear / brainUpdate use). Moved onto `A`: lookTarget (where his head looks), dtLeg, IDLE -> idle (406 refs),
  HIPS_REST -> hipsRest, SCAP_LOC -> scapLoc (rest-pose offsets taken from his body). window.horse.IDLE kept.
- Left on purpose: KEYS, GAITS, WX / HX / SPAN / BMAX, hoof sizes, REAR_* / SOLE / SLIDE_* tuning, anatomy (prims,
  BONE_DEFS) = type data for M2; rider / tack / FEED / cart / LONG / PM / X-ray = add-ons for M3; HAIR, PERF, REC, SND,
  scratch vectors = shared. Mane and tail strands already hang on his bones.
- Tests: golden 14/14 match (0 error), 159 s; showhidden1 all passed, 41 s.
- Next: pass 3, the functions take the animal (`updateAnimal(A, dt)`, `solveLeg(A, L)`, `poseTrunk(A)` ...).

## M1 pass 1: the animal object (Rewrite.html 1.8.28-Rewrite, 2026-12-13)
- New `const ANIMALS = [{}]; const A = ANIMALS[0];` at the top of the module; `window.horse.ANIMALS` exposed.
- Moved onto `A` (old name -> new): state, legs, G, B, boneList, boneIndex, REST, skeleton -> skel, bodyMesh -> mesh,
  coatMat, hairU, eyeMeshes, hoofMeshes, horse (the group) -> group, CLUMP -> clump, WAVE -> wave, BRAIN -> brain.
  ~1,600 references rewritten by tests/rewrite-tools/wrap.js (scope-aware); 183 local variables named `A` renamed `Aloc`.
  window.horse keeps its old keys (state, B, CLUMP, WAVE, BRAIN, bodyMesh...) so every existing test still works.
- golden-mh.js: the hoofMeshes patch reads ANIMALS[0] on the rewrite; snapshots read the animal through ANIMALS[0].
- Tests: golden check 14/14 match, every channel 0 error, 156 s; showhidden1 (PAGE=Rewrite.html) all passed, 40 s.
- Next passes: the rest of Body / Motion (KEYS, GAITS, WX / HX / SPAN / BMAX stay for M2 as type data), then the
  functions take the animal (`updateAnimal(A, dt)`, `solveLeg(A, L)`, `poseTrunk(A)`).

## M0 golden baseline redone (2026-12-13, user asked) - from main 1.8.27
- Re-recorded from main 1.8.27, since main had the idles (animations.html), the duffle bag, the bug fixes and the
  pushmi soft waist merged after 1.8.19. New scenarios: idle (one-head Groom, Rest a hoof, Stretch and look back, Sit,
  Lie down, Roll, get up and walk), pmidle (Nuzzle, Sit, Lie down, Apple basket, get up), duffle (Snack, Apple scene
  from seated to back on). Random idles are switched off in those three. Snapshots now also keep the idle (id, time,
  weight) and Snack state (phase, time, opening, saddle position).
- Tests: record 168 s (14 scenarios, no page errors); check vs itself twice: matches, 169 s / 167 s. Baseline 13 MB.

## M0 golden baseline for the rewrite (Rewrite.html) - DONE 2026-12-12, recorded from main 1.8.19
- tests/horse-tests/golden-mh.js rewritten: it now runs (the old one hung growing the long sections with the page loop
  stopped) and repeats itself exactly (0 error on every channel, two check runs in a row). Fixes: things load and grow
  with the page loop running but no time passing (__dt = 0), then it is stepped at 60 fps; a frame the browser still had
  queued when stepping starts is dropped; Math.random re-seeded before every stepped frame and every click.
- 11 scenarios, each in its own fresh page: gaits, slide, rider, cart, long (+ Giddy up!), pushmi (backing / short
  steps / 180), seal, pmx (every transition on and off), bench (Walk over himself, 12 sections), scene (Stuck between
  halves), replay (Dev > Replay step back / forward / live). New since the 1.6 plan: slide stops, pushmi-pullyu, seal,
  transitions, crossing scene, test scene, replay.
- Saves hoof positions every frame (every hoof mesh: his, sections', pushmi back half), bones / state / tail springs /
  rider / cart / sections (+ their bones) / pushmi bones + PM numbers / transition state every 5th frame, and 20 renders
  from a fixed camera beside him (pixel diff in check). Baseline: tests/horse-tests/golden-rewrite/ (json.gz + png, 9 MB).
- Tests: record 117 s; check vs itself 120 s, twice, all match; check vs a copy with one tail-swish timer changed
  0.1 s fails as it should (bones / clump).

### Pushmi-pullyu transitions while lying (animations.html 1.8.40-Anim, 2026-12-12)
Plan: user 2026-12-12. Pressing Pushmi-pullyu while he lies no longer makes him stand up.
- A transition started from the plain lying pose keeps him down (`IDLE.xLie`: `pmIdleOk` / `hIdleOk` pass while it runs);
  `pmSet` maps Lie down 15 <-> 4 fully down, same spot; he lies on as the new horse (pushmi: Apple basket / High five
  next, horse: Roll). His trunk is sunk from the swap frame (PM.sink primed in pmSet).
- The one-head lean onto his side fades out for the transition (`IDLE.lean`, ldPose's roll) and back in after: Pop /
  Squeeze swap at the squeeze's tightest point; Magic (which swaps as it starts) waits for the lean to fade first. The
  new half's legs are already folded; his own hind legs stay folded during Pop's slide and Magic's wipe (`pmHindFold`).
- Only Pop / Squeeze and Magic play lying down: the button's odds pick only from those, Last pressed Ring / Camera ->
  Pop / Squeeze. Dev > Pushmi transitions: Ring out / Ring in / Camera hidden while he lies (`data-when="pmUp"` beside
  their `data-grey`; refreshAvail now honours both), with a hint. Getting down / up or on his back: the Pushmi-pullyu
  button, Pop and Magic are unavailable (`pmLieOk`), with a hint.
- Test: tests/horse-tests/anim5.js (22 checks, ~3.5 min).

### Pushmi-pullyu transitions while sitting (animations.html 1.8.41-Anim, 2026-12-12)
User: "same thing for sit". Pop / Squeeze and Magic keep him sitting: one-head Sit (14) <-> pushmi Sit (5) with the back
half sitting (his hindquarters' end), fully down, same spot; Sit's clock pauses during the transition. A pushmi sitting on
his own front end (user: "silently and seamlessly flip both ends ... like the old 180"): `pmFlip('sit')` first, then the
transition runs as normal. Ring / Camera hidden while he sits; getting down / up: unavailable. Also fixed: on the swap frame
(one head -> two) the back half was still posed as the horse (it stood up for 1-2 frames) - pmxUpdate re-poses him as
the pushmi-pullyu before that frame is drawn (`PMX.repose`). Tests: anim6.js (22 PASS, 193 s); anim5.js again (all pass,
201 s); showhidden1.js (all passed, 33 s).

## Duffle bag Snack replay (duffle-bag.html 1.8.21-Duffle b, 2026-12-12) - NOT merged yet
AGENTS.md section 9 for the 🍎 Snack: Dev > Replay shows all three scenes exactly as they ran.
- Counts as movement: `recDufBusy` (`DUF.on`, plus `REC.dufEnd` for the frame it ends or is called off in), so the stop,
  getting off, the whole bag scene and getting back on are kept although his hooves stand still.
- Objects: the step stool is built with the rest in `dufBuild` (was made mid-scene).
- Who holds what (recorder, any object): poses are kept relative to the parent, so an object that changes parent is
  noticed in `recFill` (`REC.par` / `REC.mv`) and its parent kept per frame (`f.pa`), put back in `recApplyObj` (never out
  of the scene). Fixes the rider jumping 1.3 m in replay once he got off (he rides on the saddle), and the saddle on the
  ground, the flashlight / stool in his hand, the apple.
- `REC_X` (beside `PMX_T`), the shared rec / show list for non-transitions; first entry `DUF_REC`: the zip / leather
  uniforms (uDuf, uDufZ, uDufS, uArmR, uArm), the slack skin and zip teeth geometry (only while open), which apples are
  gone, the flashlight's light / glow / lens, the rider's draw order, the reins' line. Rest state when it kept nothing.
- The apple crunch is a recorded sound (as animations.html). The replay bar names the Snack part and its time.
- `dufStart` waits for the rider's arms (pressing Snack just after adding the rider threw an error).
- Test: duffreplay1.js (new): Apple / Golden light / Empty - ~630-700 kept frames each, gaps <= 0.033 s, every kept frame
  shown again = live (objects 1.3e-4, Snack state 6e-8), 9-10 pictures each (worst mean 0.07 / 255), back to live exact,
  crunches recorded; with the hook switched off it fails (state 11, pictures 1.45). 116 s. Also run: duffle1.js golden
  (504 s), duffle2.js (232 s), crossing1.js (31 s), pmreplay4.js (its picture fails are the same on main 1.8.22, see status).

## Duffle bag throat + smooth slot (duffle-bag.html 1.8.21-Duffle c, 2026-12-12) - NOT merged yet
User: "the cylinder is not seamlessly connected to the flaps, a bit of green came out", then "remove this weird cross shape".
- Cause: the pill's top sat 1-3 cm under his skin and pulled in from it, his skin's inside isn't drawn while the bag is
  open, so at a low angle you looked between the hole's edge and the pill, out through his belly at the grass.
- `dufCollar`: a skinned leather throat all round the opening, from exactly the flaps' hinge (4 mm up, as the cloth's
  fixed edge) down and 3.5 cm outwards to 3 cm inside the pill's top (found by a ray down onto the pill). Its own
  material (`dufCollarMat`): the top slumps / dents with his skin (dufBag along his skin's normal, `aDufN`), the bottom
  sinks with the pill (4.5 cm x uDufS, `aBot`), so it stays closed while his back sags. Shown with the pill.
- `dufPill` slot: any grid square reaching within 4.5 cm of the hole is cut (was: squares fully under it), so the
  staircase edge ("cross shape") lies outside the throat, out of sight.
- Checked with debug shots (ground hidden, magenta background, rider hidden, desktop viewport) from the user's camera
  and 5 more angles, Empty / Apple / Golden light: no background through the bag. The remaining magenta in some shots is
  sky under a lifted flap outside his back (there before too).
- Tests: duffreplay1.js all 3 scenes pass (122 s; apple + golden again after the slot change, 93 s); duffle2.js pass (201 s).

### pushmi-pullyu.html rebased onto main 1.8.23 + soft waist slit fix (1.8.47-Pushmi, 2026-12-12)
- Rebase: main 1.8.20 had merged the fork's 1.8.46 unchanged, so the fork is now main 1.8.23 with its own title / label.
- Bug (user, screenshot): steering with ◀ ▶ at a walk, a see-through green slit showed round his waist from the front.
  Cause: the soft waist's partner map (uPmWeld) is built from one bone at the cut, but the skin there also rides the
  next spine bones, which bend / lean differently on the two halves in a turn, so the halves' half-way points missed.
  Fix: toward the cut the skin rides that one bone only (uPmWJ; full at the cut, none at the zone's edge), so both
  halves land on the same points. Checked by screenshots: steering front / side views (slit gone), Giddy up! (no hole).

### pushmi-pullyu.html rebased onto main 1.8.25 + both heads bend into a turn (1.8.48-Pushmi, 2026-12-13)
- Rebase: main 1.8.25 already had the fork's 1.8.47 (slit fix); the fork is main 1.8.25 with its own title / label.
- Bug (user): walking and turning, the two heads pointed opposite ways (an S). The clone copies his pose, turn bend
  included (chest / neck / head yaw from state.bend); a yaw copied into the clone's turned-round frame turns its head
  the other way in the world. Both ends of a body curving round a turn bend into it (a C), so pmUpdate mirrors the
  clone's bend (his bend terms come off twice). Checked by screenshots: top-down while steering left, both heads curve
  to the inside of the turn.

## duffle-bag.html rebased onto main 1.8.25 (1.8.25-Duffle, 2026-12-13, user asked)
Three-way merge (base main 1.8.21 56c5c8b = the fork before 1.8.21-Duffle b, apart from title / version). Conflicts
besides the version: only the recorder, where animations' idle replay (main 1.8.23) and the Snack replay touched the
same lines - SND (same code, comments differ), recIdleBusy next to recDufBusy, and recFrame's keep-nothing check (now
both). Main changed no Snack code since 1.8.21. Tests on the merged page: duffreplay1.js pass (106 s), anim4.js pass
(idle replay with the recorder's who-holds-what tracking, 210 s), pmreplay4.js same 4 picture fails as main 1.8.25 (62 s).

## Main 1.8.26: merge duffle-bag.html 1.8.25-Duffle (2026-12-13, user approved)
Snack replay (REC_X, recDufBusy, the recorder's who-holds-what tracking), bag throat and smooth pill slot. Main unchanged since the fork's rebase onto 1.8.25, so main = the fork apart from title / version. Tests: as the rebase (duffreplay1.js, anim4.js pass; pmreplay4.js 4 picture fails as before).

## Main 1.8.27: Length ↺ reset on the closer / apart knob (2026-12-13, user asked for it directly on main)
The pushmi-pullyu's closer / apart knob is now a slider row ("Length") with a ↺ on top, right, like the other sliders:
faded at his starting length, lit once he's squeezed / stretched or has body sections. Tap: any sections snap out one
by one, then the waist eases home to 0 (PM.reset in pmUpdate; the living squeeze's folds play on the way). Grabbing
the knob, a transition or an idle cancels it. Checked headless: W -0.30 -> 0, 5 sections -> 0, ↺ lit / unlit; screenshot.
Forks with the knob pick this up on their next rebase.


## Unsaddle scene - saddle-up.html 2.0.03-Saddle (2026-12-13, not merged)
Delete rider (Anthro form, rider ready and seated, no pushmi / long horse / cart) plays a scene on the Snack engine
(DUF, `DUF.uns`): he stops, gets off on the near side, undoes the girth (`unbuckle` 1.3 s), steps 1.05 m forward to the
head and takes the bit rings into his near hand (`bridleOff` 2.6 s), steps back and lifts the saddle (`lift` 1.6 s),
then walks ~12 m out from the horse's near side carrying the tack set (rfFoot auto-walk with `rf.autoTo` /
`rf.onArrive`); then rider and tack are gone as before (`unsFinish`). Tapping Delete rider again mid-scene jumps to the
end; the Snack's cancel ends it the same way. Tack item: worn -> held by the rider. Replay: covered by `recDufBusy`
(DUF.on). Test: tests/horse-tests/unsaddle1.js (26-38 s); golden 14/14 match; showhidden1 passed.

## Saddle up scene (Add rider, Anthro) - saddle-up.html 2.0.03-Saddle (2026-12-13, not merged)
Add rider (Anthro or Horse-like, no pushmi / long horse / cart) plays a scene once the rider is built (`sadStart`): he
starts ~12 m out on the horse's near side carrying the saddle (`sadCarry`) with the bit rings in his near hand, walks to
the mounting spot (rfFoot auto-walk, `rf.onArrive`), then on the Snack engine (DUF.sad): `place` 1.6 s (the unsaddle
lift backwards; tack item held -> worn), `buckle` 1.3 s (girth), `bridleOn` 2.6 s (steps to the head, bit in, reins
back on the neck), then the usual mount. ~17 s. Tapping Delete rider mid-scene jumps to the end (seated, tack on).
`window.__quickTack` keeps the old instant Add rider: golden-mh.js's test copy sets it (so the golden scenarios are
unchanged), showhidden1.js too. Tests: saddleup1.js (new, 27-32 s), unsaddle1.js, golden-mh 14/14 (174 s), showhidden1.

## The horse watches the rider - saddle-up.html 2.0.03-Saddle (2026-12-13, not merged)
`riderWatch(A, pointerOn)` in poseSecondary: during the saddle up / unsaddle scenes and while the rider gets on / off
he turns his head (and neck) round to the rider's head, slower than for the pointer, with a curious head tilt that
changes side slowly (`A.state.curious`); steadier (35%) while the bridle goes on / off; fades out 10-16 m away. While
the rider just walks about on foot he watches him too, unless the pointer moved in the last 5 s. Not during the Snack.
Golden: the `rider` scenario changes on purpose (he watches the rider on foot / mounting); the other 13 match - re-record
at merge time. Tests: saddleup1.js (look > 0.6 rad while saddled), unsaddle1, showhidden1.

## Horse-form rider R1 + M5 leg fix - saddle-up.html 2.0.03-Saddle (2026-12-13, not merged)
- R1: `riderHorseBody(A, show)` builds the rider's horse form once - makeAnimal(A, ..., 0.6), same coat - kept on the
  rider character as `rider.hb` (`riderForm: true`, `free: false`: not a herd horse, no Control pill); the frame loop
  updates him while he shows. Dev > Herd > Horse-form rider shows / hides him beside the horse (test only).
- M5 bug (also on main 2.0.03): a horse in a scale wrapper had his legs folded, hooves ~0.5 m up - his hoof locks are in
  the wrapper's space but solveAllLegs converted them with the world matrix (which includes the wrapper's scale). Now
  `legToLocal` / `legToWorld` use his own matrix when he has a wrapper (full-size horses unchanged: golden matches).
  herdscale1.js now checks every hoof reaches the ground and adds the full-size horse just before its run (same start
  state; planted slide is then exactly 0.6x: 34.6 vs 57.7 cm).
- Tests: hfrider1.js (new, 13 s), herdscale1 (20 s), herd1 (16 s), golden-mh 13/14 (`rider` changes on purpose, step 3).

- 2026-12-13: the same M5 folded-legs fix is in `bugs-fixes-on-main.html` 2.0.03-Fix (refreshed from main 2.0.03; golden 14/14 match, herdscale1 + herd1 pass). Not merged yet.
- 2026-12-13: MERGED into main as 2.0.04 (user approved).

## Horse-form rider R3 - saddle-up.html 2.0.03-Saddle (2026-12-13, not merged)
While the Horse-like rider is on foot he IS the small horse (rider.hb): `hfFoot` (from rfFoot) turns the rider controls
into his gait (push < 0.6 walk, more trot, full push / Shift canter) and steering (horse steering; spot turn first when the
turn is > 1.2 rad and he's slow); the rider's on-foot position follows him, so camera, ring and Get on work as before.
Getting off: he appears 1.4 m out on the near side, side by side with the horse (a swap for now). Get on: he walks to the
spot, then today's Horse-like rider takes over there and mounts (`hfToMount`); any other way off his feet (jump, a scene,
back to Anthro) hides him (`hfHide`). The horse's watch (step 3) follows the small horse's head.
Tests: hfoot1.js (new, 31 s), saddleup1, unsaddle1, hfrider1, showhidden1; golden-mh 13/14 (`rider` changes since step 3).

## Horse-form rider R4 - saddle-up.html 2.0.03-Saddle (2026-12-13, not merged)
Stand up on his hind legs and stay up: `state.standOn` / `standK` on the rearing machinery (updateRear, when not in a
Giddy up!): rearR eases to STAND_R = 1.4 (~70 deg) with a slow balancing sway; forelegs folded (REAR_FK) and free; back
down on Down. Any horse could use it; for now the floating **Stand up / Down** button (above Get on, AVAIL `hfFoot`)
works the small horse while the Horse-like rider is on foot; no walking while up. Tests: hfstand1.js (new, 31 s:
forehooves ~1.2 m up, hind on the ground, head up 0.6 m, stays up, back down), hfoot1, showhidden1; golden-mh 13/14
(`rider` changes since step 3).

## export.html 2.0.04-Export - Dev > Export GLB (user, 2026-12-16)
Saves him exactly as drawn this frame as a .glb, for sculpting / painting in the user's 3D Editor (liangforstudy/3D-Editor) or
Blender. Shared shader chunks (common, project_vertex, fog_vertex, dithering_fragment) carry an `EXP_CAP` branch that only the
export copies of the materials define; each vertex is drawn as one point on its own pixel of a float target (xyz = where it
ends up, w = 1 + coat colour in 24 bits) and read back, so skinning and every onBeforeCompile bend (pushmi legs into the body,
tucks, slides, smoothing, squeeze) come out as on screen; a vertex the shader cuts away discards its point and is left out
(with its triangles). One object per part (Body, Body (back half), Ear, Ear inside, Eye, Hoof ...; no hair), metres, his own
frame (x forward, y up), vertex order kept, `_REST` = standing-horse position per vertex, pose in `asset.extras`. Parts: Horse /
Body skin only. Save file / Share… (AVAIL expDone / expCanShare). About 0.5-1 s on desktop; standing horse 245k triangles,
8.4 MB. Tests: export1.js (all pass, ~1 min 45 s), golden-mh 14/14 on export.html (151.6 s).

## Saddle fit - saddle-up.html 2.0.03-Saddle (Saddle types role, 2026-12-18, not merged)
The saddle sits on his back at all times (docs/rider-saddle-types.md bug 1). Hot spots: saddle anchor (A.tack now fitted
every frame), main loop (sadFit after updateLong with sections), updateHorse (sadFit after pmUpdate). Golden: `rider`
(rider follows the fitted saddle, up to 6.8 cm at the gallop; picture) and `duffle` (1.9 mm) change on purpose; the rest match.
Built differently from the CPU height map planned above: the GPU way works for all three body variants.
- Soft parts (pad, flaps, girth) are sheets laid on his rest skin (`sadProfile` / `sadSurf`: his barrel's
  cross-sections from the field, by arc length from the spine) and skinned to his own skeleton with his own skin
  weights (`weightsAt`, like the duffle bag's flaps) - they move exactly like the skin under them, no CPU cost.
- With body sections they copy the body variant (`sadBodyVariant` / `sadVariant`): `cut` = loin only behind
  J_CUT + 0.15 and drawn in at the cut; `clip` = loin only from x 0 back, behind JF the tube's own outline and weights
  (loin easing into the first section's frame - that frame is one extra bone on the end of his skeleton, inverse =
  the tube's). Rebuilt when the first skin piece changes.
- Hard parts (seat, pommel, cantle, stirrups) and the rider ride the tack anchor, which `sadFit` fits every frame to
  where four points on the pad's top went (rigid fit); run before updateTack, after pmUpdate when the saddle is on the
  pushmi back half, and after updateLong with sections. The seat now has a flat underside on the pad (same top, so
  the rider sits where he did).
- Carried (held / on the ground): the same geometry shows unskinned under the anchor; worn: the skinned copy of the
  body it's on (his own or the pushmi back half's). Replay keeps all of it (positions, visibility, parents).
- Test `tests/horse-tests/saddlefit1.js` (post-rewrite saddle1.js; re-raycasts the drawn saddle every measured frame).

| Sections | before (old blobs): sink / float / poke | after: sink / float / poke |
|---|---|---|
| 0 | 79.3 / 79.0 / 27.9 mm | -0.9 / 5.3 / -13.5 mm (PASS) |
| 1 | 99.6 / 125.8 / 70.1 mm | 2.9 / 5.7 / -7.2 mm (PASS) |
| 3 | 98.2 / 124.8 / 43.9 mm | 1.6 / 5.5 / -6.2 mm (PASS) |

Known, body side (printed by the test, not counted): with sections (1) the clipped body switches from his own weights
to the loin only at x 0 - a kink under the flap the smooth pad can't follow (~27 mm at the gallop; never pokes
through); (2) Giddy up! and the trot 180 bend him sharply at the cut behind the saddle and his loin's rigid edge
sticks out over the tube, covering the back corner of the pad (~16 cm). That is the bendy spine's job (roadmap Stage C);
letting the pad bridge the bend (SAD_BRIDGE 0.5) fixed the 180 but floated 3 cm at the gallop, so it follows the tube.

## Treeless saddle + Saddle picker - saddle-up.html 2.0.03-Saddle (Saddle types role, 2026-12-18, not merged)
- Rider > Saddle picker: Simple saddle / Treeless (pills, Show hidden rule `sadPick`: hidden while the Snack / saddle up
  scenes run; works before the rider is added; not saved). Each saddle is a set (`SADDLES`, `sadNewSet`): its own group
  under the anchor, fitted parts, stirrups, bridle (in a holder that is one of A.bitMk, so it travels with the bit
  rings) and rein style; built the first time it's picked, through the loading toast (`sadSetKind`). Simple = the
  fitted old saddle (still the default; golden unchanged from the fit).
- Treeless, all fitted / skinned (no tree, it bends with his back): fleece underlay (sheen, wool tufts), black leather
  panel, moulded seat (padded pommel, cantle roll, thigh blocks, seat dip, diamond quilting), short sweat flaps, wide
  padded girth on short billets with buckles. Procedural leather shader `sadLeather` (grain, rubbed patches,
  stitching along the sheet's rim, quilting) and `sadFleece`.
- Stirrups: light composite with a 15 cm grippy tread on flat leathers, hanging from the leather with the tread under
  the ball of his hoof (measured: sole 5.6 cm under the ankle point, 9 cm wide) - bug 2 fixed for this saddle.
- Bridle: bitless sidepull laid on his head's surface (`sadHead` / `sadStrap`): crownpiece behind the ears, cheekpieces,
  browband, throatlatch, noseband with side rings; round rope rein as tubes over the rein lines (`sadReins`), kept
  outside his head and neck (`sadOutside`), with the slack (bight) between his hands.
- Tests: saddlefit1.js treeless 0 / 1 / 3 sections PASS (sink -0.7 / 3.2 / 1.3 mm, float 3.5 / 5.5 / 5.7 mm, poke < 0);
  the test now skips hits on a sheet's rim. saddleup1.js / unsaddle1.js with SADDLE=treeless: all passed (62 s each).
  golden-mh: same as the fit (Simple default).

## English saddle - saddle-up.html 2.0.03-Saddle (Saddle types role, 2026-12-18, not merged)
- Rider > Saddle > English: all-purpose English saddle. Fitted / skinned: white quilted numnah (saddle-shaped, shows round
  the saddle), wool-stuffed panels either side of a 6 cm gullet, forward-cut tan flaps with knee rolls, shaped leather
  girth. Rigid on the fitted anchor (a tree doesn't bend): dished seat from the pommel arch down to T + 0.057 where he
  sits (same height as before) up to the raised cantle, skirts over the stirrup bars (`sadHard`).
- Stainless irons (one rounded loop, 14 cm across inside - room for his 9 cm hoof - on a black rubber tread; an
  all-steel tread reflected the grass green) on brown leathers - bug 2 fixed for this saddle.
- Snaffle bridle (`sadBridle`): crownpiece behind the ears, cheekpieces into loose bit rings at the corners of his mouth
  (`sadMouth`), jointed mouthpiece, browband, throatlatch, cavesson noseband; flat leather reins (tubes) kept outside
  his head and neck, the slack between the hands kept off his crest.
- Tests: saddlefit1.js english 0 / 1 / 3 PASS (sink -0.1 / 1.8 / 2.3 mm, float 4.4 / 5.3 / 4.7 mm, poke < 0), 126 + 228 s;
  saddleup1.js / unsaddle1.js SADDLE=english all passed (68 / 60 s); golden-mh gaits (no rider) unchanged.

## Western saddle + leathers drape + sheet rims - saddle-up.html 2.0.03-Saddle (Saddle types role, 2026-12-18, not merged)
- Rider > Saddle > Western: ranch saddle. Fitted / skinned: wool blanket (Navajo stripes, `sadBlanketMat`), big tooled
  skirts (leather shader `tool`: pressed floral scrolls), mohair front cinch (`sadCinchMat`) with latigos from brass
  rigging rings, leather back cinch, hobble strap under his belly. Rigid on the fitted anchor: tree with rounded high
  swells (17 cm), deep seat (T + 0.057 where he sits), tall cantle (15.5 cm) with a binding roll, horn (neck + cap).
- Fenders: tooled upper fender fitted over the skirt down to his barrel's widest point, lower fender hanging with the
  leather to the stirrup (a child of the leather, so replay keeps it). Wooden bell stirrups, 17 cm leather-covered
  tread (bug 2 fixed). Rider > Tapaderos (Western only, rule `sadWestern`; user: open stirrups by default, not saved):
  leather hoods over the stirrups.
- Browband headstall (no noseband), curb bit: mouthpiece, shanks hanging down and a little back, conchos, headstall and
  rein rings, curb strap under his chin; split reins whose free ends hang from his hands down his side (kept off him).
- All saddles: stirrup leathers now lie on his side (fitted strip) from under the flap / skirt to his barrel's widest
  point and hang free from there (`sadWidest`, drape) - they used to run straight through his barrel; leathers lie flat
  (width fore-aft); the sheets' rims (edge strips) faced inward and were culled - fixed, so tall parts (swells,
  cantle) are solid.
- Tests: saddlefit1.js western 0 / 1 / 3 PASS (sink -0.1 / 1.2 / 1.4 mm, float 3.6 / 5.1 / 5.1 mm, poke < 0) 320 s;
  simple / treeless / english 0 sections re-run after the rim fix: PASS, unchanged; saddleup1.js / unsaddle1.js
  SADDLE=western all passed (74 / 73 s); golden-mh 14 scenarios 157 s: same five differences as the fit commit.

