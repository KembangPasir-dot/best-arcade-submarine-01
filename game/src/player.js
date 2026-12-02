// The player's submarine. It patrols the lower band of the screen, fires
// torpedoes upward automatically, and collects power-ups. Keyboard steers
// with arrows/WASD; the mouse steers toward the pointer.

import { SUB, drawSprite, spriteWidth, spriteHeight } from './sprites.js';

const W = 720;
const H = 960;
const SCALE = 3;
export const SUB_W = spriteWidth(SUB, SCALE);
export const SUB_H = spriteHeight(SUB, SCALE);
const MIN_Y = H - 340;
const MAX_Y = H - SUB_H - 26;
const SPEED = 420;

export function createPlayer() {
  return {
    x: W / 2 - SUB_W / 2,
    y: MAX_Y - 40,
    vx: 0,
    vy: 0,
    lives: 3,
    invulnUntil: 0,
    shield: false,
    spread: 0, // seconds of triple shot left
    rapid: 0, // seconds of rapid fire left
    fireTimer: 0,
    burstTimer: 0, // cooldown for the SPACE torpedo burst
    tilt: 0,
  };
}

export function updatePlayer(p, input, dt, now) {
  const steer = input.steer();
  let tx = 0;
  let ty = 0;
  if (steer.keyboard) {
    tx = steer.x;
    ty = steer.y;
  } else if (input.mouse.active && input.mouse.x !== null) {
    // Chase the pointer, but never leave the patrol band.
    const cx = p.x + SUB_W / 2;
    const cy = p.y + SUB_H / 2;
    const dx = input.mouse.x - cx;
    const dy = Math.max(MIN_Y, Math.min(MAX_Y, input.mouse.y - SUB_H / 2)) + SUB_H / 2 - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > 6) {
      tx = dx / dist;
      ty = dy / dist;
    }
  }
  const sp = SPEED * (steer.keyboard ? 1 : Math.min(1, Math.hypot(tx, ty) || 0));
  p.vx = tx * sp;
  p.vy = ty * sp;
  p.x = Math.max(14, Math.min(W - SUB_W - 14, p.x + p.vx * dt));
  p.y = Math.max(MIN_Y, Math.min(MAX_Y, p.y + p.vy * dt));
  p.tilt = Math.max(-0.22, Math.min(0.22, (p.vx / SPEED) * 0.22));

  // Timers.
  if (p.spread > 0) p.spread -= dt;
  if (p.rapid > 0) p.rapid -= dt;
  if (p.burstTimer > 0) p.burstTimer -= dt;

  // Automatic torpedo fire.
  p.fireTimer -= dt;
  const interval = p.rapid > 0 ? 0.16 : 0.30;
  if (p.fireTimer <= 0) {
    p.fireTimer = interval;
    return { fired: true, burst: false };
  }
  // SPACE (or mouse click) fires a 5-torpedo fan burst on a cooldown.
  if ((input.wasPressed(' ') || input.mouse.down) && p.burstTimer <= 0) {
    p.burstTimer = 1.6;
    return { fired: true, burst: true };
  }
  return { fired: false, burst: false };
}

export function drawPlayer(ctx, p, now) {
  if (p.invulnUntil > now && Math.floor(now / 90) % 2 === 0) {
    return; // blink while invulnerable
  }
  ctx.save();
  ctx.translate(p.x + SUB_W / 2, p.y + SUB_H / 2);
  ctx.rotate(p.tilt);
  drawSprite(ctx, SUB, -SUB_W / 2, -SUB_H / 2, SCALE);
  ctx.restore();
  if (p.shield) {
    ctx.strokeStyle = 'rgba(57, 213, 255, 0.85)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(p.x + SUB_W / 2, p.y + SUB_H / 2, SUB_W * 0.68, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(57, 213, 255, 0.25)';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(p.x + SUB_W / 2, p.y + SUB_H / 2, SUB_W * 0.68, 0, Math.PI * 2);
    ctx.stroke();
  }
}

/** Torpedo spawn points for the current weapon level. */
export function torpedoSpawns(p) {
  const cx = p.x + SUB_W / 2;
  const top = p.y - 6;
  if (p.spread > 0) {
    return [
      { x: cx - 26, y: top + 14, vx: -90, vy: -640 },
      { x: cx, y: top, vx: 0, vy: -680 },
      { x: cx + 26, y: top + 14, vx: 90, vy: -640 },
    ];
  }
  return [{ x: cx, y: top, vx: 0, vy: -680 }];
}

export function burstSpawns(p) {
  const cx = p.x + SUB_W / 2;
  const top = p.y - 6;
  return [
    { x: cx - 40, y: top + 18, vx: -170, vy: -600 },
    { x: cx - 20, y: top + 8, vx: -85, vy: -650 },
    { x: cx, y: top, vx: 0, vy: -690 },
    { x: cx + 20, y: top + 8, vx: 85, vy: -650 },
    { x: cx + 40, y: top + 18, vx: 170, vy: -600 },
  ];
}
