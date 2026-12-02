// Enemy air, surface and undersea forces: planes that strafe across the
// sky and drop bombs, helicopters that hover and shoot at the submarine,
// surface warships that sail the sea and fire shells down, villain
// submarines that cruise just above the player's depth and launch
// torpedoes, tanks anchored to the coastlines, drifting sea mines, and a
// big bomber boss every 5th wave. Waves escalate in count, speed and
// toughness.

import { PLANE, HELI, BOMBER, TANK, MINE, SHIP, ESUB, drawSprite, spriteWidth, spriteHeight } from './sprites.js';
import { makeRng, range, rangeInt, pick } from './random.js';
import { coastAnchors } from './world.js';

const W = 720;
const H = 960;

const SCORES = { plane: 100, heli: 150, tank: 80, mine: 60, bomber: 1000, ship: 120, esub: 200 };

export function createEnemies(seed) {
  return {
    rng: makeRng(seed),
    list: [],
    queue: [],
    spawnTimer: 0,
    wave: 0,
    waveActive: false,
    waveClearTimer: 0,
    boss: null,
    tanksPlaced: 0,
  };
}

/** Build the spawn queue for a wave. Boss waves are wave % 5 === 0. */
export function startWave(en, wave, world) {
  en.wave = wave;
  en.waveActive = true;
  en.queue = [];
  en.spawnTimer = 0.3;
  const rng = en.rng;
  const isBoss = wave % 5 === 0;
  const planes = 6 + wave * 2;
  const helis = 1 + Math.floor(wave / 2);
  const mines = wave >= 2 ? Math.min(6, wave - 1) : 0;
  const ships = 1 + Math.floor(wave / 2);
  const esubs = wave >= 2 ? Math.min(3, Math.floor(wave / 2)) : 0;
  for (let i = 0; i < planes; i++) en.queue.push({ kind: 'plane', delay: range(rng, 0.25, 0.7) });
  for (let i = 0; i < helis; i++) en.queue.push({ kind: 'heli', delay: range(rng, 0.5, 1.0) });
  for (let i = 0; i < mines; i++) en.queue.push({ kind: 'mine', delay: range(rng, 0.5, 1.2) });
  for (let i = 0; i < ships; i++) en.queue.push({ kind: 'ship', delay: range(rng, 0.5, 1.2) });
  for (let i = 0; i < esubs; i++) en.queue.push({ kind: 'esub', delay: range(rng, 0.6, 1.4) });
  // Shuffle the queue so the wave does not arrive in one predictable block.
  for (let i = en.queue.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [en.queue[i], en.queue[j]] = [en.queue[j], en.queue[i]];
  }
  if (isBoss) en.queue.unshift({ kind: 'bomber', delay: 0.5 });
  // Tanks anchor to the coastlines currently on screen.
  const anchors = coastAnchors(world);
  const tankCount = Math.min(anchors.length, 1 + Math.floor(wave / 3));
  en.tanksPlaced = 0;
  for (let i = 0; i < tankCount; i++) {
    const a = anchors[i % anchors.length];
    en.list.push(makeTank(a.x, a.y));
    en.tanksPlaced++;
  }
}

function makePlane(rng, wave) {
  const dir = rng() < 0.5 ? 1 : -1;
  const speed = range(rng, 105, 160) + wave * 4;
  const y = range(rng, 90, 320);
  const armored = wave >= 3 && rng() < 0.35;
  const scale = 3;
  return {
    kind: 'plane',
    x: dir > 0 ? -80 : W + 20,
    y,
    baseY: y,
    w: spriteWidth(PLANE, scale),
    h: spriteHeight(PLANE, scale),
    scale,
    vx: speed * dir,
    vy: 0,
    hp: armored ? 2 : 1,
    maxHp: armored ? 2 : 1,
    armored,
    dir,
    bombTimer: range(rng, 0.8, 2.2),
    t: 0,
  };
}

function makeHeli(rng, wave) {
  const side = rng() < 0.5 ? 'left' : 'right';
  const hoverX = range(rng, 140, W - 140);
  const hoverY = range(rng, 120, 300);
  const scale = 3;
  return {
    kind: 'heli',
    x: side === 'left' ? -80 : W + 20,
    y: hoverY,
    w: spriteWidth(HELI, scale),
    h: spriteHeight(HELI, scale),
    scale,
    vx: 0,
    vy: 0,
    hp: 3 + Math.floor(wave / 4),
    maxHp: 3 + Math.floor(wave / 4),
    hoverX,
    hoverY,
    state: 'enter',
    shootTimer: range(rng, 1.0, 1.8),
    rotor: 0,
    t: 0,
  };
}

function makeBomber(wave) {
  const scale = 3;
  return {
    kind: 'bomber',
    x: W / 2 - spriteWidth(BOMBER, scale) / 2,
    y: -90,
    w: spriteWidth(BOMBER, scale),
    h: spriteHeight(BOMBER, scale),
    scale,
    vx: 0,
    vy: 0,
    hp: 34 + wave * 4,
    maxHp: 34 + wave * 4,
    hoverY: 120,
    dir: 1,
    bombTimer: 1.2,
    shootTimer: 2.0,
    state: 'enter',
    t: 0,
  };
}

function makeTank(x, y) {
  const scale = 3;
  return {
    kind: 'tank',
    x: x - spriteWidth(TANK, scale) / 2,
    y: y - spriteHeight(TANK, scale) / 2,
    w: spriteWidth(TANK, scale),
    h: spriteHeight(TANK, scale),
    scale,
    vx: 0,
    vy: 0,
    hp: 2,
    maxHp: 2,
    shootTimer: 1.5,
    t: 0,
  };
}

function makeMine(rng, wave) {
  const scale = 3;
  return {
    kind: 'mine',
    x: range(rng, 60, W - 60),
    y: -40,
    w: spriteWidth(MINE, scale),
    h: spriteHeight(MINE, scale),
    scale,
    vx: 0,
    vy: range(rng, 55, 95) + wave * 2,
    hp: 1,
    maxHp: 1,
    bob: range(rng, 0, Math.PI * 2),
    t: 0,
  };
}

/** Surface warship: sails the sea across the screen, fires aimed shells down. */
function makeShip(rng, wave) {
  const dir = rng() < 0.5 ? 1 : -1;
  const speed = range(rng, 55, 95) + wave * 3;
  const y = range(rng, 130, 320);
  const scale = 3;
  return {
    kind: 'ship',
    x: dir > 0 ? -100 : W + 20,
    y,
    w: spriteWidth(SHIP, scale),
    h: spriteHeight(SHIP, scale),
    scale,
    vx: speed * dir,
    vy: 0,
    hp: 2 + Math.floor(wave / 4),
    maxHp: 2 + Math.floor(wave / 4),
    dir,
    shootTimer: range(rng, 1.2, 2.4),
    t: 0,
  };
}

/**
 * Villain submarine: cruises horizontally just above the player's patrol
 * band (y 460-560, player band starts at 620), so it sits low and near
 * the player's depth, and launches torpedoes down at the player's sub.
 */
function makeEsub(rng, wave) {
  const dir = rng() < 0.5 ? 1 : -1;
  const speed = range(rng, 70, 115) + wave * 3;
  const y = range(rng, 460, 560);
  const scale = 3;
  return {
    kind: 'esub',
    x: dir > 0 ? -80 : W + 20,
    y,
    baseY: y,
    w: spriteWidth(ESUB, scale),
    h: spriteHeight(ESUB, scale),
    scale,
    vx: speed * dir,
    vy: 0,
    hp: 3 + Math.floor(wave / 4),
    maxHp: 3 + Math.floor(wave / 4),
    dir,
    torpTimer: range(rng, 1.4, 2.6),
    t: 0,
  };
}

export function updateEnemies(en, dt, now, player, world, events) {
  const rng = en.rng;
  // Spawn from the queue.
  if (en.queue.length > 0) {
    en.spawnTimer -= dt;
    if (en.spawnTimer <= 0) {
      const next = en.queue.shift();
      en.spawnTimer = next.delay;
      if (next.kind === 'plane') en.list.push(makePlane(rng, en.wave));
      else if (next.kind === 'heli') en.list.push(makeHeli(rng, en.wave));
      else if (next.kind === 'mine') en.list.push(makeMine(rng, en.wave));
      else if (next.kind === 'ship') en.list.push(makeShip(rng, en.wave));
      else if (next.kind === 'esub') en.list.push(makeEsub(rng, en.wave));
      else if (next.kind === 'bomber') {
        const b = makeBomber(en.wave);
        en.list.push(b);
        en.boss = b;
      }
    }
  }

  const px = player.x + 27; // player centre x (sub is 54 wide at scale 3)
  const py = player.y + 33;
  for (const e of en.list) {
    e.t += dt;
    if (e.kind === 'plane') {
      e.x += e.vx * dt;
      e.y = e.baseY + Math.sin(e.t * 1.6) * 26; // gentle weave so it lingers
      e.bombTimer -= dt;
      if (e.bombTimer <= 0 && e.x > 30 && e.x < W - 30 && e.y < 420) {
        e.bombTimer = range(rng, 1.6, 3.0);
        events.push({ type: 'bomb', x: e.x + e.w / 2, y: e.y + e.h, vx: e.vx * 0.15, vy: 150 });
      }
    } else if (e.kind === 'heli') {
      e.rotor += dt * 28;
      if (e.state === 'enter') {
        const dx = e.hoverX - (e.x + e.w / 2);
        e.x += Math.sign(dx) * Math.min(Math.abs(dx), 200 * dt);
        if (Math.abs(dx) < 8) e.state = 'hover';
      } else {
        e.x = e.hoverX - e.w / 2 + Math.sin(e.t * 1.3) * 36;
        e.y = e.hoverY + Math.sin(e.t * 2.1) * 10;
        e.shootTimer -= dt;
        if (e.shootTimer <= 0) {
          e.shootTimer = range(rng, 1.3, 2.1);
          const dx = px - (e.x + e.w / 2);
          const dy = py - (e.y + e.h / 2);
          const d = Math.hypot(dx, dy) || 1;
          const sp = 260;
          events.push({ type: 'bullet', x: e.x + e.w / 2, y: e.y + e.h, vx: (dx / d) * sp, vy: (dy / d) * sp });
        }
      }
    } else if (e.kind === 'bomber') {
      if (e.state === 'enter') {
        e.y += 70 * dt;
        if (e.y >= e.hoverY) e.state = 'hover';
      } else {
        e.x += e.dir * 55 * dt;
        if (e.x < 20) { e.x = 20; e.dir = 1; }
        if (e.x + e.w > W - 20) { e.x = W - 20 - e.w; e.dir = -1; }
        e.y = e.hoverY + Math.sin(e.t * 0.9) * 12;
        e.bombTimer -= dt;
        if (e.bombTimer <= 0) {
          e.bombTimer = 0.9;
          const cx = e.x + e.w / 2;
          events.push({ type: 'bomb', x: cx - 40, y: e.y + e.h - 10, vx: -30, vy: 170 });
          events.push({ type: 'bomb', x: cx, y: e.y + e.h, vx: 0, vy: 190 });
          events.push({ type: 'bomb', x: cx + 40, y: e.y + e.h - 10, vx: 30, vy: 170 });
        }
        e.shootTimer -= dt;
        if (e.shootTimer <= 0) {
          e.shootTimer = 1.8;
          const dx = px - (e.x + e.w / 2);
          const dy = py - (e.y + e.h / 2);
          const d = Math.hypot(dx, dy) || 1;
          events.push({ type: 'bullet', x: e.x + e.w / 2, y: e.y + e.h, vx: (dx / d) * 300, vy: (dy / d) * 300 });
        }
      }
    } else if (e.kind === 'tank') {
      // Tanks ride the coastline downward with the world scroll.
      e.y += 42 * dt;
      e.shootTimer -= dt;
      if (e.shootTimer <= 0 && e.y > 60 && e.y < H - 200) {
        e.shootTimer = range(rng, 2.2, 3.4);
        events.push({ type: 'shell', x: e.x + e.w / 2, y: e.y - 4, vx: range(rng, -40, 40), vy: -300 });
      }
    } else if (e.kind === 'mine') {
      e.y += e.vy * dt;
      e.x += Math.sin(e.t * 1.8 + e.bob) * 22 * dt;
    } else if (e.kind === 'ship') {
      e.x += e.vx * dt;
      e.shootTimer -= dt;
      if (e.shootTimer <= 0 && e.x > 20 && e.x < W - 20) {
        e.shootTimer = range(rng, 2.0, 3.2);
        // Aimed shell down at the sub.
        const dx = px - (e.x + e.w / 2);
        const dy = py - (e.y + e.h / 2);
        const d = Math.hypot(dx, dy) || 1;
        const sp = 240;
        events.push({ type: 'shell', x: e.x + e.w / 2, y: e.y + e.h, vx: (dx / d) * sp, vy: Math.abs((dy / d) * sp) });
      }
    } else if (e.kind === 'esub') {
      e.x += e.vx * dt;
      e.y = e.baseY + Math.sin(e.t * 1.4) * 14; // gentle depth bob
      e.torpTimer -= dt;
      if (e.torpTimer <= 0 && e.x > 20 && e.x < W - 20) {
        e.torpTimer = range(rng, 1.8, 3.0);
        // Torpedo aimed down at the player's sub.
        const dx = px - (e.x + e.w / 2);
        const dy = py - (e.y + e.h / 2);
        const d = Math.hypot(dx, dy) || 1;
        const sp = 300;
        events.push({ type: 'etorpedo', x: e.x + e.w / 2, y: e.y + e.h, vx: (dx / d) * sp, vy: Math.abs((dy / d) * sp) });
      }
    }
  }

  // Cull the ones that left the screen (planes fly off, mines sink past).
  en.list = en.list.filter((e) => {
    if (e.kind === 'plane') return e.x > -120 && e.x < W + 60;
    if (e.kind === 'mine') return e.y < H + 60;
    if (e.kind === 'tank') return e.y < H + 40;
    if (e.kind === 'ship') return e.x > -140 && e.x < W + 60;
    if (e.kind === 'esub') return e.x > -120 && e.x < W + 60;
    return true;
  });

  // Wave clear: queue empty and nothing left (boss included).
  if (en.waveActive && en.queue.length === 0 && en.list.length === 0) {
    en.waveActive = false;
    en.waveClearTimer = 2.4;
    return { waveCleared: true, wave: en.wave };
  }
  return null;
}

export function scoreOf(kind) {
  return SCORES[kind] || 50;
}

export function drawEnemies(ctx, en, now) {
  for (const e of en.list) {
    if (e.kind === 'plane') {
      drawSprite(ctx, PLANE, e.x, e.y, e.scale, e.dir < 0);
      if (e.armored) {
        ctx.fillStyle = 'rgba(255, 217, 77, 0.9)';
        ctx.fillRect(e.x + e.w / 2 - 8, e.y - 10, 16, 4);
      }
    } else if (e.kind === 'heli') {
      // Rotor blur above the body.
      ctx.strokeStyle = 'rgba(220, 235, 245, 0.75)';
      ctx.lineWidth = 3;
      const cx = e.x + e.w / 2;
      const ry = e.y - 4;
      const spread = 26 + Math.sin(e.rotor) * 6;
      ctx.beginPath();
      ctx.moveTo(cx - spread, ry);
      ctx.lineTo(cx + spread, ry);
      ctx.stroke();
      drawSprite(ctx, HELI, e.x, e.y, e.scale);
    } else if (e.kind === 'bomber') {
      drawSprite(ctx, BOMBER, e.x, e.y, e.scale);
      // Boss health bar.
      const bw = 180;
      const bx = e.x + e.w / 2 - bw / 2;
      const by = e.y - 16;
      ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
      ctx.fillRect(bx - 2, by - 2, bw + 4, 10);
      ctx.fillStyle = '#ff2e4d';
      ctx.fillRect(bx, by, bw * Math.max(0, e.hp / e.maxHp), 6);
    } else if (e.kind === 'tank') {
      drawSprite(ctx, TANK, e.x, e.y, e.scale);
    } else if (e.kind === 'mine') {
      drawSprite(ctx, MINE, e.x, e.y, e.scale);
    } else if (e.kind === 'ship') {
      drawSprite(ctx, SHIP, e.x, e.y, e.scale, e.dir < 0);
    } else if (e.kind === 'esub') {
      // Pulsing red menace glow — the villain sub can never be mistaken
      // for the player's yellow sub.
      const pulse = 0.20 + Math.sin(now / 160) * 0.09;
      ctx.fillStyle = `rgba(255, 46, 77, ${pulse})`;
      ctx.beginPath();
      ctx.arc(e.x + e.w / 2, e.y + e.h / 2, e.w * 0.62, 0, Math.PI * 2);
      ctx.fill();
      drawSprite(ctx, ESUB, e.x, e.y, e.scale);
    }
    // Small damage flash: draw a white outline box when recently hit.
    if (e.flashUntil && now < e.flashUntil) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.lineWidth = 2;
      ctx.strokeRect(e.x - 2, e.y - 2, e.w + 4, e.h + 4);
    }
  }
}
