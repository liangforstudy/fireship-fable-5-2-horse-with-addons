# Claude-session tests

Headless Chrome (playwright-core + SwiftShader) scripts written while building the cart and the
apple idle. Most step the simulation by hand (requestAnimationFrame is stubbed after loading) and
print measurements; the render scripts write PNGs to /tmp.

Run: `sh make-test-page.sh` in one terminal, then `node <script>.js` (Chrome at /usr/bin/google-chrome).

| Script | Checks |
|---|---|
| cart.js | hitch the cart; turns from a stand, at trot and gallop: max bend, cart swing, min turn radius, wheels; no rear/skid; renders side/back/top/front/parked |
| cancel.js | turns can be called off: lit button pressed again, Stand during a cart turn; with and without the cart |
| gaitcap.js | hitched: gait capped at trot (buttons, W and 5 keys), Canter/Gallop disabled, restored on unhitch |
| tailclip.js | measures how many tail vertices end up inside the cart at stand/walk/trot (found up to ~25% before the fix) |
| tailshot.js | before/after renders of the tail against the cart with the hair collider off/on |
| feed.js | apple idle from the basket: renders reach, bring, horse takes it, chews |
| feed_cart.js | apple idle with the basket off: stretchy reach into the cart (cart hitched before frames are stubbed) |
| feed_top.js | top-view renders of the basket and cart reaches (checks for the armpit web); basket off by default |
| btn.js | Give apple greyed out with no basket and no cart, enabled by either; a full feed with sound runs without errors |
