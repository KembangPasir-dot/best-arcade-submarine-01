// Projectiles, explosions and power-ups. Player torpedoes fly up; enemy
// bullets, bombs and tank shells rain down. Collisions are simple circle /
// box tests, and every kill bursts into coloured particles. Power-ups drift
// down and grant spread shot, rapid fire, a shield or an extra life.

import { TORPEDO, ETORPEDO, BULLET, BOMB, drawSprite, spriteWidth, spriteHeight } from './sprites.js';
import { makeRng, range, pick } from './random.js';

const W = 720;
const H = 960;

const POWERUPS = [
  { kind: 'spread', label: 'S', color: '#ff7ad9', weight: 3 },
  { kind: 'rapid', label: 'R', color: '#39d5ff', weight: 3 },
  { kind: 'shield', label: 'H', color: '#ffd94d', weight: 2 },
  { kind: 'life', label: 'L', color: '#3fae5a', weight: 1 },
];

export function createShots(seed) {
  return {
    rng: makeRng(seed),
    torpedoes: [],
    enemyShots: [],
    particles: [],
    powerups: [],
    floaters: [], // floating score popups
  };
}

export function fireTorpedoes(sh, spawns) {
  for (const s of spawns) {
    sh.torpedoes.push({ x: s.x, y: s.y, vx: s.vx, vy: s.vy, w: 18, h: 36 });
  }
}

export function spawnEnemyShot(sh, ev) {
  if (ev.type === 'bullet') {
    sh.enemyShots.push({ kind: 'bullet', x: ev.x, y: ev.y, vx: ev.vx, vy: ev.vy, r: 7 });
  } else if (ev.type === 'bomb') {
    sh.enemyShots.push({ kind: 'bomb', x: ev.x, y: ev.y, vx: ev.vx, vy: ev.vy, r: 10 });
  } else if (ev.type === 'shell') {
    sh.enemyShots.push({ kind: 'shell', x: ev.x, y: ev.y, vx: ev.vx, vy: ev.vy, r: 8 });
  } else if (ev.type === 'etorpedo') {
    // Villain-sub torpedo, dives down at the player's sub.
    sh.enemyShots.push({ kind: 'etorpedo', x: ev.x, y: ev.y, vx: ev.vx, vy: ev.vy, r: 8 });
  }
}

export function spawnExplosion(sh, x, y, big) {
  const n = big ? 42 : 22;
  const colors = ['#ffd94d', '#ff8c1a', '#ff2e4d', '#ffe9a8', '#ffffff'];
  for (let i = 0; i < n; i++) {
    const a = sh.rng() * Math.PI * 2;
    const sp = range(sh.rng, 40, big ? 340 : 230);
    sh.particles.push({
      x, y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp - 40,
      life: range(sh.rng, 0.35, big ? 0.9 : 0.6),
      maxLife: 0.9,
      size: range(sh.rng, 3, big ? 9 : 6),
      color: pick(sh.rng, colors),
    });
  }
  // Smoke ring.
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    sh.particles.push({
      x: x + Math.cos(a) * 6, y: y + Math.sin(a) * 6,
      vx: Math.cos(a) * 70, vy: Math.sin(a) * 70 - 20,
      life: 0.8, maxLife: 0.8, size: 8, color: 'rgba(90, 107, 120, 0.7)',
    });
  }
}

export function spawnPowerup(sh, x, y) {
  if (sh.rng() > 0.16) return; // 16% drop chance
  const total = POWERUPS.reduce((s, p) => s + p.weight, 0);
  let roll = sh.rng() * total;
  let chosen = POWERUPS[0];
  for (const p of POWERUPS) {
    roll -= p.weight;
    if (roll <= 0) { chosen = p; break; }
  }
  sh.powerups.push({ kind: chosen.kind, label: chosen.label, color: chosen.color, x, y, vy: 75, t: 0 });
}

export function addFloater(sh, x, y, text, color) {
  sh.floaters.push({ x, y, text, color: color || '#ffd94d', life: 1.0 });
}

function overlap(ax, ay, aw, ah, bx, by, bw, bh) {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

export function updateShots(sh, dt, now, player, enemies, onEvent) {
  // Player torpedoes.
  for (const t of sh.torpedoes) {
    t.x += t.vx * dt;
    t.y += t.vy * dt;
  }
  sh.torpedoes = sh.torpedoes.filter((t) => t.y > -50 && t.x > -30 && t.x < W + 30);

  // Enemy shots.
  for (const s of sh.enemyShots) {
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    if (s.kind === 'bomb') s.vy += 60 * dt; // bombs accelerate
  }
  sh.enemyShots = sh.enemyShots.filter((s) => s.y < H + 40 && s.y > -60 && s.x > -40 && s.x < W + 40);

  // Particles.
  for (const p of sh.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 160 * dt;
    p.life -= dt;
  }
  sh.particles = sh.particles.filter((p) => p.life > 0);

  // Power-ups drift down and bob.
  for (const p of sh.powerups) {
    p.t += dt;
    p.y += p.vy * dt;
    p.x += Math.sin(p.t * 3) * 24 * dt;
  }
  sh.powerups = sh.powerups.filter((p) => p.y < H + 30);

  // Floating score popups.
  for (const f of sh.floaters) {
    f.y -= 42 * dt;
    f.life -= dt * 0.9;
  }
  sh.floaters = sh.floaters.filter((f) => f.life > 0);

  // --- torpedo vs enemy ---
  for (const t of sh.torpedoes) {
    if (t.dead) continue;
    for (const e of enemies.list) {
      if (e.dead) continue;
      if (overlap(t.x - 9, t.y - 18, 18, 36, e.x + 4, e.y + 4, e.w - 8, e.h - 8)) {
        t.dead = true;
        e.hp -= 1;
        e.flashUntil = now + 90;
        spawnExplosion(sh, t.x, t.y, false);
        if (e.hp <= 0) {
          e.dead = true;
          onEvent({ type: 'kill', enemy: e, x: e.x + e.w / 2, y: e.y + e.h / 2 });
        }
        break;
      }
    }
  }
  sh.torpedoes = sh.torpedoes.filter((t) => !t.dead);
  enemies.list = enemies.list.filter((e) => !e.dead);

  // --- enemy shots vs player ---
  const pBox = { x: player.x + 8, y: player.y + 8, w: 38, h: 50 };
  if (now > player.invulnUntil) {
    for (const s of sh.enemyShots) {
      if (s.dead) continue;
      const dx = s.x - (pBox.x + pBox.w / 2);
      const dy = s.y - (pBox.y + pBox.h / 2);
      if (dx * dx + dy * dy < (s.r + 16) * (s.r + 16)) {
        s.dead = true;
        onEvent({ type: 'playerHit', x: player.x + 27, y: player.y + 30 });
        break;
      }
    }
    sh.enemyShots = sh.enemyShots.filter((s) => !s.dead);
    // Mines and planes ramming the sub.
    for (const e of enemies.list) {
      if (overlap(pBox.x, pBox.y, pBox.w, pBox.h, e.x + 6, e.y + 6, e.w - 12, e.h - 12)) {
        e.dead = true;
        onEvent({ type: 'kill', enemy: e, x: e.x + e.w / 2, y: e.y + e.h / 2 });
        onEvent({ type: 'playerHit', x: player.x + 27, y: player.y + 30 });
        break;
      }
    }
    enemies.list = enemies.list.filter((e) => !e.dead);
  }

  // --- power-ups vs player ---
  for (const p of sh.powerups) {
    if (p.taken) continue;
    if (overlap(p.x - 16, p.y - 16, 32, 32, pBox.x, pBox.y, pBox.w, pBox.h)) {
      p.taken = true;
      onEvent({ type: 'powerup', kind: p.kind, x: p.x, y: p.y });
    }
  }
  sh.powerups = sh.powerups.filter((p) => !p.taken);
}

export function drawShots(ctx, sh, now) {
  for (const t of sh.torpedoes) {
    drawSprite(ctx, TORPEDO, t.x - 9, t.y - 18, 3);
    // Bubble trail.
    ctx.fillStyle = 'rgba(180, 230, 255, 0.5)';
    ctx.beginPath();
    ctx.arc(t.x - 4, t.y + 22, 2.5, 0, Math.PI * 2);
    ctx.arc(t.x + 5, t.y + 28, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const s of sh.enemyShots) {
    if (s.kind === 'bullet') {
      drawSprite(ctx, BULLET, s.x - 9, s.y - 15, 3);
    } else if (s.kind === 'bomb') {
      drawSprite(ctx, BOMB, s.x - 12, s.y - 12, 3);
    } else if (s.kind === 'etorpedo') {
      // Red torpedo diving down, with a bubble wake above it.
      drawSprite(ctx, ETORPEDO, s.x - 9, s.y - 18, 3);
      ctx.fillStyle = 'rgba(255, 120, 130, 0.55)';
      ctx.beginPath();
      ctx.arc(s.x - 4, s.y - 22, 2.5, 0, Math.PI * 2);
      ctx.arc(s.x + 5, s.y - 28, 2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Tank shell: bright tracer.
      ctx.fillStyle = '#ff8c1a';
      ctx.beginPath();
      ctx.arc(s.x, s.y, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffe9a8';
      ctx.beginPath();
      ctx.arc(s.x, s.y, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  for (const p of sh.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
  }
  ctx.globalAlpha = 1;
  for (const p of sh.powerups) {
    const bob = Math.sin(p.t * 4) * 3;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.beginPath();
    ctx.arc(p.x, p.y + bob, 19, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y + bob, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(p.x, p.y + bob, 15, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#10141f';
    ctx.font = 'bold 16px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(p.label, p.x, p.y + bob + 1);
  }
  ctx.font = 'bold 20px "Courier New", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const f of sh.floaters) {
    ctx.globalAlpha = Math.max(0, f.life);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
}
