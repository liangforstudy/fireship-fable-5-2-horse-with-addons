# Horse roadmap (horse-main.html, from the typescript.dev horse)

The main page was renamed from horse-turns.html to horse-main.html on 2026-12-03 (horse-turns.html now just
redirects to it). Older notes below were updated to the new name.

The main roadmap for this repo (2026-12-03: the old ROADMAP.md at the repo root was folded in here and removed).
Mirrors claude/horse-roadmap.md in the Mixmo project (the shared coordination plan). Long horse details:
docs/long-horse-roadmap.md.

Goal: make the realistic horse playable, then bring its model into Mixmo while keeping its realistic look.

Design target (user, 2026-12-03): realistic, like Red Dead Redemption 2 / Unreal Engine 5 graphics - the horse's
look and motion (anatomy, muscle and coat shading, hair, weight, gaits) judged against those games. It is still a
single HTML page running in a phone browser, so the code may take any shortcut that gets the look there: baked or
faked lighting, screen-space tricks, painted detail, procedural animation instead of motion capture, lower detail
far away. What counts is how it looks and moves on screen, not how "properly" it is computed.

Live: https://liangforstudy.github.io/fireship-fable-5-2-horse-with-addons/horse-main.html (Version 1.7.9 as of
2026-12-04 11:00; what each version added is under Current status).

## Coordination rules: see [AGENTS.md](../AGENTS.md)
How agents work (forks on main, no branches, merges, version numbers), ownership, hot spots, contracts, the one
"Show hidden buttons" system and the page rules all live in AGENTS.md at the repo root. This doc keeps the plan.

## Current status (2026-12-03 16:50)
What's left, in order (summary; details further down):
0. Tail root fix: DONE, merged into horse-main.html as Version 1.7.3 (2026-12-03 19:00).
1. Remaining bug fixes on the main page (next agent asks the user for its role and the bug list).
   Bug reports (user, 2026-12-04; not assigned yet - the user gives each one a role):
   - Saddle sinks slightly into the horse's body. Not in the rider or wind sections; closest is Horseback polish
     P4 "Saddle and above" (on hold), but a sinking saddle is a bug fix, so it can go before the rewrite.
   - Long horse only (user confirmed; the plain horse is fine): Spook and the 180 turn make him clip into himself, as
     if his own body weren't a hitbox. Likely cause: the sections follow the path, so turning on the spot folds the
     chain back through his body. Long horse role.
     User (2026-12-04): keep the old behaviour as a toggle next to the fix - both live side by side, the fix on by
     default (follow the Show hidden rules if the toggle only applies to long horses).
     When he's cornered by his own body (so the fix doesn't leave him stuck) - ideas (user + agent, 2026-12-04),
     user to pick: (1) clip through - the old-mode toggle, the quick safety valve; (2) stoop (user) - the body in his
     way crouches low, like the Giddy-up crouch, so his front can pass over, then stands back up; (3) stop (user) -
     that stretch of body halts and waits like traffic while he crosses, then carries on; (4) jump it - he hops over
     a low / crouched stretch (pairs with 2); (5) push aside - the blocking part slides sideways and eases back; (6)
     back up / refuse - he stops, snorts, backs out a few steps like a horse at a fence; (7) steer away - he bends his
     path round his own body (player steering is a wish); (8) untangle - truly stuck for ~2 s, the body backs along
     its own path until there's room. Agent's suggestion: 1 as the safety valve, 2 or 3 as the default.
   - The longer the horse, the longer he takes to stop. Hint: the speed braking doesn't read LONG.n; the back pairs
     replay his recorded legs with a delay that grows with each pair (BRAIN.D in brainUpdate), so they keep stepping
     for that long after the front has stopped. User (2026-12-04): fix BEFORE the rewrite - otherwise the M0 golden
     frames record the slow stop and lock the bug in.
   - Long horse: sections added while he stands still bunch up at the end of the short saved path until he walks
     (user, 2026-12-04: a bug). Fix idea (user): extend behind instead of bunching up - when the saved path is
     shorter than the horse, continue it straight back along his body's heading, so new sections line up in a row
     behind him; the real path takes over once he walks. Long horse role.
   - Camera close-up Fade (user, 2026-12-04): anything like legs - everything except (maybe) the horse's neck and
     head - disappears inside the fade. Bug for the next agent: find which parts the fade hides and why the neck /
     head behave differently (likely the fade shader is on some materials and not others, or its "inside the body"
     test uses the body tube and misses the legs); body parts the camera isn't inside or close to should stay.
   - UI improvement (user, 2026-12-04; small, do it BEFORE the rewrite - next agent): while a 90 deg turn is in
     progress, its button flashes AMBER (user, 2026-12-04) - a pulse that ramps up quickly, then fades out slowly, repeating until the turn
     is done (then the button is back to normal). Same for the 180 and Spook buttons while theirs run (user
     confirmed 2026-12-04). Drawer UI hot spot; keep it a CSS animation on a class, not a new hide / grey mechanism.
   - Open-items review (2026-12-04 09:08-09:35, long horse / skin agent + user):
     - BUGS (fix before the rewrite): the faint leg edge at the gallop with very short gaps (0.5 m sliders); the
       anthro rider's bare hooves (bulb-shaped) clipping the stirrups; the ~1.2 s loading step (old section-piece
       sculpt in one go - freezes the phone; user confirmed). Plus 3 and 4 above. Also add to the clipping bug above:
       with 200 sections curled round, where the ring crosses itself the body passes through the other part of the
       line (user's iPhone shot).
     - CHECKED: tail flick with 1 section on Giddy up! (rear1.js: tail tip <= ~4 cm / frame with sections,
       ~6.5 with none - not worse than a plain horse). User (09:43): saw some tail jittering that could be improved -
       NEXT AGENT: look at the tail during Giddy up! (with and without sections) and smooth it; phone fps (user's iPhone, 1.7.8, Auto
       quality on): 30 sections galloping 36 fps / 588k tris, 30 curled round standing 47 fps / 774k tris, 200
       sections 45 fps / 1440k tris / 658 draws at res x1.00.
     - WAITS: pale patch at a deep Giddy-up crouch (user: the camera can't get that low for now); polish items -
       shoulder-blade groove / lumpy withers, hair grain where the first section's legs meet his front body, waist
       lip when rearing, Fade + Dots style, rider's crouchy all-fours pose / mount = dismount reversed; rider's tail
       in hard bends (check only).
     - "Wait for the rewrite" does NOT mean the rewrite fixes them - after it, each still has to be built:
       needs the rewrite first: section-leg foot planting, the bowl back (bendy spine), horse separation, rider as
       a second horse, cart harness on the last front pair; could be built any time, waiting only because new
       features hold until the rewrite is done: Relief sliders / randomizer / painting, X-ray bones per segment,
       legs growing from the belly, P2 gait life, P3 dust / sounds / camera.
2. Multi-horse rewrite M0-M5 (plan approved, below). Code freeze on the forks during M1-M3.
3. Continuous skin: DONE, merged into horse-main.html as Version 1.7.7 (2026-12-04, user: "that's all for the skin").
4. Long horse rearing - "Giddy up!" in the app: DONE, merged into horse-main.html as Version 1.7.8 (2026-12-04).
   The smooth "bowl" back needs a bendy spine: handed to the multi-horse rewrite (step after M3, below).
5. After the rewrite: wind and rider carry on, horse separation, rider as a second animal, horse types T1+.
6. Not started / on hold: horseback polish P2 (gait life) and P3 (dust, sounds, camera), P4 saddle (on hold),
   harness on the last front pair with the cart, bare anthro hooves clipping the stirrups, clumsy mounts / thrown
   off, Horse on its own (AI), pushmi-pullyu, multi-headed horse, merge into Mixmo.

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

## Version 1.7.6 (user, 2026-12-03 19:45): tail Stiffness and Push default to 3.00 (were 1.00)
- Hair panel sliders and HAIR.k / HAIR.g start at 3 / 3 (not saved, so every load starts there). gait-fix.html
  follows as 1.7.6-Gait. springs.js: "default" case is now 3 / 3 (old 1 / 1 kept as "1x"); all passed (15 s):
  at 3 / 3 the tail swings ~3x further on a stop from a gallop and ~4x in turns, no blow-up, settles at rest.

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

## Multi-horse rewrite - PLAN (APPROVED by the user, 2026-12-03 12:03)
Goal: the page can run several animals at once, each with its own body, skeleton, legs, gait engine, tail springs
and state. Unblocks: rider as a second, scaled-down horse (rider-1.3 LATER, types T8), horse separation (long
horse), the wind and rider work that is waiting, pushmi-pullyu / multi-headed horse, and horse types (T0 is done
inside this rewrite, see docs/horse-types-plan.md).

### Where it is today (horse-main.html 1.7.2)
Everything about the horse exists once for the whole page:
- Body: `horse` group, `B` / `boneList` / `boneIndex`, `REST`, `skeleton`, `bodyMesh`, `coatMat`, `hairU`,
  `eyeMeshes`, `hoofMeshes`, built by `buildHorse()` -> `defineAnatomy()` + `coatColor()`.
- Motion: `state` (~290 uses), `legs`, `G`, `KEYS` / `GAITS`, `WX` / `HX` / `SPAN` / `BMAX`, hoof constants,
  `updateHorse`, `updateLegStates`, `solveLeg`, `poseTrunk`, `poseSecondary`, `updateRear`, `WAVE`, `BRAIN`.
- Hair: `CLUMP` (tail springs), `HAIR` (slider settings), `Strands`.
- Add-ons hung on the one horse: tack + rider (`tack`, `riderRoot`, `RF`, `RT`, `FEED`, `ragdoll`), `CART`,
  `LONG` (sections bind to his skeleton), X-ray proxy.

### Shape after the rewrite
- `makeAnimal({ type, scale, seed })` returns an animal object `A` that owns everything in "Body", "Motion" and
  the tail springs: `A.group, A.B, A.skel, A.mesh, A.legs, A.state, A.clump, A.wave, A.brain, A.type, A.scale`.
- The page keeps one list `ANIMALS` and one `PLAYER.animal` (the one the joystick / keys / turn buttons drive;
  the camera follows it). Today's horse is `ANIMALS[0]`, the page always opens with only him (types answer 1).
- Functions take the animal: `updateAnimal(A, dt)`, `solveLeg(A, L)`, `poseTrunk(A)` ... no hidden globals.
- Shared, not per animal: renderer, scene, camera, sky, grass, sound engine, PERF, the Show hidden system, the
  drawer, `HAIR` slider settings (they apply to every animal's springs).
- Built bodies are cached per type + scale: two horses of the same type share the sculpted geometry and
  materials, each gets its own skeleton (`SkinnedMesh.bind`), springs and hair skeleton. Hair strands are the
  biggest cost, so a second animal far away uses fewer strands (same idea as long horse LOD).
- Add-ons belong to an animal: `A.tack` (saddle anchor + rider), `A.cart`, `A.long` (sections), `A.feed`.
  The saddle anchor stays a named object on whichever animal carries the rider.
- Type data (T0): `TYPES.horse` holds today's numbers - anatomy primitives, head frame, coat painter, KEYS,
  WX / HX / BMAX, hoof sizes, sounds. `defineAnatomy(type)` and `coatColor(type, ...)` read it.

### Steps (each one ends with the page looking and moving exactly the same unless it says otherwise)
- M0 Golden baseline (before touching code) - recorder written (tests/horse-tests/golden-mh.js), not yet run
  successfully (README says why it hung and how to fix it); baseline recorded from the main page after the remaining
  bug fixes (1.7.2 or later; the script still names the json golden-mh-1.6.json - rename it to that version): stand, walk, trot, canter, gallop,
  turns, skid, rear, rider on / off / mount, cart, long horse n=3 Brain gait - saving bone positions and hoof
  positions every frame at a fixed 60 fps, plus a few renders. New test tests/horse-tests/golden-mh.js compares
  against it (numbers within 1e-5, renders pixel diff ~0).
- M1 Wrap (pure refactor): move every "Body" and "Motion" global into `ANIMALS[0]`, pass `A` through the
  functions. No new features. Golden must match. This is the big step (touches most of the file).
- M2 Types T0: `TYPES.horse`, `defineAnatomy(type)`, coat painter, KEYS from the type. Golden must match.
- M3 Add-ons per animal: tack / rider / RF / feed, cart, long sections, X-ray move onto `A`. Golden must match.
- M4 Second animal: a "+ Add horse" button (debug / test for now) puts a second horse beside him. He stands and
  idles (no AI yet - that is v1.5 "Horse on its own"). "Control: Horse 1 / Horse 2" switch, like Steer (V).
  Each has its own gait, turns and tail. Check fps on the iPhone with two horses (perf dashboard).
- M5 Scale: `scale` per animal (0.5-1.2) with legs, IK, gait speeds and hair scaled together - what the
  horse-like rider needs. Test: a 0.6x horse walks / trots / gallops with no foot slide.
- Then other roles pick it up: rider (horse-like rider = scaled second animal, getting on = parenting it to the
  saddle), long horse (separation into two animals), wind (springs per animal), horse types (T1+).
- Long horse foot planting (user, 2026-12-03: wait for the rewrite, don't fix on its own before it): after M3, when
  long sections belong to `A`, the section legs use the same planting as his own legs (`A.legs`: hoof locked to its
  spot on the ground in stance, IK solve, swing to the next spot) instead of today's fixed swing angles. Fixes the
  front-type section legs sliding mid-stride (~4 m per 6 s at the walk, found with brainslip1.js while making 1.7.4).
  The Brain ripple (seq / D per pair) then only times when each pair starts; waiting pairs stay planted. Changes how
  the legs move, so it comes after the golden-matched steps (M1-M3), not inside them.
- Jumping (user, 2026-12-04: for after the rewrite): a jump animation - over an obstacle (fence, log, gap), and on
  the long horse over his own body (e.g. the front jumping over the sections behind when he turns back, instead of
  clipping through them - see the spook / 180 bug under Current status). Takeoff, flight and landing for every leg
  pair; the rider rises in the stirrups. Long horse: the pairs take off one after another along the body, like the
  Brain ripple. Needs per-animal legs and state from the rewrite.
- Long horse bendy spine - the rearing "bowl" (user's choice B, 2026-12-03 23:17; for the rewrite agent): when a long
  horse rears, his front tips up 50 deg and the backbone must sweep up from the level line in ONE smooth arc, like a
  bowl or a skateboard / Red Bull ramp (user's drawings: docs/look/rear-bowl-drawing-*.jpg), with nothing stretching.
  Today each body section is rigid and the skin only bends in the short gaps between sections (~11 cm in front of
  the first pair), so 50 deg there is a notch; moving his front ahead of the line to make room stretched the body
  (user: "mysteriously extends") and was removed. Needed: joints along each section's length (a spine bone chain
  through the skin pieces and the section legs' upper muscles), so the bend spreads over his back, the gap and the
  front of the first section. Also from the drawings: a round hip / thigh mass at the bottom of the bowl over each
  crouched pair, and a slight dip in the back between pairs. Details and what's built today (crouch of the 3 nearest
  pairs, Rear crouch / Rear spread sliders): docs/long-horse-roadmap.md, "Rearing". After M3 (sections on `A`).

### Working rules for the rewrite
- Fork: multi-horse.html from the main page as it is after the bug fixes (1.7.2 today), label e.g. "1.7.2-MH".
  Merged into the main page after M3, then again after M5 (user's answer 2); the user picks the version numbers.
- Code freeze on the other forks while M1-M3 run (docs are fine): M1 renames hundreds of lines, so any feature
  added elsewhere meanwhile would have to be redone by hand.
- Every step: golden test + the existing horse-tests that still apply + showhidden1, timings reported.

### Answers (user, 2026-12-03)
1. "+ Add horse" in M4: yes, as a button for testing. The user has a wacky idea for how the 2nd horse really
   appears (summoned via a recursion glitch / bypass, added to the main page later) - they will explain it then.
2. Merge into the main page after M3, then again after M5.
3. Code freeze: the user has already asked the other agents to stop.
- Before M0: the remaining bug fixes (next agent, see Current status). Record the baseline from the main page as it
  is after those fixes.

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
  flicker1 tests unchanged. Long horse words, details and tests: claude/long-horse-roadmap.md (also in the repo as
  docs/long-horse-roadmap.md).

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

## Next (user's order, 2026-11-28)
- Polish the long horse look: mostly done (P0, P1, Flank tuck; continuous skin waiting in horse-skin.html). Still
  open: a harness on the last front pair when the cart is hitched to it.
- Rider's tail end following the horse's hips: probably fixed by the rider-1.3 tail (merged in 1.3; it lies along the
  horse's topline to his tail head) - check in hard bends before closing.
- Bare hooves on the anthro legs are bulb-shaped and clip the stirrups: still open.

## v1.3 onwards: horseback polish (planned 2026-12-03, status updated 2026-12-03 09:30)
Owner: horseback polish. Working file: long-horse-test.html (1.4-Long). P0 and P1 are in horse-main.html 1.4.
Long horse details, words (segment / unit / coupling / belly / barrel / flank), separation and X-ray plans:
claude/long-horse-roadmap.md.

Scope rule (user, 2026-12-03): "back polish" = the horse's back and body, including the long horse's back.
Do NOT touch the saddle or anything on top of it for now (saddle, pad, flaps, girth, stirrups, reins, basket,
rider). They keep riding the saddle anchor as they do today.

What changed since the P0-P3 plan: Brain gait (1.2.2-Long) gives every leg pair its own timing (each pair follows
the one in front; a back pair keeps time with the front pair ahead). From now on, motion added to the body (wave,
nod, breathing, sounds) should follow each pair's Brain timing, so every unit moves like its own horse, instead of
one fixed ripple.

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

### P2 - More life in the gaits: NEXT
- Walk: four-beat head nod, slight hip roll. Trot: each hip drops a little on its stance side.
- Breathing: ribcage swells, deeper after galloping; nostrils flare.
- Sweat sheen after a long gallop, fading at rest.
- Gait transitions with a couple of in-between strides instead of a straight blend.
- Changed: on a long horse these run per unit with Brain timing (each unit's ribcage breathes and its hips roll with
  its own legs). In-between strides overlap with Brain's ease-in per pair - build them together.
- DONE: the belly bulge in front of his own hind legs can be a real flank tuck (Flank tuck toggle, Version 1.6).

### P3 - Feedback and feel: NOT STARTED
- Hoof dust and grass flicks at canter/gallop; hoof sounds matched to each gait's beat.
- Camera: optional gentle follow of the wave at the gallop; slight shake on the skid.
- Ears forward when galloping straight.
- Changed: sounds and dust come from every leg pair of a long horse (Brain timing), with a cap on how many play at
  once for the phone.

### P4 - Saddle and above: ON HOLD
- Saddle/pad following the back wave, girth snug while breathing, rein slack, swinging empty stirrups, rider
  reactions to the wave. Not until the user lifts the hold.

### New long horse items (see claude/long-horse-roadmap.md)
- BUILT in horse-skin.html (1.7.2-Skin), waiting for the texture fix and merge approval: continuous skin - rewrite the long horse body as one skin along the whole chain instead of overlapping
  pieces, to remove the seams seen close up. Long horse code only; no dependency on the rider or the multi-horse
  refactor; built one skin per horse so separation can cut it later. Before horse separation.
  Includes a camera close-up fade (user): body parts too close to the camera, or between the camera and what it
  follows, dissolve AAA-style (dithered) so you can see through them; only the nearby segments fade. It's a
  "Camera close-up" setting with camera behaviours to choose from: Off (today), Fade, Keep out (camera can't overlap
  the body), Keep out + fade; plus fade style and distance options. Default picked by the user after trying.
- Horse separation: pick a coupling and the long horse divides into two; each half reshapes the body already at the
  split into its new end (neck and head, or croup and tail). Needs the multi-horse refactor.
- X-ray on long horses: see-through body BUILT in horse-skin.html; practical bones per segment that grow with its
  legs still to do.

## v1.3 onwards: getting off and on (planned 2026-12-03, both Human and Anthro riders)
Built in rider.html (see Coordination), merged into horse-main.html as Version 1.3.
Note: "v1.3 / v1.4 / v1.5" below are the old plan's names, not page versions. Built and merged (page 1.3): rider on
foot, get on / off, Jump off. Still open: clumsy Beginner / Rag doll mounts, Thrown off, horse brace / saddle roll,
Horse on its own.

Earlier plan (2026-11-21) kept: off the horse, the anthro / horse-like rider goes on all fours like a small horse.
New: the human rider stays upright on two legs. Getting on starts from wherever he's standing; getting off ends there.

Attachment (user, 2026-12-03): while riding he stays attached to the horse (child of the saddle, as now), so he
rides every wave, bend and bounce for free. Only when he's off does he become a free object in the world. The
mount/dismount clips hand him over between the two.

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

### v1.3 - The rider on foot
- Off the horse: detach into the world, keeping his exact pose (no pop); on mount, re-attach to the saddle anchor.
- Human: two-legged walk / jog / stand idle, procedural (hip sway, arm swing opposite the legs, feet planted with IK).
- Anthro: four-legged gait from the horse's own gait engine, scaled down (walk / trot), feet planted with IK.
- Controls: Mixmo Game mode joystick + WASD drive whoever you control; a Horse / Rider switch; camera follows.
- Riderless horse just stands (head down grazing idle) until v1.5 gives it the AI.

### v1.4 - Mount and dismount animations
Shared:
- Mounting from the near (left) side, like real riding. Walk near the horse: a ring marker at the left shoulder;
  he walks into the start pose (facing the rear, at the shoulder), then a "Get on" button / key F plays the clip.
- Horse only accepts a mount at Stand. It braces: weight shifts to the near side, the saddle rolls a little toward
  him, then settles. Stirrup leather stretches under his foot. Reins gathered first, held through the whole clip.
- Built as keyframed poses blended with IK (hands, feet, hips), so it fits every body type and stirrup length, and
  works on a long horse (always mounts the front saddle).
- Dismount - both, eventually (user, 2026-12-03):
  (a) F while moving: the horse slows to a stop, then the normal dismount plays. Build first.
  (b) "Jump off" at speed: he vaults clear, lands running (human) or rolling onto all fours (anthro); the horse
      carries on riderless and slows down.

Human (on two legs):
- Get on: reins + hand on the withers, left foot into the stirrup (knee high), two small bounces, spring up,
  straighten over the saddle, swing the right leg over the rump (clears the basket if fitted), sit down softly,
  right foot finds the off-side stirrup.
- Get off: both feet out, lean forward, swing right leg over the rump, slide down the side facing the horse, land
  on both feet, step back.

Anthro (on all fours):
- Get on: rears up on his hind legs beside the shoulder, forehands on the saddle, left hind hoof into the stirrup,
  hop up, swing the right leg over, sit. Tail flicks over the cantle.
- Get off: reverse - swing the leg over, slide down on his belly side, drop onto the forehands, ends on all fours.

Fun extras for v1.4 (in keeping with Bouncing / Rag doll):
- Beginner / Rag doll riders get a clumsy version: misses the stirrup once, hops on one leg, lands across the saddle
  belly-down, then wriggles round. Rag doll dismount = just topples off.
- "Thrown off" (from the Rag doll notes): at a gallop he gets flung clear, rolls, gets up (human) or shakes off
  (anthro). Reins-drag variant later.

### Horse on its own (old plan name v1.5, not page 1.5): NOT STARTED
- Decision AI when riderless: graze, wander, drink/eat apples from the cart or basket, look at the rider.
- Whistle (button / key) and it walks or trots to you and stops in the mount spot.
- Lead by the reins: rider walks at the horse's head, horse follows at walk.
- More commands / behaviours (user, 2026-12-04; after the rewrite, with the rest of this AI):
  - Curl up / bunch up like a snake: a long horse coils itself into a tight spiral (the head leads in shrinking
    circles, the body follows its path), and uncoils again.
  - Chase his own hind end, with or without the apple cart: the head keeps steering toward his hindquarters (or the
    cart hitched behind) so the long body runs round in a ring - with the cart it's the way into the Self-service
    achievement (eating from his own cart, see Achievements).
  - Both need the long horse self-clipping fix first (Current status: the body must not pass through itself when
    it turns tight or crosses its own line).

### Needs and risks
- Clean attach/detach: convert saddle <-> world space on the clip's first/last frame.
- horse-tests.zip needs a rider-on-foot test set.
- Feet IK on flat grass is fine; reuse it for the bare-hoof stirrup fix.
- Collision only rider vs horse capsule (so he doesn't walk through it); no full physics.

## Roadmap (user's ideas)

### Long horse (user's plan, 2026-11-26)
- Drag the horse's rump to stretch the body. When the middle gets about 1.6x long, a pair of legs grows out of the
  belly; once they're fully out, the body divides into two normal-length sections and stretching carries on. No limit
  on length. With a cart attached, you can only drag forwards.
- Built from one shared middle section (barrel slice + a leg pair), not re-sculpted while dragging. Each section
  trails the one in front (like the front-led turning), so the body snakes round corners. Legs step in a wave.
- Speed tricks: shared shape, 3 detail levels by distance (55k / 18k / 5.5k triangles per section) with cheaper
  materials far away, no shadows from far sections, off-screen sections skipped, automatic quality (grass density
  first, then render resolution). The shadow area and the camera need to grow with the body.
- Stress test (long-horse-test.html, 2026-11-26), triangles with the whole body in view: no sections about 1M
  (mostly grass), 40 sections with detail by distance about 1.35M, 40 at full detail 2.8M, 40 with grass at 25%
  about 0.65M.
- Grass rebuilt (2026-11-26) as 8 m cells around the horse: cells past the fade circle aren't drawn, far cells draw
  fewer blades, cells out of view are skipped, clump height/colour come from world position (no repeating pattern).
  Normal view went from about 1.18M to 0.73M triangles (grass itself about 700k to 250k), same look.
- Cart on a long horse (user, 2026-11-28): the harness wraps round the last front-leg pair, like a dog harness, and
  the cart hitches behind it. The leg pattern keeps the last pair a hind pair and the pair in front of it a front
  pair, so there is always a front pair there to harness. (Now: the cart hitches to the last section, no harness.)
- Leg pattern (user, 2026-11-28): the horse's own hind legs always stay at the very back. Pattern alternates front,
  back: 2 pairs = F B, 4 pairs = F B F B. With 3 pairs, a toggle chooses F B B or F F B. (Built 2026-12-03, see P0.)
- User's count so far: about 15 segments (34 legs) on the iPhone 15 before the grass rebuild. Legs = 4 + 2 x segments.

### Driving and the cart
- Cart and apple idle done by v1.2 (see Done). Later: getting off to feed him.
- A second apple-cart design that allows galloping (user, 2026-12-04). Today, hitched, canter and gallop don't apply
  (the "Hitched" hint). Agent's ideas for the user to pick from: a light racing-sulky / chariot style cart (big
  light wheels, long springy shafts) with the apples held in a lidded or netted basket so they don't spill; at
  speed the cart bounces and a few apples can still jump about (or fall out, as a joke option). A cart picker
  (current cart / fast cart); Canter and Gallop come back only with the fast one (Show hidden rules). When: a new
  feature, so after the rewrite (the cart then belongs to an animal, `A.cart`) unless the user says otherwise.

### Pushmi-pullyu
- Needs the multi-horse rewrite (asked 2026-12-04): the back end becomes a second front (head, neck, front legs)
  that must lead with its own gait and legs when the rider switches direction - two front halves joined, i.e. two
  animals' worth of rig; today there is only one. A show-only mirrored front glued on now would be thrown away.
  Each end picks a type later (docs/horse-types-plan.md, T9).
- A horse with a head at both ends. "Let the rider decide!" button for which way it faces: the rider switches
  between the two heads every frame, so it flickers like z-fighting. The flicker is the joke.

### Multi-headed horse (user, 2026-12-03)
- A horse with 2 to 6 heads. Each side (the front end and the back end) can have up to six heads, so up to 12
  heads in total.
- Its own feature, separate from the pushmi-pullyu idea above.
- Needs the multi-horse rewrite (asked 2026-12-04): each extra head needs its own neck bones, head, eyes, ears, head
  motion (nods, looking) and mane springs (the wind work waits for the rewrite too); today there is one neck / head
  rig. Heads at the back end need the back end to become a front first (the pushmi-pullyu step), so they come with
  or after it. Each head picking its own type is the types plan's mix-and-match (docs/horse-types-plan.md, T9).
- Long neck (user, 2026-12-04): once the giraffe type is running (types plan T6b, 7 neck bones), a horse head can
  use the giraffe's neck - picked per head, so any of the six heads can have a long neck.

### More
- More horse breeds and other animals: plan in docs/horse-types-plan.md (fork horse-types.html, after the
  multi-horse rewrite).
- Merge the horse model into the main Mixmo app.
- Day / night cycle (user, 2026-12-04, future): use https://github.com/dgreenheck/tidewater as the reference
  (user's note "tail hair", explained 2026-12-04: the tail and mane hair must be lit right at every time of day -
  warm at sunset, dark / moonlit at night - not keep their daytime look). Tidewater (MIT) has a time-of-day cycle with a
  physically based sky (sun, moon, stars, Hillaire 2020 atmosphere), clouds, night lights and a flashlight. It is
  plain WebGPU / WGSL with its own engine, not three.js, so its code can't be dropped in: port the ideas (sky model,
  sun / moon colour over the day, night lighting) into our three.js page, credit it, and keep it running on a phone.
  iPhone cost (user asked): cheap = sky gradient / small precomputed atmosphere table, sun and moon moving the one
  sun light, light colours over the day, hair and coat taking those colours (a few uniforms per frame). Costly =
  volumetric clouds, extra shadow cascades, ambient occlusion, bloom, many night lights. Build the cheap set first and
  check fps on the iPhone (perf dashboard); costly parts only behind the existing PERF quality settings.

### Lying down (user, 2026-12-04)
- A horse lying-down animation, with poses: relaxed (lying on his side or chest, like real horses resting), loafing
  or sphinx like a cat (legs folded under, chest down, head up).
- Long horse: when the front horse's pair ("F B") lies down it sets off a domino effect down the body - each pair
  takes its turn, so the last one goes down well after the first; some segments further back may start lying down
  at random before the wave reaches them.
- When (agent's suggestion, 2026-12-04): after the multi-horse rewrite. His own lying down could be built on today's
  single rig, but it's a new feature (only bug fixes before the rewrite), and the long horse version needs every
  section's legs to fold and plant on their own (they only replay his legs today) - the per-section legs come with
  the rewrite (foot planting, sections on `A`).

### Apple sparkle (user, 2026-12-04)
- Pink smoke / sparkle, like a healing effect, whenever a horse eats an apple from a cart. On a long horse it
  travels down his back from the head, fading as it goes, gone by the 10th leg pair (front or back type alike).
- When (agent's suggestion): with the horse eating from a cart (Self-service, after the rewrite) - the effect itself
  needs nothing from the rewrite (particles along the skin path) and could also fire on today's rider apple idle.

### Achievements (user, 2026-12-03)
An achievement system for when the game is near completion (README: it should encourage players to explore what
the user has added). Achievements found so far:
- "Self-service" (working name): the horse eats an apple from the cart he is pulling himself. Found on the iPhone:
  a long horse curled round (31 sections, cart hitched) so his head reaches his own cart. Needs: his head eating
  from a cart in reach (today only the rider's apple idle feeds him), a check that the cart is hitched to this same
  horse, then the award.
  When (asked 2026-12-04, agent's suggestion, user to confirm): after the multi-horse rewrite - it's a new feature
  (only bug fixes go before the rewrite), it touches the head / neck pose and FEED (hot spots M1 moves anyway),
  after M3 the cart belongs to an animal (`A.cart`) so "his own cart" is a plain check, and it fits Horse on its own
  ("eat apples from the cart"): build the head-reaches-the-cart eating there, then the award.

## Story
- Rider and horse share the same markings (bay, star, black points, same-side white sock). Relation still open
  (sibling, parent or child).
