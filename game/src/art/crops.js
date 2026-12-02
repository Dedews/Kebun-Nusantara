// The twelve crops at their five shapes. Every plant is drawn in its own units with the soil line at
// the origin; drawCrop scales it into the plot. Ripe fruit is drawn in the crop's own colour, and a
// plot the farmer can pick gets its sparkle from the renderer.

function leaf(ctx, baseX, baseY, tipX, tipY, belly, color) {
  const midX = (baseX + tipX) / 2;
  const midY = (baseY + tipY) / 2;
  let nx = -(tipY - baseY);
  let ny = tipX - baseX;
  const length = Math.hypot(nx, ny) || 1;
  nx /= length;
  ny /= length;
  ctx.beginPath();
  ctx.moveTo(baseX, baseY);
  ctx.quadraticCurveTo(midX + nx * belly, midY + ny * belly, tipX, tipY);
  ctx.quadraticCurveTo(midX - nx * belly * 0.6, midY - ny * belly * 0.6, baseX, baseY);
  ctx.fillStyle = color;
  ctx.fill();
}

function stem(ctx, height, color, width) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width ?? 2.4;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(2, -height * 0.5, 0, -height);
  ctx.stroke();
}

function seedStage(ctx, color) {
  ctx.beginPath();
  ctx.ellipse(0, 0, 11, 4, 0, Math.PI, 0);
  ctx.fillStyle = '#6d4a2e';
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(0, -1);
  ctx.quadraticCurveTo(2, -7, 0, -9);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0, -10, 3.4, 2.2, -0.5, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

function rosette(ctx, stage, color) {
  const count = stage <= 1 ? 3 : stage === 2 ? 5 : 7;
  const reach = stage <= 1 ? 8 : stage === 2 ? 15 : 21;
  for (let i = 0; i < count; i += 1) {
    const angle = -Math.PI + (i / (count - 1)) * Math.PI;
    leaf(ctx, 0, 0, Math.cos(angle) * reach, Math.sin(angle) * reach * 0.72 - 4, 5, i % 2 === 0 ? color : shade(color, 12));
  }
}

function shade(hex, amount) {
  const value = Number.parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, ((value >> 16) & 255) + amount));
  const g = Math.max(0, Math.min(255, ((value >> 8) & 255) + amount));
  const b = Math.max(0, Math.min(255, (value & 255) + amount));
  return `rgb(${r}, ${g}, ${b})`;
}

function drawLeafy(ctx, crop, stage) {
  rosette(ctx, stage, crop.leaf);
  if (stage >= 3) {
    for (let i = 0; i < 4; i += 1) {
      const angle = -Math.PI * 0.9 + i * 0.5;
      leaf(ctx, 0, -6, Math.cos(angle) * 15, Math.sin(angle) * 13 - 10, 6, shade(crop.leaf, 18));
    }
  }
}

function drawRoot(ctx, crop, stage) {
  rosette(ctx, stage, crop.leaf);
  if (stage >= 3) {
    ctx.save();
    ctx.translate(0, 2);
    ctx.beginPath();
    ctx.moveTo(-5, 0);
    ctx.lineTo(5, 0);
    ctx.lineTo(3, 12);
    ctx.quadraticCurveTo(0, 16, -3, 12);
    ctx.closePath();
    ctx.fillStyle = stage === 4 ? crop.color : shade(crop.color, 40);
    ctx.fill();
    ctx.restore();
  }
}

function drawBush(ctx, crop, stage) {
  const height = stage <= 1 ? 12 : stage === 2 ? 24 : 34;
  stem(ctx, height, crop.leaf);
  for (let i = 0; i < (stage >= 3 ? 4 : 2); i += 1) {
    const y = -height * (0.35 + i * 0.16);
    const side = i % 2 === 0 ? -1 : 1;
    leaf(ctx, 0, y, side * 17, y - 7, 6, crop.leaf);
  }
  if (stage >= 3) {
    const fruit = crop.id === 'chili' ? 'chili' : crop.id === 'corn' ? 'cob' : 'round';
    const color = stage === 4 ? crop.color : shade(crop.color, 55);
    if (fruit === 'chili') {
      for (const [fx, fy] of [[-8, -12], [7, -18], [1, -28]]) {
        ctx.beginPath();
        ctx.moveTo(fx, fy);
        ctx.quadraticCurveTo(fx + 4, fy - 6, fx + 4, fy + 9);
        ctx.strokeStyle = color;
        ctx.lineWidth = 4.4;
        ctx.lineCap = 'round';
        ctx.stroke();
      }
      ctx.lineCap = 'butt';
    } else {
      for (const [fx, fy, r] of [[-9, -14, 6], [8, -20, 6.5], [0, -30, 5.5]]) {
        ctx.beginPath();
        ctx.arc(fx, fy, r, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(fx - 2, fy - 2, r * 0.3, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,245,225,0.5)';
        ctx.fill();
      }
    }
  }
}

function drawTall(ctx, crop, stage) {
  const height = stage <= 1 ? 16 : stage === 2 ? 32 : 48;
  stem(ctx, height, crop.leaf, 3);
  for (let i = 0; i < (stage >= 3 ? 4 : 2); i += 1) {
    const y = -height * (0.2 + i * 0.2);
    const side = i % 2 === 0 ? -1 : 1;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.quadraticCurveTo(side * 14, y - 8, side * 24, y + 6);
    ctx.quadraticCurveTo(side * 12, y + 1, 0, y);
    ctx.fillStyle = i % 2 === 0 ? crop.leaf : shade(crop.leaf, 16);
    ctx.fill();
  }
  if (stage >= 3) {
    const color = stage === 4 ? crop.color : shade(crop.color, 45);
    ctx.save();
    ctx.translate(7, -height * 0.62);
    ctx.rotate(-0.26);
    ctx.beginPath();
    ctx.ellipse(0, 0, 5.5, 12, 0, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0, 3, 5.5, 10, 0, 0, Math.PI);
    ctx.fillStyle = shade(crop.leaf, 24);
    ctx.fill();
    ctx.restore();
  }
}

function drawVine(ctx, crop, stage) {
  const spread = stage <= 1 ? 10 : stage === 2 ? 20 : 28;
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 2.2;
  for (let i = 0; i < 3; i += 1) {
    const angle = (i / 3) * Math.PI;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(Math.cos(angle) * spread, -4, Math.cos(angle) * spread * 1.2, -2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(Math.cos(angle) * spread * 0.8, -4, 9, 6.5, i, 0, Math.PI * 2);
    ctx.fillStyle = i % 2 === 0 ? crop.leaf : shade(crop.leaf, 14);
    ctx.fill();
  }
  if (stage >= 3) {
    const radius = stage === 4 ? 13 : 7;
    ctx.beginPath();
    ctx.ellipse(3, -radius * 0.8, radius, radius * 0.9, 0, 0, Math.PI * 2);
    ctx.fillStyle = stage === 4 ? crop.color : shade(crop.color, 55);
    ctx.fill();
    ctx.strokeStyle = 'rgba(120,70,20,0.35)';
    ctx.lineWidth = 1;
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.arc(3, -radius * 0.8, radius * 0.9, -1 + i * 0.5, -0.6 + i * 0.5);
      ctx.stroke();
    }
  }
}

function drawTuber(ctx, crop, stage) {
  const height = stage <= 1 ? 8 : stage === 2 ? 16 : 22;
  for (let i = 0; i < (stage >= 3 ? 5 : 3); i += 1) {
    const angle = -Math.PI * 0.85 + i * 0.36;
    leaf(ctx, 0, -2, Math.cos(angle) * 18, Math.sin(angle) * 16 - height * 0.3, 7, i % 2 === 0 ? crop.leaf : shade(crop.leaf, 14));
  }
  if (stage >= 3) {
    ctx.beginPath();
    ctx.ellipse(-6, 2, 8, 5, -0.2, 0, Math.PI * 2);
    ctx.fillStyle = stage === 4 ? crop.color : shade(crop.color, 40);
    ctx.fill();
  }
}

function drawGrain(ctx, crop, stage) {
  const height = stage <= 1 ? 12 : stage === 2 ? 24 : 34;
  const count = stage >= 3 ? 6 : 3;
  for (let i = 0; i < count; i += 1) {
    const x = (i - (count - 1) / 2) * 4.4;
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.quadraticCurveTo(x + 2, -height * 0.6, x + 3, -height);
    ctx.stroke();
    if (stage >= 3) {
      ctx.fillStyle = stage === 4 ? crop.color : shade(crop.color, 30);
      for (let g = 0; g < 3; g += 1) {
        ctx.beginPath();
        ctx.ellipse(x + 3 + (g % 2 ? 2 : -2), -height + 3 + g * 4, 2.1, 3.3, 0.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}

const DRAWERS = {
  carrot: drawRoot,
  spinach: drawLeafy,
  lettuce: drawLeafy,
  mustard: drawLeafy,
  waterspinach: drawLeafy,
  tomato: drawBush,
  chili: drawBush,
  corn: drawTall,
  pumpkin: drawVine,
  sweetpotato: drawTuber,
  cassava: drawTuber,
  rice: drawGrain,
};

export function drawCrop(ctx, crop, stage, x, y, scale, time, sway) {
  ctx.save();
  ctx.translate(x, y);
  if (stage <= 0) {
    seedStage(ctx, crop.leaf);
    ctx.restore();
    return;
  }
  ctx.rotate(Math.sin(time * 1.1 + sway) * 0.018);
  ctx.scale(scale, scale);
  const drawer = DRAWERS[crop.id] ?? drawLeafy;
  drawer(ctx, crop, stage);
  ctx.restore();
}
