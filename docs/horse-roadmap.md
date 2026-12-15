# Horse roadmap (horse-main.html, from the typescript.dev horse)

The main page was renamed from horse-turns.html to horse-main.html on 2026-12-03 (horse-turns.html now just
redirects to it). Older notes below were updated to the new name.

The main roadmap for this repo (2026-12-03: the old ROADMAP.md at the repo root was folded in here and removed).
This repo copy is the only one (the Mixmo project copy was removed 2026-12-04). Long horse details:
docs/long-horse-roadmap.md.

Goal: make the realistic horse playable, then bring its model into Mixmo while keeping its realistic look.

Design target (user, 2026-12-03): realistic, like Red Dead Redemption 2 / Unreal Engine 5 graphics - the horse's
look and motion (anatomy, muscle and coat shading, hair, weight, gaits) judged against those games. It is still a
single HTML page running in a phone browser, so the code may take any shortcut that gets the look there: baked or
faked lighting, screen-space tricks, painted detail, procedural animation instead of motion capture, lower detail
far away. What counts is how it looks and moves on screen, not how "properly" it is computed.

Live: https://liangforstudy.github.io/fireship-fable-5-2-horse-with-addons/horse-main.html (Version 1.7.12 as of
2026-12-05). What each version added: [horse-done.md](horse-done.md).

This file is the PLAN only (what's next). Done work: [horse-done.md](horse-done.md). Who does what, merge order:
[coordination.md](coordination.md). Agent rules: [AGENTS.md](../AGENTS.md).

## Current status
The status log (main page version, what's left in order, bug reports and their state) now lives in
[horse-status.md](horse-status.md) (moved 2026-12-12, user's ask). This file keeps the plans only.


## Multi-horse rewrite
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
- **Merge the duplicate pushmi-pullyu and long horse code (user, 2026-12-13).** The rewrite should leave one code
  path, not keep the old ones as toggles: the pushmi back half, long horse sections and extra heads become parts of
  one animal built the same way (one leg / skin / section system), so the page shrinks instead of growing. Main is
  ~800 KB at 1.8.25 and the planned cornfield, steampunk, seal to seed, more animals and melting would roughly double it.

- Ragdoll-ready (user, 2026-12-08: think of it during the rewrite so it isn't rewritten again): M1-M3 must follow
  "Ragdoll for every animal" > "What the rewrite must leave room for", under Roadmap (user's ideas).

### Characters and items (user, 2026-12-13) - plan, after M3 (main 2.0)
User's idea: everything that acts is a character, everything that's carried or worn is an item. Replaces the old
"rider as a second animal later" (T8) and "horse separation" as the base design.
- **Characters:** one list; each built like the horse (body, skeleton, legs, brain, state, type). The horse is one.
  The rider is another, with his own type (human, later any animal type) - not an add-on of the horse.
- **Links between characters:** riding = "rider sits on horse" (getting off breaks the link, he walks as himself);
  two-headed horse = the back half is a second horse character joined at the waist ("conjoined": the link decides who
  leads, steering and the shared skin; separating = removing the link -> two normal horses); long horse = each extra
  section is a character too, joined in a chain (user). The cheat (user: "duplicating these characters"): sections are
  copies sharing one sculpt (cached per type), each with only its own skeleton / state / legs and a cheap follow-the-one-
  ahead brain, LOD as today. Merges the duplicate pushmi-pullyu / long horse code (one link system instead of two).
- **Rider forms (user, 2026-12-13):** the rider is a smaller version of an animal that can wear clothes, in one of two
  rider forms - the old two body types: **Anthro** (upright, hands; rider.form 'anthro') and **Horse** (horse-look, walks
  on all fours on foot; 'equine', button "Horse-like"). Forms, not types: other animals can take either form too
  (a character = type + form). Replaces "rider = human".
- **Items:** saddle, apples, basket, flashlight, stool ... One object kind, one rule for where an item is: on the ground,
  held (a character's hand), worn (a slot on a character: the horse's back, belly ...), or inside (a container - the
  duffle bag stash is a container of apple items). The rider gives the saddle (hand -> horse's back slot) and takes it
  out again; feeding = an apple from his hand to the horse's mouth, used up; Snack = a chain of item moves (replay
  already keeps who holds what).
- **Tack sets (user, "the designs sound right"):** the saddle item is a set - saddle on the back + bridle and reins on
  the head, put on / taken off together. One per saddle type: English = snaffle bridle with noseband, one continuous
  flat rein; Western = headstall (usually no noseband), curb bit, split reins; Treeless = bitless bridle (sidepull),
  one continuous rope rein. The bridle comes off with the saddle (user, 2026-12-13): no tack set = bare head. (Checked 2026-12-13: that is already how it works - today's tack is saddle + bit rings + reins and all of it only shows with a rider; there is no bridle mesh yet, it comes with the three saddle types.)
- **Order:** each step first as a refactor that still matches golden, then the behaviour:
  1. Characters list (ANIMALS -> characters) + rider as a character (riding link). DONE as main 2.0.01 (2026-12-13).
  2. Items + slots: tack set first (2a DONE in Rewrite.html 2026-12-13, not merged), then apples / basket / Snack props
     (2c DONE in Rewrite.html 2026-12-13, not merged).
  3. Two-headed horse's back half as a conjoined horse character. (3a + 3b DONE in Rewrite.html 2026-12-13, not
     merged: the back half is a duplicate character (A.dup) holding its own body; duplicate-only functions take it.)
  4. Long horse sections as chained characters (shared sculpt copies). (4a DONE in Rewrite.html 2026-12-13, not
     merged: each section is marked a duplicate chained to the one ahead.)
  Duplicates (user, 2026-12-13): characters copied from the main horse, as many as needed - the pushmi back half
  (conjoined, A.dup), the long horse sections (chained), a whole herd later (corn seed: each kernel grows a horse).
  5. Then M4 "+ Add horse" = add another character.

### Saddle up / unsaddle (user, 2026-12-13) - plan, own fork `saddle-up.html`
Add rider becomes a whole scene instead of the rider popping into the saddle:
1. Depends on the rider's form (user, 2026-12-13): Anthro form - he walks in from off screen carrying the tack set (as
   first planned). Horse form - pressing Add rider, the camera and scene seamlessly show the small rider in his horse
   form (on all fours) - the current small horse-form rider needs a remodel so this reads as seamless (a convincing
   small horse) - and he whistles with his hoof. The horse-form rider then does the whole saddling himself with
   his hooves (user, 2026-12-13): lifting the saddle, the girth, the bridle buckles - same realistic order; he can stand up
   on his hind legs where he needs the height (Claude's note, not decided) - (see "Hoof whistle"); the main horse - bigger than
   him - trots into camera to him. Camera work + invisible swapping in the background make it work (e.g. the main horse
   is moved out of view first so he can arrive; the tack set is put by the rider / near side while the camera follows
   the horse). Then the rider, holding the tack set, is at the horse's near (left) side.
2. Saddles him in a realistic order (English; Western / treeless differences below):
   saddle + pad on a little forward over the withers, slid back into place (hair lies flat) -> tack set item becomes
   worn on the horse -> round the front to the off side: girth let down, pad checked -> back to the near side: girth
   buckled loosely, snugged a hole at a time -> bridle: reins over the neck, bit in, headstall over the ears,
   throatlatch and noseband buckled -> girth checked again, one more hole (the horse puffs his belly against it) ->
   stirrups run down -> mounts from the near side: the riding link is on.
   Western: cinch tied with the latigo, back cinch. Treeless: no slide into place, quick cinch, bitless bridle (no bit).
3. Remove rider plays it in reverse: first cut in saddle-up.html (see horse-done.md "Unsaddle scene"); still open: horse-form version, and he carries the saddle on his forearm / hip instead of hanging from one hand. Animation polish of both scenes: a later agent (user, 2026-12-13).
4. The horse watches the rider curiously while he gets on / off and while he's being saddled (user).
- Horse stands still meanwhile (no idles, no moving); camera frames both as the rider walks in.
- Skip (user, 2026-12-13): tapping Add / Remove rider again while the scene plays jumps to its end.
- Tack (user, 2026-12-13): today's simple tack (saddle, bit rings, reins) for now; the three real saddles with bridles later.
- Build order (saddle-up.html, Claude): 1 Remove rider in reverse (first cut done); 2 Add rider, Anthro form (first cut done; still open: the full order - off side girth, girth re-check, stirrups - and a better carry); 3 the horse watching
  curiously + skip (first cut done); 4 Add rider, horse form (remodel, whistle, trot in, hooves).
- Golden: changes what Add rider does - rider / duffle scenarios need the quick version or a re-record.
- When: after the item steps (needs the tack set item, 2a done). Open (user): the three saddle types (with real
  bridles) first, or a simple version with today's tack now, upgraded later?

#### Horse-form rider remodel (user, 2026-12-13) - plan, step 4 of Saddle up (saddle-up.html)
The Horse-like rider becomes a real small copy of the main horse (same anatomy, bones and gaits) wearing clothes,
instead of today's person-shaped sculpt on all fours. User's answers:
- Size 0.6x (M5 scale wrapper; ~0.77 m tall where the main horse is 1.28 m; gait checked in M5).
- Coat: the same as the main horse for now; his own colour later, when more animals come in.
- Clothes: riding jacket (barrel and chest, sleeves on the upper front legs), helmet (poll, between the ears),
  breeches (upper hind legs). Option: clothes only while riding (bare on the ground). Later (user): clothing animation,
  cloth sim, taking them off / putting them on / folding them.
- Riding: try in this order (Claude's reading of "B first, then a, then c"; fall back to the next if one doesn't work):
  (B) swap when mounted - the small horse on the ground, today's upright Horse-like rider once seated, swap hidden
  by the mount pose / camera; (A) the same small horse sits up astride the saddle, hind legs down both sides, front
  hooves on the reins, no swap; (C) stands on all fours on the big horse's back, circus-style.
Steps:
- R1 Build him - first cut done (horse-done.md "Horse-form rider R1"); open: build through the loading toast, hair density.
- R2 Clothes: skinned shells grown from his own body mesh in the jacket / breeches regions (they bend with him) +
  a helmet on the head bone; the Clothes button and the "only while riding" option.
- R3 On foot - first cut done (horse-done.md "Horse-form rider R3"); open: he can walk through the big horse (no
  collision oval yet), the dismount / mount still swap bodies with a pop (R5).
- R4 Upright poses - first cut done (horse-done.md "Horse-form rider R4"); open: the neck curls down onto the chest
  when up (head should come forward / up), forelegs only fold (posable forelegs come with the whistle / saddling).
- R5 Riding as in the order above (B first), with mount / dismount.
- R6 Retire the old Horse-like sculpt once R5 is approved.
- Order (user, 2026-12-13): R1, R3, R4, R5, then R2 (clothes come after riding), then R6.
- Cost: one more skinned horse while he's out (about one herd horse). Golden: Anthro scenarios unchanged.

### Hoof whistle (user, 2026-12-13) - idea, for an agent to try
Whistling with his own hoof: he stands on three legs, brings one front hoof up to his mouth and whistles (like a
person whistling with two fingers). User 2026-12-13: it's the small rider in his horse form who whistles - that is how
he calls the main horse in at the start of Saddle up (above). Notes (Claude): a horse's foreleg can't really reach his mouth, so he meets
it halfway - knee folded high, hoof turned in, head and neck bent down and round to it (the way horses scratch or nibble
a raised leg); the three standing legs take his weight (a tripod, like Rest a hoof / the idles' foot planting).
Open: the whistle sound; whether the main horse can do it too (as a trick / idle).

### Duplicates with a mind of their own (user, 2026-12-13) - plan
Duplicates must not just mirror the main horse because the code copies his pose (today: the pushmi back half copies
his head / neck / chest every frame, sections replay his legs). Each duplicate is its own character with its own brain:
its own idles, looks, ears, tail, timing and decisions, and it moves because it decides to, not because he moves.
- Links only constrain, they don't drive: conjoined (pushmi) - the two halves share the waist, so walking needs them to
  agree (the lead decides the direction, the other can drag its feet, look around, idle on its own); chained (long
  horse) - each section follows the path of the one ahead but keeps its own small life (ears / breathing / a hoof shift
  when stopped); free (a herd, the corn seed's horses) - fully on its own (v1.5 "Horse on its own").
- Both heads glance about on their own (user, 2026-12-13: "the front head also glances about as well") - done in C1.
- Later (user, 2026-12-13): duplicates can sit down and lie down like the regular horse (each on its own, when the link
  allows); maybe the long horse the same (sections sitting / lying in the chain).
- Comes with the one-duplicate-system merge (one "make a duplicate" + one link system) - changes motion, golden re-record.
- Phases (Claude, user said go 2026-12-13): A makeDuplicate(A, D, opt) pulled out of pmBuild (DONE in Rewrite.html, no
  motion change); B a free duplicate standing beside him (base for M4 / herds; DONE in Rewrite.html: Dev > Herd > + Add horse); C the pushmi back half gets its own
  mind (own head / neck / ears / idles instead of copying his) - re-record; D the long horse sections join the same
  link system (chained) - cheap version (user: yes): sections keep their body blocks; D1 DONE in Rewrite.html: each
  section shifts its weight off one hoof now and then on its own clock while he stands (secLife). Breathing per section
  waits for the bendy spine (One skin would ripple at the joins).
  Later polish (user, 2026-12-13 - the user will polish these): leg idles for the sections, so that looking back along
  him you can see which legs are "out of line": some splay / spread out, some do a stretch, some want to escape -
  tugging his front and back (pulling forward or back against the chain).
  Also (user, 2026-12-13): some sections scratch their body (a hoof reaching up to the belly / flank), and grooming
  animations for the normal horse and the two-headed horse too (the one-head horse already has a Groom idle; more
  grooming, and the two-headed horse grooming itself or each other, later).
- Future expansion: stats per character - e.g. mood, energy, hunger - and relationship values between characters
  (high or low depending on how one feels about another, duplicate or not), driving who looks at / follows / avoids /
  is jealous of whom (the duffle bag plan already has the jealous other head). Includes a "love triangle" idea (user)
  - not written down yet; to be described by the user.

### Leg morphing (user, 2026-12-13) - part of the rewrite, later
Front legs grow and morph into hind legs and back again (useful for tricks later). Notes (Claude): the two leg kinds
differ - front 6 bones (shoulder blade, humerus, radius, cannon, pastern, hoof), knee bends forward; hind 5 bones (femur,
tibia, cannon, pastern, hoof), the hock bends backward - so a morph needs one leg model that can blend: the bone
lengths and joint angles lerp, the sculpted leg shape blends between the two (both kinds already exist side by side in
the long horse's F / B sections), and the IK / gait slot switch over at the end. The pushmi-pullyu's "arms acting as
back legs" (sitting like a dog) is a first step in that direction.

### UI: a "Summon" category (user, 2026-12-13) - later
A new Summon section in the drawer, gathering the "bring someone in" buttons:
- **A friend** - summons the pushmi-pullyu (today's Pushmi-pullyu button).
- **Rider** - add / remove the rider: the Anthro one that walks on two legs (today's Add rider).
- **A horse** - the scene where the horse you are looking at is really the smaller horse-form rider, who whistles and the
  main horse trots in to be saddled and ridden ("Saddle up / unsaddle", horse form; saddle-up.html).
Glances (Characters, phase C1): the user will tweak them later.

### Steps (each one ends with the page looking and moving exactly the same unless it says otherwise)
- M0 Golden baseline: DONE, re-recorded 2026-12-13 from main 1.8.27 (first 2026-12-12 from 1.8.19; docs/horse-done.md) in
  tests/horse-tests/golden-rewrite/, `node golden-mh.js check ../../Rewrite.html` compares (README). If main gets more
  merges before M1 starts, re-record it from the newest main first (and add a scenario for anything new).
- M1 Wrap (pure refactor): move every "Body" and "Motion" global into `ANIMALS[0]`, pass `A` through the
  functions. No new features. Golden must match. This is the big step (touches most of the file).
- M2 Types T0: `TYPES.horse`, `defineAnatomy(type)`, coat painter, KEYS from the type. Golden must match.
- M3 Add-ons per animal: tack / rider / RF / feed, cart, long sections, X-ray move onto `A`. Golden must match. DONE 2026-12-13; M1-M3 merged into main as 2.0 (user). Next: Characters and items (above), then M4.
- M4 Second animal (DONE in Rewrite.html 2026-12-13 except the iPhone fps check - user): a "+ Add horse" button (debug / test for now) puts a second horse beside him. He stands and
  idles (no AI yet - that is v1.5 "Horse on its own"). "Control: Horse 1 / Horse 2" switch, like Steer (V).
  Each has its own gait, turns and tail. Check fps on the iPhone with two horses (perf dashboard).
- M5 Scale (DONE in Rewrite.html 2026-12-13, geometric; user 2026-12-13: size is only for the Saddle up cutscene for now - natural
  (Froude) timing for small horses, camera distance by size, finer hair below ~0.6: later, not now): `scale` per animal (0.5-1.2) with legs, IK, gait speeds and hair scaled together - what the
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
- Long horse leftovers for the rewrite (user, 2026-12-06; partial fixes are in main 1.8.4):
  - Standing ◀ ▶ turns (squeeze): spread the bend over the sections behind his front (the whole-body solver), instead
    of the 30 deg elbow cap (ELBOW) that stops the join squeezing into itself.
  - Crossing himself (stoop + jump clip): full skin clearance where his body goes over his own body (now: a wider,
    gentler hump, CROSS_PAD 0.8 / CROSS_LJ 1.4; his legs still reach down to his back on purpose).
  - 180 / Spook from a stand: rebuilt on the ◀ ▶ standing-turn (arrow key) system: ease in against a body, stop
    touching. Until then a 180 / Spook in a tight channel between two stretches of himself goes through his body in
    every option.
- Long horse whole-body solver (user, 2026-12-05: "good idea", the true fix for the gallop join steps): one solve
  for the whole long body each frame instead of stiff sections with their own heights. Every hoof in stance stays
  planted (with the foot planting above), each leg reaches it by IK, and ONE spine curve runs through all the shoulder
  and hip heights; the skin follows that spine, not the section blocks. Replaces the 1.7.12-Gait patch (gait-fix.html,
  updateLong: section height offsets eased along the line by SEC_STEP / SEC_STEP_MID, the rest slid into the leg
  roots, up to LEG_SLIDE 10 cm at the gallop - see docs/horse-done.md "Gallop join step fix"). The golden frames
  record the patch as the baseline. Goes with foot planting and the bendy spine, after M3 (sections on `A`).

### Working rules for the rewrite
- Fork: Rewrite.html (user, 2026-12-12), forked 2026-12-13 from main 1.8.28 (matches the 1.8.27 baseline), label "1.8.28-Rewrite".
- Open bugs on main (Shape view, Giddy-up hip drop, close-up rims, slow stop, replay screenshots) are carried into the rewrite and fixed after M3 (user started M1 without them, 2026-12-13).
- Merging the duplicate pushmi-pullyu / long horse code is not part of M1-M3 (it changes motion, golden must match): right after M3, with its own re-record.
- Post-M3 cleanup (user, 2026-12-13): duplicate CSS, starting with the crossing test bench styles (Rewrite.html ~lines 87-106: `#bScrub` and `#bTime` written twice - the second `#bTime` wins, 52 px not 58 - and `#benchHud` bottom set three times). Fold each into one rule with the values that win today, so nothing looks different; then sweep the rest of the drawer / Dev styles for the same. Not during M1-M3 (keep those pure refactors).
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


## GLB support (user, 2026-12-13): after the rewrite, not started
1. **Export to GLB:** save the current animal (each `A`) as a .glb - a still pose first, then gaits / idles as animation clips. Coat, skeleton and add-ons (saddle, rider, cart) included where possible.
2. **Import GLB props:** load a .glb (hat, cart, basket, scenery) and attach it to a bone or anchor (e.g. the saddle anchor) or drop it in the world.
3. **Import GLB characters:** a creature from a .glb (e.g. a sergal) joins as **his own character, separate from the horse** - his own rig and his own animations from the file, not driven by the horse's procedural system (no mapping onto the horse rig). Same idea as Mixmo. Lives in `ANIMALS` beside the horse (needs M4 "second animal"), so the joystick / camera can switch to him. He can ride the horse (user, 2026-12-13): seated on the saddle anchor like today's rider, needs a sit / riding pose (from his file's clips if it has one, else a posed fallback) and a get on / get off; ties in with "rider as a second animal" after the rewrite. Moves with the joystick when he's the player animal (user, 2026-12-13; his file's clips played by speed: idle / walk / run). Bumping into the horse (user): a box hitbox or a skin hitbox (follows his mesh), picked with a switch in the app (user, 2026-12-13).
- Open questions: which order (export first?), whether imports are saved between visits, file picker types on iOS (see the ios-file-picker-types skill).

## Next (user's order, 2026-11-28)
- Polish the long horse look: mostly done (P0, P1, Flank tuck; continuous skin waiting in horse-skin.html). Still
  open: a harness on the last front pair when the cart is hitched to it.
- Rider's tail end following the horse's hips: probably fixed by the rider-1.3 tail (merged in 1.3; it lies along the
  horse's topline to his tail head) - check in hard bends before closing.
- Bare hooves on the anthro legs are bulb-shaped and clip the stirrups: after the rewrite, with the saddle types
  (docs/rider-saddle-types.md).

## v1.3 onwards: horseback polish (planned 2026-12-03, status updated 2026-12-03 09:30)
Owner: horseback polish. Working file: long-horse-test.html (1.4-Long). P0 and P1 are in horse-main.html 1.4.
Long horse details, words (segment / unit / coupling / belly / barrel / flank), separation and X-ray plans:
docs/long-horse-roadmap.md.

Scope rule (user, 2026-12-03): "back polish" = the horse's back and body, including the long horse's back.
Do NOT touch the saddle or anything on top of it for now (saddle, pad, flaps, girth, stirrups, reins, basket,
rider). They keep riding the saddle anchor as they do today.

What changed since the P0-P3 plan: Brain gait (1.2.2-Long) gives every leg pair its own timing (each pair follows
the one in front; a back pair keeps time with the front pair ahead). From now on, motion added to the body (wave,
nod, breathing, sounds) should follow each pair's Brain timing, so every unit moves like its own horse, instead of
one fixed ripple.


P0 and P1 are done - see horse-done.md.

### P2 - More life in the gaits: PLANNED (plan 2026-12-05, not started, waiting for the user's answers)
Scope (unchanged): walk four-beat head nod and hip roll, trot hip drop on the stance side, breathing (ribcage swell,
deeper after galloping, nostril flare), sweat sheen after a long gallop, gait transitions with a couple of in-between
strides. On a long horse these follow each unit's Brain timing. New (user, 2026-12-05): breathing paired with a
synthesized sound engine built into the page.

#### What's there today (horse-main.html 1.7.12)
- Breathing: one line in `poseSecondary`, `B.ribs.scale` on a sine of `state.time` whose rate and depth follow
  `state.wind` (speed, damped over ~0.3 s). So he breathes faster the moment he speeds up and calms down the moment he
  stops, with no memory of effort, no link to the stride, no nostrils, no sound.
- Nod: `poseSecondary`, a pure sine of `state.phase` (2 per stride under 2.6 m/s, 1 per stride above), plus the gallop
  neck pump (`WAVE.chest`). Not tied to which hoof is actually down, so it drifts during transitions.
- Transitions: 1.7.3-Gait made the legs re-time at touchdown (each leg keeps its own offset), so nothing sticks or
  sinks, but the body itself just blends speed; there's no strike-off or change-over stride you can see.
- Sound: a small Web Audio engine already exists (`initAudio`, `master`, a shared 1 s noise buffer, `hoofSound`,
  `skidSound`, `whinny`, `crunch`, the cart rumble), all synthesized, no asset files, behind the Sound button. It
  starts on the first tap (iOS rule). Every sound is fire-and-forget straight into `master`.

#### Can breathing come from a synthesized audio engine? Yes, but the clock must live in the animation
Recommendation: build the breath sound as a synth in the existing engine, but don't let the audio drive the body.
One breath clock in the simulation drives both the body and the sound; the sound listens to it.
Why not audio-driven:
- The audio clock (`actx.currentTime`) only exists after the first tap, stops when Sound is off or the tab is in the
  background, and doesn't exist in the headless tests. If it drove the ribs, he'd stop breathing with the sound off.
- The M0 golden baseline and every Playwright test step frames at a fixed dt. A sim clock is deterministic; an
  audio clock isn't.
- At the canter and gallop a real horse breathes exactly once per stride (locomotor-respiratory coupling: the gut
  swings like a piston against the diaphragm, so he breathes out as the leading foreleg lands and in during the
  flight). The stride clock is `state.phase`, which lives in the sim, so the breath has to be locked to it there.
- Multi-horse: each animal gets its own breath clock (`A.breath`); the sound engine stays one shared thing.

How they stay in sync:
- `BREATH` (later `A.breath`): `phase` 0..1 (0 = start of breathing in, ~0.45 = start of breathing out), `rate`,
  `depth`, `effort`, `coupled` 0..1.
- Free-running (stand, walk, trot): rate and depth come from `effort`. Rest ~12 breaths a minute, deep and slow;
  just after a hard gallop ~70 a minute, big flank heaves, nostrils wide.
- Coupled (canter, gallop): the breath phase is pulled onto the stride (`coupled` eases 0 -> 1 over ~2 strides when
  he canters, back over ~2 breaths when he slows). The pull is a soft phase correction on the rate, never a jump,
  so nothing pops.
- Sound: when the breath clock crosses the start of an in-breath or an out-breath, the engine schedules that sound
  at `actx.currentTime + a few ms`, length = the clock's predicted time to the next turn, loudness = depth. The body
  and the sound read the same phase, so they can't drift apart; at worst the sound is one audio buffer late
  (~10-40 ms on an iPhone, under what the eye notices). `actx.outputLatency` can pull it earlier if needed.

Effort (what makes breathing "deeper after galloping"):
- `effort` 0..1 rises with work (speed, accelerating, rearing, the skid, pulling the cart, a rider) and falls slowly
  at rest. Recovery is game-time, not real: real horses take several minutes; suggested ~30-40 s from a long
  gallop to calm, so you see it happen (open question 3).
- The same `effort` feeds: breath rate / depth / loudness, nostril flare, a slightly lower head and wider stance
  standing after work, the occasional "blowing out" snort as he recovers, and later the sweat sheen (coat shader
  uniform, builds after ~20 s of hard work, fades over a minute or two; darker coat where the tack and neck rub).

Body side of a breath (weight, not float):
- Today the whole ribcage bone scales. Real breathing shows mostly at the flank and the belly behind the ribs, with
  only a small rise of the barrel. Plan: a small flank / belly bulge (ribs bone scale plus a little `loin` bone
  move), nostril flare (nostril shape already tagged `nostril` in the coat painter: scale a small head-local bump),
  and at high effort a short head bob on the out-breath when standing. The sound and the flank move together; the
  out-breath is the quick, heavy half.
- Coupled breathing at the gallop doesn't need extra motion: the gallop wave and neck pump already do it; the
  breath just rides on them, with the nostrils opening each stride.

Synth design (all Web Audio, no files, reuses `noiseBuf`):
- Horses breathe only through the nose, so a breath is airflow noise through two filters (a nasal band ~400-900 Hz
  and a soft high band for the rush), with a gentle in-breath and a louder, lower out-breath. Depth sets loudness
  and brightness; effort adds a rough edge.
- High blowing (canter / gallop, out-breath only): the false nostril flutters, so the out-breath gets a fast
  amplitude wobble (~40-60 Hz) - the classic gallop "brrr-huh" on every stride.
- Snort / blow out (standing, recovering, after a Spook): one sharp out-breath with a strong flutter. The whinny
  stays as it is.
- Cost: a breath is ~5 audio nodes for under a second; even at the gallop (~2.3 breaths a second) that's well
  under what the hooves already make. Volume and a "Breath sounds" switch: open question 1.

Overlap with P3 sounds (hoof sounds per gait beat, dust, camera):
- The full engine spec lives in one place: P3's "Sound engine (shared by P2 and P3)" below (agreed with the P3
  planner, 2026-12-05). The summary here is kept short; if they differ, that subsection wins.
- P2 should first turn today's loose sound functions into a small shared sound engine, so P3 builds on it instead
  of next to it: `SOUND.play(kind, { animal, part, time, vol })`, a few buses under `master` (hooves, body /
  breath, voice, world) so each can be mixed and muted, a cap on voices playing at once (P3 needs it for long horse
  hooves: "a cap on how many play at once for the phone"), and a quiet duck of the breath bus under loud hoof hits.
- Split: P2 owns the engine, buses, breath, snort and the effort value. P3 owns hoof sounds per gait beat (they can
  read `effort` to sound heavier when he's tired), dust and the camera. The current `hoofSound` stays as it is
  until P3.

Head nods, hip roll and hip drop (driven by the legs, not by a sine):
- Walk: the head nods twice per stride, dropping as each foreleg takes weight. Drive it from the two front legs'
  real stance (`L.stance`, `L.u`) instead of `state.phase`, so it stays right through transitions, stops and
  turns. Hips roll a little toward the hind leg in stance (pelvis z on `B.hips`).
- Trot: the head stays almost still (a sound horse's head barely nods at the trot; a clear nod reads as lame), so
  the trot nod goes down to a small, even one per diagonal. Each hip drops a little on its stance side.
- Canter: one big nod per stride, head and neck rising as the leading foreleg lands, lowering at the hind push.
- Gallop: keep the neck pump; add the breath on top.
- Long horse: each unit's hip roll and drop follow its own Brain-timed legs (the pairs already know when they're
  down); nods stay on his own head and neck.

Gait transitions with in-between strides:
- Upward: walk -> trot a couple of quicker, shorter steps, then the diagonal; trot -> canter a strike-off (weight
  back, forehand lifts, outside hind starts, head up); canter -> gallop the stride just lengthens.
- Downward: gallop -> canter a slower, rounder stride; canter -> trot one broken stride (head down, a jolt through
  the back); trot -> walk one short shuffle.
- How: a transition controller that waits for the right footfall before switching, then plays 1-2 strides of
  in-between keys (`KEYS` style) and hands over. Speed still blends; only the leg pattern and body / head events
  are timed.
- This is the gait engine itself, which agent 3 owns and is changing now (gait-fix.html), and it overlaps Brain's
  ease-in per pair (agents 1 and 3). So transitions come last in P2, after agent 3's work is merged, built with the
  Brain ease-in (roadmap rule). Tests: trans1.js must stay green; a new trans2.js checks the strike-off waits for
  the right hoof and that nothing sinks or slides.

#### Where P2 lands relative to the multi-horse rewrite
- Not before M0: anything added now would go into the golden baseline and then be renamed by hand in M1, and the
  merge queue (gait-fix -> long horse path) is already full.
- Build after M3 is merged, on the per-animal shape: `A.breath`, `A.effort`, nods and hip roll in the per-animal
  pose functions. It's the first natural user of "sound engine shared, not per animal", and it gets M5 scale for
  free (a smaller animal breathes faster and higher).
- One part can go now without touching anything frozen: a small standalone sound lab page (`breath-lab.html`, no
  horse, just the synth with sliders: effort, gait, rate, flutter, volume, a play button), so the user can tune
  how the breath, blowing and snort sound by ear on the iPhone while the rewrite runs. When P2 starts, the tuned
  synth code is pasted into the fork. Only with the user's OK (open question 5).
- Fork: `gait-life.html` from main after M3, label e.g. `<version>-Life`, horseback polish role.

#### Build order (after M3 unless the user says otherwise)
SOUND SKIPPED FOR NOW (user, 2026-12-06): no sound engine, breath synth or snorts in P2 for now. The breath clock is
still built so a sound can hook onto it later; the shared engine spec stays under P3 for when sound comes back.
Breath lab artifact kept for later. Open questions 1 and 4 (sound only) are parked.
1. Breath clock + effort + body side (flank, nostrils), silent; test: rate and depth after a gallop, recovery
   time, 1:1 lock at canter / gallop, no phase jumps (breath1.js).
2. Nods, hip roll, trot hip drop from the legs; long horse per unit.
3. Sweat sheen from effort.
4. (parked) Shared sound engine + breath synth, blowing, snort.
5. Transitions with in-between strides (after agent 3's merge, with Brain's ease-in).

#### Open questions for the user
1. Breath sounds: always on with Sound, or their own switch / volume slider? (Suggest: on with Sound, plus a
   "Breath" volume slider in the Sound section.)
2. Long horse: he has one nose, so suggest one breath sound from the head, with the flank swell rippling back
   through the units along the Brain timing. Or should every unit breathe on its own (stylized, more chaotic)?
3. Recovery after a gallop: game-quick (~30-40 s, suggested) or closer to real (a few minutes)?
4. Character sounds: snorts and blowing out while recovering, a snort after a Spook. Want them? How often?
5. ANSWERED (user, 2026-12-05): yes, as a Claude artifact ("Horse breath lab", sound only, built 2026-12-05; its
   tuned settings become the page defaults). The rest after M3.
6. ANSWERED (user, 2026-12-05): keep it subtle.

References: locomotor-respiratory coupling in horses
(https://madbarn.com/research/the-mechanical-coupling-of-lung-ventilation-to-locomotion-in-the-horse,
https://madbarn.com/research/the-effects-of-locomotor-respiratory-coupling-on-the-pattern-of-breathing-in-horses),
https://en.wikipedia.org/wiki/Respiratory_system_of_the_horse, https://thehorse.com/149688/understanding-your-horses-engine-during-exercise/.

### P3 - Feedback and feel (dust, sounds, camera): PLANNED 2026-12-05, not started, waiting for the user's answers
Plan by the P3 planning agent (2026-12-05). Nothing is built yet. Design bar (user, 2026-12-05): stylized "what if"
world, believable weight, never floaty or popping. The original list, kept: hoof dust and grass flicks at canter /
gallop; hoof sounds on each gait's beat; camera gently follows the wave at the gallop and shakes a little on the
skid; ears forward when galloping straight; on a long horse, sounds and dust come from every leg pair with its own
Brain timing, capped for the phone.

What I understood (please correct before anything is built):
- P3 is "feel": the player should hear and see each hoof hit the ground with weight, and the camera should feel the
  impacts a little, without turning the horse into a particle show or making anyone seasick.
- It changes no gait, pose or timing. It only listens to what the legs already do (touchdown, lift-off, skid, rear
  landing) and adds sound, particles and a small camera offset on top. The one exception is the ears.

#### Where it lands: after the multi-horse rewrite (after the M3 merge)
- The roadmap already lists P3 as "waits for the rewrite", and the forks are frozen during M1-M3.
- Sounds and dust hang off footfalls. Today only his own 4 legs have real footfalls (`updateLegStates`, `L.sw >= 1`);
  section pairs replay recorded legs and have none. After M3 the sections get real foot planting on `A.legs`, so
  every pair gets a footfall for free. Building P3 before that means faking section footfalls once, then redoing them.
- Dust and camera shake change the renders, so they must not run while the M0 golden baseline / golden-mh.js record
  or compare frames (a `FX.golden` switch turns them off; sound doesn't affect renders).
- Proposed: fork `feel.html` from main right after the M3 merge, label e.g. `1.8-Feel`, and rebase it after the M5
  merge. Every new call takes the animal (`footfall(A, leg, ...)`), so M4's second horse and M5's scaled horses just
  work (a 0.6x horse gets lighter, higher hooves and smaller puffs from `A.scale`).

#### Sound engine (shared by P2 and P3) - one engine, not two
The single spec for the engine; P2's "Overlap with P3 sounds" paragraph points here. There is already a synthesized
Web Audio engine in horse-main.html (block "sound", ~line 3914): `actx`, `master` (gain 0.55), a 1 s white-noise
buffer, `hoofSound(vol)`, `skidSound`, `whinny`, `crunch`, the cart rumble, the Sound pill, `initAudio()` on first
tap. No sound files; keep it that way. Split (agreed with P2): P2 builds the engine first (its build step 1, after
M3) and owns it, the buses, breath, snort and `A.effort`; P3 plugs hoof sounds, scuffs and gallop wind into it.
Whichever is actually built first builds the engine. `hoofSound` stays as it is until P3.
- Buses: `master` -> limiter (`DynamicsCompressor`, stops clipping when many hooves land together) -> speakers.
  Under it four gains: `hooves` (footfalls, skid, scuffs), `body` (breath, snort), `voice` (whinny, chewing),
  `world` (cart, gallop wind, later surfaces). The `body` bus ducks a little under loud hoof hits. One Volume
  slider plus per-bus sliders in a drawer Sound section (greyed while Sound is off, via `AVAIL`).
- `SOUND.play(kind, { animal, part, time, vol, len, prio })`: a one-shot voice scheduled at `time` (default
  `actx.currentTime` + a few ms, minus `actx.outputLatency` where the browser gives it). The animation is the
  clock: a footfall or a breath turn calls `play`; audio never drives motion. `animal` = `A`, `part` = which source
  on it (`hoofFL`, `pair3.hoofR`, `nose` ...).
- `SOUND.loop(kind, { animal })` only for truly continuous sounds (cart rumble, gallop wind): gain / filter set each
  frame with `setTargetAtTime`, no clicks. Breath does not use loops (P2: scheduled one-shots).
- Position: a cheap pan + distance gain from the camera per voice (StereoPanner + gain, not HRTF), so the far end of
  a long horse is quieter and to the side.
- Voice cap with priority: about 12 hoof voices and a few body / voice voices at once. Hooves outrank breath, so on a
  phone breath drops first. Footfalls that land within ~20 ms of each other merge into one fuller hit (louder by
  about the square root of the count, slightly lower pitch), then the quietest / farthest are dropped. Long horse
  breath: one nose source by default (P2's suggestion; P2 asks the user).
- Nodes are made per hit and disconnected when they end (as today); a counter makes leaks testable.

#### Hoof sounds on the beat
- Today: one generic thud on each of his own touchdowns, louder with speed. Already on the beat; sections are silent.
- Each hit is layered: a low body thump (weight; bigger with the hoof's downward speed at touchdown and with gait),
  a short turf thud (grass dampens the "clop" - a duller hit than on a road), and a light grass / grit tick. Small
  random pitch and filter per hoof so no two hits sound the same; fronts slightly heavier than hinds; heavier and
  more dragged when he's tired (reads P2's `A.effort`).
- The rhythm then comes out by itself: walk 4 even soft beats; trot 2 beats (the diagonal pair lands together and
  merges into one fuller hit); canter 3 beats and a silent moment; gallop 4 quick beats, heaviest, and a silence
  in the suspension. A test checks those counts per stride.
- Also: a short scuff when a hoof slides (squaring up after a stop, the skid), a heavier double hit on the rear
  landing (exists), and quiet airflow at the gallop (world bus, off when standing).
- Surface hook: hits read a `SURF` recipe (grass today), so a road or sand patch later is a new recipe, not new code.

#### Dust and grass flicks
- The ground is grass, so the main effect is turf: small dark clods and bits of grass kicked back as the hoof pushes
  off at canter and gallop, plus a faint low dust haze that hangs a moment. The skid throws a spray of turf and a
  bigger puff. Walk and trot: almost nothing (a rare blade at the trot).
- Weight: clods fly on a real 9.8 m/s2 arc, bounce once and lie still a moment before fading; dust rises a little,
  spreads, drifts with the breeze (`state.wind`) and settles. Nothing floats up and away.
- Built from fixed pools, no allocation per frame: one InstancedMesh of clods (~256) and one instanced soft-quad
  dust mesh (~128, faded where it meets the ground so no hard edges), lit to match the sun.
- Long horse: every pair emits at its own lift-off, with a spawn budget per frame; far pairs make dust only, very far
  or off-screen pairs make nothing. Auto quality gets a new first step: halve the particle budget before thinning
  grass.
- Drawer: an "Effects" section with a Dust toggle (and, if wanted, hoofprints - see questions).

#### Camera
- Today the camera (OrbitControls) follows `horse.position` on the ground, eased; it never bobs or shakes.
- Shake ("trauma" model): an event adds trauma (skid ~0.5, rear landing ~0.4, gallop footfall ~0.03 if wanted);
  the shake is trauma squared, made of a few smooth noise waves (not random jitter), a few cm and under 1 degree,
  decaying in ~0.4 s. It is added after `controls.update()` and `camClose()` and taken off again before the next
  update, so it never drifts the orbit or fights Keep out.
- Gait follow (optional, off by default as the roadmap says): the camera target takes a small, low-passed share of
  the withers' rise and fall at the canter / gallop (~25 %), so you feel the wave without the view bouncing. On a
  long horse it follows his own front only.
- A "Camera shake" toggle and a "Follow gait" toggle in the Camera section. The phone's Reduce Motion setting
  (`prefers-reduced-motion`) starts both off.
- Hot spots: main loop (camera block), drawer UI, keydown (if keys are added). Named in each commit.

#### Ears forward when galloping straight
- Today his ears pin back with speed (`sstep(4.5, 10, v)` in `poseSecondary`). Proposed: at a straight canter /
  gallop (little turning or bend) they prick forward toward where he's going; they still go back when annoyed, on
  the skid, Spook and sharp turns. The ears sit in the same block as P2's head nods, so whoever builds second
  rebases onto the first.

#### Build order (each step pushed live in feel.html so the user can try it)
1. `footfall(A, leg, info)` event (the sound engine itself comes from P2's step 1; P3 builds it only if it goes first).
2. New hoof sounds on his own legs, per gait. 3. Sections' footfalls + merge + cap. 4. Dust and flicks on his own
legs. 5. Long horse budget + auto quality step. 6. Skid / rear-landing shake. 7. Follow gait. 8. Ears.

#### Tests (new, in tests/horse-tests/)
- snd1.js: counts footfall events and merged hits per stride for each gait (walk 4, trot 2, canter 3, gallop 4),
  checks the voice cap with 200 sections and that live audio nodes go back to zero after he stops.
- dust1.js: pools never overflow, every particle ends at or above the ground, no NaN, nothing left after ~3 s still.
- cam1.js: shake decays to zero, the camera and orbit target end exactly where they would without shake, and
  Keep out still holds during a skid.
- golden-mh.js and showhidden1.js must still pass with FX off / the new toggles.

#### Open questions for the user
1. Timing: after the M3 merge (recommended, above), or would you like the sound engine layer and the skid shake
   earlier, in a fork before the freeze?
2. Owner: P2 and P3 are both "horseback polish". Same agent for both (simplest for the shared sound engine and the
   ears / nods block), or two?
3. Hoof sound style: realistic dull thuds on turf, or a crisper, more "game feel" clop that reads better on a
   phone speaker?
4. Ground: grass only (turf clods + light haze), or do you also want dusty dirt patches / a track where dust shows
   more? Hoofprints in the grass that fade?
5. Camera shake on by default (small), or off until you turn it on? Follow gait off by default?
6. Ears: OK to replace "pin back at speed" with "forward when galloping straight"?
7. iPhone silent switch: today Safari mutes the page when the phone is on silent. Keep that, or let it play anyway
   (Safari's audio session "playback" setting)?
8. Long horse: about 12 hooves audible at once, the nearest units only - enough, or should a 200-section stampede
   sound bigger (a crowd-like rumble bed under the nearest hits)?

### P4 - Saddle and above: ON HOLD
- Saddle/pad following the back wave, girth snug while breathing, rein slack, swinging empty stirrups, rider
  reactions to the wave. Not until the user lifts the hold.

### New long horse items (see docs/long-horse-roadmap.md)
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


Status of the first pass (rider.html): see horse-done.md.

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

### Pushmi-pullyu (fork `pushmi-pullyu.html`, user 2026-12-09)
User's call (2026-12-09): start it now as its own fork instead of waiting for the rewrite. Conjoined first,
separation later (after the multi-horse rewrite).

**The rule (user):** there are always two distinct halves. Every leg pair in the front half faces the front head,
every pair in the back half faces the back head. That one rule covers the short pushmi-pullyu (1 + 1 pairs) and the
long one (any N + M pairs). **Halves can be uneven** (e.g. 3 + 1); the split doesn't have to be in the middle.
Each end picks a type later (docs/horse-types-plan.md, T9).

**Answers (user, 2026-12-09):**
- Uneven halves: yes.
- Steering: two modes. Default **Direction of travel** (going forward = front head leads, going back = back head
  leads). Second mode **One head steers** (the player picks the head, the other half follows).
- Giddy up!: the leading half rears, the other half crouches as the load (the existing crouch rule: nearest pairs,
  sloping, slider, default 9 deg).
- Separation (later, after the rewrite): the split point is the cut line; each half becomes its own horse.

**How it fits today's code:** the long horse already puts body sections behind his front and moves his own
hindquarters to the end of the path (`LONG`, `updateLong`, `pathAt`). The pushmi-pullyu swaps those hindquarters
for a second front (head, neck, withers, forelegs) turned round, and the pairs behind the split face backwards.
The trailing half walks backwards (reverse stride, hooves still pointing its own way). When the back head leads,
the path flips: the back end writes the path and the front follows it, reusing the untangle reverse (`startBack`;
agent 1 built it so the pushmi-pullyu can reuse it). At the waist the halves meet back to back with no hips there.

**Phases (each pushed live in the fork so the user can try it):**
1. **P1 - Second front, standing and walking forward.** P1a (short 1 + 1) DONE 2026-12-09, see horse-done.md.
   Still open, **P1b - long pushmi-pullyu** - **Claude has this role (user, 2026-12-09 11:48)**, in pushmi-pullyu.html. Steps 2a + 2b DONE (horse-done.md: back head at the end of the line,
   back-half pairs facing it). Leftovers fixed (horse-done.md); still: a faint crease where the back head meets the
   last section, mirrored legs' muscle bulge on the One skin. Legs still pop in / out when a section snaps: smooth
   growth comes with the long horse's "legs grow out of the belly" (after the rewrite unless the user pulls it forward). **Cart: SHELVED (user, 2026-12-09)** - open questions
   for later: where it sits when hitched at the waist (beside him like a side-car, under his belly between the halves'
   legs, dragged sideways on a rope, or riding on his back), what it does when the lead switches (P2), whether the
   on / off button stays default off. Until then the cart stays unavailable with the pushmi-pullyu on.
   Growing / shrinking: the **Squeeze / stretch jog** in the Pushmi-pullyu drawer section (user, 2026-12-09 - not a drag
   in the view, which clashed with tapping him for Giddy up!). Held off the middle it squeezes / stretches at a speed
   set by how far; let go and it springs back to the middle. Today it moves the waist (-0.42 .. +0.06). With P1b:
   past the stretch end a whole leg pair snaps on (and off when squeezing back); smooth leg growth comes later with
   the long horse. Past the squeeze end: P6 (legs into the body, down to a seed). Until P1b: body sections and the
   cart are unavailable with the pushmi-pullyu on (and it is unavailable with them).
2. **P2 - Lead switch:** DONE 2026-12-09 (horse-done.md). 180 flips the lead (user's pick); rider rides backwards.
   Camera on a 180 (user, 2026-12-10): DONE in pushmi-pullyu.html 1.8.17-Pushmi (horse-done.md) - stays (short), flies
   (1-11 sections), cuts (12+). Not merged.
   Open: reins cross the body when the rider's end trails; smoother hand-over at speed (now a restart from a stand).
3. **P3 - One head steers + gaits.** The second steering mode and a picker for it; full gaits for both leads;
   180 / Spook / Cornered with either head leading.
4. **P4 - Giddy up!** DONE 2026-12-09 (horse-done.md). P3 (One head steers) moved to later (user).
   Legs criss-crossing when squeezed: DONE the user's way (back pair goes round the outside, horse-done.md).
4b. **Backing steps** (user, 2026-12-09, fork pushmi-backing.html): the back half's feet looked off going backwards (it
   played the front legs' forward step backwards: big knee fold dragging low). First pass: low, fairly straight-legged
   sweep with the bend in the fetlock, toe down first, roll back over the heel to push off, diagonal pairs at walk and
   trot; Backing steps toggle to compare. Short steps switch done (own clock). Open: canter / gallop - even a quick
   scramble can't keep up (it skids 7-17 m/s). Options put to the user (not picked yet): (a) Canter / Gallop greyed
   with the pushmi-pullyu on, top speed a trot (Claude's pick, most realistic; later maybe an "Unleash" joke toggle that
   lets him gallop and get towed); (b) keep Canter as a ~4 m/s scramble, drop Gallop; (c) keep all, braced scramble
   that skids (what is live now). Then merge pushmi-backing.html into pushmi-pullyu.html when the user approves.
5. **P5 - The joke button.** First pass in pushmi-backing.html (2026-12-09): four legs only; with six+ legs greyed (user: "he is definitely on a side"). "Let the rider decide!": the rider switches heads every frame so the lead flickers
   like z-fighting (user's earlier idea).
   **Ends rules (user, 2026-12-10, pushmi-pullyu.html 1.8.24-Pushmi):** the leading end is always his own body (`B.*`;
   pmFlip moves him to the other end and the clone takes his old one). The rider faces the leading end, except for the
   lead changes listed in `PM_RIDE_BACK` (user: "180 is one of the few exceptions where he can ride backwards", and the
   list must be easy to add to) - there he keeps his end and rides backwards. Exceptions so far: 180. pmFlip(why) takes
   the reason; a new exception = one entry in PM_RIDE_BACK (1.8.25-Pushmi). When Let the rider decide! stops, the end he
   is on becomes the lead (pmDecideStop -> pmFlip). One shared helper answers "which end": `pmEnd('lead' | 'back' |
   'rider')` - anything tied to an end must ask it, not use `B.*` / `PM.bones.*` directly.
   Tracking list - things tied to an end (check each against pmEnd):
   - [x] Saddle / rider: pmTack via pmEnd('rider').
   - [x] Reins and bit rings: on the rider's head, redrawn after pmUpdate (1.8.23; also fixed reins left on his own head after a 180).
   - [x] Apple feeding (1.8.27-Pushmi, user 2026-12-10): the rider feeds the head he faces. FEED.mouth on pmEnd('rider').head; riding backwards the back head turns round, chews and bends its neck (pmFeedBack, after the clone copies his pose: feedHeadIK on PM.bones), while his head only glances round, curious, to the other side. Riding forwards (1.8.28) the same the other way: his head eats, the back head only glances round (it used to copy his whole eating turn); every neck IK runs after the clone's copy. No feeding while Let the rider decide! flickers (a press waits until he stops).
   - [x] Shrink / grow "Legs up first: back / front": front = his body = the lead (user: the original body is always the leading end).
   - [ ] Player camera (open, discuss with the user): orbits his root (horse.position); short pushmi after a 180 it stays on the end it was on (PMC.back -> the clone's root, = the rider's end, since 180 keeps him there); with sections it flies / cuts to the new lead (away from the rider, who stays on the back end); rider on foot: the rider.
   - [ ] Anything new tied to an end: add it here and route it through pmEnd.
6. **P6 - Shrinking him down to a seed (user, 2026-12-09).** Step 1 DONE in pushmi-backing.html: squeeze goes on past the old closest point (waist 0.06 -> 0.25, cut stays behind the elbows); PM.shrink is the one 0..1 value for all of P6 (step 1 = 0-0.2). Ridge over the withers at the join smoothed (coat shader eases the trunk outline to a flat slope over the last 20 cm before the cut, PM_SMOOTH; short pushmi only). Front hooves tuck in between the back pair when squeezed (PM_NARROW). Step 2 FIRST PASS (2026-12-09): past the waist limit the knob keeps going (PM.K, PM.Q, shrink 0.2-0.4): one end's legs scale up into the body below the shoulder joint with the body level (user: he can still run on 2 legs), then the other end's while he sinks (hooves stay down) until he lies on the ground. "Legs up first: back / front" toggle (user). First pair goes up over shrink 0.2-0.3, last pair 0.31-0.4 (no overlap); meanwhile the standing pair walks in under his middle like the two-legged horse meme (PM_MEME 1 = hooves right under the waist so the halves mirror from the side, the whole standing leg slides to the waist and his body glides over the planted hooves until the waist is above them (PM.dx, user: felt unbalanced), so the legs come straight down from the middle of the belly, user's mockup; its shoulder skin stays home - uPmMeme; open: a darker stretched sheet between the shoulder and the slid leg while running). On two legs he strides like an ostrich walk to gallop (biped offsets, quicker, higher knees - sampleGait); legless crawl: the leading neck heaves like a seal's (PM.neckBob) and his trunk rounds out (pmRound, skinned body only); half-short legs still run (T-rex, user). Open: grass blades cover the lowered body (fades/dithers); legless he wiggles forward like a fat earthworm / seal (user; now a seal galumph in pushmi-seal.html, merge into pushmi-backing.html when the user approves), capped at 1 km/h (user; PM_CRAWL_V 0.28, PM.crawl); folded pair's leftover shoulder points tucked under the trunk skin (pmTuck, uPmLegIn per half, rides the chest bone) - first pass, tune size of hump / sway; on two legs or none he spins on the spot about his waist (px pivot); speed drops as the last pair shortens (12 m/s -> 1 km/h); he stays over the last two hooves as they go up (no going back to the four-leg spot); shoulder area shrink-wrapped onto a smooth trunk outline with its normals (pmTw / pmTuck / pmTuckN); growing a pair back: the skin takes the leg colour first (uPmTint, uPmLegCol), then the leg pushes out, then the hoof grows (L.hf); shrinking: the hoof keeps its size and is sucked up into the body with the leg (PM.sDir, user); each pair's hoof has its own size (PM.hzC / hzH) so growing half way then shrinking doesn't pop a full-size hoof (user: floating hooves); front pair up first: the clone's shoulder blades reset before its legs are solved (his folding legs' reach slide had been copied, floating its hooves); the back pair's hooves are heard and its walk diagonal lands a quarter stride after his (PM_LAG 0.25 = 4 even beats; on two legs only the standing pair is heard, his hidden hind legs never, user: both ends planting at once sounded wrong); the standing pair's shoulder blade stays home and only the leg from the shoulder joint down slides (pmShrLeg, solveLeg goal moved back; user's Shape view: shoulder bulges); the standing pair's upper leg tucks in too, so only the lower leg comes out of the belly (user: flaps); smoothing reaches the chest front; the waist ripple runs only while the waist moves, while legs go in or come out the ripple / stretch runs along those legs (uPmLegFx) - open: small dark leg-colour marks on the belly when lying; join band on iPhone: half-float map, user confirmed it renders right (2026-12-09); shoulder folds not added yet; tune on a phone. The two halves can be pulled closer than they are now
   (today the waist sits at PM.W, a fixed gap). Keep pulling and:
   - one end's legs shrink back up into the body, then the other end's legs too;
   - the body becomes a neck joining the two heads (a head at each end of one neck);
   - it keeps shrinking until only a nose is left: a small seed (user, 2026-12-10: "pea-sized" means the same thing).
   - Step 3 plan (user, 2026-12-10): the trunk-into-a-neck stage uses the **squeeze band** built first for Pinch (P7):
     once both leg pairs are up, the band runs along the whole trunk until the body is a neck joining the two heads,
     then keeps thinning while the heads shrink toward the nose and the seed. PM.shrink (the one "how much is gone"
     value) drives the band further; same gesture / knob as steps 1-2.
   - The rider can hold the seed, water it and plant it; it grows back again.
   - The player controls the shrinking and growing with a gesture. This goes with the long horse growing plan (the
     grow / shrink-by-N buttons get replaced by a gesture once limb growing is added), so build both on the same
     gesture and the same "how much body is there" value.
   - Needs: a body length that can go below one leg pair (legs retracting into the trunk, then the trunk thinning
     into a neck), the seed as a held / dropped / planted object, a watering action for the rider. After P1b; the
     seed and planting parts likely after the rewrite (the rider needs hands-on items).
   - Rider kicked off (user, 2026-12-09): squeezed past waist 0.15 the rider and saddle come off, back when he grows
     below 0.12 (done in pushmi-backing.html, but they just vanish / reappear). Open: a real kicked-off animation -
     the rider thrown off with the saddle as he gets too short, and climbing back on / re-saddling when he grows.
   - Giddy up! (user, 2026-12-09): once one end's legs have gone up into the body (2 legs left, or fewer), he can't
     Giddy up! anymore - grey the button through the Show hidden buttons system (an AVAIL rule on the leg count) with a
     data-why hint; cancel a rear already running when the legs start going up.
   - Two horse types / colours per half (user, 2026-12-09, with T9 types per end): the join smoothing (PM_SMOOTH) must
     then ease both halves to one shared middle outline (e.g. the average of the two) instead of each to its own, or
     the join steps. Colour where the halves meet: a library of transition patterns (straight split, soft fade,
     zigzag, spots, stripes...) drawn in the coat shader from the distance to the cut.
     **Join pattern design (user approved, 2026-12-09):**
     - One mask on the body surface: `pmMask(d, a, h, seed)` -> 0 = front coat, 1 = back coat; colour =
       mix(coatA, coatB, mask). d = distance along the body from the cut, a = angle around the trunk in the body's own
       frame (0 spine, pi belly; works for flat / odd cross-sections), h = height. Both coats only inside the band
       (|d| < width), so nothing extra away from the join. Pinned to the body: squeezes / stretches with the waist and
       fold waves.
     - Knobs: Width and Scale (as a share of trunk girth, so a Pomeranian and a giraffe look the same), Roughness,
       Offset (moves the seam without moving the cut; "around legs" bends it round a leg pair), Seed + dice.
       Knobs a pattern doesn't use are greyed via Show hidden with a data-why hint.
     - Library: 1 Straight split; 2 Soft fade (default for same coat both ends = fix 4 for the faint line);
       3 Saddle curve (further back on the topline, forward under the belly, by cos a); 4 Zigzag (teeth count, depth);
       5 Wavy; 6 Torn / ragged (fbm); 7 Spots (Appaloosa blanket, Voronoi, denser near the cut; option both ways);
       8 Splash / pinto patches; 9 Stripes (bands round the trunk, duty sliding across the zone; straight or follow
       the body); 10 Brindle / roan (streaks along the hair grain); 11 Dither weld (= fix 2); 12 Belt (a third colour
       over the seam, any edge above; Belted Galloway look).
     - Hair: every strand reads the mask at its root, so a mane / crest along the back over the join carries the
       pattern; tips fade a little toward the root colour. Hair lie flips at the cut (each half toward its head):
       Parting / Whorl (default, a small cowlick tuft) / Crossed (strands overlap a few cm). Upright brush manes just
       stand up. Dun dorsal stripe is a painter: runs through, or breaks with the pattern if the other half has none.
     - Animal types: the mask blends coat material, not just colour - fur shell length down while the scale bump comes
       in (fur -> scales), feathers later the same way, skin sheen mixed. Hard parts (tortoise shell, horns) ignore it;
       a shell gets a hard rim (Belt, zero softness). Default pattern per type: zebra Stripes, Appaloosa / cheetah
       Spots, Holstein / Paint Splash, reptiles Zigzag along the scale rows, same type both ends Soft fade. Long body
       sections: every section join gets its own seam and pattern.
     - Legs between / near the halves: Leg coat setting - Follow pattern (default; mask read where the leg leaves the
       body, spots / stripes carry down the leg and fade toward the hoof) / Nearest half / Split (a leg on the seam
       reads the mask per pixel, half and half). Socks, points and hoof colour follow the half that wins at the knee.
       Growing a pair back (P6): uPmLegCol = the masked mix at the root, so the new leg matches the seam.
     - P7: sweeping the mask threshold over time turns any pattern into a wipe (Spots wipe, Stripes wipe) for the
       Transition picker. Two-coat data: coat B's painted colours via the existing uPmCol2 map.
     - Build order: Soft fade, Straight split, Dither weld (also clean up the faint line now) -> Saddle curve, Zigzag,
       Wavy, Ragged -> Spots, Stripes, Splash, Brindle -> Belt -> hair / legs / material blending with T9 types.
   - Growing / shrinking must feel alive, not robotic (user, 2026-12-09) - as if the skin and the cells under it are
     merging and compressing. First pass DONE in pushmi-backing.html (eased knob + pulses, spring PM.fx, fold waves /
     stretch shading PM_FOLD_GLSL, bunch / thin in pmSmooth; join area only). Open: the soft jiggle is only the
     spring's overshoot; tune on a phone. Plan:
     - Driven by how fast he is changing (rate of PM.shrink / the waist, signed), not by how far: still = calm skin.
       The rate goes through a spring, so the effects build up, overshoot a little and settle when the squeeze stops.
     - Speed eases in and out (no constant-speed slide), with small uneven pulses like muscles working.
     - Shrinking: the skin folds - fold waves (crease bands round the body) that roll toward the cut and bunch up
       there; fake shading in the coat shader (bent normals + darker troughs, lighter crests), deeper the faster he
       shrinks, then they smooth out once he stops.
     - Growing: the skin stretches and is under tension - smoother and tighter, a stretched sheen, faint lines along
       the stretch, the waist thins a touch (the skin lags behind the growth, then catches up).
     - When it stops: a soft jiggle / wobble that dies out.
     - All dynamic in the coat shader (uniforms: rate, spring value, time) around the join, so it costs nothing at
       rest. Same system later for the legs going up (folds at the shoulders) and the neck / seed stages.
   - Faint line down the middle at the join (user screenshot, 2026-12-09): the hair grain now carries on across the cut
     (no mirror). What is left comes from the coat's painted vertex colours mirroring at the cut (tested: it goes when
     the vertex colour is flat; not the normals, not the overlap). User picked fix 1 (2026-12-09): near the cut the painted colour fades into a smoothed
     colour-by-x-and-angle map (pmColour, uPmCol2; full for 7 cm, gone by 17 cm). Much fainter now; a trace is still
     visible close up. Rest of the line (user, 2026-12-09): left for now -
     next try is 4, a transition pattern over the join (with the pattern library below). If 4 is not enough, try in
     this order: 2 - soft weld: the two halves overlap a few cm and fade into each other with a fine dither (also hides
     different coats per half; can shimmer very close up); 3 - recalculate the colours near the cut on the CPU when the
     waist moves (no per-frame cost, but redone all through a squeeze / stretch).
   - Mouth parts (user, 2026-12-09): jaw, teeth, tongue and maw are planned later. They hang off the head bone so they
     shrink with the head (close the jaw before shrinking to the nose). Not a blocker for P6.
   - See-through feature (user, 2026-12-09, a feature, not a joke): there is no tube at normal length. During the P6
     shrink, once he is short enough that the insides of the two maws touch each other, they join into one opening
     and you can see straight through him (both mouths open). Until they touch, each maw is closed off inside as usual.
   - Eyes (user, 2026-12-09): as the two heads squeeze together the eyes get closer until they merge into a
     two-eyed creature with two jaws at opposite ends (open: floating, or sitting on the ground - user hasn't picked).
     The eyes disappear when the two noses get too close to each other.
   - It is not a seed yet until the nostrils have disappeared too and he is small enough for the rider to put him
     onto his hoof hand (user).
   - **Seal to seed - `seal.html` plan (user, 2026-12-12; DRAFT, no fork file yet).** Covers PM.shrink 0.4 -> 1, from
     today's legless seal galumph down to the seed, and back. User's calls: plan first and don't copy a page yet (the
     pushmi forks merge into main first, then seal.html is copied from that main, label `<main>-Seal`, title
     `Horse - seal`); before the rewrite only the shrink to the seed and growing back; the seed is first a tiny
     coat-coloured bean that then hardens into a real-looking seed; growing back has 3 ways, built in this order:
     1 reverse the shrink, 2 sprout from the soil, 3 grows into a corn plant.
     Same control as steps 1-2: the Squeeze / stretch jog keeps going past the seal (no new gesture yet; the long
     horse gesture replaces both later). PM.shrink stays the one value; every stage below is a slice of it, so
     stopping the jog halfway leaves him halfway and jogging back plays it backwards (that is grow-back way 1).
     Stages (slices are first guesses, tune by eye):
     - **S1 Trunk into a neck (0.40-0.55).** Each half's cut (uPmClip) slides forward from behind the elbows to the
       neck base, so the trunk gets shorter from both ends at once; the Squeeze band (SQB) is stretched over the
       whole trunk and thins it to neck girth, round cross-section (Flatten 0). Folded leg stumps (pmTuck) shrink to
       nothing on the way. Result: two heads on one long neck lying on the ground. Motion: the seal galumph fades
       into an inchworm / caterpillar scoot (the middle humps up, both heads push), slower as he thins
       (PM_CRAWL_V -> ~0.1 m/s). Needs first: mane and tail hair follow the band (open since the Squeeze band
       first pass); the tail goes the way it does in Pinch (sucked in at its root).
     - **S2 Heads together (0.55-0.70).** The neck shortens (Neck squeeze / stretch, both necks to their minimum,
       then the joined neck itself) until the two polls meet; ears fold flat and sink in; the manes shrink to a
       ridge and go. Eyes slide toward the join and merge into one pair: a two-eyed creature with a jaw at each end
       (user, 2026-12-12: lying on the ground now, bobbing as it scoots; floating later). Skin folds /
       stretch shading from the "feel alive" system run along the whole body here, not only at the join.
     - **S3 Down to the noses (0.70-0.85).** Both heads scale down about their muzzle tips (head bone scale + the
       shader's head cut), so what is left is two muzzles back to back. The eyes go when the noses get close (user).
       See-through: when the two maws touch they open into one hole you can see through - only once the mouth parts
       exist (later plan); skip it until then. Camera: the follow distance scales with his length (down to ~0.3 m
       at the seed), so he never becomes a speck; the jog stops being a body-length knob and becomes a size knob.
     - **S4 Bean, then seed (0.85-1.0).** 0.85-0.93: the nostrils close (coat shader fades them out), the shape
       rounds off into a pea-sized coat-coloured bean (~1.5 cm, user: "around there-ish"; small enough for the rider's hoof hand, user), a
       faint seam where the two noses met. 0.93-1.0: it hardens into a real seed - the coat blends into a seed coat
       (beige / brown, a little glossy, fine speckle, the seam becomes the seed's ridge), hair shells off, a tiny
       settle-and-roll as it lands. At 1.0 the horse meshes are hidden and a small seed mesh takes over (cheap: one
       sphere warped, own material), so nothing heavy runs while he is a seed.
     - **Grow back, way 1 - reverse (first to build; CANONICAL, user 2026-12-12).** Jog the other way: everything above plays backwards, with
       the growing look (stretched sheen, tension lines) instead of the folds; legs grow back the way they already
       do (tint, push out, hoof). Also a Dev button that plays the whole thing seed -> horse in ~6 s.
     - **Grow back, way 2 - sprout from the soil (second; the 1st non-canonical variant).** The seed sinks into the ground (planted - until the
       rewrite gives the rider hands, a Dev > Seal "Plant" button does it), a green shoot comes up, the shoot tip is
       his nose, both heads unfold out of the ground, the neck and trunk rise out of the soil, the legs push out, he
       stands up and shakes the dirt off (dust puffs). Built on the same stages, with the ground as a cut plane
       (everything under it hidden) instead of the jog.
     - **Grow back, way 3 - corn plant (third; user, 2026-12-12: the 2nd non-canonical variant).** This is how the
       seed makes more of itself (user): the seed grows into a corn plant (stalk, leaves, tassel), and every kernel on
       the cob is another horse seed. Ripe kernels drop off, roll like the seed does (roll-away plan below) and each
       grows into its own horse - one seed, a whole herd. Needs the multi-horse rewrite (more than one animal at once),
       so it comes after it; a cap on how many grow at once (phone budget), the rest stay seeds in the grass.
       - The look must say "this is a horse corn that makes more horses" (user). Plan: the kernels are horse coat
         colours instead of yellow - bay, chestnut, black, grey, palomino, dun, roan, pinto (two-tone kernels) - mixed
         along the cob like glass-gem / Indian corn, glossy like the hardened seed; some kernels carry a tiny white
         star or blaze; each kernel's colour is the coat of the horse it grows into (with horse types later: the type
         too). The silks are horse hair (mane-coloured, they sway like a mane); the tassel looks like a little tail;
         the husk has a faint coat sheen.
       - Corn variant B, "the cob is him" (Claude's first corn idea, user 2026-12-12: keep it as a variant of the corn
         path): one cob instead of many seeds - the husk peels back to show the horse folded up inside, the cob drops
         off the stalk and he unfolds out of it. Picked in Dev > Seal next to the herd version (Corn: Herd / Cob).
       - Corn grows from a planted seed (the rider plants it after the rewrite; until then a Dev button). Which seeds
         grow corn instead of a horse: picked by the Grow back picker / odds.
     - **More grow-back plants (user picked from Claude's list, 2026-12-12; non-canonical, after the corn):**
       - **Pumpkin:** the seed grows one giant pumpkin with him curled up inside. He kicks it from the inside, and
         each kick punches a hole - eyes, nose, then a jagged grin - which just so happens to make a jack-o'-lantern
         face (user). You can see into the holes (the dim inside of the pumpkin, his hoof pulling back, an eye peeking
         out) before he finally bursts out in pumpkin chunks and shakes it off.
     - **Picker:** Dev > Seal: Grow back = Reverse / Sprout / Corn / Pumpkin (+ odds later, like the transitions); stage readout
       (S1-S4, PM.shrink); jump-to buttons per stage for testing.
     - **Rules:** rider and saddle already come off past waist 0.15; Giddy up!, 180, Spook, cart and sections are
       greyed for the whole seal-to-seed range through the Show hidden system (one AVAIL rule `notSeed`, with a
       data-why hint); short pushmi-pullyu only (not with body sections) until the long horse growing plan.
     - **After the rewrite:** the rider picks up the seed, holds it in his hoof hand, carries it, waters it (watering
       can prop) and plants it - this then starts grow-back way 2 or 3; the see-through maw; two horse types per half
       carry through to the seed (the seed coat mixes both).
     - **Tests:** pmseed1.js - jog from 0.4 to 1 and back: no NaN bones, head-to-head distance falls steadily, the
       seed mesh appears only at 1.0 and the horse comes back the same (golden frame at 0.4 before and after);
       frames at each stage edge (desktop Chrome screenshots); fps on the phone budget at every stage.
     - **Rolling away / getting lost (user liked the idea, 2026-12-12; plan, not decided):**
       - The seed is a real little rolling thing: it lands with a tiny bounce, rolls on, slows with grass friction,
         rolls down any slope, and gets nudged by hooves / the rider's feet, the other horse, a gust (wind fork later).
       - Getting lost: tall grass blades hide it once it rolls in (the grass already covers the lowered body in P6);
         the camera keeps following it by default, so it is only "lost" when the player turns the camera away.
       - Finding it: a faint glint every few seconds, brighter the closer the camera; off screen, a small edge arrow
         after ~5 s (Dev toggle). After the rewrite the rider walks around looking for it (head turns, crouch to pick up).
       - Left alone long enough (e.g. 60 s) it plants itself where it lies and starts grow-back way 2 (sprout) there,
         so a lost seed turns up later as a horse coming out of the grass.
       - Dev > Seal: Nudge (kick it a random way), Lose it (rolls into the grass out of view), Find (camera back).
       - Not on body sections / cart scenes; no holes in the ground yet, so it can never fall out of the world.
     - **Open for the user:** the horse-corn kernel colours; the roll-away plan above.
- **After the rewrite:** separation at the split; types per end (T9); multi-headed ends (below).
7. **P7 - Transitions: how he turns into a pushmi-pullyu and back (user, 2026-12-09).**
   **Design rule (user, 2026-12-10): only Merge is canonical - the one with a second horse (user's words: "the 2nd
   horse rearing up backwards").** Ring, Spread / Magic, Pinch / Pop / Squeeze, Poof and Camera are dev / test versions,
   not part of the design. Grow out (one horse, no second horse, a separate idea from Merge): user hasn't decided yet whether it is canonical.
   Quick dev versions DONE
   (Wipe / Poof / Rear and land in Dev > Pushmi transitions, horse-done.md). Since then (2026-12-10): Wipe rebuilt as
   Ring (kick back on, back head rears off; main 1.8.11); Spread replaces the Poof button (wipe from his middle out,
   branching down the legs, puffs riding the cuts; main 1.8.12; Poof stays as the body-sections fallback); Pinch first
   pass in pushmi-pullyu.html 1.8.13-Pushmi (waist only, see below). Still open, in this order:
   - **Pinch (re-planned, user 2026-12-10):** first pass = the waist squeezes in (as a horse: his hindquarters slide
     forward, hind hooves shuffled in), shudders, swaps at the shortest (his hind hooves where the back head's front
     hooves appear), springs back out with an overshoot wobble. User: going from two horses to one the pinch should be
     on the back head's **neck** more than the belly - and it goes with P6 (shrinking to a seed), so build it on the
     same **squeeze band** P6 needs (P6 step 3 below), not as a one-off:
     1. Squeeze band first: a shader thinning of the body / neck round its middle line between two points along the
        spine (where, how wide, how thin), with the waist squeeze's skin folds and shading (uPmFx-style). Shader, not
        bone scaling, so it works along the trunk too. Dev slider to test it on its own.
        FIRST PASS (2026-12-10, pushmi-pullyu.html 1.8.14-Pushmi): Dev > Squeeze band - Where (along a path through his
        spine and neck bones, and the back head's when he's a pushmi-pullyu), Width, Thin, Flatten; shade + fold lines.
        Open: the mane / tail hair don't follow it (needed before a neck pinch); normals aren't bent with it; not on
        body sections.
     CORRECTION (user, 2026-12-10, drawing with arrows along the neck): "pinch" = the neck squeezed SHORTER along its
     length (head in toward his chest), like Squeeze / stretch for the body - not thinner. Done as Dev > Neck squeeze /
     stretch (1.8.18-Pushmi): a jog per neck (his, the back head's), neck2 / neck3 / head spacing scaled, mane follows,
     bunched neck bulges a little. Pinch will use THIS on the back head's neck. The thinning band stays as a separate
     tool for the seed stage (P6). The band values below were set before the correction (Where 0.23 = neck base still
     useful).
     Two to one DONE (1.8.20-Pushmi, user 2026-12-10): the back head's neck squeezes to 62% while it looks up (neck
     raised, nose tipped up), shudders, snaps; his rump springs back with a wobble; the waist squeezes 0.045 only.
     2. Pinch rebuilt on it (neck shortening, see correction above). Two to one: the back head's neck squeezes shorter, shudders, snaps there - the head goes,
        his tail swings out from the stump, the rump settles with a wobble; the waist squeezes about a third as much
        as the first pass, to soften the chest-to-rump swap. One to two (Claude's suggestion, not decided by the user): his tail root pinches, the tail goes and the back head's
        neck pushes out from the neck base. User asked to try it as a separate fork: pushmi-pinch-out.html 1.8.16-PinchOut
        (2026-12-10). MERGED into main 1.8.17 (user, 2026-12-10): the tail-root version replaced the waist version for one to two.
     3. Then P6 step 3 on the same band.
     Neck pinch values (user, 2026-12-10, set on the Squeeze band sliders as a pushmi-pullyu): Where 0.16 (the back
     head's neck, a little below its middle), Width 0.47 m, Thin 0.29, Flatten 0 (round); 0.29 = the most it
     reaches, just before the snap (user). Dev > Squeeze band now has Play / Loop with Squeeze in, Shudder time / size,
     Wobble (spring-back bulge) and Travel (band moving along, swallowing look) so the motion can be tuned before
     Pinch uses it (1.8.16-Pushmi).
     Neck base (user, 2026-12-10, second screenshot): Where 0.23 (Width 0.10 m, Thin 0.20 as a marker) = where the
     back head's neck grows out of the body - the stump / where his tail swings out after the snap (two to one), and
     where the back head's neck pushes out (one to two, and Grow out later). Open (asked 2026-12-10, not answered yet): ~~pinch in the middle of the neck or where it
     meets the chest~~ (answered by the values above); head full
     size on the thin neck until the snap, or shrinking with it; whether the plain-horse side keeps the first pass's
     hindquarters slide; neck cross-section round all the way or flattened like a real neck.
   - **Grow out (user's version, one horse, no second horse):** the rump swells forward into a chest and the croup
     flattens into a withers line; the hind legs straighten into forelegs (hind bones blending into the foreleg
     bones); the dock thickens and lengthens up into a neck and the head grows out of its end last (ears flick once);
     **the tail hair becomes his mane** - the strands slide forward along the top of the growing neck and lie down,
     the last few reaching the poll become the forelock (no new hair, the strands are re-rooted). Off = all of it in
     reverse. Hardest part: the legs keeping him standing while their joints change.
   - **Merge:** a second horse backs in (pushmi-backing steps) and joins rump to rump; off = they pull apart and one
     walks away. User: spot on for the rewrite (needs two horses). A narrow version could come before it: standing
     only, short pushmi-pullyu, no rider / cart, the second horse a temporary copy of the back head's body.
   - Transitions registry DONE (pushmi-pullyu.html 1.8.19-Pushmi, user 2026-12-10): every transition is one entry in
     PMX_T (name, Dev button, avail, start / update / end, fallback); the start / update / end switchboards and the
     Pushmi-pullyu button only look it up. User: the same idea for the horse types' transitions later (T9).
   - Then: which one the Pushmi-pullyu button uses (a Transition picker in the Pushmi-pullyu section, remembered);
     at canter / gallop fall back to Wipe or Poof; with body sections only the last piece changes.
   - Dev versions, open: Wipe is short pushmi-pullyu only; with a rider on the back end, check each style.
   - Idea (user, 2026-12-10), Ring as a portal: close up, instead of the horse clipped at the ring, look THROUGH the ring
     and see what he is about to become (on) / where the old part is going (off), paused or playing. Still not canon,
     but the user wants the non-canon transitions as high quality as possible (they are fun). Likely way: draw the
     before and after states, the second only inside the ring's disc (stencil). First pass DONE 1.8.31-Pushmi: per
     fragment in the coat / mane shaders (pmThru: the line camera -> fragment crosses the ring's plane inside the ring ->
     the ring plane's test flips), so it works paused (replay: uPmPortal / uPmPortalN are recorded) and playing, from
     any camera; no second render. 1.8.32-Pushmi: the ears, eyes, hooves and his tail
     are cut per pixel too (pmRingCutMat: their own material copies + cut shadows, uPmRing) instead of popping on /
     off, so they show through the portal. Open: the ring's own glow sits over the view.
   - Ring skins (user, 2026-12-11) DONE 1.8.33-Pushmi: Glow (the original) and Gold (metal, a little thicker) - Dev >
     Pushmi transitions > Ring skin, remembered on this device; replay shows the skin it was recorded with.
     1.8.34-Pushmi (user, 2026-12-11): Gold casts a shadow; Glow lights the ground under it (an additive pool, brighter
     the lower the ring). 1.8.35-Pushmi (user said yes): the horse's shadow follows the portal - in the shadow pass
     pmThru asks whether the ray toward the sun (uPmSun) passes through the ring, so sunlight through the ring casts
     the other state (coat, and the ears / eyes / hooves / tail cut materials).
   - Ring kick balance (user, 2026-12-11: looked unbalanced, on his front legs too long) DONE 1.8.36-Pushmi: while up
     he drops his head and neck low and forward as a counterweight (pmxBrace), and the ring slides faster (on 0.8 s,
     off 0.6 s; off ends at 1.85 s, was 2.25). Not done: front legs bracing back under the chest.
   - Ring off pops in (user, 2026-12-11: it faded in out of thin air) DONE 1.8.37-Pushmi: it starts tiny and pops open
     with an overshoot bounce (to ~117%, settles by the slide; pmxPopOut).
   - Ring out / in both ways (user, 2026-12-11) DONE 1.8.38-Pushmi: the Out look (grows at the waist, slides out, kick)
     and the In look (pops in at the far end, slides in, rear) each run 1 -> 2 and 2 -> 1 (PMX.ringOut = look,
     PMX.ringSwap = the cut keeps the back head beyond the ring instead of on the waist side). Dev buttons Ring out /
     Ring in. Odds: partition bars per direction (drag the line between two slices; tap a slice to type) replace the
     old bar graphs (user: too buggy), plus a 2x2 Ring look grid splitting Ring's share Out / In per direction.
     pmreplay4 covers only the classic pairs (out 1 -> 2, in 2 -> 1).
   - Known stale test: tests/horse-tests/pmtrans1.js presses the old pmxPoof button (gone since Spread replaced it) and
     fails the same on main - needs updating to Ring / Magic / Pop / Camera.
   - Idea (user, 2026-12-11), not started, needs discussing: reuse the transitions to turn an animal into a DIFFERENT
     animal (or horse breed), or any body part (mix and match) - Ring, Smoke (Poof), Magic (Spread) for whole animals
     or parts; Pinch / Pop for parts only; the result keeps full locomotion. Part of the horse types plan:
     docs/horse-types-plan.md > Mix and match > "Transitions change types".
   - **Replay support for transitions (user, 2026-12-10).** Ring and Pinch first, then all of them and any future one.
     Fork: `recorder.html` (user's name). All done but Phase 4 (horse-done.md); merged into main 1.8.18.
     - Phases 0-3 and 5 DONE in recorder.html (horse-done.md). Rule for every new transition (also in the page above
       PMX_T): whatever it shows is a scene object / bone, a uniform in the recorded list, or goes through its entry's
       rec() / show(); objects are built in "summoning the horse…", not mid-way; nothing is computed from the live
       PMX while looking back. pmreplay4.js runs every PMX_T entry and fails if replay differs from live.
     - Phase 4, Camera (was Rear and land): the pose replays (pmreplay4.js); the camera swing doesn't (the replay
       camera stays locked on him) - left out unless the user wants it.
     - Not in replay: the Squeeze band's Play button (a test tool on its own clock).

**More answers (user, 2026-12-09, before P1):**
- **Rider:** he gets on at either end and sticks to that end until he gets off (he doesn't swap when the lead
  switches; riding the trailing end backwards is fine).
- **Cart:** hitched at the waist, with an on / off button. **Default off**, because it's funny.
- **Growing the ends:** no single Split slider and no grow / shrink buttons (user, 2026-12-09): the Squeeze / stretch
  jog; a whole leg pair snaps on / off past the stretch limit (smooth growth later).
- Old notes: this used to wait for the rewrite (asked 2026-12-04) because a mirrored front glued on now could be
  thrown away; the fork accepts that some P1-P4 code is redone in the rewrite.

### Pushmi-pullyu idle animations (user, 2026-12-11)
Fork `animations.html` (Animations role, Claude, user 2026-12-11). Also in the claude.ai Project doc `claude/idle-animations-plan.md`.
**Status:** pose set A FIRST PASS in `animations.html` 1.8.39-Anim (Nuzzle, Lean and giggle, Stretch and peek, Dev >
Pushmi idles + Random idles, a rider added (saddle on) blocks them, short only; test anim1.js). Set B base pose
**Lie down** FIRST PASS (same fork): both ends kneel (forearm forward along the ground, cannon folded back under it,
LIE_FK) while he sinks onto his belly (PM.sink += PM_LEGIN_D); the legs stay planted and bend first, then tuck; rests
~15 s with his heads low, then gets up (also when moved). **Sit** FIRST PASS (user, 2026-12-11: "the arms can act like back legs"):
one end folds its front legs under like a dog's hind legs and sits, the other stands on straight legs (its hooves follow
the shoulders in as he tips, ~30 deg about the waist), heads set against the tip. **On his back** FIRST PASS: Apple basket (5) and Snout thumb war (6) - he lies down, then rolls
over (both halves together about the long axis through the waist, ROLL_H 0.4 m up, after their legs are solved, so the
join stays closed; folded legs in the air). The heads can't reach the middle of his belly (short pushmi: heads ~2.6 m
apart), so both necks curl round to one side, like Nuzzle: the basket sits on the belly toward that side and the heads
take turns dipping in (apple in the mouth, crunch, chew); in the thumb war the noses push and circle beside his waist
while his hooves paw the air. Thumb war (user, 2026-12-11: "when they are close enough, they can do a thumbwar"): on his back the waist squeezes in
(to PM.Wmax) until the noses are within 0.7 m (they get to ~0.4 m), then the wrestle starts; the waist goes back as he
gets up. The basket is a copy of the rider's. Short-pushmi adaptations of the sketch:
the two ends face away from each other, so Nuzzle = both necks curl round to one side and the noses meet beside the
waist (the "face cup"), and the front legs can't reach the other face. **Split (user, 2026-12-11):** A, the Dev buttons
/ timer, the lying base pose and 5 + 6 now, before the rewrite; 4 (wall, needs a bendy spine at the join) and saddle
design 3 (saddle work waits for the rewrite) after it.

**Reference:** "Pose ideas" sketch on DeviantArt Stash, https://www.deviantart.com/stash/0sq57d4bwr1 (signed
TheVixFox 2022: two caracal-like characters joined at the hips). A fetch only returns the title, so the user keeps
the image as a file in the claude.ai Project. It is someone else's art: don't commit it to this public repo.
Each half's **front legs act as the "arms"** (stretch, prop, paw at the other head, hold apples). No new limbs.

**Rules:**
- Idles play at random after he has stood still for a while; in Dev mode a button for each plays it on demand.
- A rider blocks every idle.
- Poses 1-3 work on short and long; the lying and vertical poses may only work well on the long version.

**A. Standing idles (first, no new rig parts):**
1. Face cup (sketch top-left): both ends sit / stand tall facing each other, one raises a front leg to the other's
   face, both grin.
2. Lean and giggle (sketch bottom-left): one end leans back propped on a front leg, relaxed; the other flops forward,
   head down, giggling into its hooves.
3. Stretch and peek (sketch middle): one end plants its front legs and stretches up and forward (downward dog); the
   other bends down and peeks back under the body, curious.

**B. Lying base pose (new rig state, unlocks 4-6):** on his side or back, legs folded or in the air, each end moving
on its own. Needs saddle design 3 (below) so lying on his back with the saddle on doesn't hurt.
4. Wall pose (sketch far right): one end upright with its front legs behind its head, the other upside down in a
   handstand looking up. For the horse: one half rears straight up a wall (or the ground) while the other bows low or
   lies down. Needs a wall / flat surface and a big bend at the join; probably long version only.
5. Apple basket: lying on their backs, back to back, a basket of apples on the belly; they take apples with front
   hooves or snout and eat.
6. Snout thumb war: lying on their backs, back to back, the two heads meet in the middle and wrestle with snouts and
   front hooves.

**C. Later:** more exercise poses and idles from more sketches.

**One-head horse gets the idles too (user, 2026-12-11).** FIRST PASS in animations.html (Dev > Pushmi idles, Horse row; test
anim3.js), the user said build them: Groom, Rest a hoof, Stretch and look back, Sit, Lie down, Roll. Tail under gravity and
above the grass while he sits / lies / rolls (hIdleTail), hind legs folded from measured joints and tipped out beside the
belly (HIND_FK, HIND_SPLAY) - done 2026-12-12. Next (user, 2026-12-12: "1 and 2 first", belly later): the belly looks too
big - which pose is still to be settled with the user: (a) lying / on his back: squash it flatter under its weight,
(b) the pushmi thumb war: less waist squeeze, (c) always: the body model (horse types).
The matches: Nuzzle -> nibbles / scratches his own flank or shoulder (real horse
grooming); Lean and giggle -> rests a hind hoof on its toe, head low, a snort and a head shake; Stretch and peek ->
the bow stretch (front leg reached forward) then looks back at his own tail, curious; Sit -> sits like a dog on his
own hind legs (funny, rare in real horses); Lie down -> lies down on his belly like a real horse, with his hind legs
too; on his back -> rolls in the grass (real horse behaviour) instead of the apple basket / thumb war.

**Choreography pass (user, 2026-12-12: the knees look mechanical, "motion capture from your memory").** The user points out
what looks wrong; Claude supplies real horse movement. Rules for every idle: joints move in a chain (shoulder / hip
first, knee next, hoof last), the weight shifts off a leg before it moves, planted hooves never slide, poses end with a
small overshoot and settle. Order: one-head Lie down + getting up (done first pass: sniff, gather steps, one front knee
then the other, quarters down, tip onto a side with a bump, breathing; knee contact: a folded front leg's forearm angle
comes from the shoulder height so the knee sits on the grass, and the chest follows the knees down (kneelFold, also the
pushmi-pullyu's Lie down / Sit); up: sit on the chest, front legs forward, head
heave, quarters last, shake). Lying is a POSE (user, 2026-12-12: two poses so far, standing and lying): Lie down stays
down until he's asked to move - a gait / turn / rider makes him get up first (held in place), then go; Roll only from
lying and back to lying (rocks part-way, over, wriggles, flops back the same side or a third of the time on over to the
other side; done first pass). The pushmi-pullyu the same (user, 2026-12-12): Lie down is a pose, Apple basket / Thumb
war only from lying and back to lying after (done first pass). Rest a hoof (weight onto the other hind first - body
over, the resting hip drops - then the hoof lifts and tips onto its toe; dozes, snorts and shakes awake) and Sit (head up
as he shifts back, hind hooves planted while the quarters slide down, legs tuck at the end, a small settle) done first
pass. The pushmi-pullyu's Nuzzle, Lean and giggle, Stretch and peek and Sit replaced in place (user, 2026-12-12: no
switch): necks in a chain, shoulders follow the head down, a sideways weight shift (PM.iz / PM.ir in pmTiltM) before a leg
lifts, hooves step instead of sliding, Sit's knees one at a time (done first pass). The pushmi's Lie down sequenced too
(lpPose: both heads sniff, the leading end kneels a knee at a time and the other follows, both sink and settle; up: the
leading end first, then a shake; done first pass). Choreography pass complete for now. Thumb war replaced by High five (user, 2026-12-12: the heads clipped and followed
the pointer): the heads peek curiously at each other, a front hoof from each end straightens up and meets the other's
above his belly with a clop, then he rolls back by himself; no waist squeeze. During any idle the heads ignore the
pointer. Walking / trotting knees: for the gait role and the rewrite's
foot planting (note only, no change here).

**Saddle design 3 (user, 2026-12-11):** a saddle that lets the two-headed horse lie on its back without hurting
itself (flat / soft top, no hard horn or cantle digging into his back). Must be realistic like the other two (user,
2026-12-13): a real treeless saddle / bareback pad. Goes with the saddle types plan
([rider-saddle-types.md](rider-saddle-types.md), after the rewrite).

**Order:** A (1-3) -> Dev buttons + random timer -> lying base pose + saddle design 3 -> 5 and 6 -> 4 (wall).

**Pushmi-pullyu transitions while lying:** DONE 2026-12-12 in animations.html 1.8.40-Anim (docs/horse-done.md).

**Peapod hammock (user, 2026-12-12; idea, not planned in detail):** not from the horse seed - an item the rider gives
his horse. A big peapod the pushmi-pullyu sleeps on top of like a hammock, swaying gently, under a twinkling night sky
(needs the day / night cycle - dgreenheck/tidewater as the reference - or a night scene for it). Rider items need hands,
so after the rewrite.

### Duffle bag (fork `duffle-bag.html`, user 2026-12-11): IN PROGRESS (1.8.19-Duffle: all three scenes on the normal horse)
The rider opens the horse's back like a duffle bag and finds a secret stash.

User's calls:
- Goes in **before the multi-horse rewrite** (an exception, like the idle animations).
- **The zip can't be seen at all** until it is opened (Dev / X-ray may show it for debugging).
- **Two-headed horse: one zip** from the first end's withers to the second end's withers, along the shared back. Both saddles come off.
- **Inside of the skin:** a lighter colour, like the inside of a leather bag. The cut edges show the skin's thickness.
- **Apples:** full to the brim when the page loads. Each feed takes one; they refill only on reload.
- **Three scene versions, equal chance (1/3 each).** When the stash has no apples left, Apple can't be picked.

Scene versions:
1. **Apple:** stop → dismount → saddle off → unzip → bag opens (apples heaped) → take an apple → feed a head (chew + crunch; on the two-headed horse the other head looks jealous) → zip up → saddle on → mount → satisfied head shake.
2. **Empty:** the same, but he finds nothing inside and gives a funny shrug instead of taking an apple and feeding.
3. **Golden light:** the bag is empty but for a flashlight at the bottom. On opening, golden light floods out over his face and snout and the area around him. He reaches in and pulls out... the flashlight, switched on. He puts it back, zips up and leaves (user, 2026-12-11: no apple after it).

Build:
- The back skin is cut along the spine, with two flap meshes hinged at the seam that fold outward. The inner face uses a lighter leather-lining material.
- A cavity mesh plus an instanced apple pile (seeded random heap, red / green variants) is drawn only while the bag is open.
- Flashlight: a small mesh with a warm SpotLight and a glow sprite. The light fades in quickly when the bag opens.
- The rider gets keyframed hand / arm poses for: unbuckle, lift the saddle, pinch the tab, pull the zip, reach and grab, feed, shrug, and examining the flashlight.
- A "🍎 Snack" button in the drawer is active only when the horse is standing with a rider, through the "Show hidden buttons" system. Dev gets one button per stage and buttons to force each version (Apple / Empty / Golden light), plus a button to refill the stash.
- The sequence blocks movement and idles. If it is cancelled, it rewinds cleanly (zipped, saddle on).
- Long horse: the zip runs along the section the rider sits on. Pushmi-pullyu comes later.

Status (1.8.19-Duffle, 2026-12-11): steps 1-8 done on the normal horse (test duffle1.js). Done too (1.8.19-Duffle b): apples no longer look like a ballpit (blush and streaks over yellow-green, mostly red with a few green, stalks, some leaves, sizes +-15%, packed tight in layers, darker where deep or crowded) and the bag is deep (a bowl seen through a depth mask over the opening). Done too (1.8.19-Duffle c, user 2026-12-12: the bag follows the skin, not the other way round): the flaps, bowl and depth mask are skinned to the horse's skeleton with his skin's own weights (weightsAt), so they bend with the back, breathing and back wave; the apples / flashlight / zip tab follow the skinned bowl's middle. No need to wait for the rewrite. Still open: the two-headed horse (one zip withers to withers, both saddles, the jealous other head), the long horse (zip on the rider's section), X-ray showing the zip line.

Next (user, 2026-12-12): **sagging skin instead of flaps** - PLANNED, not started. Replaces the stiff hinged flaps.
- Closed: flush, zip invisible (as now). Unzipping: a V-shaped gap opens behind the slider and widens; ahead of it the skin stays tight.
- Open with nothing holding it: the skin each side of the zip goes slack and droops outward / down, most in the middle, tight at the withers and croup ends (an eye-shaped opening). No hinge or crease: the slack blends into his sides.
- How it sags (user, 2026-12-12): like skin or a fursuit wrapped round his invisible muscles and bones. The slack skin drapes over the shape of the anatomy underneath (shoulder, ribs, hip and spine bumps showing through), not over empty space and not limp cloth.
- Rider: his free hand holds one side open while he reaches in (that side goes taut, the other sags); letting go = the skin flops back with a small bounce. Zipping up: he lifts the lips together and the zip closes behind the slider.
- Once open, a thin strip of zip teeth shows along each lip (brass, small); closed it's still invisible.
- Inside the lighter lining shows on the drooping lips; heaped apples push the lips out a little.
- **He's hollow** (user, 2026-12-12, part of the joke): no muscles or bones inside - opening the zip shows the horse is truly empty, just the inside of his skin (lighter lining colour, dark further in). The skin still holds his shape as if it were wrapped round invisible muscles and bones. Apple: the apples fill his belly up to just under the opening (a bed of apples under the visible top layers). Empty / Golden light: the whole hollow inside shows; the flashlight lies on the floor of his belly and he leans over his back and reaches deep inside for it.
- Build: cloth simulation (user's choice). Each side is a grid of about 30 x 7 points (Verlet, distance + bending constraints for the springy skin feel, pinned along the attached edge and at the two zip ends, gravity), springy (bending constraints), held in his shape by an invisible body: outside the opening the slack skin settles onto his own shape (field()) like skin on muscle; kept off the apples, grabbable by the rider's hand. Simulated in rest space and skinned to his bones like now, so it still follows his back. Only runs while the bag is open.
- Test: duffle1.js extended - lips sag below the closed line when released, the held side is taut, nothing pokes into his body, zip teeth only while open.
- To do (user, 2026-12-12): the Ring and the zip call ONE per-pixel cut shader instead of two copies (zip: dufCoatPatch() in duffle-bag.html; Ring: pmClipPatch(), Pushmi-pullyu role) - at merge time, with the Pushmi-pullyu agent.
- Next (user, 2026-12-12): **the whole torso is leather** - PLANNED. The torso (withers to croup, down to the belly; not the head, neck or legs) behaves like the leather of the bag. His coat looks the same as now (leather, not fabric: no weave, no seams).
  - Zip open: the whole torso slumps a little like an emptied leather bag (sags between shoulders and hips, soft creases along the sides).
  - Zipping up: it blends smoothly back to his normal horse shape, like nothing happened. Riding / zip closed: firm, normal horse.
  - Step stool (user, 2026-12-12): he's too short to reach the floor of the belly over the top, so in Empty and Golden light he pulls a step stool out of nowhere (from behind his back, where the camera can't see), steps up, reaches deep in, steps down and it goes back behind his back.
  - Bug to fix with it: his arm goes into the bag through the horse's side instead of over the top. The hand goes up over the rim and then down, and where his arm rests on the near lip / side the leather gives way under it, so nothing clips.
  - Build: a coarse leather cage round the torso (~300 points, rings along the body) simulated like the lips (stiff bending, no stretch); the lips become part of the same cage; his skin follows the cage smoothly in the vertex shader (torso only); creases drawn in the coat shader where the leather is slack. Only runs while the bag is open. The rider's arm is a capsule the cage can't pass through.

Replay (AGENTS.md section 9): DONE in 1.8.21-Duffle b (horse-done.md). Later scenes (Repair) add their own `REC_X` entry.

Order: 1 seam + flaps with the leather lining, 2 cavity + apple pile, 3 saddle off / on, 4 rider hand animations, 5 horse eating + the jealous head, 6 Empty shrug, 7 Golden light flashlight, 8 join everything into one sequence, add the button and the Dev controls.

**Repair / maintenance mode (user, 2026-12-12; plan only):** an alternative to the duffle bag snack, built in its own
fork `steampunk.html` (user, 2026-12-12: changed from "inside `duffle-bag.html`"), copied from `duffle-bag.html`, label
`<duffle version>-Steam`, title `Horse - steampunk`. Picked like the other scenes (a 🔧 Repair scene next to Apple /
Empty / Golden light), plus its own Dev buttons.
1. The rider stops, gets down and takes the saddle off (same as the snack).
2. He presses an invisible button on the horse's side. If the camera moves in to look at the "button", he pats the horse's
   back twice instead, so it is never seen (user).
3. Steam / smoke puffs from the middle of the horse, splitting him into front and back halves like today's two-headed
   horse cut. The steam also covers the loading of what's inside (user).
4. The two halves slowly slide apart, revealing that he is secretly a Victorian steampunk robot horse: wooden and metal
   (brass / iron?) shafts, all steam powered. On a closer look there are many clever moving parts that make sense
   (user): Claude's suggestions - crankshafts and connecting rods running to the legs, a flywheel, gears meshing,
   a small boiler with a pressure gauge and a whistle, pistons puffing in time, belts and pulleys, a governor spinning.
5. What powers him: a treadmill inside. Who runs on it waits for the multi-horse rewrite (more than one character):
   another copy of the same horse with a rider, or a hamster (user).
6. Maintenance (user): he oils the joints, then pulls a wrench out of his side pocket and tightens a loose screw.
7. Closing (user): the halves slide back together, the steam clears and the seam vanishes; saddle back on, rides on.
Works on the normal horse and the two-headed horse (user); on the two-headed horse the split is at the waist join.
Metal (user, 2026-12-12: going with Claude's pick): blackened iron for the frame and the big shafts (strength, reads dark
behind everything), brass for the gears, gauge, fittings and whistle (the warm Victorian shine), copper for the steam
pipes, oak for the wooden shafts and the treadmill.
Open: the inside matches how far the halves part (only parts near the cut are built); long horse later.
Uses the shared per-pixel cut shader (the same one the Ring and the zip call). Before the rewrite: the reveal without
the treadmill runner; after it: the treadmill runner.
Build order (`steampunk.html`):
1. Fork + scene slot: copy `duffle-bag.html`, add the Repair scene to the picker and Dev > Duffle bag (play Repair,
   force each stage). Reuse the snack's stop / dismount / saddle-off / saddle-on / mount.
2. Hidden button: rider reaches to the horse's side, press pose. Camera guard: if the camera is close and aimed at
   the spot, he turns it into two pats on the back instead.
3. Split: steam burst from the middle (reuse the pushmi smoke puffs), the cut at the middle via the shared cut shader
   (waist join on the two-headed horse), halves slide apart on the ground with legs stepping, not skating. Cut faces
   capped so he's never seen as a hollow skin from outside.
4. The machine, built only near the cut (as far as the halves part): iron frame + big shafts, oak shafts, brass
   gears / gauge / whistle / fittings, copper steam pipes. Materials: iron dark and rough, brass and copper metallic
   warm, oak with grain in vertex colour.
5. Moving parts that make sense, all driven by one crank angle: flywheel, crankshafts + connecting rods running
   towards the legs, meshing gears (ratios that really mesh), pistons in time with the crank, belts and pulleys,
   spinning governor, boiler with a twitching pressure gauge, small puffs from the pistons.
   Seeded machine (user, 2026-12-12): every time he opens, a new seed builds a different machine, so no two
   repairs look the same. The generator always makes a machine that works:
   - Fixed anchors: the boiler (steam source) and the drive points where the legs' rods leave each half; everything
     else is generated between them.
   - Backbone crankshaft (user, 2026-12-12): in every machine, a main crankshaft runs along his backbone, withers to
     croup, following the spine's curve with universal joints; the legs take their drive from its cranks (rods
     down to the shoulders and hips). It splits at the cut with a claw coupling: the two halves of the coupling slide
     apart with the body halves and mesh back together on closing (a clunk). On the two-headed horse it runs the
     whole shared back, through the waist join. The seed picks its details (number of cranks, bearings, which
     parts hang off it), not whether it's there.
   - Built as a chain from the boiler to the legs: boiler -> 1-3 pistons -> the backbone crankshaft -> a random path of parts to each
     leg (gear trains, belt + pulleys, chain + sprockets, rocker arms, cams), with flywheel / governor / gauges /
     whistles as random extras hung off the chain.
   - Rules so it makes sense: gears that touch have matching teeth and turn the opposite way, speeds follow the
     ratios, belts run tight between pulleys, nothing passes through anything else or the skin, every moving part
     is driven by something (no part spins on its own), the chain reaches every leg.
   - The seed also picks the details: number of pistons, gear sizes, pipe routes, which brass fittings, gauge faces.
     Materials stay the same (iron / oak / brass / copper).
   - Maintenance follows the machine: the squeaky joint and the loose screw are on parts that exist in this build.
   - Seed in the floating camera menu (user, 2026-12-12): while the horse is open, the menu shows this machine's
     seed so interesting designs can be saved. Tap it to copy; a 16 px seed box there to type a saved seed, used for
     the next opening (then back to random).
   - Dev > Duffle bag: the same seed, a dice button for a new machine, and a lock to keep one seed while testing.
   - Same rule on the two-headed horse (one machine across the waist join).
6. Treadmill (oak slats, iron rollers) turning with the crank; empty before the rewrite (no runner).
7. Maintenance (user, 2026-12-12): each opening picks at random - Oil (oil can on a squeaky joint: a drip, the squeak
   stops) or Screw (wrench from his side pocket, tightens a loose screw that wobbles until it's tight), about 45% each;
   rarely Both (~10%), the longer cutscene: oil first, then the screw. Dev > Duffle bag: buttons to force Oil / Screw /
   Both.
8. Closing: halves slide back, steam clears, seam fades (cut shader off), saddle on, mount, ride on.
9. Two-headed horse support, then a test (tests/horse-tests/steam1.js) and Playwright desktop screenshots of each stage.


### Slim body and bendy spine (user, 2026-12-15): Stage A in `slim-body.html` (2.0.04-Slim), not merged
Goal: give the horse (and the pushmi-pullyu) the body shape and flexibility of the user's "kangaroo sisters" pose
sketches: a deep ribcage, then a waist that pinches in and tucks up, and a back that can curl, arch and twist
(handstand, curled on his back, crunch). Today he lies on his back like a sausage (Apple basket / High five shots).

Why he looks like that now (main 2.0.04, `horseAnatomy()` ~line 1162):
- The barrel is three round cones, `chest` (r 0.335 / 0.34), `ribs` (0.34 / 0.305) and `loin` (0.305 / 0.25), all
  with `sz` ~0.9. That keeps him ~68 cm deep right back to the loin, and only slims to ~50 cm at the hips.
- The trunk has no real spine: `ribs` sits on the same point as `body`, so the trunk only bends at `chest` and `loin`
  (a stiff plank hinged at the shoulders and hips).

Things that follow the new shape by themselves (they sample the mesh / field): the pushmi trunk profile
(`pmSmoothProfile`), the long horse skin profiles, the duffle bag, and in `buildTack()` the pad width, flaps,
stirrup leathers and the rider's knee / ankle (`topY` / `sideZ`). The seat, pommel and cantle sit on the topline,
which doesn't change.

#### Stage A - slim barrel (`slim-body.html`, from main 2.0.04): built 2026-12-15, waiting for the user
Rule (user, 2026-12-15): the regular horse and the long horse stay classic (until the long horse has to climb a ladder or
stand up with several pairs of hooves off the ground); the pushmi-pullyu and the small horse-form rider are slim.
Built: slim barrel that already narrows behind the girth, so the short pushmi's join (x 0) is a waist too (waist x -0.2:
39 cm deep / 26 wide vs chest 73 / 60; join: 49 / 32). Body = Classic (default): one-head horse classic, the pushmi slims -
per-vertex offsets worked out in the background, blended on the CPU, waist profile blended too. Pop / Squeeze: squash and
stretch hand-over (the waist's volume runs into the second horse, and back); Ring / Camera / Magic / Poof: even blend
(user: don't touch the smoke transition). Dev > Slim body > Slimness. Body = Slim: slim always (moves to Dev later, user).
Rider ankle rule, basket on the slim waist, `pmSmooth` ears fix. Still open in Stage A:
- Small horse-form rider (saddle-up.html, Saddle up role): make it slim once that fork rebases onto this. Suggested hook:
  give it its own `slimG` (slimPrep on its mesh) and `slimApply(C, 1)` - nothing in slimApply is pushmi-only except the
  back half's buffer and pmProfBlend.
- Hand-over timing is by the clock (1.6 s going two-headed, 0.9 s back), not tied to each transition's own progress.
- With a rider: the saddle flaps / girth are built on the classic body, so on the slim pushmi they stand off the waist.
- Body = Slim only: long horse sections are their own straight tube (classic depth) behind his slim waist; saddle flaps
  stand off the body; the waist no longer touches the ground lying down.
Original plan:
1. Taper the `ribs` cone (about 0.30 -> 0.22, back end raised ~1.235 -> 1.27) and pinch the `loin` (about 0.21 / 0.20,
   centre ~1.32, `sz` ~0.78), plus an optional `sub` tuck under the loin like the long horse's flank tuck. The chest
   cone stays as it is. Topline unchanged.
2. A Body switch, Slim / Classic, with Classic as the default, so main's golden frames still match.
   The field is baked into a mesh, so this is a preset or type (its own anatomy, like the cheetah), not a live slider.
3. Tack that follows the body:
   - `setTack()` builds the saddle only once (`if (!A.tack)`): rebuild it whenever the body shape changes.
   - The rider's ankle is measured at `T - 0.58`, low on the belly; on a tucked waist his lower legs would angle in
     under the horse. Never let the ankle come further in than the knee.
   - The rider's hip width is fixed (`s * 0.115`): check it in screenshots.
4. Check the poses that rely on belly height: lying down / sink depth (`PM_SEAL_D`, `BELLY`) and the apple basket on
   the upturned belly (`ROLL_H + 0.22`).

#### Stage B - girth (in `saddle-up.html`, the Saddle up role; independent of Stage A)
5. The girth is two 18 cm stubs at x 0.06 (`limb(P(0.06, y1, ...), P(0.06, y1 - 0.18, ...))`), ending ~15 cm above
   the belly, with nothing under it, and ~34 cm behind the elbow. Move it forward into the girth groove (about
   x 0.25-0.30, inside the unchanged chest) and make it one band that wraps under the belly, measured with `sideZ`.
6. The unbuckle / buckle reach is hard-coded: `dufBodyW(0.02, T - 0.42, -0.21)`. Point it at the real girth buckle,
   saved when the tack is built. (Same code in `duffle-bag.html`; it picks this up when it merges.)

#### Stage C - bendy spine (own fork, after Stage A is in main)
7. Split the trunk into a chain of 4-5 back bones (chest -> T1 ~0.20 -> T2 ~0.00 -> L1 ~-0.20 -> L2 ~-0.40 -> hips)
   and blend the barrel's skin across them so the waist bends smoothly. This is the same bendy spine the rearing
   bowl-back and the ragdoll need, so build it once for all three. With a slim waist the hind legs can then fold
   against the body without the `HIND_SPLAY` workaround.
8. Rework the idles (pushmi pose set A/B, lying, Apple basket, High five) so they actually curl and arch, using the
   kangaroo sisters sketches as the pose reference.

Merge order: A and B can each go into main once approved, in either order. C waits until A is in, because the
spine has to blend the new barrel. Other forks get it when they rebase onto main.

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

### Melting (user, 2026-12-12): IDEA, not started
User: melt the horse like ice cream on a hot summer day - he sags, drips and pools into a puddle (reference: a
cartoon deer slumped into a glossy goo puddle, drips off the chin; art by ©KW, saved as
[docs/references/melt-reference.jpg](references/melt-reference.jpg)). The rest below is the agent's assessment of what
it takes, as of horse-main.html 1.8.x.

What's there already: the coat is drawn through 13 `onBeforeCompile` patches (incl. the coat shader with `aDent`),
and the long horse has one continuous skin (1.7.7). So the melt can be a shader pass, not new geometry.

What it takes:
1. **Melt pass in the coat shader** (one `uMelt` 0..1 uniform plus `uFloorY`): after skinning, push each vertex down
   by `uMelt * (height above floor)`, clamp at the floor, and spread it outward near the floor (`xz *= 1 + k*uMelt`)
   so the body flattens and widens into a puddle. Noise on the drop amount for lumpy, uneven sagging. Thin parts first:
   ears, tail, muzzle, lower legs (a per-vertex "thinness" attribute, baked once at load).
2. **Same pass on every material that moves with him**: mane / tail hair strands, hooves, eyes, the long horse skin,
   pushmi sections. Easiest after the multi-horse rewrite (M1-M3), when there is one material list per horse.
3. **Wet look**: lower roughness and raise specular as `uMelt` goes up; slight colour darkening where it pools.
4. **Drip start points: the user picks them** (user, 2026-12-12). The agent makes a first pass (auto-placed on
   low-facing spots), then the user chooses where drips start: tap on the horse in a Dev > Melt edit mode to add /
   remove / drag drip points, stored per horse type as bone + local offset so they follow the body; saved with the
   other settings. The auto pass only seeds the first set.
5. **Drips**: a small pool of instanced teardrop meshes spawned at the drip start points (step 4), stretch,
   thin, bead at the tip, fall and join the puddle. Cheap on iPhone if capped (say 24).
6. **Puddle**: a flat disc / decal under him whose radius grows with `uMelt`, glossy, reflecting the sky colour.
7. **Gaits while melting**: the gait code keeps running on the skeleton; the shader just drags the result down, so a
   half-melted walk or a melting gallop comes for free. A Melt slider in Dev first, then maybe a "hot day" scene.
8. **Un-melt** (optional): play `uMelt` back to 0, drips run backwards into him.
9. **Replay** (P7): record `uMelt` and the drip state like the pushmi shader values.

Risks: shadows and X-ray need the same displacement (the depth material needs the patch too, or the shadow stays
horse-shaped); the Ring portal per-pixel cuts must still line up; fps on iPhone (one extra noise lookup per vertex is
fine, physics fluid is not - no real fluid sim).

### Ragdoll for every animal (user, 2026-12-08)
User: ragdolling for all animals - long, weird or pushmi-pullyu. It may need considering during the multi-horse
rewrite so that it doesn't have to be rewritten again. Not the rider's "Rag doll" trot style, which is springs on him.

Built after the rewrite. User's calls (2026-12-08): order = plain horse, long horses, the weird ones, then the other
animals last; start with fully limp. The rest below is the agent's suggestion.

#### What the rewrite must leave room for (M1-M3; no ragdoll code yet, golden still matches)
1. **A body is a graph of parts, not "one horse".** `A.parts` (trunk pieces, necks, heads, leg chains, tails) and
   `A.joints` (which two parts, where). No fixed 4 legs, 1 head, or "front leads back" in shared code. A long horse is
   a longer chain, a pushmi-pullyu has a front at both ends, a multi-headed horse has several necks on one trunk part.
   Same slots as types T9 ("type + look + slot"). Horse separation is then removing a joint.
2. **Physics numbers come from the type.** `TYPES.x` has room, per part, for mass, capsule size and joint limits (or
   they are worked out from the anatomy shapes), scaled with `A.scale` (M5). No ragdoll written by hand per animal.
3. **One pose pipeline, in one order:** animation (gait, rear, turns) -> target pose -> a *pose override* step (does
   nothing for now; the ragdoll goes here, blended 0-1 per part) -> final bones -> everything that follows the body.
4. **Followers read the final bones only:** skin, hair springs, saddle and rider, cart hitch, long sections, X-ray,
   hoof sounds, shadows, camera, replay recorder. Never `state.x / heading / phase`, or they stay standing when he falls.
5. **The root may be anywhere:** on his side, upside down, off the ground. No "root is upright at ground height"
   outside the gait code.
6. **Long sections need real bones on `A`,** not only a place on the recorded path: a fallen body doesn't follow the
   path. The path must be re-seedable from where the body lies, so he can get up and walk on. Same bones as the bendy
   spine and the whole-body solver (steps above), so design the three together.
7. **Each animal has a mode** (`A.mode`: animated / falling / down / getting up), so one can be down while another walks.
8. **Rename the rider's `ragdoll` variable** (e.g. `riderBounce`) in M3, so the two don't clash.

Check before merging M3: a test sets the override on one animal to a made-up pose (on his side, 1 m up). Skin, hair,
rider, cart and sections must all follow, and turning it off must bring him back to the golden frames.

#### Building it (after M3; needs foot planting + bendy spine for the long horse)
- R1 plain horse: goes limp (a button), falls, settles, gets up. Getting up shares poses with "Lying down" below.
- R2 long horse: every section falls; partial ragdoll (one stretch limp, the rest walking); lies on his own body.
- R3 weird bodies: pushmi-pullyu, multi-headed; separated halves.
- R4 other animals: any type and scale (types T1+), mixed types, 2-legged, winged; riders (thrown off, see v1.4).
- Phone cost: 200 sections can't all be simulated in full. Suggested: one capsule per far section, full legs only near
  the camera, sleep once settled, fixed time step.
- Physics: own position-based solver (chains, joint limits, ground) suggested over a library: one file, and it fits
  hair springs and the section chain. Decide with a small test at R1.

#### Open questions for the user
- What sets it off: a button only, or also crashes, tripping, being hit?
- (Answered: limp first. Bracing / trying to stay up, Euphoria style, can come later through the per-part blending.)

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
