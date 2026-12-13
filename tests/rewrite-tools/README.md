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
- `node pass3.js <in.html> <out.html> [old:new,...]` - every top-level function that uses the animal (directly or
  through one it calls) gets `A` as its first parameter and every call passes it; functions used as values (window.horse,
  callbacks, registries) are skipped and listed - they are the entry points that pick the animal.
- `node player.js <in.html> <out.html>` - adds `PLAYER = { animal: A }` (the controlled animal) and makes every entry
  point / handler / callback read PLAYER.animal instead of the module's A.
- Step tests on the rewrite: the old Setup line `upd: updateHorse` becomes `upd: dt => updateAnimal(A, dt)`.
After each pass: `node golden-mh.js check ../../Rewrite.html` (all 14 must match) and `PAGE=../../Rewrite.html node showhidden1.js`.
