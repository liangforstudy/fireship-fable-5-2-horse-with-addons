# Rider: saddle types (after the rewrite)

User's call (2026-12-04 17:03): the saddle work waits for the multi-horse rewrite - "we will fix this after the
rewrite". Both saddle bugs below are parked here until then. Roadmap pointer: [horse-roadmap.md](horse-roadmap.md),
"Current status". Agent 4 (rider off/on) wrote this from the investigation and the talk with the user.

## The two bugs (parked)

1. **Saddle sinks into the horse's body.** It has to sit on the back at all times (stand, walk, trot, canter,
   gallop, turns, 90 / 180 / Spook, Giddy up!, 0 / 1 / 3+ body sections), never float or sink.
2. **The anthro rider's bare hooves (bulb-shaped) clip through the stirrups**, riding and while mounting /
   dismounting. The feet IK on flat grass works well and can be reused. This one waits too, because the stirrups
   change with the saddle type (narrow English iron vs wide western stirrup or tapadero).

## Why the saddle sinks (found 2026-12-04 on rider.html 1.7.9-Rider = main 1.7.9)

- The pad and seat are two rigid ellipsoids (`blob(...)` in `buildTack`) on the saddle anchor (`tack`, a child of
  `B.body`). By design their lower halves are inside the back: the pad's underside is ~4 cm below the topline.
- His back isn't flat under them: the withers ridge rises ~2 cm above the seat's base height at the front of the pad
  and drops steeply off the sides, so even standing the skin pokes through the saddle (~13 mm).
- The skin under the saddle doesn't ride `B.body`: the front half follows the chest bone, the back half the loin
  (spine flex, Bend, the P1 body wave), so at the canter / gallop the withers skin moves ~3 cm against the rigid
  saddle.
- With body sections: behind `JF` (= J_CUT + SKIN_FWD = -0.15 m) the rear of the saddle sits on the One skin's first
  piece, which bends with the section frames, and just in front of the cut the body skin rides the loin only. That
  makes it worse (1 section: the back pokes 55 mm through the saddle).
- So a rigid saddle on the anchor can't fit at all times, whatever its shape.

### Before numbers - tests/horse-tests/saddle1.js on 1.7.9-Rider (= main 1.7.9)

Worst cell / worst frame over stand, walk, trot, canter, gallop, gallop turn, walk turn, trot 180, 90, Spook and
Giddy up!. sink = skin above the saddle's underside; float = gap under it; poke = skin above the saddle's TOP
(the back showing through). Pass: sink <= 4 mm, float <= 6 mm, poke <= 0.

| Sections | sink | float | poke | Run time |
|---|---|---|---|---|
| 0 | 80.4 mm | 42.8 mm | 29.8 mm (13 mm standing) | 3.8 s |
| 1 | 99.5 mm | 42.8 mm | 54.8 mm | 4.0 s |
| 3 | 99.5 mm | 42.4 mm | 30.5 mm | 3.8 s |

Load + rider + first section 41.8 s; whole run 53.7 s headless. Note for the rebuild: the test treats the saddle as
rigid (top / underside raycast once). For a fitted (moving) saddle it must re-raycast the tack every measured frame
(DoubleSide during the ray, since a sheet's underside is a back face) and compare against the skin at the exact cell
centre (triangles, not the max vertex in a 4 cm cell - on the withers slope that alone reads ~6 mm).

## The fix both saddle types share: fit the soft parts to the skin every frame

- Each frame, after `updateLong` (sections and skin pieces placed), read the skinned surface under the saddle and
  build a small height map in the saddle's frame (~2 cm cells over x -0.34..0.34, z -0.22..0.22): CPU-skin only
  the top-surface vertices picked once (~1.5k), with one combined matrix per bone, and get each cell's height by a
  small plane fit (no slope bias). Re-pick only when the meshes under it change (body variant whole / cut / clip,
  section count, One skin on / off, skin-piece LOD).
- Candidate meshes: `bodyMesh`, the first two One-skin pieces, the first two sections' visible meshes.
- Soft parts (pad / numnah / blanket, skirt, panels) are sheets laid on that height map; hard parts (tree, seat,
  pommel, cantle, horn) ride on the fitted pad; flaps, girth and leather tops follow the side heights.
- The seated rider lifts by however much the skin under his seat moved against the anchor, so he stays on the seat.
- Why not glue the saddle to the skin with the horse's bone weights (GPU, no CPU cost): with One skin on a long
  horse the rear of the saddle sits on a skin piece with a different skeleton, so one skinned saddle can't follow
  both. Revisit after the rewrite: if every animal's skin ends up on one skeleton (`A`), the GPU way may work.
- Estimated cost on the user's iPhone 15: under 0.5 ms per frame for the fit (estimate, not measured).
- The saddle anchor itself stays a named object on whichever animal carries the rider (rewrite plan, "add-ons belong
  to an animal": `A.tack`).

## Saddle types (discussed 2026-12-04, not decided)

Scale for performance: the user's iPhone ran 30 sections galloping at 36 fps / 588k triangles (1.7.8, Auto
quality). Either saddle adds ~0.5-1.5 % of that, so neither moves the fps; what counts is draw calls and CPU.

### English saddle
- Parts: dished seat, low pommel and cantle, knee rolls, skirt, saddle flap and sweat flap, white numnah showing round
  the edge, girth with buckles, metal stirrup irons on leathers.
- Cost: ~3-5k triangles, 3 meshes (leather, steel, pad) = ~6 draw calls with shadows. Leather grain and stitching from
  a shader (like the coat hair), no texture downloads.
- Fits what's built: rising trot and the jockey crouch at the gallop are English-style riding.
- Hooves: the narrow iron is the hardest place for a bulb hoof - it would sit on the tread with the iron round its
  widest part, with a slightly widened iron.

### Western saddle
- Parts: horn, high swells, deep seat, high cantle, big skirt, fenders (wide leather over the stirrup leathers),
  blanket, front and back cinches, wide wooden stirrups (optional tapaderos = leather hoods over them).
- Cost: ~6-10k triangles (tooling in the shader, not the shape), ~4 meshes = ~8 draw calls. The fenders are big
  leather sheets that must bend with the rider's legs every frame, so they need fitting too: roughly double the CPU,
  and the likeliest part to clip his legs.
- Fits the look: RDR2 is the design target. But the rising trot and the jockey crouch look odd on it (western riders
  sit the jog).
- Hooves: the best answer to bug 2 - a wide wooden stirrup gives the bulb hoof a flat tread; tapaderos could hide the
  hoof entirely.

### Both, with a toggle
"Saddle: English / Western / Treeless", each built the first time it's picked, through the loading toast; the fitting code is
shared, so the second one is mostly modelling. Touches the drawer UI and saddle anchor hot spots; goes through the
Show hidden system (only applies with a rider).

Agent 4's suggestion: English first (matches the riding styles already built), Western as the second toggle option.

### Saddle 3: treeless (user, 2026-12-11 / 2026-12-13)
The saddle that lets the two-headed horse lie on his back (horse-roadmap.md, "Saddle design 3"). User, 2026-12-13:
all three saddles must be realistic, so saddle 3 is a real kind of saddle, not an invented cushion: a treeless saddle
(or bareback pad) - padded seat, flexible panel, no hard tree / horn / high cantle, girth, light stirrups.
- Rule for all three: real construction and proportions, shader leather grain / wear / stitching / fleece and
  buckles, fitted to his back every frame (shared height-map fit), stirrups swing, girth snug under the belly.
- Treeless: soft, so it bends with his back more than the other two; lying on his back it squashes flat under him
  and the stirrups / girth flop aside instead of going through the ground.
- Cost guess: ~2-5k triangles, the cheapest of the three.

## Decided (user, 2026-12-18) - Saddle types role, Claude, in `saddle-up.html`
1. Order: **Treeless first, then English, then Western**, all behind one Saddle picker.
2. Western: **open wooden stirrups, tapaderos as an option** (a switch).
3. **Fit first** (today's saddle refitted so it sits on his back every frame), then the remodel.
4. Where: inside `saddle-up.html` (not a new fork), alongside the Saddle up scene.

## Step F - the fit: DONE (saddle-up.html, 2026-12-18) - see horse-done.md "Saddle fit"
Still open from it (body side, not the saddle): with sections the clipped body's weight step at x 0, and the loin's
rigid edge covering the back of the pad in Giddy up! / a 180 (bendy spine, roadmap Stage C).

## Treeless: DONE (saddle-up.html, 2026-12-18) - see horse-done.md "Treeless saddle"
Still open for it: lying on his back with it on (the idles never run with a rider added, so this waits for the idle
work - "Saddle design 3" in the roadmap: it squashes flat under him, stirrups and girth flop aside); the bridle is
carried in the hand as it sits on the head (a hanging, folded bridle later).

## English: DONE (saddle-up.html, 2026-12-18) - see horse-done.md "English saddle"

## Western: DONE (saddle-up.html, 2026-12-18) - see horse-done.md "Western saddle"
All three saddles are built; bug 2 (bulb hooves through the stirrups) is fixed for all three (each stirrup's tread sits
under the ball of his hoof, wide enough for it).

## Still open
1. Ask the user: does Simple stay in the picker, and which saddle is the default? (Simple for now, so golden holds.)
2. Lying on his back with the treeless saddle on (waits for the idles to allow the saddle without a rider).
3. The bridle is carried in the rider's hand as it sits on the head (a hanging, folded bridle later).
4. The rider's knees / thighs aren't checked against the seat and fenders (no clipping test yet).
5. Horse-form rider: his hooves in the stirrups not checked (the measurements are the Anthro's).
