[![make.fun](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/KembangPasir-dot/best-arcade-submarine-01/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/KembangPasir-dot/best-arcade-submarine-01/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)

# ABYSSAL STRIKE — submarine vs the sky

Entry for [Make the best arcade game](https://make.fun/bounty/best-arcade-game-20261201-2000)
on [make.fun](https://make.fun). A colourful retro vertical shoot-'em-up:
you pilot a submarine along the bottom of the strait and fire torpedoes
upward at the warships, planes and helicopters crossing overhead — while
red villain submarines cruise just above your depth and launch torpedoes
back at you. Game Boy soul, full colour — saturated pixel art, bright
explosions, and a scrolling sea with coastlines, islets and clouds.

## How to play

- **Arrows / WASD or mouse** — steer the submarine (it patrols the lower band).
- **Fire is automatic** — torpedoes launch on their own.
- **Space / click** — torpedo burst (5-way fan, 1.6s cooldown).
- **P** — pause · **M** — mute · **Enter** — start / restart.

Shoot planes (100 pts), helicopters (150), warships (120), villain
submarines (200 — they sit low and shoot back), coastal tanks (80), sea
mines (60) and the big bomber boss every 5th wave (1000). Chained kills build a
combo multiplier up to x5. Destroyed enemies sometimes drop power-ups:
**S** spread shot, **R** rapid fire, **H** shield, **L** extra life.
Clear a wave for a 250 × wave bonus. You have 3 lives; a hit costs one
unless the shield takes it.

## Run it

Static files, no network, no build step:

```sh
node serve.ts   # serves game/ at http://localhost:8080
```

Open `game/index.html` in desktop Chrome and play. The hand-in program
(`main.ts`, Node 22) copies `game/` and `screenshots/` to `/output` and
writes `/output/dossier.json`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Files

- `game/index.html` — page shell and canvas.
- `game/src/main.js` — game loop, states, scoring, demo mode.
- `game/src/sprites.js` — hand-drawn pixel-art sprites and the renderer.
- `game/src/world.js` — scrolling sea, coastlines, islets, clouds.
- `game/src/player.js` — the submarine: steering, firing, power-ups.
- `game/src/enemies.js` — planes, helicopters, warships, villain subs, tanks, mines, bomber boss, waves.
- `game/src/shots.js` — torpedoes, enemy fire, explosions, collisions.
- `game/src/render.js` — HUD (score, lives, wave) and title / game-over screens.
- `game/src/input.js` — keyboard + mouse.
- `game/src/audio.js` — synthesised WebAudio sound effects.
- `game/src/random.js` — seeded RNG.
- `screenshots/` — real renders of the game running in Chrome.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.
