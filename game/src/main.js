// ABYSSAL STRIKE — game loop and state machine.
// States: title -> playing -> gameover, with pause as an overlay.
// A demo mode (?demo=1) auto-plays with a simple AI pilot and an invincible
// submarine, so the game can be screenshotted mid-action; ?wave=N starts
// the demo at that wave, and ?gameover=1 opens the game-over screen.

import { createInput } from './input.js';
import { createWorld, updateWorld, drawWorld } from './world.js';
import { createPlayer, updatePlayer, drawPlayer, torpedoSpawns, burstSpawns } from './player.js';
import { createEnemies, startWave, updateEnemies, drawEnemies, scoreOf } from './enemies.js';
import { createShots, fireTorpedoes, spawnEnemyShot, spawnExplosion, spawnPowerup, addFloater, updateShots, drawShots } from './shots.js';
import { drawHud, drawTitle, drawWaveBanner, drawWaveClear, drawPaused, drawGameOver } from './render.js';
import { ensureAudio, setMuted, isMuted, sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
ctx.imageSmoothingEnabled = false;

const params = new URLSearchParams(location.search);
const DEMO = params.get('demo') === '1';
const DEMO_WAVE = Math.max(1, parseInt(params.get('wave') || '1', 10) || 1);
const DEMO_GAMEOVER = params.get('gameover') === '1';

const game = {
  state: 'title', // title | playing | gameover
  paused: false,
  score: 0,
  combo: 0,
  comboTimer: 0,
  kills: 0,
  wave: 0,
  lives: 3,
  highScore: 0,
  bannerAt: 0,
  clearAt: 0,
  clearBonus: 0,
  player: null,
  world: null,
  enemies: null,
  shots: null,
  input: null,
  lastTime: 0,
  demo: DEMO,
};

try {
  game.highScore = parseInt(localStorage.getItem('abyssal-strike-high') || '0', 10) || 0;
} catch {
  game.highScore = 0;
}

function saveHighScore() {
  if (game.score > game.highScore) {
    game.highScore = game.score;
    try {
      localStorage.setItem('abyssal-strike-high', String(game.highScore));
    } catch { /* private mode: ignore */ }
  }
}

function newRun(startWaveNum) {
  game.world = createWorld(1337 + startWaveNum * 7919);
  game.player = createPlayer();
  game.enemies = createEnemies(4242 + startWaveNum * 104729);
  game.shots = createShots(999 + startWaveNum * 31337);
  game.score = 0;
  game.combo = 0;
  game.comboTimer = 0;
  game.kills = 0;
  game.wave = startWaveNum;
  game.lives = 3;
  game.bannerAt = performance.now();
  startWave(game.enemies, startWaveNum, game.world);
  game.state = 'playing';
  game.paused = false;
}

function startGame() {
  ensureAudio();
  newRun(1);
}

function endGame() {
  saveHighScore();
  sfx.gameOver();
  game.state = 'gameover';
}

function onGameEvent(ev) {
  if (ev.type === 'kill') {
    const e = ev.enemy;
    game.kills++;
    game.comboTimer = 2.5;
    game.combo = Math.min(5, game.combo + 1);
    const pts = scoreOf(e.kind) * game.combo;
    game.score += pts;
    addFloater(game.shots, ev.x, ev.y, `+${pts}`, game.combo > 1 ? '#ff7ad9' : '#ffd94d');
    spawnExplosion(game.shots, ev.x, ev.y, e.kind === 'bomber');
    if (e.kind === 'bomber') sfx.bigExplosion();
    else sfx.explosion();
    if (e.kind !== 'tank' && e.kind !== 'mine') spawnPowerup(game.shots, ev.x, ev.y);
  } else if (ev.type === 'playerHit') {
    if (game.demo) return; // demo submarine is invincible for screenshots
    const p = game.player;
    if (p.shield) {
      p.shield = false;
      p.invulnUntil = performance.now() + 1500;
      spawnExplosion(game.shots, p.x + 27, p.y + 30, false);
      sfx.hit();
      addFloater(game.shots, p.x + 27, p.y - 20, 'SHIELD DOWN', '#39d5ff');
      return;
    }
    game.lives--;
    game.combo = 0;
    game.comboTimer = 0;
    spawnExplosion(game.shots, p.x + 27, p.y + 30, true);
    sfx.hit();
    if (game.lives <= 0) {
      endGame();
    } else {
      p.invulnUntil = performance.now() + 2000;
    }
  } else if (ev.type === 'powerup') {
    const p = game.player;
    if (ev.kind === 'spread') {
      p.spread = 10;
      addFloater(game.shots, ev.x, ev.y, 'SPREAD SHOT!', '#ff7ad9');
    } else if (ev.kind === 'rapid') {
      p.rapid = 10;
      addFloater(game.shots, ev.x, ev.y, 'RAPID FIRE!', '#39d5ff');
    } else if (ev.kind === 'shield') {
      p.shield = true;
      addFloater(game.shots, ev.x, ev.y, 'SHIELD UP!', '#ffd94d');
    } else if (ev.kind === 'life') {
      game.lives = Math.min(5, game.lives + 1);
      addFloater(game.shots, ev.x, ev.y, 'EXTRA LIFE!', '#3fae5a');
    }
    sfx.powerup();
  }
}

/** Demo autopilot: chase the nearest enemy's x, dodge bullets overhead. */
function demoPilot(p, dt) {
  const input = game.input;
  const enemies = game.enemies.list;
  let targetX = 360;
  let nearest = Infinity;
  for (const e of enemies) {
    const d = Math.abs(e.x + e.w / 2 - (p.x + 27));
    if (d < nearest) {
      nearest = d;
      targetX = e.x + e.w / 2;
    }
  }
  // Dodge: if a bullet is close above, sidestep.
  for (const s of game.shots.enemyShots) {
    const dx = s.x - (p.x + 27);
    const dy = p.y - s.y;
    if (dy > 0 && dy < 190 && Math.abs(dx) < 46) {
      targetX = p.x + 27 + (dx > 0 ? -140 : 140);
      break;
    }
  }
  const cx = p.x + 27;
  const dx = targetX - cx;
  input.mouse.x = cx + Math.max(-1, Math.min(1, dx / 60)) * 120;
  input.mouse.y = p.y + 30;
  input.mouse.active = true;
}

function update(dt, now) {
  const input = game.input;
  if (input.wasPressed('m')) setMuted(!isMuted());

  if (game.state === 'title') {
    if (input.wasPressed('enter') || input.wasPressed(' ')) startGame();
    updateWorld(game.world, dt, 0.5);
    return;
  }
  if (game.state === 'gameover') {
    if (input.wasPressed('enter') || input.wasPressed(' ')) startGame();
    updateWorld(game.world, dt, 0.4);
    return;
  }
  // playing
  if (input.wasPressed('p')) {
    game.paused = !game.paused;
  }
  if (game.paused) return;

  const speedMul = 1 + (game.wave - 1) * 0.06;
  updateWorld(game.world, dt, speedMul);

  if (game.demo) demoPilot(game.player, dt);
  const fire = updatePlayer(game.player, input, dt, now);
  if (fire.fired) {
    fireTorpedoes(game.shots, fire.burst ? burstSpawns(game.player) : torpedoSpawns(game.player));
    if (fire.burst) sfx.burst();
    else if (Math.random() < 0.6) sfx.shoot();
  }

  const events = [];
  const cleared = updateEnemies(game.enemies, dt, now, game.player, game.world, events);
  for (const ev of events) spawnEnemyShot(game.shots, ev);
  updateShots(game.shots, dt, now, game.player, game.enemies, onGameEvent);

  if (game.comboTimer > 0) {
    game.comboTimer -= dt;
    if (game.comboTimer <= 0) game.combo = 0;
  }

  if (cleared) {
    const bonus = 250 * cleared.wave;
    game.score += bonus;
    game.clearBonus = bonus;
    game.clearAt = now;
    sfx.waveClear();
    game.waveClearPending = true;
  }
  if (game.waveClearPending) {
    game.waveClearPending = false;
    // Next wave after the banner has shown for a moment.
    game.nextWaveAt = now + 2200;
  }
  if (game.nextWaveAt && now >= game.nextWaveAt) {
    game.nextWaveAt = 0;
    game.wave++;
    game.bannerAt = now;
    startWave(game.enemies, game.wave, game.world);
  }
}

function draw(now) {
  drawWorld(ctx, game.world, now);
  if (game.state === 'title') {
    drawEnemies(ctx, game.enemies, now);
    drawShots(ctx, game.shots, now);
    drawTitle(ctx, game, now);
    return;
  }
  drawEnemies(ctx, game.enemies, now);
  drawShots(ctx, game.shots, now);
  drawPlayer(ctx, game.player, now);
  drawHud(ctx, game);
  if (game.state === 'playing') {
    drawWaveBanner(ctx, game.wave, now, game.bannerAt);
    if (game.clearAt) drawWaveClear(ctx, game.wave, game.clearBonus, now, game.clearAt);
    if (game.paused) drawPaused(ctx);
  } else if (game.state === 'gameover') {
    drawGameOver(ctx, game, now);
  }
}

function loop(t) {
  const now = t;
  const dt = Math.min(0.05, Math.max(0.001, (now - game.lastTime) / 1000 || 0.016));
  game.lastTime = now;
  try {
    update(dt, now);
  } catch (err) {
    console.error('update error', err);
  }
  try {
    draw(now);
  } catch (err) {
    console.error('draw error', err);
  }
  game.input.endFrame();
  requestAnimationFrame(loop);
}

// Boot.
game.input = createInput(canvas);
game.world = createWorld(1337);
game.player = createPlayer();
game.enemies = createEnemies(4242);
game.shots = createShots(999);
window.addEventListener('keydown', () => ensureAudio(), { once: true });
canvas.addEventListener('mousedown', () => ensureAudio(), { once: true });

if (DEMO_GAMEOVER) {
  // Open straight on the game-over screen (for screenshots).
  game.score = 46850;
  game.kills = 132;
  game.wave = 7;
  game.lives = 0;
  game.highScore = Math.max(game.highScore, 46850);
  game.state = 'gameover';
} else if (DEMO) {
  newRun(DEMO_WAVE);
}

game.lastTime = performance.now();
requestAnimationFrame(loop);
