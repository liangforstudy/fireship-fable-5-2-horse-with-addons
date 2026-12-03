# Horse hair plan (tail, mane, rider hair)

The goal: hair that reacts to wind, speed, turns and swishes, down to single strands that lift and flick, and that catches the light at dawn and dusk once there is a time of day.

## How it works now

- **Wind** is a direction, in the horse's frame: the air from his running plus a slow, gusty breeze (`state.windV`). The Breeze and Gusts sliders scale it.
- **Tail bones** (5): damped springs pulling toward the old hand-made pose (lift with speed, gait wave, swishes). They are shoved by the hips' movement (braking swings the tail forward, turns fling it outward, each stride bounces it) and by the breeze. The top two are well damped so the gallop bounce doesn't rock the dock.
- **Tail clumps** (20: 10 around the tail x inner/outer): each a 3-point spring chain with its own stiffness and push, the outer ones looser. They fan apart with speed and swishing and get their own gusts. Every tail strand follows its clump in the shader, loose strands more strongly.
- **Per-strand motion** (mane and tail, in the shader): a gusty wind field rolling across the hair, plus a tip flick at each strand's own speed. How loose a strand is (0 to 1) comes from its phase, so the hair layout didn't change.
- **Tail root** (wind.html 1.7.2-Wind): the dock arches out a little, then down. Like a real horse, the long hair grows from its top and sides, starting on the rounded cap at the tail head and lying back along it; the underside is bare dark skin, with hair only near the dock's end. The coat ends where the dock leaves the croup (soft edge); each strand fades from a hint of the coat to black over its first few cm. (The old solid black wedge was NaN normals on the strands' top points, a `Strands` bug, now fixed.)
- **Panel (Hair)**: Tail springs on/off, Stiffness (TK), Push (TG), Strands, Breeze, Gusts. With springs off: the old fixed motion, and Stiffness, Push and Strands grey out. Small text under each control, no tooltips (phone first).
- **Test**: `tests/horse-tests/springs.js`, stepped at 60 fps, with timings. `GPU=1` runs it on the graphics card (about 6 s instead of 50 s).

## Next steps

1. **Mane clumps**: about 16 to 24 along the crest plus the forelock, using the same clump system as the tail, so the mane lifts and separates into locks at speed.
2. **Strand highlights**: store each strand's direction and shade it like hair: a sharp white highlight and a softer coloured one, both running along the strands, plus a backlit glow at the edges when the sun is low behind it. A **Shine** slider.
3. **Keep hair out of the body**: treat the neck and rump as a few capsules and push clump points that end up inside back out. Move the cart rule from the shader into this too.
4. **Rider hair**: split the rider's hair out of the body mesh into strands or a few locks on the same spring chains, attached to the head bone, reading the same wind. The head nod and rag-doll motion then shake it for free.
5. **Options for later**:
   - A full per-strand simulation on the graphics card, behind a **Strand detail** setting that Auto quality can lower.
   - **Time of day** for the sun and sky, where the backlit glow shows best.

## Known limits

- Shadows don't show the clump or strand motion: shadows are drawn with only the tail bones' movement (the old shader wind wasn't in shadows either).
- Clump and strand strengths were picked from numbers and single frames, not from watching it move; the sliders are there to tune them.
