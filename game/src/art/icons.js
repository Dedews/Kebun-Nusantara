// Small drawn marks: the tools in the hotbar, weather, coins, hearts, eggs and milk, a seed sack, a
// padlock and a star. Each is a few paths around a centre point.

import { COLORS } from '../config.js';

function round(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export function drawCoin(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = COLORS.gold;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, y, r * 0.74, 0, Math.PI * 2);
  ctx.fillStyle = '#f0c25c';
  ctx.fill();
  ctx.strokeStyle = '#b47c1d';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(x, y - r * 0.42);
  ctx.quadraticCurveTo(x + r * 0.4, y, x, y + r * 0.42);
  ctx.quadraticCurveTo(x - r * 0.4, y, x, y - r * 0.42);
  ctx.stroke();
}

export function drawHeart(ctx, x, y, size, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 12, size / 12);
  ctx.beginPath();
  ctx.moveTo(0, 6);
  ctx.bezierCurveTo(-11, -2, -6, -11, 0, -4);
  ctx.bezierCurveTo(6, -11, 11, -2, 0, 6);
  ctx.fillStyle = color ?? '#e0607a';
  ctx.fill();
  ctx.restore();
}

export function drawStar(ctx, x, y, size, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const angle = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const radius = i % 2 === 0 ? size : size * 0.44;
    const px = Math.cos(angle) * radius;
    const py = Math.sin(angle) * radius;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = color ?? COLORS.gold;
  ctx.fill();
  ctx.restore();
}

export function drawDroplet(ctx, x, y, r, color) {
  ctx.beginPath();
  ctx.moveTo(x, y - r * 1.35);
  ctx.bezierCurveTo(x + r, y - r * 0.1, x + r * 0.82, y + r, x, y + r);
  ctx.bezierCurveTo(x - r * 0.82, y + r, x - r, y - r * 0.1, x, y - r * 1.35);
  ctx.fillStyle = color ?? COLORS.water;
  ctx.fill();
}

export function drawSun(ctx, x, y, r, color) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = color ?? '#f2c14a';
  ctx.fill();
  ctx.strokeStyle = color ?? '#f2c14a';
  ctx.lineWidth = 2;
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * r * 1.35, y + Math.sin(a) * r * 1.35);
    ctx.lineTo(x + Math.cos(a) * r * 1.9, y + Math.sin(a) * r * 1.9);
    ctx.stroke();
  }
}

export function drawCloud(ctx, x, y, scale, color) {
  ctx.fillStyle = color ?? '#9aa7b4';
  ctx.beginPath();
  ctx.arc(x - 7 * scale, y, 6 * scale, 0, Math.PI * 2);
  ctx.arc(x + 1 * scale, y - 5 * scale, 8 * scale, 0, Math.PI * 2);
  ctx.arc(x + 9 * scale, y, 6 * scale, 0, Math.PI * 2);
  ctx.fill();
  round(ctx, x - 14 * scale, y, 28 * scale, 7 * scale, 3.5 * scale);
  ctx.fill();
}

export function drawEgg(ctx, x, y, size) {
  ctx.beginPath();
  ctx.ellipse(x, y, size * 0.72, size, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#fff7e6';
  ctx.fill();
  ctx.strokeStyle = '#d9c9a8';
  ctx.lineWidth = 1;
  ctx.stroke();
}

export function drawMilk(ctx, x, y, size) {
  round(ctx, x - size * 0.62, y - size * 0.55, size * 1.24, size * 1.5, size * 0.24);
  ctx.fillStyle = '#f7f4ec';
  ctx.fill();
  ctx.fillStyle = '#9ec9e0';
  ctx.fillRect(x - size * 0.62, y + size * 0.25, size * 1.24, size * 0.7);
  ctx.strokeStyle = '#cfc4ae';
  ctx.lineWidth = 1;
  ctx.stroke();
}

export function drawSeedSack(ctx, x, y, size, color) {
  ctx.beginPath();
  ctx.moveTo(x - size * 0.5, y - size * 0.1);
  ctx.quadraticCurveTo(x, y + size * 0.2, x + size * 0.5, y - size * 0.1);
  ctx.lineTo(x + size * 0.62, y + size * 0.6);
  ctx.quadraticCurveTo(x, y + size * 0.9, x - size * 0.62, y + size * 0.6);
  ctx.closePath();
  ctx.fillStyle = color ?? '#d9b57c';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - size * 0.44, y - size * 0.12);
  ctx.lineTo(x - size * 0.3, y - size * 0.5);
  ctx.lineTo(x + size * 0.3, y - size * 0.5);
  ctx.lineTo(x + size * 0.44, y - size * 0.12);
  ctx.closePath();
  ctx.fillStyle = '#c69a62';
  ctx.fill();
  ctx.strokeStyle = 'rgba(90,64,38,0.5)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(x - size * 0.4, y - size * 0.12);
  ctx.lineTo(x + size * 0.4, y - size * 0.12);
  ctx.stroke();
}

export function drawLock(ctx, x, y, size) {
  round(ctx, x - size * 0.6, y - size * 0.1, size * 1.2, size, 3);
  ctx.fillStyle = '#b9a98f';
  ctx.fill();
  ctx.strokeStyle = '#8b7b63';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y - size * 0.1, size * 0.4, Math.PI, 0);
  ctx.stroke();
}

/** The eight hotbar tools, each drawn inside a square slot of `size`. */
export function drawTool(ctx, id, x, y, size, color) {
  const ink = color ?? COLORS.ink;
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = ink;
  ctx.fillStyle = ink;
  ctx.lineWidth = Math.max(2, size * 0.09);
  ctx.lineCap = 'round';
  const s = size;
  switch (id) {
    case 'hoe':
      ctx.beginPath();
      ctx.moveTo(-s * 0.3, s * 0.36);
      ctx.lineTo(s * 0.22, -s * 0.36);
      ctx.stroke();
      round(ctx, s * 0.02, -s * 0.44, s * 0.42, s * 0.22, 2);
      ctx.fill();
      break;
    case 'can':
      round(ctx, -s * 0.36, -s * 0.14, s * 0.6, s * 0.42, s * 0.1);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(s * 0.2, -s * 0.02);
      ctx.lineTo(s * 0.5, -s * 0.26);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-s * 0.1, -s * 0.16, s * 0.2, Math.PI, Math.PI * 1.9);
      ctx.stroke();
      break;
    case 'seed':
      drawSeedSack(ctx, 0, s * 0.02, s * 0.72, color);
      break;
    case 'fertilizer':
      round(ctx, -s * 0.3, -s * 0.3, s * 0.6, s * 0.66, 4);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = `bold ${Math.round(s * 0.34)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('N', 0, s * 0.16);
      break;
    case 'pesticide':
      round(ctx, -s * 0.26, -s * 0.12, s * 0.5, s * 0.5, 5);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(s * 0.24, -s * 0.12);
      ctx.lineTo(s * 0.44, -s * 0.34);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-s * 0.02, -s * 0.14);
      ctx.lineTo(-s * 0.02, -s * 0.36);
      ctx.stroke();
      break;
    case 'sickle':
      ctx.beginPath();
      ctx.arc(0, s * 0.12, s * 0.34, Math.PI * 0.95, Math.PI * 1.95);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-s * 0.06, s * 0.16);
      ctx.lineTo(s * 0.04, s * 0.44);
      ctx.stroke();
      break;
    case 'feed':
      round(ctx, -s * 0.3, -s * 0.18, s * 0.6, s * 0.54, 3);
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-s * 0.18, s * 0.06);
      ctx.lineTo(s * 0.06, s * 0.06);
      ctx.moveTo(-s * 0.06, s * 0.2);
      ctx.lineTo(s * 0.18, s * 0.2);
      ctx.stroke();
      break;
    case 'hand':
      ctx.beginPath();
      ctx.arc(0, s * 0.1, s * 0.24, 0, Math.PI * 2);
      ctx.fill();
      for (let i = -1; i <= 1; i += 1) {
        round(ctx, i * s * 0.15 - s * 0.05, -s * 0.34, s * 0.1, s * 0.3, s * 0.05);
        ctx.fill();
      }
      break;
    default:
      break;
  }
  ctx.restore();
}

/** Weather mark for the calendar strip; `kind` is sunny, rain, heat or storm. */
export function drawWeather(ctx, kind, x, y, r) {
  if (kind === 'sunny') drawSun(ctx, x, y, r, '#f2c14a');
  else if (kind === 'heat') {
    drawSun(ctx, x, y - 2, r, '#e88a3a');
    ctx.strokeStyle = '#e88a3a';
    ctx.lineWidth = 1.6;
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.moveTo(x + i * 6, y + r * 1.3);
      ctx.quadraticCurveTo(x + i * 6 + 4, y + r * 1.9, x + i * 6, y + r * 2.5);
      ctx.stroke();
    }
  } else if (kind === 'storm') {
    drawCloud(ctx, x, y - 2, r / 6, '#6b7480');
    ctx.fillStyle = '#f2c14a';
    ctx.beginPath();
    ctx.moveTo(x + 2, y + r * 0.4);
    ctx.lineTo(x - 4, y + r * 1.1);
    ctx.lineTo(x + 2, y + r * 1.1);
    ctx.lineTo(x - 2, y + r * 1.8);
    ctx.lineTo(x + 8, y + r * 0.9);
    ctx.lineTo(x + 2, y + r * 0.9);
    ctx.closePath();
    ctx.fill();
  } else {
    drawCloud(ctx, x, y, r / 6, '#8d9aa8');
    ctx.strokeStyle = '#5a94c0';
    ctx.lineWidth = 1.6;
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.moveTo(x + i * 7, y + r * 0.7);
      ctx.lineTo(x + i * 7 - 3, y + r * 1.4);
      ctx.stroke();
    }
  }
}
