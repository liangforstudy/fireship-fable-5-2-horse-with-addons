# Rewrite tools (M1)
Scope-aware rename helpers for the multi-horse rewrite (`Rewrite.html`). Setup: `npm i acorn eslint-scope@7 magic-string`.
- `node scan.js <page.html> [names]` - every top-level binding of the module script with its read / write counts.
- `node uses.js <page.html> fn1,fn2` - module-level names those functions use (how pass 2 found what belongs to him).
- `node clash.js <page.html> A,ANIMALS` - which scopes declare a name.
- `node wrap.js <in.html> <out.html> old:new,...` - moves module-level bindings onto the animal `A` (= `ANIMALS[0]`):
  the declaration becomes `A.new = ...`, every reference becomes `A.new`, shorthand `{ X }` becomes `{ X: A.new }`.
  Local variables named `A` are renamed `Aloc` first. Multi-declarations are split. Output must still parse.
- `REF=A.type. DECL=TYPES.horse. node wrap.js ...` - same move, into the animal's type (M2).
- `node tref.js <page.html> NAMES` - where each name is used: at load, with an animal in scope, or without one.
- `node tcall.js <in> <out> fn key` - calls to fn where an animal is in scope become A.type.key(...) (check the TYPES line after: it is a load-time reference too).
- `node sub.js <in> <out> sub old:new,...` - A.old / PLAYER.animal.old -> A.sub.new (moving fields into a linked character, e.g. the rider).
- `node riderfn.js <in> <out>` - functions that use the animal only as A.rider take the rider (R) instead; calls pass A.rider.
- `node twin.js <in> <out>` - characters step 3a: the pushmi back half's body fields (A.pm.root / bones / list / body / mat / legs / revMat) move onto its own character (group / B / boneList / mesh / coatMat / legs / revMat); A.pm keeps read-only stand-ins. (Wrote A.twin; renamed A.dup afterwards, user.)
- `node linkfn.js <in> <out> [rider|twin] [R|T]` - riderfn.js for any link: functions that use the animal only as A.<link> take it as <param>.
- `node fresh.js <in> <out> k,...` - phase B1: per-animal starting values become factories (FRESH[k]) so makeAnimal() can give another animal fresh copies.
- `node animarg.js <in> <out> name,...` - helpers that picked PLAYER.animal themselves take the animal as an optional last parameter; calls with an animal in scope pass it.
- `node pass3.js <in.html> <out.html> [old:new,...]` - every top-level function that uses the animal (directly or
  through one it calls) gets `A` as its first parameter and every call passes it; functions used as values (window.horse,
  callbacks, registries) are skipped and listed - they are the entry points that pick the animal.
- `node player.js <in.html> <out.html>` - adds `PLAYER = { animal: A }` (the controlled animal) and makes every entry
  point / handler / callback read PLAYER.animal instead of the module's A.
- Step tests on the rewrite: the old Setup line `upd: updateHorse` becomes `upd: dt => updateAnimal(A, dt)`.
Order for a move after M1: wrap.js (plain A.) -> pass3.js (helpers that now use the animal take it; already-converted
ones are skipped) -> player.js (what's left reads PLAYER.animal; PLAYER is only added once).
Tests that inject old names into the page source need the rewrite name (e.g. `horse` the group is ANIMALS[0].group,
`reins` is ANIMALS[0].reins): crossing1.js / duffreplay1.js show the pattern (typeof ANIMALS check, works on main too).
After each pass: `node golden-mh.js check ../../Rewrite.html` (all 14 must match) and `PAGE=../../Rewrite.html node showhidden1.js`.
