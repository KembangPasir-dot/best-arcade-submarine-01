// The scrolling world: deep blue sea, sandy coastlines sliding past on both
// edges, rocky islets, drifting clouds and sun glints. Everything scrolls
// downward so the submarine feels like it is pushing up through the strait.
// Islands are scenery; tanks (enemies) anchor to the coastlines this module
// reports.

import { makeRng, range, rangeInt } from './random.js';

const W = 720;
const H = 960;

function makeIsland(rng, side, y) {
  const w = range(rng, 46, 130);
  const len = range(rng, 160, 420);
  return {
    side, // 'left' | 'right'
    y,
    w,
    len,
    trees: Array.from({ length: rangeInt(rng, 2, 6) }, () => ({
      dx: range(rng, 6, w - 14),
      dy: range(rng, 10, len - 20),
      r: range(rng, 5, 10),
    })),
    rocks: Array.from({ length: rangeInt(rng, 0, 3) }, () => ({
      dx: range(rng, 4, w - 10),
      dy: range(rng, 8, len - 16),
      r: range(rng, 3, 6),
    })),
  };
}

export function createWorld(seed) {
  const rng = makeRng(seed);
  const islands = [];
  // Stagger islands down both edges so the channel stays open.
  let y = -120;
  while (y < H + 200) {
    islands.push(makeIsland(rng, rng() < 0.5 ? 'left' : 'right', y));
    y += range(rng, 220, 420);
  }
  const islets = Array.from({ length: 5 }, () => ({
    x: range(rng, 120, W - 120),
    y: range(rng, 0, H),
    r: range(rng, 18, 42),
    trees: rangeInt(rng, 1, 3),
  }));
  const clouds = Array.from({ length: 6 }, () => ({
    x: range(rng, 0, W),
    y: range(rng, 0, H),
    r: range(rng, 40, 90),
    speed: range(rng, 6, 16),
  }));
  const glints = Array.from({ length: 26 }, () => ({
    x: range(rng, 0, W),
    y: range(rng, 0, H),
    len: range(rng, 8, 26),
    speed: range(rng, 20, 60),
    phase: range(rng, 0, Math.PI * 2),
  }));
  return {
    islands,
    islets,
    clouds,
    glints,
    rng,
    scroll: 0,
    speed: 42, // px per second at wave 1
  };
}

export function updateWorld(world, dt, speedMul) {
  const dy = world.speed * speedMul * dt;
  world.scroll += dy;
  for (const isl of world.islands) {
    isl.y += dy;
    if (isl.y - isl.len > H + 40) {
      // recycle to the top on a random side
      const fresh = makeIsland(world.rng, world.rng() < 0.5 ? 'left' : 'right', -freshLen(world.rng));
      Object.assign(isl, fresh);
      isl.y = -isl.len - 20;
    }
  }
  for (const isl of world.islets) {
    isl.y += dy * 0.9;
    if (isl.y - isl.r > H + 20) {
      isl.y = -isl.r - 10;
      isl.x = range(world.rng, 120, W - 120);
    }
  }
  for (const c of world.clouds) {
    c.y += dy * 0.35 + c.speed * dt;
    c.x += Math.sin(world.scroll * 0.001 + c.r) * 4 * dt;
    if (c.y - c.r > H) {
      c.y = -c.r;
      c.x = range(world.rng, 0, W);
    }
  }
  for (const g of world.glints) {
    g.y += dy + g.speed * dt;
    if (g.y > H + 10) {
      g.y = -10;
      g.x = range(world.rng, 0, W);
    }
  }
}

function freshLen(rng) {
  return range(rng, 160, 420);
}

/** Coast anchor points currently on screen, for tank placement. */
export function coastAnchors(world) {
  const out = [];
  for (const isl of world.islands) {
    if (isl.y > -40 && isl.y < H - 120 && isl.y + isl.len > 120) {
      const x = isl.side === 'left' ? isl.w * 0.55 : W - isl.w * 0.55;
      out.push({ x, y: isl.y + isl.len * 0.45, side: isl.side });
    }
  }
  return out;
}

export function drawWorld(ctx, world, time) {
  // Deep sea gradient.
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#0e6cb8');
  grad.addColorStop(0.5, '#0f80cc');
  grad.addColorStop(1, '#0b66aa');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Rolling wave bands.
  ctx.lineWidth = 2;
  for (let i = 0; i < 9; i++) {
    const yy = ((i * 130 + world.scroll * 0.6) % (H + 130)) - 65;
    ctx.strokeStyle = 'rgba(150, 215, 255, 0.28)';
    ctx.beginPath();
    for (let x = 0; x <= W; x += 12) {
      const y = yy + Math.sin(x * 0.02 + time * 0.001 + i * 1.7) * 7;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // Sun glints.
  for (const g of world.glints) {
    const a = 0.10 + 0.08 * Math.sin(time * 0.002 + g.phase);
    ctx.strokeStyle = `rgba(255, 240, 170, ${a.toFixed(3)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(g.x - g.len / 2, g.y);
    ctx.lineTo(g.x + g.len / 2, g.y);
    ctx.stroke();
  }

  // Rocky islets (shallow reefs the sub passes over).
  for (const isl of world.islets) {
    ctx.fillStyle = '#d9b878';
    ctx.beginPath();
    ctx.ellipse(isl.x, isl.y, isl.r, isl.r * 0.62, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#57b368';
    ctx.beginPath();
    ctx.ellipse(isl.x, isl.y, isl.r * 0.72, isl.r * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2f8f3f';
    for (let i = 0; i < isl.trees; i++) {
      const tx = isl.x + (i - (isl.trees - 1) / 2) * 14;
      ctx.beginPath();
      ctx.arc(tx, isl.y - 2, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Coastlines on both edges.
  for (const isl of world.islands) {
    const x0 = isl.side === 'left' ? 0 : W - isl.w;
    ctx.fillStyle = '#d9b878'; // sand rim
    roundBlob(ctx, x0, isl.y, isl.w, isl.len, 26);
    ctx.fillStyle = '#57b368'; // grass
    roundBlob(ctx, x0 + (isl.side === 'left' ? 0 : 8), isl.y + 4, isl.w - 8, isl.len - 8, 20);
    ctx.fillStyle = '#2f8f3f'; // trees
    for (const t of isl.trees) {
      const tx = isl.side === 'left' ? t.dx : W - isl.w + t.dx;
      ctx.beginPath();
      ctx.arc(tx, isl.y + t.dy, t.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#8a8f96'; // rocks
    for (const r of isl.rocks) {
      const rx = isl.side === 'left' ? r.dx : W - isl.w + r.dx;
      ctx.beginPath();
      ctx.arc(rx, isl.y + r.dy, r.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Clouds drifting overhead (soft white, mostly transparent).
  for (const c of world.clouds) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.10)';
    ctx.beginPath();
    ctx.ellipse(c.x, c.y, c.r, c.r * 0.36, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(c.x + c.r * 0.4, c.y + 6, c.r * 0.6, c.r * 0.28, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function roundBlob(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x, y + r);
  ctx.arcTo(x, y, x + r, y, r);
  ctx.lineTo(x + w - r, y);
  ctx.arcTo(x + w, y, x + w, y + r, r);
  ctx.lineTo(x + w, y + h - r);
  ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h);
  ctx.arcTo(x, y + h, x, y + h - r, r);
  ctx.closePath();
  ctx.fill();
}
