# Horse roadmap (horse-turns.html, from the typescript.dev horse)

Goal: make the realistic horse playable, then bring its model into Mixmo while keeping its realistic look.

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
- Repo (2026-12-02): published as [liangforstudy/fireship-fable-5-2-horse-with-addons](https://github.com/liangforstudy/fireship-fable-5-2-horse-with-addons), MIT, playable on GitHub Pages. No source repo or licence was found for the typescript.dev original; it is credited in the README.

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
- Everything from the long-horse test moved into horse-turns.html (2026-11-28): the cheaper grass, the body sections
  (+/- buttons, detail by distance, far shadows) and the performance dashboard (fps, triangles, draws, resolution,
  grass) with Auto quality (grass first, then resolution). long-horse-test.html is retired.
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

## Next (user's order, 2026-11-28)
- Polish the long horse look (and a harness on the last section when the cart is hitched to it).
- Rider's tail end could also follow the horse's hips (it can dip into the rump in hard bends).
- Bare hooves on the anthro legs are bulb-shaped and clip the stirrups.

## Roadmap (user's ideas)

### Getting on and off (user's plan, 2026-11-21)
- Off the horse, the rider goes on all fours, in both forms (Anthro and Horse-like), like a smaller horse next to
  the main one. The horse-headed rider is always on four legs when he's off.
- Getting on: walk the rider near the horse. He first moves into the start position of the mount (beside the
  horse), then a mount animation plays and he ends up seated in the saddle.
- Getting off: the same in reverse. He ends on all fours beside the horse.
- Once the rider is off, the horse runs a decision-based AI: it roams freely, or you whistle and it follows you.
- Needs first: a four-legged gait for the rider (the horse's own gait engine, scaled down, could drive him) and
  player controls for the rider (Mixmo's Game mode joystick and keys). (His bending legs are done.)

### Long horse (user's plan, 2026-11-26)
- Drag the horse's rump to stretch the body. When the middle gets about 1.6x long, a pair of legs grows out of the
  belly; once they're fully out, the body divides into two normal-length sections and stretching carries on. No limit
  on length. With a cart attached, you can only drag forwards.
- Built from one shared middle section (barrel slice + a leg pair), not re-sculpted while dragging. Each section
  trails the one in front (like the front-led turning), so the body snakes round corners. Legs step in a wave.
- Speed tricks: shared shape, 3 detail levels by distance (55k / 18k / 5.5k triangles per section) with cheaper
  materials far away, no shadows from far sections, off-screen sections skipped, automatic quality (grass density
  first, then render resolution). The shadow area and the camera need to grow with the body.
- Stress test page (long-horse-test.html), measured triangles with the whole body in view: no sections about 1M
  (mostly grass), 40 sections with detail by distance about 1.35M, 40 at full detail 2.8M, 40 with grass at 25% about
  0.65M. Real fps on the iPhone 15: to be measured by the user.
- Grass rebuilt (2026-11-26) as 8 m cells around the horse: cells past the fade circle aren't drawn, far cells draw
  fewer blades, cells out of view are skipped, clump height/colour come from world position (no repeating pattern).
  Normal view went from about 1.18M to 0.73M triangles (grass itself about 700k to 250k), same look.
- Leg pattern (user, 2026-11-28): the horse's own hind legs always stay at the very back. Pulling the rump back makes
  new legs grow out of the body, and the pattern alternates front, back, front, back: 2 pairs = F B, 4 pairs = F B F B.
  With 3 pairs (in between), a toggle chooses F B B or F F B.
- Cart on a long horse (user, 2026-11-28): the harness wraps round the last front-leg pair, like a dog harness, and
  the cart hitches behind it. The leg pattern keeps the last pair a hind pair and the pair in front of it a front
  pair, so there is always a front pair there to harness. (Now: the cart hitches to the last section with no harness.)
- User's count so far: about 15 segments (34 legs) on the iPhone 15 before the grass rebuild. Legs = 4 + 2 x segments.

### Driving and the cart
- Two-wheel cart with shafts, filled with apples from the start; the rider stays in the saddle. Wide turns only,
  no 180 on the spot, little bend.
- Apple idle (done 2026-11-28): when standing with a rider (every ~7-15 s, or "Give apple"), he twists round,
  takes an apple, holds it out; the horse turns his head round to his right, takes it with a crunch, chews (ears
  pricked), turns back. Moving off cancels it.
  - Basket (user's idea): woven wicker basket on the croup behind the saddle (on the hips bone, tied to the cantle).
    "Basket" switch (off by default when the rider is added). The apple appears in his hand down inside the basket where the walls hide it (user's idea),
    so the basket never empties. Same in the cart's heap.
  - Basket off + cart hitched: he reaches all the way to the cart; the arm stretches smoothly as far as needed
    (user's idea). No basket and no cart: no apple.
  - The rider's arms are now skinned (shoulder, elbow, wrist bones; two-bone IK, stretch past full reach);
    the reins follow the hands. Arms are their own mesh (no armpit web when they swing or stretch).
  - Give apple is greyed out when there is no basket and no reachable cart.
  - Sound (softened 2026-11-28: soft attacks, no harsh top, quieter bite): a crunchy bite (burst of tiny cracks over a juicy thump), then one crunch per jaw cycle while he
    chews, each softer and wetter.
- Later: getting off to feed him.

### Pushmi-pullyu
- Later, with the pushmi-pullyu (a horse with a head at both ends): a button "Let the rider decide!" for which way
  it faces. The rider switches between the two heads every frame, so it flickers like z-fighting. The flicker is
  the joke.

### More
- More horse breeds.
- Merge the horse model into the main Mixmo app.

## Story
- Rider and horse share the same markings (bay, star, black points, same-side white sock). Relation still open
  (sibling, parent or child).
