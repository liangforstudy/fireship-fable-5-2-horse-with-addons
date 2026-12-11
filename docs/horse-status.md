# Horse status log

Where things stand: main page version, what's left in order, bug reports and their state.
Moved out of horse-roadmap.md "Current status" on 2026-12-12 (user's ask); last updated there 2026-12-09.
Plans: [horse-roadmap.md](horse-roadmap.md). Done work: [horse-done.md](horse-done.md). Who does what: [coordination.md](coordination.md).

Main page: Version 1.8.9 (2026-12-09: pushmi-pullyu + backing steps + seal crawl merged, user approved). Before that 1.8.8 (2026-12-07: crossing test, replay recorder, coming down after crossing). Before that, 1.8.4 (2026-12-06: long horse Test scenes, Cross toggle, elbow cap, wider hump; on top of 1.8.3 apple handover picker / Giddy up! with the cart behind 6+ legs). The pre-rewrite merges are in (wind 1.7.10, skin / camera 1.7.11, gait fix
1.7.13, long horse path / clipping 1.8.0); next is the M0 golden baseline from 1.8.0 (docs/coordination.md).
What's left, in order (summary; details further down):
Crossing fork (agent 6, crossing-test.html 1.8.8-Crossing, merged as main 1.8.8 2026-12-07; done parts in docs/horse-done.md). Still open:
a picture-in-picture second test view (reuses the kept
split-screen code); the errors it was made to show (animation and skin where his body crosses itself) go to the long
horse roles.
0. Tail root fix: DONE, merged into horse-main.html as Version 1.7.3 (2026-12-03 19:00).
1. Remaining bug fixes on the main page (next agent asks the user for its role and the bug list).
   Bug reports (user, 2026-12-04; not assigned yet - the user gives each one a role):
   - Saddle sinking into the body + the anthro rider's bulb hooves clipping the stirrups: AFTER THE REWRITE (user,
     2026-12-04 17:03: "we will fix this after the rewrite"). Cause, before numbers (saddle1.js), the shared fix and
     the English / Western saddle types: docs/rider-saddle-types.md.
   - [MERGED as main 1.8.0 (2026-12-05). Step 1 + 1b DONE in long-horse-test.html 1.7.11-Long: steer away + fence (looks ahead, squeezes
     through, stuck timer -> Auto clips) + walked 90s + Clip toggle + Cornered picker (Auto / Steer / Clip) - see
     docs/horse-done.md. The rest of the ladder (jump, stoop, push aside, back up, untangle; stop and wait folded into
     Steer) DONE 2026-12-05, same file. Crossing at a walk DONE 2026-12-05. Floating / hitbox: DONE 2026-12-05 (walk on his back, rest on it when stopped). Test scenes, Cross toggle, elbow cap, wider hump MERGED as 1.8.4 (2026-12-06). Still open: final order; the rest goes to the rewrite (Multi-horse rewrite, Steps: Long horse leftovers).]
   - Long horse only (user confirmed; the plain horse is fine): Spook and the 180 turn make him clip into himself, as
     if his own body weren't a hitbox. Likely cause: the sections follow the path, so turning on the spot folds the
     chain back through his body. Long horse role.
     User (2026-12-04): keep the old behaviour as a toggle next to the fix - both live side by side, the fix on by
     default (follow the Show hidden rules if the toggle only applies to long horses).
     When he's cornered by his own body (so the fix doesn't leave him stuck): 8 ideas (user + agent, 2026-12-04).
     User's calls (2026-12-04 16:34): steer away FIRST - a path-finding look-ahead that sees and plans what's ahead
     of the horse, for the horse; untangle is in - his bum reverses along his own path the way the long pushmi-pullyu
     will later (works for a normal long horse too); clip through LAST, only if nothing else works. Steer away
     (user, 2026-12-04 19:58, replaces the 19:14 wide U-turn): wall-following - a 180 / Spook scans once, commits
     to the clearer side, turns until feelers touch his own body, then slides along it like a fence and peels away
     past his tail; steering into his own body slides the same way; a loop exit drops to the next ladder step. Side
     (user, 20:08): always the open side, never the pocket his own body wraps round (unless the player steers into it);
     tie = weigh, then coin flip (also for a 2nd long horse). Round / across / back moves: one owns the turn. Stop and
     wait is built last. The other 5
     (stoop, stop and wait, jump it, push aside, back up / refuse) the user wants to SEE in action before picking
     their order. Ladder, debug picker and build order: docs/coordination.md.
   - Slow stop on a long horse: section legs' after-stop shuffle fixed, merged as 1.7.13 - see docs/horse-done.md. Open: the user
     may mean a longer stopping DISTANCE with more sections; not reproduced (same for 0-30 sections), waiting for a recording.
   - Front-type section leg pairs look lighter than his own front legs: DONE, merged as 1.7.13 (agent 3,
     2026-12-05, user's pick: copy his real front legs) - see docs/horse-done.md. The gallop float (front-type
     pairs 3-4.5 cm high) is fixed too ("ground the stance", 1.7.12-Gait).
   - NON-PRIORITY BUGS (user, 2026-12-05): may be fixed after the multi-horse rewrite, or never. The M0 golden baseline
     frames are allowed to record this behaviour (don't block the baseline on them).
     - At the gallop, his OWN hind hoof sinks ~11 cm into the ground for a moment (on main too; found by frontleg1.js).
     - At the gallop, a section's hoof can dip 2-4 cm into the ground for an instant as it lands (1.7.13
       "ground the stance", GROUND_EASE 0.04 s: quicker = less dip but a jolt in the body).
   - [DONE, merged as main 1.8.0 (2026-12-05): sections past the path end carry on straight back.]
     Long horse: sections added while he stands still bunch up at the end of the short saved path until he walks
     (user, 2026-12-04: a bug). Fix idea (user): extend behind instead of bunching up - when the saved path is
     shorter than the horse, continue it straight back along his body's heading, so new sections line up in a row
     behind him; the real path takes over once he walks. Long horse role.
   - Camera close-up Fade hiding the legs: DONE, merged as Version 1.7.11 (agent 2) - see docs/horse-done.md.
   - Close-up ghost strands with keep out + fade (camera over his croup): DONE, merged as Version 1.8.2 (agent 2) -
     see docs/horse-done.md. Still open: camera over his withers
     looking back along a long body shows the first sections' shoulder / hip rims as arcs through his faded front body
     (same on main; cause not found yet).
   - Amber pulse on the 90 / 180 / Spook buttons: DONE, merged as 1.7.13 (agent 3) - see docs/horse-done.md.
   - Open-items review (2026-12-04 09:08-09:35, long horse / skin agent + user):
     - BUGS (fix before the rewrite): the faint leg edge at the gallop with very short gaps (0.5 m sliders) and the ~1.2 s
       loading step: both DONE, merged as Version 1.7.11 (agent 2, 2026-12-04) - see
       docs/horse-done.md. Plus 3 and 4 above. Also add to the clipping bug above:
       with 200 sections curled round, where the ring crosses itself the body passes through the other part of the
       line (user's iPhone shot).
     - Tail jitter during Giddy up!: DONE, merged as Version 1.7.10 (agent 5) - see docs/horse-done.md.
     - BUG (agent 5 -> long horse agent, 2026-12-04): Long horse with 1-3 sections, at the start of "Giddy up!" his own hindquarters drop ~4.5 cm in ~0.1 s and stop dead, and rise the same way at the end (`rw = sstep(0, 0.12, rearR)` in updateLong ramps the crouch over only the first 12 % of the rear). Fix idea: ramp the crouch over the whole rise (e.g. on `state.rear` time) so it eases in and out. Found by agent 5 (wind) with tailjit1.js; the tail already rides over it since 1.7.10.
     - Phone fps (user's iPhone, 1.7.8, Auto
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
5. After the rewrite: wind and rider carry on (rider: saddle types + the two saddle bugs, docs/rider-saddle-types.md), horse separation, rider as a second animal, horse types T1+.
6. Not started / on hold: horseback polish P2 (gait life; planned 2026-12-05, see "P2" below, lands after M3) and P3 (dust, sounds, camera; planned 2026-12-05, see "P3" below, lands after M3), P4 saddle (on hold),
   harness on the last front pair with the cart, clumsy mounts / thrown
   off, Horse on its own (AI), pushmi-pullyu, multi-headed horse, ragdoll for every animal (the rewrite leaves room for it), merge into Mixmo.
