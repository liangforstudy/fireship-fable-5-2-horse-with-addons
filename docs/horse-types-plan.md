# Horse types plan (horse types agent, 2026-12-03)

Owner: horse types agent. Working file (when building starts): `horse-types.html`, forked from `horse-main.html` 1.4.
Scope (from docs/horse-roadmap.md): breeds = shapes, proportions, coats. Extended by the user (2026-12-03) to
**other animals with a similar body** - more mammals (cow, fox, weasel, sea otter...) and reptiles - for **both the
main horse and the rider's horse-like body**.

Reference library: [majidmanzarpour/threejs-procedural-animals](https://github.com/majidmanzarpour/threejs-procedural-animals)
(MIT). Same idea as our horse (SDF sculpt, mesh, skin, procedural gaits) with 24 species. We **borrow its data and
ideas, not its runtime**: proportion warps, per-species gait tables, coat palettes, foot types. Credit it in the
README and in the code next to anything taken from it.

---

## 1. Where the horse is today (what has to change)

Note (user, 2026-12-03): the hard-coding below is fixed by the **multi-horse ("many horse") rewrite**, not by this
plan. This plan only says what the type system needs from that rewrite (a `type` per animal, shapes / coat / gait /
feet read from it), so the rewrite can be shaped for it. Phase T0 below is done as part of that rewrite.

| Piece | Today in horse-main.html | Problem for types |
|---|---|---|
| Shape | `defineAnatomy()` - ~90 `RC`/`EL` primitives with literal coordinates | One body only |
| Head | `POLL`, `HD`, `HN`, `HP()` head frame; `EYE`, `MUZZLE`, `STAR`, `NOSTRIL` constants | One head only |
| Skeleton | Bones scap/hum/rad/can/pas/hoof, fem/tib/hcan/hpas/hhoof, neck1-3, head, tail0 | Fine for every 4-legged type; the joint *positions* must follow the shape |
| Feet | `hoofGeometry()`, `HOOF_H`, `TOE_X`, `HEEL_X` | Hoof only |
| Coat | `coatColor()` - bay, black points, star, near-hind sock (hard-coded) | One coat only |
| Hair | Mane + forelock + tail `Strands` (wind agent's springs) | Mane/tail only |
| Gaits | `KEYS` table (walk / trot / canter / gallop) + `WX`, `HX`, `BMAX` | Horse timing only |
| Rider horse-like body | `equineUpper()` / `riderLower()` with its own coordinates (`EQ()`) | Copies the horse by hand |
| Long horse | `buildLongShapes()` calls `define(pickF / pickB)` | Must sculpt the *current type*'s front and back |
| Runtime | `B`, `legs`, `state`, gait engine = page-wide singletons | Two different animals at once needs the multi-horse refactor |

## 2. The idea: one "type" object drives everything

```js
const TYPES = {
  horse: {
    name: 'Horse', plan: 'quadruped', feet: 'hoof', covering: 'hair',
    breeds: { thoroughbred: {...}, arabian: {...}, clydesdale: {...} },  // variants
    warps:  [...],        // proportions (section 3)
    parts:  { head: 'equine', ears: 'equine', tail: 'hairTail', mane: true, horns: null },
    coat:   'bay',        // a coat painter + palette (section 5)
    gait:   HORSE_KEYS,   // KEYS table + body numbers (section 6)
    sounds: { step: 'hoof', voice: 'whinny' },
    tack:   { saddle: true, cart: true },
  },
  cow: {...}, fox: {...}, weasel: {...}, monitor: {...},
};
```

- A seeded **individual** on top (like the library's `variation(R, o)`): seed -> size, small proportion
  differences, markings. A dice button rolls a new one; the same seed always gives the same animal.
- `defineAnatomy(type, individual)` replaces the hard-coded call. The horse primitives stay as they are; other
  heads, feet, tails and horns are **part kits** swapped in by name.
- Everything else (coat painter, hair, gait table, hoof/paw mesh, sounds, which buttons apply) reads the type.
- Buttons that don't apply to a type (Cart for a weasel, Canter for a crocodile...) go through the one
  "Show hidden buttons" system (`.na` until 1.5) - never hidden on their own.

## 3. Proportions = warps (cheap, keeps the IK working)

Warps move the primitive end points and centres **when the shape is defined**, not inside `field()`, so they cost
nothing per voxel. The **same warp is applied to the joint positions** (`WX`, `HX`, leg home points, saddle anchor,
`HP` head frame), so the legs, gaits and rider still line up. Same names as the library's `warps`:

| Warp | What it does | Example |
|---|---|---|
| `legs k` | stretches everything below the elbow / stifle | Shetland 0.75, foal 1.55, weasel 0.45 |
| `length k` | stretches the barrel between withers and hips | Clydesdale 1.05, weasel 2.2, croc 1.8 |
| `girth k` | widens / deepens the barrel | draft 1.18, Arabian 0.94, cow 1.25 |
| `neck k, lift` | neck length and how high it is carried | Arabian lift +, cow 0.7, croc 0.35 |
| `head k, dish` | head size about the head origin; dished (Arabian) or Roman nose (Shire) | |
| `scale` | whole animal | pony 0.7, fox 0.32, weasel 0.12 |
| `sprawl` | upper legs turn out sideways (reptiles only, section 7) | monitor 1.0 |

Tests: every warp must keep (a) hooves on the ground at stand, (b) no see-through holes (the hind-leg web), (c)
saddle anchor on the back.

## 4. Types, in build order

### Tier A - horse breeds (same skeleton, same parts; warps + coat + hair only) - FIRST
| Breed | Shape | Coat / hair |
|---|---|---|
| Current horse | as now | bay, star, near-hind sock (stays the default) |
| Thoroughbred | long legs, light, deep chest | bay / chestnut, short mane |
| Arabian | short back, dished face, high tail carriage | grey, fine hair |
| Clydesdale / Shire | big, heavy, Roman nose | bay with blaze, **feathering** (hair on the lower legs) |
| Friesian | heavy-ish, arched neck | black, very long mane and tail, feathering |
| Quarter horse | short, very muscled hindquarters | sorrel / buckskin |
| Shetland pony | 0.7 scale, short legs, round barrel | any, thick mane and forelock |
| Appaloosa / Paint | as Quarter horse | spotted / pinto patches (pattern painters) |
| Akhal-Teke | very lean | palomino with a metallic sheen (coat material) |
| Equid kin: donkey, mule, zebra | long ears, tufted tail, upright mane (donkey/zebra) | grey with cross / stripes |

New parts needed: feathering hair, tufted tail (hair only at the end), upright brush mane, long ears.
Gait: same KEYS, retimed by size (smaller = quicker steps; the library scales by "dynamic similarity").

### Tier B - other hoofed animals (same leg chain, foot swap) - SECOND
Cow (Holstein, Hereford, Angus, Jersey, Highland), deer, goat, sheep, pig.
- Feet: **cloven hoof** mesh instead of the solid hoof (two toes, splay a little under load).
- Parts: horns / antlers kit, cow head (broad muzzle, no forelock), dewlap, udder, cow tail (thin with an end
  switch = the tufted tail from Tier A), fleece (sheep: thick fur shell, no hair strands).
- Gaits: cow walks and trots, canters rarely, a clumsy gallop; numbers from the library's `cow/motion.js`.
- Tack: saddle yes (riding a cow is the joke); cart yes (ox cart).

### Tier C - paws: fox, dog, wolf, cat, cheetah, bear - THIRD
- Feet: **paws** (digitigrade; bear plantigrade). The bone chain stays (the library uses the same names for paws
  and hooves - only joint positions and foot settings differ): cannon -> metacarpus, pastern+hoof -> paw.
- Spine: much more bend in the gallop (fox gallop flex 0.44 vs horse ~0.1) - feeds the horseback polish agent's
  `WAVE` / Bend; the type just gives bigger numbers.
- Tail: **bushy brush** = the hair system with short dense strands on a longer spring chain (wind agent).
- Fur instead of a short coat: longer shells, or more strands on the body (fps budget on phones).
- Gaits: rotary gallop, fox trot in a single line (`width` narrows the stance). Data from `fox/motion.js`.
- **Cheetah** (user, 2026-12-03): long legs, small head, deep chest, thin waist, long tail as a rudder; spots + tear
  marks coat painter. Extra fastest gait **Sprint** above the gallop (huge spine flex, very long flight phase);
  data from the library's `cheetah/motion.js` (walk trot canter gallop sprint).

### Tier D - long and low: weasel, ferret, sea otter - FOURTH
- Long barrel (`length` 2-2.5) and very short legs; extra spine bones so it bends like a slinky.
- **Bounding gait** (both fronts, then both hinds) with a big body arch - the same "body wave" as the long horse.
  Link with the long horse agent: a weasel is basically a 1-section long animal.
- Sea otter: thick fur, webbed hind feet, flat tail. On land it humps along; **swimming on its back** needs water
  in the scene - later, own step.

### Tier E - reptiles: monitor lizard, crocodile, iguana, tortoise - LAST (biggest change)
- **Sprawl**: upper legs stick out sideways, elbows and knees bent out; feet planted wide. Needs the leg solver to
  work in a tilted plane (new IK mode `sprawl`, not a new skeleton).
- **Side-to-side body wave** while walking (like the long horse wave, but sideways) - the S-bend sets the stride.
- Long thick tail that drags or swings; no hair.
- **Scales**: coat painter with a scale pattern in vertex colour + a bump in the normals; no fur shells.
- Gaits: lateral-sequence walk, diagonal "trot"; croc high walk / belly crawl. Snake data from the library's
  `snake/motion.js` helps with the wave timing.
- Tortoise: shell kit replaces the barrel; very slow walk.

### More animals asked for (user, 2026-12-03)
| Animal | Tier | Notes |
|---|---|---|
| Zebra | A (horse breeds) | Confirmed as a horse variant: stripe coat painter, upright brush mane, tufted tail, donkey-ish ears |
| Pomeranian | C (paws) | Tiny (scale ~0.1), very short legs, huge fluffy coat (long fur shells / strands all over), plumed tail curled over the back, fox face; quick pattering steps |
| Cats | C (paws) | Breeds / coats like the library's cat (mackerel, classic, ginger, black, tuxedo, calico, grey; long-hair option); bound gait; tail held up |
| Lion, lioness | C (paws) | One type, two sexes: lion with a big mane (hair system on the neck, wind moves it) and tail tuft; lioness without. Library has lion data |
| Giraffe | B (hoofed) | Very long neck and legs (neck warp far past the others, 7 neck bones), ossicones, patch coat painter, **pacing walk** (both legs on one side together) and rocking gallop. The user already has a giraffe artifact - use it as a reference for shape and gait |
| Camel - one hump (dromedary) and two humps (Bactrian) | B (hoofed, soft padded feet) | Hump kit (1 or 2), long curved neck, padded two-toed feet, **pacing** gait. Saddle sits between / behind the humps (saddle anchor per type) |
| Turtle and tortoise | E (reptiles) | Shell kit replaces the barrel. Tortoise: domed shell, elephant-like legs, very slow walk. Turtle: flatter shell, flippers or webbed feet; swimming needs water (later, like the sea otter) |
| Dinosaur variants | new tier F | Four-legged ones fit the type system: Triceratops (frill + horns), Stegosaurus (plates + tail spikes), Ankylosaurus (armour + club), long-neck sauropod (like the giraffe, bigger). **Two-legged ones** (T. rex, raptors) need a new 2-leg body plan - the rider on-foot human walk is the starting point. Scales or feathers coat |
| Long dragon variants | new tier F | Eastern-style long dragon = the **long horse** with dragon parts: many short sections each with a leg pair (or legs only every few sections), body wave side to side and up/down, dragon head kit (horns, whiskers, mane), scales, tail fin. Western dragon (4 legs + wings) later; wings need their own rig |

New gait to add: **pace** (giraffe, camel; also some horse breeds) - lateral pairs together, side-to-side rock.
New body plans: 2-legged (dinosaurs), winged (Western dragon) - after the 4-legged types.
**Birds come last, after everything else** (user, 2026-12-03): a long body or multiple heads on a bird take more
work to look and feel right.

**Winged dragons = bat wings** (user, 2026-12-03): the wing is a bat's hand - upper arm, forearm, a thumb claw at
the wrist and 3-4 long finger bones with a stretched skin membrane between them, down to the body / hind leg.
Folds like an umbrella when walking (bats and pterosaurs walk on the folded wings + hind legs, so a Western dragon
can walk on 4 "legs" with the front pair being the folded wings, or have wings as an extra pair on the shoulders).
The procedural-animals repo has a membrane renderer (`src/core/render/membranes.js`, used for bird / frog
membranes) to learn from. Flight is its own later step.

### Concept art with Nano Banana 2 (user, 2026-12-03)
The user finds Nano Banana 2 (Google's image model) very good at feature-animation style animal characters
(DreamWorks-like look: appealing shapes, expressive faces, not necessarily cartoony). Workflow per type / look:
1. The user makes a concept sheet in Nano Banana 2: side view, front view, 3/4 view, head close-up, coat colours,
   our own original character (no copies of existing film characters).
2. The image goes into the repo (`docs/concepts/<type>-<look>.png`) and the agent sculpts from it: proportions
   (warps), head kit, eye size, coat painters.
3. A render from the same angles is put next to the sheet to compare.
This also suggests a fourth rider look, **Stylized** (feature-animation: realistic fur and lighting, but appealing
exaggerated shapes and big expressive eyes), between Human-like and Cartoon - **confirmed by the user (2026-12-03)**: riders come in Animal-like, Human-like,
Stylized and Cartoon.

## 5. Coats

`coatColor()` becomes a list of **painters** run in order, each with its own palette:
base colour (bay, chestnut, black, grey, palomino, dun, buckskin, sorrel, Holstein, fox red...), shading (lighter
belly, darker topline), points (black legs, mane, tail), dun stripe, pinto / appaloosa / Holstein patches, zebra
stripes, face marks (star, stripe, blaze, snip), socks per leg, scales. Palettes and mark sizes come from the
library's `horse/coat.js` and `cow/coat.js` (credited). The hoof colour follows the sock (white sock = pale hoof,
as today).

## 6. Gaits per type

Each type gives its own `KEYS` table (same columns: `T, duty, off, hF, hH, knee, load, base, amp, W, spine, neck`)
plus `WX / HX` (withers / hips along the body), speeds for each gait button and which buttons exist.
Converted from the library's gait tables (`G(name, v, f, D, off, {liftF, liftH, flex...})` -> our columns:
`T = 1/f`, `duty = D`, `hF/hH = liftF/liftH`, `spine = flex`). Brain gait (long horse) keeps working because it
only reads the leg states.

## 7. The rider's horse-like body

Goal (user, rider-1.3 notes): the horse-like rider "more or less mirrors the main horse".
- **Step 1 (no refactor needed):** the rider gets the main horse's **type, coat and markings** - his head kit,
  ears, tail kind and coat painter are taken from the main type, so a Clydesdale gets a Clydesdale rider and a
  cow gets a cow rider. `equineUpper()` / `riderLower()` read the type's head kit and painters instead of their
  own copies. Option: a "Rider type" picker that defaults to "Same as horse" (fox riding a cow, etc.).
- **Step 2 (after the multi-horse refactor):** the horse-like rider *is* a second, scaled-down animal of the
  chosen type, walking on four legs with the real gait engine of that type. This plan only needs the refactor
  to take a `type` per animal.

### Mix and match: every rider and every part can be any type (user, 2026-12-03)
- **Rider:** any animal type, each with a body that matches that type (head, ears, tail, feet, coat painters)
  in two looks:
  - **Animal-like** - the type's own body, as close to the real animal as a rider can be (today's Horse-like).
  - **Human-like** - a more human look of the same type (today's Anthro): human proportions and hands, the
    type's head, ears, tail, coat and feet (hooves / paws / clawed feet), clothes on or off.
  - **Cartoon** (user, 2026-12-03) - a cartoon version of each animal rider, in the style of classic American
    cartoons: big wide eyes (large whites, big pupils, eyelids that squash), bigger head, softer rounder shapes,
    simpler bold coat colours, stretchier squash-and-stretch motion and bigger expressions (ears, brows, mouth).
    Our own original designs only - no look-alikes of existing cartoon characters. Same rig, so it still rides,
    posts the trot and gets off / on; the cloth agent's clothes fit it through the same body sizes.
  - **Stylized** (user, 2026-12-03) - feature-animation look: realistic fur, coat and lighting, but appealing
    exaggerated shapes and big expressive eyes; concept sheets from Nano Banana 2 (see "Concept art").
  So: horse rider, cow rider, fox rider, cheetah rider, lizard rider... each Animal-like, Human-like, Stylized or
  Cartoon.
  Cartoon parts needed: a cartoon eye kit (separate eyeballs with lids and pupils that can look around, not the
  realistic eye), a head-scale / limb-softness warp, and a flat "toon" coat material option. The realistic horse
  stays realistic; the cartoon rider on it is the joke.
- **Horse parts** get the same choice, each part on its own:
  - **Heads** (multi-headed horse: up to 6 per end) - each head picks a type and Animal-like / Human-like
    (a human-like head = the type's face with more human proportions).
  - **Long horse segments** - each section picks a type (a horse front, a cow middle, a fox back...).
  - **Pushmi-pullyu** - each end picks a type.
- How: a part is built from its type's part kit (head kit, front kit, back kit), warped to fit the joint it sits
  on (neck width, section girth, leg length), so different types meet without holes. Joins blend the two coats
  over a short band.
- Gaits for mixed bodies: each leg pair uses its own type's leg numbers (lift, knee bend, foot), the whole body
  keeps one rhythm (the front-most type's gait table, or Brain gait) so the legs stay in step.
- UI: a "Type" picker per part (rider, each head, each section, each pushmi-pullyu end), defaulting to "Same as
  horse", plus Animal-like / Human-like. Part pickers live with their feature (Long horse group, Heads group...).
- **Transitions change types** (user, 2026-12-11): the pushmi-pullyu transitions are reused to turn one type into
  another, part of this plan (horse breeds from Tier A count too, not only other animals):
  - **Ring, Smoke (Poof), Magic (Spread):** the whole animal into another type, or any one part (mix and match:
    a head, the back half, a section, the tail...).
  - **Pinch / Pop:** body parts only (no whole-animal change).
  - The result **keeps full locomotion** - walks, trots, gallops, turns and carries a rider like any animal of that
    mix (same gait rules as "Gaits for mixed bodies" above).
  - How it fits today's code: the transitions already swap "his part" for "the clone's part" at a cut (Ring plane,
    Magic's spreading cut, Pinch band). A type change is the same swap with the clone built from the new type's part
    kit instead of a copy of him. Ring's portal then shows the new type through the ring for free. Needs the
    multi-animal rewrite (M1-M3) and the first part kits (Tier A) first; not started.
  - **Keeps what he's doing** (user, 2026-12-12): a type change carries on the old animal's current pose or idle,
    seamlessly - lying stays lying, sitting stays sitting, same spot, fully down, no standing up in between (as the
    pushmi-pullyu transitions do in animations.html 1.8.40 / 1.8.41-Anim: the idle is kept through the transition and
    mapped to the new body's matching pose at the swap, e.g. Lie down 15 <-> 4, Sit 14 <-> 5). Build it into the
    rewrite's idle / pose state from the start, per animal, not as a patch afterwards:
    - every type lists its poses with a shared id (lie, sit, ...) so the swap can look up the new type's match;
    - any lean / tilt the two bodies don't share fades out before the swap and back in after, and the swap sits at
      the transition's most hidden moment (tightest squeeze, behind the ring / smoke);
    - the new part appears already in the pose (legs folded, trunk sunk) from the first frame drawn;
    - no direct match: first try a silent re-arrangement that gives the same picture (like the pushmi end flip,
      pmFlip, when it sat on its front end); only if there's none, that transition is unavailable from that pose
      (greyed / hidden with a hint), never a stand-up mid-way.
- **Clothes** (user, 2026-12-03): a separate clothes agent may add real cloth simulation, or faked cloth that
  moves like real cloth, for the human / Human-like riders. This plan doesn't own clothes; it only promises the
  cloth agent what it needs per type: body shape to fit clothes over (chest, waist, arm and leg sizes), where the
  tail comes out (a tail hole), hooves / paws instead of shoes, and a collider body (same shapes as the rider) so
  cloth doesn't sink into a fox's fur or a cow's belly.
- Needs the multi-horse rewrite to treat a part as "type + look + slot", not hard-coded horse pieces.

## 8. How it fits the other agents

- **Long horse:** `buildLongShapes()` must sculpt the front and back of the *current type* (pass the type into
  `define`). Gap defaults per type (a weasel's sections are short).
- **Wind / hair:** hair parts (mane, tail, feathering, brush tail, tufted tail, fleece) are hair *settings* on
  the same spring system; the wind agent owns the springs, this plan only asks for the parameters.
- **Horseback polish:** spine wave strength per type (paws and weasels bend much more).
- **Cart:** shaft width and height from the type's size; cart greyed out (Show hidden system) where it makes no
  sense.
- **Saddle anchor:** every type gives its saddle point and back width; the anchor stays the same named object.
- Shared hot spots touched: `defineAnatomy` signature, `coatColor`, `KEYS`, drawer (new Type controls).
  Called out in each commit message.

## 9. UI (drawer, Horse group)

- **Type**: Horse / Cow / Fox / ... (a list; big touch targets).
- **Breed / variant**: list for that type (Thoroughbred, Arabian...; Holstein, Highland...).
- **Individual**: seed number + dice button.
- **Rider type**: Same as horse / any other type (shown only with a horse-like rider).
- **On type change** (user, 2026-12-03: an in-game option for both): a "Keep rider and cart" switch and a "Keep
  long sections" switch. On = keep them where the new type allows (otherwise they go, greyed via Show hidden);
  off = reset to a plain animal.
- Switching type rebuilds with the background toast ("Sculpting a cow from math...") and keeps the old animal
  until the new one is ready. Built types are cached, like rider variants.

## 10. Phases

| Phase | What | Done when |
|---|---|---|
| T0 | Part of the multi-horse rewrite: `TYPES.horse` holds today's numbers; `defineAnatomy(type)`, coat painters, `KEYS` from the type. Looks identical | Golden renders unchanged; all horse-tests pass |
| T1 | Warps + individual seed + dice. Thoroughbred, Arabian, Shetland | Each breed stands, walks, gallops, rides, pulls the cart |
| T2 | Coat painters (all horse colours, pinto, appaloosa, zebra) + feathering / tufted tail / long ears. Clydesdale, Friesian, Quarter, Akhal-Teke, donkey, zebra | Golden render per breed |
| T3 | Rider mirrors the horse type (section 7 step 1) | Rider matches every Tier A breed |
| T4 | Tier B: cloven hoof, horns kit, cow / goat / sheep / pig / deer heads, their gaits | Cow walks, trots, carries the rider |
| T5 | Tier C: paws, bushy tail, fur, rotary gallop. Fox first, then dog / wolf / cat / cheetah (Sprint) / bear | Fox trots in a single line; cheetah sprints |
| T6 | Tier D: weasel / ferret (bounding), sea otter on land | Weasel bounds with body arch |
| T6b | Giraffe, camels (pace gait, humps), Pomeranian, cats, lion / lioness | |
| T7 | Tier E (incl. turtle, tortoise): sprawl IK, side wave, scales. Monitor lizard first, then croc, iguana, tortoise | Lizard walks with the S-bend |
| T7b | Tier F: long dragons on the long horse sections, four-legged dinosaurs; then the 2-legged plan (T. rex, raptors) | Long dragon waves along with legs in step |
| T10 | (last) Birds - after everything else; long bodies and multi-heads on birds need their own care | |
| T8 | After the multi-horse refactor: rider = second animal of any type (section 7 step 2) | |
| T9 | Cartoon look for riders (eye kit, toon coat, bigger expressions), then mix and match: per-part type + Animal-like / Human-like for rider, heads, long sections, pushmi-pullyu ends | A fox rider on a cow-middle long horse with a horse head and a cheetah head |

Performance: every type must hold the phone budget (current horse triangle count +-20 % at the same detail
setting); the performance dashboard shows it. Tests: one golden frame per type per gait (stand, walk, fastest),
plus the existing suites.

## 11. Answers (user, 2026-12-03)
1. The page always opens on today's bay horse.
2. Keep or reset rider / cart / long sections on a type change: an in-game option for both (section 9).
3. More animals (camel, giraffe, kangaroo...): this plan is the roadmap; open whether more animals come, or
   whether the horse instead goes into majidmanzarpour/threejs-procedural-animals. Keep the type data close to the
   library's species format (warps, variants, gait tables) so either way stays open.
4. Reptiles: scales vs walk first - too far out, decide later.
5. Added: cheetah (Tier C).
