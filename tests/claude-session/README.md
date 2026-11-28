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
