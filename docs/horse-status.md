# Horse status

Where things stand right now. Keep this to one screen: REWRITE it when things change, don't append.
Detail lives elsewhere - plans: [horse-roadmap.md](horse-roadmap.md); done work (search it, don't read it all):
[horse-done.md](horse-done.md); who does what: [coordination.md](coordination.md).

Last updated: 2026-12-18.

## Main page
`horse-main.html` **Version 2.0.04** (2026-12-13: scaled horses' folded legs fixed (bugs-fixes-on-main.html); 2.0.03: M5 size per horse; 2.0.02: Rewrite.html merged - characters / items / duplicates / herd (M4) / hair + quality sliders; 2.0.01: Anthro, the rider, is a character of his own; 2.0: multi-horse rewrite M1-M3 merged from Rewrite.html, moves exactly as 1.8.28; before that pushmi odds bar editor row built on tap / removed on close, no style.display, as 1.8.28; Length ↺ reset on the closer / apart knob as 1.8.27, duffle bag Snack replay + bag throat as 1.8.26, bug fixes on main as 1.8.24, pushmi-pullyu 1.8.47 soft waist slit fix as 1.8.25; 2026-12-12: pushmi-pullyu 1.8.46 as 1.8.20, duffle bag as 1.8.21, short kick
as 1.8.22, animations (idles) as 1.8.23). Live: https://liangforstudy.github.io/fireship-fable-5-2-horse-with-addons/horse-main.html

## Forks with unmerged work
- `bugs-fixes-on-main.html` 2.0.04-Fix - merged into main 2.0.04 (folded legs fix); rebase onto main before the next fix.
- `pushmi-pullyu.html` 1.8.47-Pushmi - merged into main 1.8.25; rebase onto main before more work.
- `animations.html` 1.8.41-Anim - merged into main 1.8.23; rebase onto main before more work.
- `duffle-bag.html` 1.8.26-Duffle (= main 1.8.26) - nothing to merge; open: two-headed horse, long horse, X-ray zip line.
- `horse-texture.html` 1.8.8-Texture - ON HOLD (user).
- `saddle-up.html` 2.0.03-Saddle - unsaddle + saddle up scenes (Delete / Add rider) + the horse watching the rider, first cut (golden `rider` changes on purpose); horse-form rider R1 (0.6x copy, Dev > Herd) + M5 folded-legs fix (also in bugs-fixes-on-main.html); R3 on foot as the small horse, R4 Stand up on his hind legs; Saddle types (2026-12-18): the saddle sits on his back at all times (fit, saddlefit1.js); Rider > Saddle picker: Simple (default), Treeless (sidepull, rope rein), English (snaffle, irons), Western (curb, split reins, Tapaderos switch) - all three built, waiting for the user (does Simple stay? default?); saddle-up next: R5 riding (swap when mounted first), then R2, R6 (the horse-form rider (whistle, trot in, hooves). Animation polish later by another agent (user).
- `export.html` 2.0.04-Export - Dev > Export GLB (him as drawn, for sculpting / painting in the user's 3D Editor); golden 14/14 = main. Next: the user sculpts the two-legged pushmi-pullyu once the waist bug below is fixed, then bring the sculpt back as a pose-only correction.
- `slim-body.html` 2.0.04-Slim - pushmi-pullyu slims (Pop / Squeeze: squash and stretch hand-over), one-head / long horse classic; waiting for the user. Small horse-form rider to follow in saddle-up.html.
- `pushmi-waist-fix.html` 2.0.04-Waist - the two-legged pushmi-pullyu's waist: while a pair of legs goes in, the join plane cuts each half too (no more box of overlapping skin); pmwaist1.js passes; golden 13/14 (seal picture changes on purpose: it had the box). Waiting for the user, then merge, then the sculpt.
Every other fork equals an older main and has nothing to merge.

## Next, in order
1. M0 golden baseline: re-recorded 2026-12-13 from main 1.8.27 (14 scenarios); main 1.8.28 checked against it: matches. Bugs still open below; fixing any of them on main means re-recording M0 again before M1.
2. Multi-horse rewrite M1-M5 in `Rewrite.html` (started 2026-12-13 from main 1.8.28; code freeze on forks during M1-M3, duffle-bag.html holds its work). M1 done (passes 1-4 incl. PLAYER.animal, see horse-done.md); M1-M3 done and merged into main as 2.0 (2026-12-13). Next: Characters and items (roadmap, user 2026-12-13): characters list + rider as a character, items / tack sets, two-headed back half and long horse sections as linked characters, then M4. Plan: roadmap "Multi-horse rewrite".
3. After it: wind, rider (saddle types + saddle bugs), horse separation, rider as a second animal, horse types T1+,
   long horse foot planting / bendy spine / whole-body solver, P2 gait life, P3 dust / sounds / camera, add-ons
   (relief sliders, painting), ragdoll.

## Open bugs
- Two-legged pushmi-pullyu waist box (found 2026-12-16 with export.html): FIXED in `pushmi-waist-fix.html` (2026-12-18), not merged. Cause: the soft waist cut each half on its rest x while the skin near the waist slid back over the join with the standing pair. Still on main and in every fork until merged.
- Long horse, 1-3 sections: hindquarters drop ~4.5 cm in 0.1 s at the start / end of Giddy up! (`rw = sstep(0, 0.12, rearR)`
  in updateLong). Fix idea: ramp over the whole rise.
- Camera close-up over his withers on a long body: first sections' shoulder / hip rims show as arcs through his faded front.
- Slow stop on a long horse: user may mean stopping DISTANCE; not reproduced, waiting for a recording.
- Shape view (main, line ~7104) doesn't fully turn off - parts stay rainbow. Found 2026-12-12 by reading the code, not run yet.
  Cause 1: on / off only recompiles materials in the scene at that moment (`scene.traverse`), so off-scene ones keep their
  shader (e.g. `coatMat` while X-ray is on). Cause 2: the `'|shape'` cache key is only added on the click, so a material
  first built while Shape view is on (X-ray material, rebuilt body, rider, cart, sections, puffs) is cached under its plain key
  with the rainbow program, and three reuses it after off. Repro: Shape on > X-ray on > Shape off > X-ray off = coat still
  rainbow; or Shape on > add cart / rider / change type > Shape off. Fix idea: patch `THREE.Material.prototype.customProgramCacheKey`
  once at load, and keep a list of every material that compiles (e.g. via onBeforeRender / a WeakRef set) to set needsUpdate
  on all of them, not just the scene's. Same code is in every fork copied from main.
- Replay pictures: pmreplay4.js fails its screenshot checks (state checks pass) for Ring / Camera / Pinch / Poof on main 1.8.25
  and duffle-bag.html alike (Camera worst: mean 24 / 255); found 2026-12-12, not looked into (Pushmi-pullyu / Crossing roles).
- Crossing: picture-in-picture second test view still to build.
- Saddle sinking: fixed in saddle-up.html (not merged). Still open: anthro hooves clipping stirrups (with each new saddle); with sections the loin's edge covers the back of the saddle in Giddy up! / a 180 (bendy spine). After the rewrite (user's call):
  180 / Spook through his body in a tight channel; skin contact where he crosses himself.
- Low priority (may never be fixed): his own hind hoof sinks ~11 cm at the gallop; section hooves dip 2-4 cm on landing.

## Phone performance (user's iPhone, 1.7.8, Auto quality)
30 sections galloping 36 fps; 30 curled standing 47 fps; 200 sections 45 fps.
