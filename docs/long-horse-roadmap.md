# Long horse roadmap (long-horse-test.html)

Working copy: https://liangforstudy.github.io/fireship-fable-5-2-horse-with-addons/long-horse-test.html
(1.7.6-Long, 2026-12-03: = horse-main.html 1.7.6 + horse-rearing-up.html, i.e. the One skin and the centaur rear.)
Shared plan: docs/horse-roadmap.md; coordination: docs/coordination.md and AGENTS.md (this file holds the long horse
details). This repo copy is the only one (the Mixmo project copies were removed 2026-12-04).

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

Done long horse work (1.2.x-1.4.1, continuous skin, rearing): [horse-done.md](horse-done.md).

## Tests (tests/horse-tests, see its README)
- long5.js (leg order, topline steps), wave1.js (body wave), gaps1.js (gap sliders, belly join), brain1.js (Brain
  start-up order), flicker1.js (back-pair leg flicker), joins1.js / joinstop1.js (join close-ups), gallop1.js
  (gallop stride frames).

## Roadmap (user, 2026-12-03)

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


### Earlier ideas still open
- Drag the rump to stretch the body; legs grow out of the belly at about 1.6x (user's plan, 2026-11-26).
- Faint soft lines still visible where segments meet in close-ups; withers ridge a bit lumpy.
- Section legs slide (found 2026-12-03 while making 1.7.4): front-type section legs swing by fixed angles, not
  matched to ground speed, so their hooves slide mid-stride. User: wait for the multi-horse rewrite - the section
  legs get the same foot planting as his own legs there ("Long horse foot planting" in docs/horse-roadmap.md).
- Sections added while he stands still bunch up at the end of the short saved path until he walks (found 2026-12-03).
  User (2026-12-04): a bug, fix before the rewrite - extend the path straight back along his heading instead (see
  docs/horse-roadmap.md, Current status).
