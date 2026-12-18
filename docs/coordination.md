# Coordination plan - who does what before the multi-horse rewrite

Plan from the main agent (2026-12-04), user's calls marked. Rules for how agents work: [AGENTS.md](../AGENTS.md).
The bugs themselves: [horse-roadmap.md](horse-roadmap.md), "Current status". Done work: [horse-done.md](horse-done.md).

Roles are still given by the user. This page is the suggested split; an agent starts only when the user says so.

## Assignments (one fork file per agent, so no two agents edit the same file)

| # | Role | Fork | Bugs | Status |
|---|---|---|---|---|
| 7 | Pushmi-pullyu (user, 2026-12-09) | `pushmi-pullyu.html` (1.8.8-Pushmi = main 1.8.8, forked 2026-12-09) | New feature, not a bug fix (user chose to start it as a fork before the rewrite). Phase plan: horse-roadmap.md, "Pushmi-pullyu". Expected hot spots: updateLong / path code (shared with agent 1), brainUpdate, horse root, drawer UI | P1a (short pushmi-pullyu) + Squeeze / stretch jog done by Claude (2026-12-09). P1b (long pushmi-pullyu): user first gave it to agent 1, then (11:48) told Claude to take that role - Claude is doing it in pushmi-pullyu.html. Steps 2a + 2b pushed (back head at the end of the line, sections snap in on Squeeze / stretch, back-half pairs face the back head); cart shelved (user, open questions in the roadmap); P1a/P1b, P2 lead switch, P4 Giddy up!, legs passing outside when squeezed done. Handed to the next agent (user, 2026-12-09 13:18). Open: P3 One head steers, P5 joke button, P6 seed, cart (shelved), reins to the rider's head, smoother hand-over at speed, faint crease where the back head meets the last section |
| 7b | Pushmi-pullyu backing steps (user, 2026-12-09) | `pushmi-backing.html` (1.8.8-Backing, forked from pushmi-pullyu.html) | The back half's planted-foot steps looked off going backwards (user's shots at a canter). Hot spots: none outside pmUpdate's leg loop + a drawer button | Backing + Short steps pushed (2026-12-09). Handed to the next agent (user, 13:18): canter / gallop choice open (roadmap 4b), then merge into pushmi-pullyu.html when the user approves |
| 6 | Crossing (user, 2026-12-07) | `crossing-test.html` (1.8.8-Crossing = main 1.8.8, merged 2026-12-07, user approved) | Test bench, not a bug fix: Walk over himself scene + Side / Low test camera to see the long horse's animation and skin errors where his body crosses itself, and a replay recorder for any scene. Hot spots: main loop (time scale / pause, recorder, camera follow on past frames), drawer UI (Dev → Replay above Test scenes, Test scene + Test camera rows), keydown handler (, . ← →, numpad 1 / 3 / 0), sound functions wrapped, haptics off in Dev | Working copy; merge into main only when the user approves |
| 5 | Wind | `wind.html` (1.7.10-Wind = main) | Tail jitter during Giddy up!, with and without sections | DONE, merged as 1.7.10 (2026-12-04) |
| 4 | Rider off/on | `rider.html` | Saddle sinks into the body (saddle anchor hot spot); anthro rider's bulb hooves clip the stirrups | rebased to 1.7.9-Rider (= main, nothing to merge); both bugs moved to after the rewrite (user, 2026-12-04 17:03) - docs/rider-saddle-types.md |
| 3 | Horseback polish (opencode may take this role) | `gait-fix.html` (1.7.13-Gait = main 1.7.13) | Longer horse takes longer to stop (`BRAIN.D` / `LONG.n` in `brainUpdate`) - fix is distance based, see "Slow stop on a long horse" below; amber flash on 90 / 180 / Spook buttons while they run (drawer UI hot spot, CSS class); front-leg pairs on body sections look lighter than his own front legs (user, 2026-12-05) | Started 2026-12-05. Amber pulse + slow stop fix pushed (waiting for the user to confirm the stop); front-type pairs now copy his real front legs, ground the stance at the gallop (user's pick); Giddy up! pulse + rebase onto 1.7.12, gallop join step fix. MERGED as main 1.7.13 (2026-12-05, user approved). Open: slow stop by distance (waiting for a recording) |
| 2 | Long horse - skin / camera | `horse-skin.html` (1.8.2-Skin = main 1.8.2; close-up strands fix merged 2026-12-06, user approved) | Close-up Fade hides legs; faint leg edge at the gallop with 0.5 m gaps; ~1.2 s loading freeze (split the section sculpt into loading-toast steps) | DONE, merged as 1.7.11 (2026-12-04, user approved; went ahead of 3) |
| 1 | Long horse - path / clipping | `long-horse-test.html` (1.8.4-Long = main 1.8.4) | Spook / 180 self-clipping + the 200-section ring crossing itself (old behaviour as a toggle, fix on by default); sections bunching while he stands (extend the path straight back); NEW from agent 5: hindquarters drop 4.5 cm in 0.1 s at the start of Giddy up! with 1-3 sections (see horse-roadmap.md) | Started 2026-12-04 13:32 (user: "stop 3, start 1"). Step 1 pushed: steer away (wall-following) + fence + Clip toggle + Cornered picker (Auto / Steer / Clip). Step 1b pushed 2026-12-05: fixes for the user's 200-section bugs (crawl in a channel, gallop through a dead end, 90 + 90 spin) - see horse-done.md. Then squeeze speed by gap width + queued + / - presses while loading (user, 2026-12-05). Rest of the ladder pushed 2026-12-05 (jump, stoop, push aside, back up, untangle; Auto goes across before braking; stop and wait folded into Steer) + path-growth fix + bunching fix. Then crossing himself at a walk (user). Then standing ◀ ▶ turns (ease in, touch) and over his body: walk on his back / rest on it when stopped (user's drawing, 2026-12-05). MERGED as main 1.8.0 (2026-12-05, user approved). Then (2026-12-05 user) in-game Test scenes (gallop at himself, stuck between halves) + Stand-vs-untangle fix, in the fork. Then (2026-12-06 user) elbow cap on standing ◀ ▶ turns, scenes grow his body, Cross toggle (Slow down / Keep going), wider hump over a crossed stretch. MERGED as main 1.8.4 (2026-12-06, user approved). Open: 180 / Spook from a stand to be rebuilt on the ◀ ▶ system in the rewrite (channel clip until then), skin contact where he crosses himself (whole-body solver), the Giddy-up drop, forced untangle in a channel (0.74 m), ladder order + whether the Cornered picker stays |

Watch: agents 1 and 3 both touch `brainUpdate` and the path code - name those hot spots in every commit.

## Merge order
2026-12-18 (user): **Waist fix** role given to Claude - `pushmi-waist-fix.html` forked from main 2.0.04 (`2.0.04-Waist`): the two-legged pushmi-pullyu's box of overlapping skin at the waist. Fixed in the fork, waiting for the user; merge before the sculpt (export.html).
2026-12-18 (user): **Saddle types** role given to Claude - inside `saddle-up.html` (not a new fork): the three realistic saddles, Treeless -> English -> Western, after a shared fit (docs/rider-saddle-types.md).
2026-12-16 (user): Export role given to Claude - `export.html` forked from main 2.0.04 (Dev > Export GLB for sculpting / painting in 3D Editor). Not merged.
2026-12-13 (user approved): Rewrite.html (M5) -> main 2.0.03 (straight copy, main was 2.0.02; golden 14/14 match on main, 177 s); then saddle-up.html forked from it (Saddle up role: Claude).
2026-12-13 (user approved): Rewrite.html -> main 2.0.02 (main was still 2.0.01, the fork's base: straight copy; golden 14/14 match on main, 157 s). Next in the fork: M5.
2026-12-13 (user approved): Rewrite.html (M1-M3) -> main 2.0 (main was still 1.8.28, the fork's base: straight copy; golden 14/14 match on main 2.0, 163 s). Forks rebase onto 2.0 with tests/rewrite-tools/ first.
2026-12-13 (user approved): duffle-bag.html 1.8.25-Duffle (Snack replay, REC_X, recorder who-holds-what, bag throat / smooth slot) -> main 1.8.26.
2026-12-12 (user approved): animations.html 1.8.41-Anim -> main 1.8.23 (base pushmi-pullyu 1.8.39 @ 21d2621).
2026-12-12 (user): replay rule (AGENTS.md section 9) - each animation's owner records it in their own fork. Duffle bag Snack replay -> duffle-bag.html (Duffle bag agent); idles already record in animations.html. DONE in duffle-bag.html 1.8.21-Duffle b; merging it brings `REC_X` and the recorder's parent tracking (recFill / recApplyObj, hot spot: recorder) to main.
2026-12-12 (user approved): pushmi-short-kick.html 1.8.41 -> main 1.8.22 (base pushmi-pullyu 1.8.38); pushmi-double-kick.html deleted (user).
2026-12-12 (user approved): pushmi-pullyu.html 1.8.46 -> main 1.8.20, then duffle-bag.html 1.8.19-Duffle -> main 1.8.21. Next: one of pushmi-double-kick / pushmi-short-kick (user picks), then animations.html (still in progress; rebase it onto main first). Texture on hold.
2026-12-13 (user approved): bugs-fixes-on-main.html 1.8.23-Fix -> main 1.8.24, then pushmi-pullyu.html 1.8.47 (soft waist slit fix) -> main 1.8.25 (three-way each, base main 1.8.23; only the version line overlapped).
2026-12-10 (user approved): pushmi-pullyu.html 1.8.26-Pushmi (transition odds, reins follow the rider, ends rules / pmEnd, Dev transition buttons grey out = the drawer-jump fix) -> main 1.8.19. Main had not changed since 1.8.18, so 1.8.19 = the pushmi page (title Horse).
2026-12-10 (user approved): pushmi-pullyu.html 1.8.21 (camera on 180, transition renames) + pushmi-pinch-out.html 1.8.18 (one to two from the tail root) -> main 1.8.17. Recorder and texture not merged.
2026-12-09 (user approved): pushmi-seal.html -> pushmi-backing.html -> pushmi-pullyu.html -> main 1.8.9 (three-way each; main had not changed since the pushmi fork, so 1.8.9 = the merged pushmi page). horse-texture.html is ON HOLD (user), not merged.
Wind (5) first, since it starts first. Then 3 -> 2 -> 1 (4's saddle bugs wait for the rewrite) (smallest first, the big path change last). After all
of them: record the M0 golden baseline from the main page (done 2026-12-12, from 1.8.19) and fork `Rewrite.html` (user's name, 2026-12-12).
2026-12-04: agent 2 merged first, as 1.7.11 (user's approval), ahead of 3. Agents 3 and 1: rebase your fork onto
main 1.7.11 (base 1.7.10, three-way) before your own merge - 1.7.11 touches updateLong (skinNeighbours), the coat
shader, buildLongShapes (now the longSteps generator) and legVariant.
2026-12-05: agent 3 merged as 1.7.13 (user approved). 1.7.13 touches updateLong (section leg replay, heights,
groundPair, join easing), makeKind F (6-bone front legs + hooves, new bone indices), rearBend, poseTrunk and the
drawer CSS (.busy pulse).
2026-12-05: agent 1 merged as 1.8.0 (user approved), on top of 1.7.13. All four merges in the order are done (agent 2's
work was already in at 1.7.11; agent 4's saddle bugs wait for the rewrite). Any fork still to merge rebases onto main
1.8.0 (base = the main version it started from, three-way) - 1.8.0 touches updateHorse (speed target, turning,
backing up, root lift / pitch), updateLong (path recording, section lift / fold, hips, groundPair's ground height),
solveAllLegs (front fold) and the drawer (Cornered picker). Next: the M0 golden baseline from main 1.8.0.

## Text can't be selected anywhere (all pages, found 2026-12-05)

User (iPhone): no text can be selected on any page, not even the version number. FIXED on main as 1.7.12
(2026-12-05, user approved). Forks still have the bug until they rebase onto 1.7.12 (or copy the edits below).

Cause - three layers, all from the 1.7 iOS guard, copied into every fork:
1. CSS `html, body { user-select: none }` and `* { -webkit-user-select: none; user-select: none; -webkit-touch-callout: none }`.
2. Script: `document.addEventListener('selectstart', ...)` cancels every selection outside text fields, and the
   `contextmenu` listener blocks the long-press menu outside text fields.
3. That `selectstart` listener also throws (`e.target.closest is not a function`) whenever the target is a text node.

Fix (tested with `tests/horse-tests/sel1.js`): keep "no selection, no callout" only on the game view and the controls,
let everything else select normally.
- Drop `user-select: none` from `html, body`, and drop `-webkit-touch-callout` / `user-select` from the `*` rule
  (keep `touch-action: manipulation` and the tap highlight there).
- Add: `#view, #toast, #split, button, label, select, input[type=range], input[type=checkbox], input[type=radio]
  { -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; }`
- In the iOS guard block replace the `contextmenu` / `selectstart` listeners with:
  `const NOSEL = '<same selector>';`
  `const noSel = e => { const el = e.target.nodeType === 1 ? e.target : e.target.parentElement; return !!(el && el.closest(NOSEL)); };`
  and `preventDefault()` only when `noSel(e)`.
- Hot spots: drawer CSS (top of the style block) and the iOS guard block. Nothing else changes; the double-tap guard stays.

Forks: pick it up when you rebase onto main 1.7.12 (agents 1 and 3; base 1.7.11, three-way - it only touches the
style block top and the iOS guard block), or copy the same three edits into your
own fork if the user wants it there sooner. Nobody else edits your fork for this.

## Slow stop on a long horse (agent 3)

Who: opencode is allowed to take the role of agent 3 (user, 2026-12-04 21:43).

User's call (2026-12-04 19:19): the fix is **distance based, not time based**.

- Why: when he sets off, `brainUpdate` already has a ripple clock driven by how far the body has moved, but stopping
  has nothing like it. Each back pair replays his recorded legs `BRAIN.D[k]` seconds late, so after the front stops,
  the last pair keeps stepping for that long, and longer horses have longer delays.
- Decision: a leg pair only steps while its own part of the body is still moving. When the body stops, each pair
  settles to standing based on how far its section still has to travel along the path, not on the time delay.
  This mirrors the start ripple, and a 2-section and a 200-section horse both stop when their body stops.
  Just shrinking `BRAIN.D` while braking was ruled out: it only hides the symptom.
- Test: a new headless test measures stop time across several section counts (it must not grow with `LONG.n`).
- Order: this goes in before the amber flash, and before agent 1's path work. It's small, so it gets pushed early
  with the `brainUpdate` hot spot named, and agent 1 rebases onto it once. It must land before the M0 golden
  baseline so the slow stop isn't recorded.
- Fork: `gait-fix.html` starts again as a fresh copy of main 1.7.10, labelled `1.7.10-Gait`. Its old gait work was
  already merged as 1.7.5.

## Cornered by his own body (agent 1)

User's calls (2026-12-04 16:34):
- **Steer away comes first:** a path-finding look-ahead that sees and plans what's ahead of the horse, for the horse,
  and bends his path round his own body before he gets stuck.
- **What steer away does = wall-following (user, 2026-12-04 19:58; replaces the 19:14 wide U-turn):** his own
  body is an invisible wall. On a 180 or Spook he:
  1. **Scans once** at the start: free space left vs right in the self-hitbox grid. He picks the clearer side and
     **commits** to it, with no re-choosing every frame, so he doesn't wobble.
  2. **Turns** that way until a few short feelers ahead of his chest touch his own body.
  3. **Slides along it:** his heading lines up with the wall and he walks beside himself at a fixed gap (body
     width + margin, so legs don't clip), like a horse along a fence.
  4. **Peels away** past his tail end. The wall follows his path, so its end comes toward him and he meets it
     after about half his length, then straightens out.
  The result is the tightest hairpin his body allows, not one sized to his length. Steering him into his own body
  uses the same slide. **Loop exit:** if he's been following the wall too long, or has gone all the way round
  (e.g. a 200-section ring), he drops to the next step of the ladder.
- **Which side - the open side, not the coil side (user, 2026-12-04 20:08; answers the open question):** his body
  is joined to him, so when he meets it, one side leads into the pocket his own body wraps round (he'd coil into
  himself) and the other side is open. He always takes the **open** side. How: the path from his neck back to the
  touch point plus the short gap from his chest to it make a closed loop; its winding (left or right turning) says
  which side is inside the pocket, so no free-space guess is needed.
  - **Tie** (no pocket yet, e.g. a 180 with his body still straight behind him): weigh the free space left vs right
    first, then a coin flip if they're even.
  - **On purpose:** if the player steers him into the pocket (to coil up or make a fancy shape inside himself),
    follow the player. The wall still stops him clipping.
  - **A 2nd long horse** (multi-horse rewrite, M4+): that body isn't joined to him, so there's no pocket. Weigh, then
    coin flip. The self-hitbox grid stores which horse each cell belongs to, so it's ready for this.
- **Three kinds of move, one owner (user + agent 1, 2026-12-04 20:02):** wall-following goes *round* his body; stoop,
  jump, push aside and clip go *across* it, so they'd fight if both ran. When his chest meets his body, one
  decision picks a move, and that move owns the turn until it's done (no switching halfway, except through the loop
  exit or the "truly stuck" timer).
  - **Go round:** wall-follow (Auto's default).
  - **Go across:** stoop, jump, push aside, clip last. Auto uses these only when wall-following fails (loop exit, or no
    room on either side).
  - **Go back:** back up / refuse, then untangle.
  Forcing a crossing move in the debug picker turns wall-following off for that turn, so each one can be seen.
- **Shared self-hitbox:** a cheap grid of his body along the path, skipping the stretch just behind his neck.
  Steer away (feelers + side scan), wait, stoop, jump, push aside and the clip toggle all use it.
- **Untangle is in:** when he's truly stuck, his bum reverses along his own path, the same way the long
  pushmi-pullyu will do later. Build it so the pushmi-pullyu can reuse it.
- **Clip through comes last:** only if nothing else works (it's also the old-behaviour toggle).
- **The middle 5 aren't ordered yet:** stoop, stop and wait, jump it, push aside, back up / refuse. The user wants
  to see them in action first.
- **Stop and wait is built last (user, 2026-12-04 20:08), after the other middle moves.** Why it's hard: every
  section sits at a fixed distance behind his head along the path, so the body only moves when his front moves; if
  his front waits for the blocking stretch to clear, it never clears. Rethink it when the others are in.

Suggested ladder (the middle order is the agent's suggestion until the user picks one):
1. Steer away (scan, pick a side, wall-follow along his own body)
2. Stop and wait: the blocking stretch halts like traffic while he crosses
3. Stoop: the blocking stretch crouches (like the Giddy-up crouch) so his front can pass over
4. Jump it: he hops over a low or crouched stretch (pairs with stoop)
5. Push aside: the blocking part slides sideways and eases back
6. Back up / refuse: he stops, snorts and backs out a few steps
7. Untangle: his bum reverses along his own path (after ~2 s truly stuck)
8. Clip through (safety valve)

Status 2026-12-05: all built. Auto = steer away -> across (stoop + jump, or push for a too-narrow gap) -> untangle
-> clip (user: across before slowing down). Stop and wait is folded into Steer. Picker: Auto / Steer / Jump / Stoop /
Push / Back up / Untangle / Clip.

So the user can watch each one before choosing, agent 1 adds a debug picker, "Cornered: Auto / Steer / Wait / Stoop
/ Jump / Push / Back up / Untangle / Clip". Auto runs the ladder; any other choice forces that one move. The picker
follows the Show hidden rules (it only applies with body sections). Build order: steer away + clip through first
(the two ends), then untangle, then the middle moves one at a time (stop and wait last), each one pushed live so
the user can try it. The
user then sets the final order and the picker can stay as a debug option or go.
2026-12-06: agent 2's close-up strands fix merged as 1.8.2 (user approved), on top of 1.8.1. Forks rebasing onto 1.8.2:
it touches the coat shader (fade), camClose (+ fadeCuts) and the section build (aCore in meshField, buildHorse,
sculpt, clipBody, buildPiece, legVariant, setBodyVariant). A pending 1.8.2 change elsewhere takes the next number.

- 2026-12-11: **Duffle bag** role (new) - Claude, fork `duffle-bag.html` (🍎 Snack: unzip the horse's back, secret apple stash; plan in docs/horse-roadmap.md, "Duffle bag").
- 2026-12-11: **Animations** role (new) - Claude, fork `animations.html` (pushmi-pullyu idle animations; plan in docs/horse-roadmap.md, "Pushmi-pullyu idle animations").
- 2026-12-15: **Slim body** role (new) - Claude, fork `slim-body.html` (Stage A of docs/horse-roadmap.md "Slim body and bendy spine").
- 2026-12-15: **Saddle up** role, note from the Slim body role (user): the small horse-form rider should get the slim body. slim-body.html has per-horse slim offsets (`slimPrep(C)` builds them, `slimApply(C, 1)` shows them); pick them up when saddle-up.html rebases onto slim-body.html / main after its merge. See docs/horse-roadmap.md Stage A.
