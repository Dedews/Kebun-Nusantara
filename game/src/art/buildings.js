// Village buildings drawn from the map's data: plaster or timber walls, a gabled roof in the
// building's own colour, a door, two windows and the sign that says what the shop sells. The church
// gets a steeple and the hall a clock, as on the sketch.

import { COLORS } from '../config.js';

const ROOFS = {
  red: { top: '#c4543b', side: '#a33f2c', line: '#8f3524' },
  blue: { top: '#4f7fa8', side: '#3d6688', line: '#345a79' },
  brown: { top: '#8a6a44', side: '#6f5334', line: '#5c4529' },
  green: { top: '#4f8a5a', side: '#3f7049', line: '#355e3d' },
};

function round(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function shingles(ctx, x, y, w, h, roof) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x - 12, y + h * 0.34);
  ctx.lineTo(x + w * 0.5, y - 6);
  ctx.lineTo(x + w + 12, y + h * 0.34);
  ctx.lineTo(x + w + 12, y + h * 0.34 + 10);
  ctx.lineTo(x - 12, y + h * 0.34 + 10);
  ctx.closePath();
  ctx.clip();
  ctx.strokeStyle = roof.line;
  ctx.globalAlpha = 0.5;
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 6; i += 1) {
    const lineY = y + 4 + i * 9;
    ctx.beginPath();
    ctx.moveTo(x, lineY);
    ctx.lineTo(x + w, lineY + 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawSign(ctx, sign, cx, cy) {
  const w = 46;
  const h = 40;
  round(ctx, cx - w / 2, cy - h / 2, w, h, 6);
  ctx.fillStyle = '#f6e7c8';
  ctx.fill();
  ctx.strokeStyle = '#8a6440';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.save();
  ctx.translate(cx, cy + 1);
  switch (sign) {
    case 'chicken': {
      ctx.beginPath();
      ctx.ellipse(0, 3, 12, 9, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#fdf8ec';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(8, -6, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#c8463a';
      ctx.beginPath();
      ctx.moveTo(6, -12);
      ctx.lineTo(9, -8);
      ctx.lineTo(5, -8);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(14, -6);
      ctx.lineTo(19, -4);
      ctx.lineTo(14, -2);
      ctx.closePath();
      ctx.fillStyle = '#e5a63c';
      ctx.fill();
      ctx.fillStyle = '#c8463a';
      ctx.beginPath();
      ctx.arc(-9, 0, 3, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'cow': {
      ctx.fillStyle = '#f2e5d2';
      ctx.beginPath();
      ctx.ellipse(0, 2, 13, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#5a4030';
      ctx.beginPath();
      ctx.ellipse(-6, -3, 5, 6, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(7, 6, 4, 5, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(0, 10, 8, 5, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#e8d6c0';
      ctx.fill();
      ctx.fillStyle = '#d9b48a';
      ctx.beginPath();
      ctx.ellipse(-5, 12, 2, 2.6, 0, 0, Math.PI * 2);
      ctx.ellipse(5, 12, 2, 2.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#d8cbb6';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-11, -6);
      ctx.quadraticCurveTo(-17, -11, -13, -14);
      ctx.moveTo(11, -6);
      ctx.quadraticCurveTo(17, -11, 13, -14);
      ctx.stroke();
      break;
    }
    case 'seed': {
      ctx.beginPath();
      ctx.moveTo(-10, -4);
      ctx.lineTo(10, -4);
      ctx.lineTo(12, 12);
      ctx.quadraticCurveTo(0, 17, -12, 12);
      ctx.closePath();
      ctx.fillStyle = '#d9b57c';
      ctx.fill();
      ctx.fillStyle = '#c69a62';
      ctx.beginPath();
      ctx.moveTo(-8, -4);
      ctx.lineTo(-4, -13);
      ctx.lineTo(4, -13);
      ctx.lineTo(8, -4);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#5f9a45';
      ctx.beginPath();
      ctx.ellipse(0, 4, 4, 6, 0.4, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'anvil': {
      ctx.fillStyle = '#4b4b52';
      ctx.beginPath();
      ctx.moveTo(-12, -2);
      ctx.lineTo(10, -2);
      ctx.lineTo(14, -6);
      ctx.lineTo(14, 2);
      ctx.lineTo(2, 2);
      ctx.lineTo(-2, 10);
      ctx.lineTo(-10, 10);
      ctx.lineTo(-10, 6);
      ctx.lineTo(-12, 6);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#6d6d76';
      ctx.fillRect(-9, 10, 18, 4);
      break;
    }
    case 'clock': {
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.fillStyle = '#f8f1de';
      ctx.fill();
      ctx.strokeStyle = '#6b5236';
      ctx.lineWidth = 2.4;
      ctx.stroke();
      ctx.strokeStyle = '#3f3122';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -7);
      ctx.moveTo(0, 0);
      ctx.lineTo(5, 3);
      ctx.stroke();
      break;
    }
    case 'cross': {
      ctx.fillStyle = '#e8dcc4';
      ctx.fillRect(-3, -14, 6, 26);
      ctx.fillRect(-10, -6, 20, 6);
      break;
    }
    case 'home': {
      ctx.strokeStyle = '#8a6440';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-11, 2);
      ctx.lineTo(0, -9);
      ctx.lineTo(11, 2);
      ctx.stroke();
      ctx.fillStyle = '#d9a05c';
      ctx.fillRect(-8, 2, 16, 10);
      break;
    }
    case 'barn': {
      ctx.strokeStyle = '#8a6440';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-12, -10);
      ctx.lineTo(12, 12);
      ctx.moveTo(12, -10);
      ctx.lineTo(-12, 12);
      ctx.stroke();
      break;
    }
    case 'coop': {
      ctx.fillStyle = '#f0e2c8';
      ctx.beginPath();
      ctx.arc(0, 0, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#c8463a';
      ctx.beginPath();
      ctx.moveTo(0, -13);
      ctx.lineTo(6, -7);
      ctx.lineTo(-6, -7);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#8a6440';
      ctx.beginPath();
      ctx.arc(0, 1, 2.2, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'clinic': {
      ctx.fillStyle = '#f8f1de';
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#c8463a';
      ctx.fillRect(-8, -3, 16, 6);
      ctx.fillRect(-3, -8, 6, 16);
      break;
    }
    default:
      break;
  }
  ctx.restore();
}

function chimney(ctx, building, time) {
  const x = building.x + building.w * 0.72;
  const y = building.y + building.h * 0.12;
  ctx.fillStyle = '#a05a3e';
  ctx.fillRect(x, y, 18, 26);
  ctx.fillStyle = '#7d4530';
  ctx.fillRect(x, y, 18, 6);
  ctx.globalAlpha = 0.22;
  for (let i = 0; i < 3; i += 1) {
    const t = (time * 0.5 + i * 0.5) % 1;
    ctx.beginPath();
    ctx.arc(x + 9 + Math.sin(t * 6 + i) * 8, y - 4 - t * 46, 6 + t * 12, 0, Math.PI * 2);
    ctx.fillStyle = '#8b8378';
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function drawBuilding(ctx, building, time, season) {
  const { x, y, w, h } = building;
  const roof = ROOFS[building.roof ?? 'red'];
  const wallTop = y + h * 0.42;
  const wallBottom = y + h;

  ctx.save();
  ctx.globalAlpha = 0.22;
  ctx.beginPath();
  ctx.ellipse(x + w / 2, wallBottom + 4, w * 0.52, 12, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#3a2a1a';
  ctx.fill();
  ctx.restore();

  // Walls
  round(ctx, x + 8, wallTop, w - 16, wallBottom - wallTop, 5);
  if (building.style === 'wood') {
    ctx.fillStyle = '#c79a63';
    ctx.fill();
    ctx.strokeStyle = 'rgba(110,72,40,0.5)';
    ctx.lineWidth = 1.2;
    for (let i = 1; i < 5; i += 1) {
      const ly = wallTop + ((wallBottom - wallTop) / 5) * i;
      ctx.beginPath();
      ctx.moveTo(x + 10, ly);
      ctx.lineTo(x + w - 10, ly);
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = '#f6e9cf';
    ctx.fill();
    ctx.strokeStyle = 'rgba(160,130,90,0.35)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(140,105,60,0.5)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x + 12, wallTop + 4);
    ctx.lineTo(x + 12, wallBottom - 4);
    ctx.moveTo(x + w - 12, wallTop + 4);
    ctx.lineTo(x + w - 12, wallBottom - 4);
    ctx.stroke();
  }

  // Door
  const doorW = Math.min(40, w * 0.24);
  const doorH = Math.min(52, h * 0.3);
  round(ctx, x + w / 2 - doorW / 2, wallBottom - doorH, doorW, doorH, 4);
  ctx.fillStyle = '#8a5a34';
  ctx.fill();
  ctx.fillStyle = '#6d4526';
  ctx.beginPath();
  ctx.arc(x + w / 2 + doorW * 0.28, wallBottom - doorH * 0.45, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,225,170,0.35)';
  ctx.fillRect(x + w / 2 - doorW / 2 + 3, wallBottom - doorH + 4, doorW - 6, 8);

  // Windows
  for (const side of [-1, 1]) {
    const wx = x + w / 2 + side * (w * 0.27) - 13;
    const wy = wallTop + 18;
    round(ctx, wx, wy, 26, 24, 3);
    ctx.fillStyle = '#9fd3ea';
    ctx.fill();
    ctx.strokeStyle = '#7f5a38';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(wx + 13, wy + 1);
    ctx.lineTo(wx + 13, wy + 23);
    ctx.moveTo(wx + 1, wy + 12);
    ctx.lineTo(wx + 25, wy + 12);
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }

  // Roof
  ctx.beginPath();
  ctx.moveTo(x - 12, wallTop + 12);
  ctx.quadraticCurveTo(x + w * 0.5, y - 14, x + w + 12, wallTop + 12);
  ctx.lineTo(x + w + 8, wallTop + 20);
  ctx.quadraticCurveTo(x + w * 0.5, y - 2, x - 8, wallTop + 20);
  ctx.closePath();
  ctx.fillStyle = roof.side;
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(x - 14, wallTop + 10);
  ctx.lineTo(x + w * 0.5, y - 12);
  ctx.lineTo(x + w + 14, wallTop + 10);
  ctx.closePath();
  ctx.fillStyle = roof.top;
  ctx.fill();
  ctx.strokeStyle = roof.line;
  ctx.lineWidth = 2;
  ctx.stroke();
  shingles(ctx, x, y, w, wallTop - y, roof);

  if (building.style === 'church') {
    const towerX = x + w / 2;
    round(ctx, towerX - 18, y - 46, 36, 66, 4);
    ctx.fillStyle = '#f2e6cd';
    ctx.fill();
    ctx.strokeStyle = '#dccfb4';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(towerX - 26, y - 40);
    ctx.lineTo(towerX, y - 78);
    ctx.lineTo(towerX + 26, y - 40);
    ctx.closePath();
    ctx.fillStyle = roof.top;
    ctx.fill();
    ctx.strokeStyle = roof.line;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.strokeStyle = '#e8dcc4';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(towerX, y - 92);
    ctx.lineTo(towerX, y - 66);
    ctx.moveTo(towerX - 9, y - 84);
    ctx.lineTo(towerX + 9, y - 84);
    ctx.stroke();
  } else {
    chimney(ctx, building, time);
  }

  drawSign(ctx, building.sign, x + w / 2, wallTop + 26);

  if (building.id === 'farmhouse' && season === 'winter') {
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.beginPath();
    ctx.moveTo(x - 10, wallTop + 8);
    ctx.quadraticCurveTo(x + w * 0.5, y - 22, x + w + 10, wallTop + 8);
    ctx.lineTo(x + w + 4, wallTop + 14);
    ctx.quadraticCurveTo(x + w * 0.5, y - 10, x - 4, wallTop + 14);
    ctx.closePath();
    ctx.fill();
  }
}
