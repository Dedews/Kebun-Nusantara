// The ground the village stands on: grass for the season, sun-baked paths, the river with its banks
// and bridge, the fenced field and its twelve plots, the trees, benches and bunting of the plaza, and
// the well, fountain, cave and market stall from the sketch.

import { COLORS, SEASONS, WORLD } from '../config.js';
import { BENCHES, BRIDGE, CAVE, DECOR, FOUNTAIN, PATHS, PLOTS, RIVER, TREES, WELL, MARKET_STALL } from '../map.js';
import { drawCrop } from './crops.js';
import { cropById, stageOf } from '../crops.js';
import { drawLock, drawStar } from './icons.js';

function hash(x, y) {
  const value = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return value - Math.floor(value);
}

/** Static scatter: grass tufts, flowers, pebbles and the odd rock, fixed at load. */
const TUFTS = [];
const FLOWERS = [];
const PEBBLES = [];
for (let i = 0; i < 1400; i += 1) {
  const x = hash(i, 1.3) * WORLD.w;
  const y = hash(i, 7.7) * WORLD.h;
  if (hash(i, 3.1) > 0.55) TUFTS.push({ x, y, s: 0.7 + hash(i, 5.5) * 0.8 });
  else PEBBLES.push({ x, y, s: 1.5 + hash(i, 9.1) * 2.4 });
}
for (let i = 0; i < 260; i += 1) {
  FLOWERS.push({
    x: hash(i, 21.7) * WORLD.w,
    y: hash(i, 33.3) * WORLD.h,
    color: ['#f2a6c0', '#f6d46a', '#f0f0f0', '#c79ce0'][i % 4],
  });
}

function inView(x, y, cam, margin) {
  return x > cam.x - margin && x < cam.x + 1280 + margin && y > cam.y - margin && y < cam.y + 720 + margin;
}

export function drawGround(ctx, cam, seasonId) {
  const season = SEASONS[seasonId];
  ctx.fillStyle = season.grass;
  ctx.fillRect(cam.x - 40, cam.y - 40, 1360, 800);

  const tile = 80;
  const startX = Math.floor((cam.x - 40) / tile) * tile;
  const startY = Math.floor((cam.y - 40) / tile) * tile;
  ctx.fillStyle = season.grassAlt;
  for (let x = startX; x < cam.x + 1320; x += tile) {
    for (let y = startY; y < cam.y + 800; y += tile) {
      if ((Math.floor(x / tile) + Math.floor(y / tile)) % 2 === 0) ctx.fillRect(x, y, tile, tile);
    }
  }

  ctx.fillStyle = 'rgba(46, 84, 40, 0.16)';
  for (const tuft of TUFTS) {
    if (!inView(tuft.x, tuft.y, cam, 20)) continue;
    ctx.fillRect(tuft.x, tuft.y - 4 * tuft.s, 1.6 * tuft.s, 5 * tuft.s);
    ctx.fillRect(tuft.x + 3 * tuft.s, tuft.y - 6 * tuft.s, 1.6 * tuft.s, 7 * tuft.s);
  }
  ctx.fillStyle = 'rgba(120, 104, 84, 0.28)';
  for (const pebble of PEBBLES) {
    if (!inView(pebble.x, pebble.y, cam, 10)) continue;
    ctx.beginPath();
    ctx.ellipse(pebble.x, pebble.y, pebble.s, pebble.s * 0.7, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (season.flower) {
    for (const flower of FLOWERS) {
      if (!inView(flower.x, flower.y, cam, 10)) continue;
      ctx.fillStyle = flower.color;
      ctx.beginPath();
      ctx.arc(flower.x, flower.y, 2.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      ctx.beginPath();
      ctx.arc(flower.x, flower.y, 0.9, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function strokePolyline(ctx, points, width, color) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length - 1; i += 1) {
    const [x1, y1] = points[i];
    const [x2, y2] = points[i + 1];
    ctx.quadraticCurveTo(x1, y1, (x1 + x2) / 2, (y1 + y2) / 2);
  }
  const last = points[points.length - 1];
  ctx.lineTo(last[0], last[1]);
  ctx.lineWidth = width;
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
}

export function drawRiver(ctx, cam, time) {
  const points = RIVER.points;
  strokePolyline(ctx, points, RIVER.width + 26, '#cdb98f');
  strokePolyline(ctx, points, RIVER.width + 10, '#b8a37c');
  strokePolyline(ctx, points, RIVER.width, '#69bce4');
  strokePolyline(ctx, points, RIVER.width - 22, '#8fd2ef');
  strokePolyline(ctx, points, RIVER.width * 0.4, 'rgba(210, 244, 255, 0.55)');

  // Moving glints down the middle of the water.
  ctx.save();
  ctx.globalAlpha = 0.55;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 60; i += 1) {
    const t = (i / 60 + (time * 0.05) % 1) % 1;
    const index = t * (points.length - 1);
    const a = points[Math.floor(index)];
    const b = points[Math.min(points.length - 1, Math.floor(index) + 1)];
    const f = index - Math.floor(index);
    const x = a[0] + (b[0] - a[0]) * f + ((i % 3) - 1) * 18;
    const y = a[1] + (b[1] - a[1]) * f + ((i % 5) - 2) * 26;
    if (!inView(x, y, cam, 40)) continue;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 10, y + 3);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawBridge(ctx) {
  const { x, y, w, h } = BRIDGE;
  ctx.fillStyle = 'rgba(50,38,24,0.25)';
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + h + 6, w * 0.5, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#b98a55';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 6);
  ctx.fill();
  ctx.strokeStyle = '#8a5f36';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(110, 74, 40, 0.55)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 12; i += 1) {
    const px = x + 6 + i * ((w - 12) / 11);
    ctx.beginPath();
    ctx.moveTo(px, y + 2);
    ctx.lineTo(px, y + h - 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#c79a63';
  for (const side of [0, 1]) {
    ctx.fillRect(x, y + side * (h - 9), w, 9);
    ctx.strokeStyle = '#8a5f36';
    ctx.strokeRect(x + 1, y + side * (h - 9) + 1, w - 2, 7);
  }
}

export function drawPaths(ctx) {
  for (const pass of [[46, '#b9986b'], [34, COLORS.dirt], [24, '#d3b184']]) {
    for (const line of PATHS) strokePolyline(ctx, line, pass[0], pass[1]);
  }
}

export function drawTree(ctx, x, y, size, seasonId, time) {
  const season = SEASONS[seasonId];
  ctx.save();
  ctx.globalAlpha = 0.22;
  ctx.beginPath();
  ctx.ellipse(x + 6, y + 6, size * 0.9, size * 0.34, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#2f4a24';
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = '#8a5f3a';
  ctx.fillRect(x - size * 0.12, y - size * 0.5, size * 0.24, size * 0.62);

  const sway = Math.sin(time * 0.9 + x * 0.05) * 2;
  const blobs = [
    [0, -size * 1.15, size * 0.72],
    [-size * 0.5, -size * 0.86, size * 0.56],
    [size * 0.5, -size * 0.9, size * 0.58],
    [0, -size * 0.66, size * 0.48],
  ];
  for (let i = 0; i < blobs.length; i += 1) {
    const [bx, by, radius] = blobs[i];
    ctx.beginPath();
    ctx.arc(x + bx + sway, y + by, radius, 0, Math.PI * 2);
    ctx.fillStyle = i % 2 === 0 ? season.leaf : season.leafAlt;
    ctx.fill();
  }
  if (seasonId === 'spring') {
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath();
      ctx.arc(x - size * 0.5 + i * size * 0.24, y - size * 0.9 - (i % 2) * 12, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = '#f7c6d6';
      ctx.fill();
    }
  } else if (seasonId === 'autumn') {
    for (let i = 0; i < 6; i += 1) {
      ctx.beginPath();
      ctx.arc(x - size * 0.46 + i * size * 0.2, y - size * 0.8 - (i % 3) * 10, 3, 0, Math.PI * 2);
      ctx.fillStyle = '#c14a28';
      ctx.fill();
    }
  } else if (seasonId === 'winter') {
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    for (const [bx, by, radius] of blobs.slice(0, 3)) {
      ctx.beginPath();
      ctx.ellipse(x + bx, y + by - radius * 0.5, radius * 0.82, radius * 0.4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawWeeds(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(74, 120, 58, 0.5)';
  for (let i = 0; i < 14; i += 1) {
    const wx = x + 10 + ((i * 61) % (w - 20));
    const wy = y + 12 + ((i * 37) % (h - 24));
    ctx.beginPath();
    ctx.ellipse(wx, wy, 7, 3.4, i * 0.7, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawPlot(ctx, plot, data, seasonId, time, locked) {
  const crop = data.cropId ? cropById(data.cropId) : null;
  drawWeeds(ctx, plot.x, plot.y, plot.w, plot.h);
  if (locked) {
    ctx.fillStyle = 'rgba(94, 132, 74, 0.55)';
    ctx.beginPath();
    ctx.roundRect(plot.x + 4, plot.y + 4, plot.w - 8, plot.h - 8, 8);
    ctx.fill();
    drawLock(ctx, plot.x + plot.w / 2, plot.y + plot.h / 2, 13);
    return;
  }

  ctx.fillStyle = 'rgba(58, 42, 26, 0.18)';
  ctx.beginPath();
  ctx.roundRect(plot.x + 3, plot.y + 5, plot.w, plot.h, 8);
  ctx.fill();

  ctx.beginPath();
  ctx.roundRect(plot.x, plot.y, plot.w, plot.h, 8);
  ctx.fillStyle = data.tilled ? (data.watered ? COLORS.tilledWet : COLORS.tilled) : '#8fb264';
  ctx.fill();
  ctx.strokeStyle = data.tilled ? 'rgba(50, 32, 18, 0.45)' : 'rgba(86, 118, 60, 0.5)';
  ctx.lineWidth = 2;
  ctx.stroke();

  if (data.tilled) {
    ctx.strokeStyle = 'rgba(46, 28, 14, 0.3)';
    ctx.lineWidth = 2.4;
    for (let row = 0; row < 4; row += 1) {
      const ry = plot.y + 16 + row * ((plot.h - 26) / 3);
      ctx.beginPath();
      ctx.moveTo(plot.x + 10, ry);
      ctx.quadraticCurveTo(plot.x + plot.w / 2, ry + 4, plot.x + plot.w - 10, ry);
      ctx.stroke();
    }
    if (data.watered) {
      ctx.fillStyle = 'rgba(120, 190, 230, 0.16)';
      ctx.beginPath();
      ctx.roundRect(plot.x + 2, plot.y + 2, plot.w - 4, plot.h - 4, 7);
      ctx.fill();
    }
  }

  if (crop) {
    const stage = stageOf(data, crop);
    // Three plants to a bed, which fills the soil and reads as a field rather than a label.
    const scale = 0.62 + stage * 0.075;
    for (let i = 0; i < 3; i += 1) {
      const px = plot.x + plot.w * (0.24 + i * 0.26);
      const py = plot.y + plot.h - 14 - (i % 2) * 6;
      drawCrop(ctx, crop, stage, px, py, scale, time, plot.index * 1.7 + i * 2.3);
    }
    if (data.growth >= crop.days) {
      const pulse = 0.6 + 0.4 * Math.sin(time * 4 + plot.index);
      ctx.globalAlpha = pulse;
      drawStar(ctx, plot.x + plot.w - 18, plot.y + 10, 6, '#ffe08a');
      ctx.globalAlpha = 1;
    }
  }

  if (data.pest) {
    const cx = plot.x + plot.w * 0.3;
    const cy = plot.y + plot.h * 0.62 + Math.sin(time * 3) * 2;
    ctx.fillStyle = '#7bb04a';
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.arc(cx + i * 5, cy, 4.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#6a2f22';
    ctx.beginPath();
    ctx.arc(cx + 16, cy - 1, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }

  if (data.quality > 0) {
    for (let i = 0; i < data.quality; i += 1) drawStar(ctx, plot.x + 12 + i * 11, plot.y + 12, 4, '#9ad4f0');
  }
}

export function drawFieldFence(ctx) {
  const left = PLOTS[0].x - 18;
  const top = PLOTS[0].y - 16;
  const right = PLOTS[5].x + PLOTS[5].w + 18;
  const bottom = PLOTS[11].y + PLOTS[11].h + 16;
  ctx.strokeStyle = '#b98a55';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(left, top - 10);
  ctx.lineTo(right, top - 10);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(left, bottom);
  ctx.lineTo(right, bottom);
  ctx.stroke();
  ctx.fillStyle = '#9c7345';
  for (let x = left; x <= right; x += 34) {
    ctx.fillRect(x - 3, top - 18, 6, 20);
    ctx.fillRect(x - 3, bottom - 4, 6, 16);
  }
  for (const x of [left, right]) {
    ctx.fillRect(x - 4, top - 18, 8, bottom - top + 32);
  }
}

export function drawBench(ctx, bench) {
  ctx.save();
  ctx.translate(bench.x, bench.y);
  ctx.rotate(Math.sin(bench.angle) * 0.05);
  ctx.fillStyle = 'rgba(50,38,24,0.2)';
  ctx.beginPath();
  ctx.ellipse(0, 8, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a9743f';
  ctx.fillRect(-22, -6, 44, 7);
  ctx.fillRect(-22, -16, 44, 6);
  ctx.fillStyle = '#83552c';
  ctx.fillRect(-20, 1, 4, 8);
  ctx.fillRect(16, 1, 4, 8);
  ctx.restore();
}

function buntingPoles() {
  const poles = [];
  for (let i = 0; i < 8; i += 1) {
    const angle = (i / 8) * Math.PI * 2;
    poles.push([870 + Math.cos(angle) * 300, 330 + Math.sin(angle) * 210]);
  }
  return poles;
}

export function drawBunting(ctx, time) {
  const poles = buntingPoles();
  for (let i = 0; i < poles.length; i += 1) {
    const [x, y] = poles[i];
    const [nx, ny] = poles[(i + 1) % poles.length];
    ctx.strokeStyle = 'rgba(90, 64, 40, 0.5)';
    ctx.lineWidth = 1.6;
    const mx = (x + nx) / 2;
    const my = (y + ny) / 2 + 26 + Math.sin(time * 1.2 + i) * 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(mx, my, nx, ny);
    ctx.stroke();
    for (let f = 1; f < 7; f += 1) {
      const t = f / 7;
      const px = (1 - t) * (1 - t) * x + 2 * (1 - t) * t * mx + t * t * nx;
      const py = (1 - t) * (1 - t) * y + 2 * (1 - t) * t * my + t * t * ny;
      ctx.fillStyle = ['#e88a3a', '#f0d264', '#e0607a', '#7fb5d8'][(i + f) % 4];
      ctx.beginPath();
      ctx.moveTo(px - 5, py);
      ctx.lineTo(px + 5, py);
      ctx.lineTo(px, py + 11);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.fillStyle = '#a9743f';
  for (const [x, y] of poles) ctx.fillRect(x - 3, y - 42, 6, 46);
}

export function drawDecor(ctx, decor) {
  const { kind, x, y, w, h } = decor;
  if (kind === 'bed') {
    ctx.fillStyle = '#7b5133';
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 5);
    ctx.fill();
    const colors = ['#e0607a', '#f0d264', '#e88a3a', '#c79ce0'];
    for (let i = 0; i < Math.floor(w / 14); i += 1) {
      const fx = x + 8 + i * 14;
      ctx.fillStyle = colors[i % 4];
      ctx.beginPath();
      ctx.arc(fx, y + h / 2, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#4b8f3f';
      ctx.fillRect(fx - 1, y + h / 2 + 3, 2, 5);
    }
  } else if (kind === 'crate') {
    ctx.fillStyle = '#b98a55';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = '#8a5f36';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x + w, y);
    ctx.stroke();
  } else if (kind === 'hay') {
    ctx.fillStyle = '#e0c06a';
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 6);
    ctx.fill();
    ctx.strokeStyle = '#c7a44c';
    ctx.lineWidth = 1.6;
    for (let i = 1; i < 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(x, y + (h / 4) * i);
      ctx.lineTo(x + w, y + (h / 4) * i);
      ctx.stroke();
    }
  } else if (kind === 'sacks') {
    for (let i = 0; i < 3; i += 1) {
      ctx.fillStyle = i % 2 ? '#d9b57c' : '#c9a26a';
      ctx.beginPath();
      ctx.ellipse(x + 12 + i * 14, y + h - 8, 10, 13, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (kind === 'barrel') {
    ctx.fillStyle = '#a9743f';
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 5);
    ctx.fill();
    ctx.strokeStyle = '#7d5228';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y + h * 0.35);
    ctx.lineTo(x + w, y + h * 0.35);
    ctx.moveTo(x, y + h * 0.7);
    ctx.lineTo(x + w, y + h * 0.7);
    ctx.stroke();
  }
}

export function drawWell(ctx, time) {
  const { x, y, r } = WELL;
  ctx.fillStyle = 'rgba(50,38,24,0.22)';
  ctx.beginPath();
  ctx.ellipse(x, y + 10, r + 8, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#b9b3a4';
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * 0.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5f9fc4';
  ctx.beginPath();
  ctx.ellipse(x, y - 2, r - 10, r * 0.44, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#9a9486';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.arc(x, y - 2, r + 1, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = '#a9743f';
  ctx.fillRect(x - r - 4, y - 62, 7, 44);
  ctx.fillRect(x + r - 3, y - 62, 7, 44);
  ctx.beginPath();
  ctx.moveTo(x - r - 12, y - 58);
  ctx.lineTo(x, y - 86);
  ctx.lineTo(x + r + 12, y - 58);
  ctx.closePath();
  ctx.fillStyle = '#c4543b';
  ctx.fill();
  ctx.strokeStyle = '#6b4a2a';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x, y - 62);
  ctx.lineTo(x, y - 40 + Math.sin(time * 1.4) * 2);
  ctx.stroke();
  ctx.fillStyle = '#9c7a4e';
  ctx.beginPath();
  ctx.roundRect(x - 9, y - 42, 18, 15, 3);
  ctx.fill();
}

export function drawFountain(ctx, time) {
  const { x, y, r } = FOUNTAIN;
  ctx.fillStyle = 'rgba(50,38,24,0.2)';
  ctx.beginPath();
  ctx.ellipse(x, y + 8, r + 10, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c9c3b4';
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * 0.62, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7ec4e8';
  ctx.beginPath();
  ctx.ellipse(x, y - 1, r - 9, r * 0.48, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d6d0c0';
  ctx.fillRect(x - 7, y - 40, 14, 40);
  ctx.beginPath();
  ctx.ellipse(x, y - 42, 20, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(196, 236, 255, 0.9)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 10; i += 1) {
    const angle = (i / 10) * Math.PI * 2 + time * 0.6;
    const height = 16 + Math.sin(time * 3 + i) * 6;
    ctx.beginPath();
    ctx.moveTo(x, y - 48);
    ctx.quadraticCurveTo(x + Math.cos(angle) * 16, y - 48 - height, x + Math.cos(angle) * 30, y - 12);
    ctx.stroke();
  }
}

export function drawCave(ctx) {
  const { x, y, w, h } = CAVE;
  ctx.fillStyle = 'rgba(40, 46, 40, 0.25)';
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + h, w * 0.5, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#9c9587';
  ctx.beginPath();
  ctx.moveTo(x - 10, y + h);
  ctx.quadraticCurveTo(x + 6, y + 18, x + w * 0.4, y + 4);
  ctx.quadraticCurveTo(x + w * 0.8, y - 4, x + w + 8, y + 40);
  ctx.quadraticCurveTo(x + w - 10, y + h, x + w * 0.6, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6f6a60';
  ctx.beginPath();
  ctx.moveTo(x + w * 0.22, y + h);
  ctx.quadraticCurveTo(x + w * 0.3, y + 40, x + w * 0.52, y + 30);
  ctx.quadraticCurveTo(x + w * 0.76, y + 44, x + w * 0.84, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2c2a28';
  ctx.beginPath();
  ctx.moveTo(x + w * 0.32, y + h);
  ctx.quadraticCurveTo(x + w * 0.36, y + 54, x + w * 0.52, y + 48);
  ctx.quadraticCurveTo(x + w * 0.68, y + 56, x + w * 0.7, y + h);
  ctx.closePath();
  ctx.fill();
}

export function drawMarketStall(ctx, time) {
  const { x, y, w, h } = MARKET_STALL;
  ctx.fillStyle = 'rgba(50,38,24,0.2)';
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + h + 4, w * 0.55, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#b98a55';
  ctx.fillRect(x + 6, y + 14, w - 12, h - 10);
  ctx.fillStyle = '#8a5f36';
  ctx.fillRect(x + 6, y + 14, w - 12, 8);
  for (let i = 0; i < 5; i += 1) {
    ctx.fillStyle = i % 2 ? '#f6efdd' : '#d96a4a';
    ctx.beginPath();
    ctx.moveTo(x + 4 + i * ((w - 8) / 5), y + 4);
    ctx.lineTo(x + 4 + (i + 1) * ((w - 8) / 5), y + 4);
    ctx.lineTo(x + 4 + (i + 1) * ((w - 8) / 5) - 4, y + 22);
    ctx.lineTo(x + 4 + i * ((w - 8) / 5) + 4, y + 22);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#e0c06a';
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.arc(x + 22 + i * 24, y + 40 + Math.sin(time + i) * 1.4, 7, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawLanterns(ctx, time) {
  // One lantern hangs from the low point of every bunting string, so the plaza ring lights up
  // evenly instead of a row of lamps floating in front of the hall.
  const poles = buntingPoles();
  for (let i = 0; i < poles.length; i += 1) {
    const [ax, ay] = poles[i];
    const [bx, by] = poles[(i + 1) % poles.length];
    const x = (ax + bx) / 2;
    const y = (ay + by) / 2 + 26 + Math.sin(time * 1.2 + i) * 2;
    // Warm pool of light on the grass below.
    ctx.save();
    ctx.globalAlpha = 0.16 + 0.05 * Math.sin(time * 2.4 + i);
    ctx.fillStyle = '#ffcf78';
    ctx.beginPath();
    ctx.ellipse(x, y + 44, 46, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = 'rgba(70, 50, 30, 0.5)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x, y - 30);
    ctx.lineTo(x, y - 8);
    ctx.stroke();
    const glow = 0.65 + 0.35 * Math.sin(time * 2.4 + i);
    ctx.globalAlpha = glow * 0.5;
    ctx.fillStyle = '#ffd27a';
    ctx.beginPath();
    ctx.arc(x, y, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#f4b64a';
    ctx.beginPath();
    ctx.ellipse(x, y, 6, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a9743f';
    ctx.fillRect(x - 7, y - 9, 14, 3);
  }
}
