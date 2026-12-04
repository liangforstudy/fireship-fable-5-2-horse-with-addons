# Long horse roadmap (long-horse-test.html)

Working copy: https://liangforstudy.github.io/fireship-fable-5-2-horse-with-addons/long-horse-test.html
(1.7.6-Long, 2026-12-03: = horse-main.html 1.7.6 + horse-rearing-up.html, i.e. the One skin and the centaur rear.)
Shared plan and coordination rules: claude/horse-roadmap.md in the Mixmo project (this file holds the long horse
details). Copy of claude/long-horse-roadmap.md.

## Words (user, 2026-12-03)
- Segment: one leg pair with its slice of body (front segment F, back segment B).
- Unit: a front segment plus the back segment behind it - most of a horse, but without rump and neck (too alien 👽
  to call a horse).
- Coupling: the stretch from a back pair to the next front pair (horse anatomy: the loin joining back to
  hindquarters; trains: what links two carriages). Where a horse train would split. Slider: "Coupling (B to F)".
- Belly: the stretch from a front pair to the back pair behind it. Slider: "Belly (F to B)".
- Withers: the ridge on a horse's back between the shoulder blades, just behind the neck (where the saddle's front
  sits). Croup: the top of the rump.
- Barrel (real horse anatomy): the trunk - ribcage and belly between the front legs and the hindquarters. In a long
  horse, the body of the belly stretch (F to B) is a barrel. Flank: the back end of the barrel, between the last
  rib and the hind leg, where the belly tucks up. Coupling (B to F) has no real-horse equivalent.

## Design direction (user, 2026-12-03)
- Look target: realistic, like Red Dead Redemption 2 / Unreal Engine 5 graphics (see the design target in
  horse-roadmap). Shortcuts in the HTML code are fine as long as the result looks and moves that way - the long
  horse too: every segment should read as real horse anatomy (barrel, flank, shoulders), even though the creature
  itself is fantastical.
- A long horse reads as a horse train: a chain of units, each with its own shoulders, ribcage and belly. That's
  why the early "no repeated withers bumps" idea was dropped: each unit is built to look like most of a horse, so
  the train can later split up at a coupling into whole horses (see Horse separation) with only small changes at
  the split.
- Brain gait follows the same idea: each unit keeps its own timing, like its own horse.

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

## Tests (tests/horse-tests, see its README)
- long5.js (leg order, topline steps), wave1.js (body wave), gaps1.js (gap sliders, belly join), brain1.js (Brain
  start-up order), flicker1.js (back-pair leg flicker), joins1.js / joinstop1.js (join close-ups), gallop1.js
  (gallop stride frames).

## Roadmap (user, 2026-12-03)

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

### Horse separation
- A long horse can divide itself into two shorter long horses. For now you command it: pick a coupling (or another
  point between two leg pairs) and tell it to divide there.
- Both halves become whole horses by reusing what is already at the split, not by adding new parts on top
  (user, 2026-12-03):
  - Back half, at a front segment: it already has shoulders, so it only grows a neck and head (with mane) out of
    its front end.
  - Front half, at a back segment: it only grows a croup and tail behind its hind legs.
  - The body in between morphs seamlessly into the new parts: belly turns into the neck and head, the chest turns
    into the rump - and the other way round for back segments.
- Animated as a smooth morph (body slice reshapes, neck and head / croup and tail grow out), then the two halves
  move apart.
- Needs the multi-horse refactor (several horses with their own state, gait engine and tail springs) - same
  refactor the rider plan needs (horse-roadmap, rider-1.3 LATER).
- Open questions: what happens if the split is between two pairs of the same type (F F or B B); does the back half
  walk on its own (AI) or stand; can two horses join back together; which half keeps the saddle and rider (the
  front, under the saddle-anchor contract).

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
Still open:
- A V-shaped dip at the joint behind the first section (pitched 50 deg vs level). Options: share the bend over the
  next one or two sections, lower the first section's back end less (pivot nearer its back), or let the continuous
  skin (horse-skin.html) smooth it.
- The tail flicks out sideways with 1 section (his hindquarters jump between poses at the start / end of the rear).
- Merge with horse-skin.html, then check the look with One skin.
- An automated test (rear peak screenshots with 0-3 sections, joint angles, hoof heights of the standing pairs).

### Terrain, water and electricity (user, 2026-12-03)
The horse train (long horse) reacts to the world along its whole length, not only at the head:
- Terrain and slopes: every leg pair stands on the ground under it, so the body follows hills and dips segment by
  segment (each unit pitches and rolls with its own pair). On ground steep or slippery enough to make a horse
  slide, it slides - per segment, so part of the train can slip while the rest holds. Slippery ground (user,
  2026-12-03): mud, and ground that turns muddy after rain (so weather/rain matters). Open: what the slide looks like.
- Water: shallow water (splashes, slower, legs lift higher) and deep water (wades, then swims; segments float
  and paddle). Each segment reacts when it reaches the water, so the train enters it pair by pair.
- Electricity: spooked by electricity (e.g. an electric fence) touched by the front OR by any segment of the train;
  the spook starts at that segment and runs along the body from there.
- Needs a terrain / world system first (today the ground is flat grass). The per-segment reaction fits the Brain
  idea (each unit like its own horse) and the multi-horse rewrite (each segment able to react on its own).
- Living bridge (user, 2026-12-04): at a valley, canyon or river, the long horse rears up on its many legs
  ("Giddy up!"), then tumbles forward so the front lands on the far side and his body spans the gap as a bridge,
  while the rider clings on as the bridge forms. Needs: the terrain system (gaps to detect), the long horse rear,
  the front pairs planting on the far bank while the back pairs hold the near bank, and a rider "cling on" pose
  (Rider off/on role). Answers (user, 2026-12-04): afterwards he folds back up on the far side; how wide a gap
  he can span for his length is decided when we get there; riders on foot may walk across him, other horses may
  not (too big, too heavy, too painful for him).

### X-ray on long horses
- Today X-ray only shows his own body; the segments stay solid. Fix: segments and joins switch to the
  see-through X-ray material too.
- Show practical bones for each segment: spine through the slice, ribs, and the leg bones of each pair (shoulder
  blade / upper arm / forearm / cannon for F, thigh / gaskin / cannon for B), so the skeleton reads as one long body.
- Built so it survives the later leg-growing system (legs appearing out of the belly as the body is dragged
  longer): bones are part of each segment's own build, grow with its legs, and appear and disappear with them.

### Next from the horseback polish plan
- P2 More life in the gaits (walk nod, hip roll, breathing, sweat, in-between strides), per unit with Brain timing.
- P3 Feedback and feel (hoof dust, hoof sounds per pair with a cap for phones, wave camera, ears).

### Flank tuck: DONE (1.4.1-Long, 2026-12-03)
- "Flank tuck" toggle (Long horse section, on by default): in front of each pair of hind legs the belly line rises
  toward the leg like a real flank - his own flank shows through the back join, and back segments get the same
  tuck in front of the stifle. Off: the rounder belly from before (bulge in front of his own hind legs unless a
  back pair is in front of them).

### Earlier ideas still open
- Drag the rump to stretch the body; legs grow out of the belly at about 1.6x (user's plan, 2026-11-26).
- Faint soft lines still visible where segments meet in close-ups; withers ridge a bit lumpy.
- Section legs slide (found 2026-12-03 while making 1.7.4): front-type section legs swing by fixed angles, not
  matched to ground speed, so their hooves slide mid-stride. User: wait for the multi-horse rewrite - the section
  legs get the same foot planting as his own legs there ("Long horse foot planting" in docs/horse-roadmap.md).
- Sections added while he stands still bunch up at the end of the short saved path until he walks (found 2026-12-03,
  not decided yet).
