// HUD and screens. The HUD is drawn on the canvas: the score in big pixel
// digits across the top, lives as little submarines in the top-left corner,
// the wave number top-right, and the active power-up under the lives. Title,
// wave banners, pause and game-over screens are drawn here too.

import { SUB, drawSprite } from './sprites.js';

const W = 720;
const H = 960;

function padScore(n) {
  return String(Math.max(0, Math.floor(n))).padStart(9, '0');
}

/** Big blocky score digits, like the arcade cabinets. */
function drawPixelText(ctx, text, cx, y, size, color, align = 'center') {
  ctx.font = `bold ${size}px "Courier New", monospace`;
  ctx.textAlign = align;
  ctx.textBaseline = 'top';
  ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
  ctx.fillText(text, cx + 3, y + 3);
  ctx.fillStyle = color;
  ctx.fillText(text, cx, y);
}

export function drawHud(ctx, game) {
  // Top bar.
  ctx.fillStyle = 'rgba(4, 16, 31, 0.72)';
  ctx.fillRect(0, 0, W, 58);
  ctx.fillStyle = '#1d6fb8';
  ctx.fillRect(0, 58, W, 3);

  // Lives (top-left): little submarines.
  for (let i = 0; i < Math.max(0, game.lives); i++) {
    drawSprite(ctx, SUB, 14 + i * 44, 12, 1.4);
  }
  // Shield pip under the lives.
  if (game.player.shield) {
    ctx.fillStyle = '#39d5ff';
    ctx.font = 'bold 13px "Courier New", monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText('SHIELD', 14, 42);
  }
  // Spread / rapid timers as a small bar.
  const pow = game.player.spread > 0 ? ['SPREAD', game.player.spread / 10, '#ff7ad9']
    : game.player.rapid > 0 ? ['RAPID', game.player.rapid / 10, '#39d5ff'] : null;
  if (pow) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.fillRect(100, 42, 74, 10);
    ctx.fillStyle = pow[2];
    ctx.fillRect(101, 43, 72 * Math.max(0, Math.min(1, pow[1])), 8);
    ctx.fillStyle = pow[2];
    ctx.font = 'bold 13px "Courier New", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(pow[0], 178, 42);
  }

  // Score across the top, centre.
  drawPixelText(ctx, padScore(game.score), W / 2, 8, 40, '#ffd94d');
  // Combo under the score.
  if (game.combo > 1) {
    drawPixelText(ctx, `COMBO x${game.combo}`, W / 2, 50, 14, '#ff7ad9');
  }

  // Wave number top-right.
  drawPixelText(ctx, `WAVE ${game.wave}`, W - 16, 12, 26, '#7fe3ff', 'right');
  ctx.font = 'bold 13px "Courier New", monospace';
  ctx.textAlign = 'right';
  ctx.fillStyle = '#9fdcff';
  ctx.fillText(`HI ${padScore(game.highScore)}`, W - 16, 42);
}

export function drawTitle(ctx, game, now) {
  ctx.fillStyle = 'rgba(4, 16, 31, 0.42)';
  ctx.fillRect(0, 0, W, H);
  const bob = Math.sin(now * 0.002) * 6;
  drawPixelText(ctx, 'ABYSSAL', W / 2, 180 + bob, 84, '#39d5ff');
  drawPixelText(ctx, 'STRIKE', W / 2, 268 + bob, 84, '#ffd94d');
  drawPixelText(ctx, 'SUBMARINE vs THE SKY', W / 2, 372, 22, '#ff7ad9');
  ctx.fillStyle = '#cfe8ff';
  ctx.font = '18px "Courier New", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('Sink the warships, down the planes and helicopters,', W / 2, 450);
  ctx.fillText('and dodge the red villain subs hunting below.', W / 2, 478);
  ctx.fillText('Grab S / R / H / L power-ups. Survive the bomber', W / 2, 506);
  ctx.fillText('every 5th wave.', W / 2, 534);
  // Gentle pulse so the prompt is always visible (and always caught on camera).
  ctx.globalAlpha = 0.65 + 0.35 * Math.sin(now * 0.004);
  drawPixelText(ctx, 'PRESS ENTER TO DIVE', W / 2, 590, 30, '#ffffff');
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#7fb8e8';
  ctx.font = '15px "Courier New", monospace';
  ctx.fillText('ARROWS / WASD or MOUSE to steer — fire is automatic', W / 2, 670);
  ctx.fillText('SPACE = torpedo burst · P = pause · M = mute', W / 2, 696);
  if (game.highScore > 0) {
    drawPixelText(ctx, `HIGH SCORE ${padScore(game.highScore)}`, W / 2, 760, 22, '#ffd94d');
  }
  drawPixelText(ctx, 'A COLOURFUL RETRO SHOOTER', W / 2, 880, 16, '#5a8fb8');
}

export function drawWaveBanner(ctx, wave, now, startedAt) {
  const age = now - startedAt;
  if (age > 1800) return;
  const alpha = age < 300 ? age / 300 : age > 1400 ? (1800 - age) / 400 : 1;
  ctx.globalAlpha = Math.max(0, alpha);
  drawPixelText(ctx, `WAVE ${wave}`, W / 2, 380, 64, '#ffd94d');
  if (wave % 5 === 0) {
    drawPixelText(ctx, 'BOMBER INBOUND!', W / 2, 460, 26, '#ff2e4d');
  }
  ctx.globalAlpha = 1;
}

export function drawWaveClear(ctx, wave, bonus, now, startedAt) {
  const age = now - startedAt;
  if (age > 2000) return;
  const alpha = age < 200 ? age / 200 : age > 1600 ? (2000 - age) / 400 : 1;
  ctx.globalAlpha = Math.max(0, alpha);
  drawPixelText(ctx, `WAVE ${wave} CLEAR!`, W / 2, 380, 52, '#3fae5a');
  drawPixelText(ctx, `BONUS +${bonus}`, W / 2, 450, 30, '#ffd94d');
  ctx.globalAlpha = 1;
}

export function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(4, 16, 31, 0.6)';
  ctx.fillRect(0, 0, W, H);
  drawPixelText(ctx, 'PAUSED', W / 2, 420, 56, '#ffffff');
  drawPixelText(ctx, 'PRESS P TO RESUME', W / 2, 500, 22, '#7fb8e8');
}

export function drawGameOver(ctx, game, now) {
  ctx.fillStyle = 'rgba(10, 4, 8, 0.78)';
  ctx.fillRect(0, 0, W, H);
  drawPixelText(ctx, 'GAME OVER', W / 2, 260, 72, '#ff2e4d');
  drawPixelText(ctx, 'THE SUB IS DOWN', W / 2, 344, 22, '#ff7ad9');
  drawPixelText(ctx, 'FINAL SCORE', W / 2, 440, 26, '#9fdcff');
  drawPixelText(ctx, padScore(game.score), W / 2, 480, 64, '#ffd94d');
  drawPixelText(ctx, `WAVE REACHED ${game.wave}`, W / 2, 570, 24, '#cfe8ff');
  drawPixelText(ctx, `SHIPS SUNK ${game.kills}`, W / 2, 606, 24, '#cfe8ff');
  if (game.score >= game.highScore && game.score > 0) {
    drawPixelText(ctx, 'NEW HIGH SCORE!', W / 2, 660, 26, '#3fae5a');
  }
  // Gentle pulse so the prompt is always visible (and always caught on camera).
  ctx.globalAlpha = 0.65 + 0.35 * Math.sin(now * 0.004);
  drawPixelText(ctx, 'PRESS ENTER TO PLAY AGAIN', W / 2, 740, 26, '#ffffff');
  ctx.globalAlpha = 1;
}
