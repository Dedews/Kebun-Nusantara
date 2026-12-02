// The people and animals on the map: the farmer with his straw hat and, when it is in his hand, the
// watering can; the chickens, cows and goats; and the village chief who judges the festival.

import { COLORS } from '../config.js';
import { drawWateringCan } from './props.js';

function shadow(ctx, x, y, rx, ry) {
  ctx.fillStyle = 'rgba(40, 30, 18, 0.22)';
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

/** The farmer, drawn from his feet at x, y. `t` is the walk phase. */
export function drawFarmer(ctx, player, time, tool, waterRatio) {
  const { x, y, facing } = player;
  const bob = player.walking ? Math.sin(player.step) * 1.6 : Math.sin(time * 1.6) * 0.6;
  const swing = player.walking ? Math.sin(player.step) * 4 : 0;

  shadow(ctx, x, y + 1, 16, 5.5);

  ctx.save();
  ctx.translate(x, y + bob);

  // Legs
  ctx.fillStyle = '#3f4f6b';
  ctx.beginPath();
  ctx.roundRect(-8, -14, 7, 14 + swing * 0.5, 3);
  ctx.roundRect(1, -14, 7, 14 - swing * 0.5, 3);
  ctx.fill();
  ctx.fillStyle = '#5a4028';
  ctx.beginPath();
  ctx.roundRect(-9, -3, 9, 4, 2);
  ctx.roundRect(0, -3, 9, 4, 2);
  ctx.fill();

  // Body
  ctx.fillStyle = player.shirt;
  ctx.beginPath();
  ctx.roundRect(-10, -30, 20, 18, 5);
  ctx.fill();
  ctx.fillStyle = player.overalls;
  ctx.beginPath();
  ctx.roundRect(-8, -24, 16, 12, 4);
  ctx.fill();
  ctx.fillRect(-6, -30, 3.4, 8);
  ctx.fillRect(2.6, -30, 3.4, 8);

  // Arms
  ctx.fillStyle = player.shirt;
  ctx.beginPath();
  ctx.roundRect(-13, -28 + swing * 0.4, 5, 13, 2.5);
  ctx.roundRect(8, -28 - swing * 0.4, 5, 13, 2.5);
  ctx.fill();
  ctx.fillStyle = '#e8bb92';
  ctx.beginPath();
  ctx.arc(-10.5, -15 + swing * 0.4, 2.8, 0, Math.PI * 2);
  ctx.arc(10.5, -15 - swing * 0.4, 2.8, 0, Math.PI * 2);
  ctx.fill();

  // Head
  ctx.fillStyle = '#eec095';
  ctx.beginPath();
  ctx.arc(0, -38, 9.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a3524';
  if (facing !== 'up') {
    ctx.beginPath();
    ctx.arc(0, -40, 9.4, Math.PI * 1.05, Math.PI * 1.95);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.arc(0, -39, 9.4, 0, Math.PI * 2);
    ctx.fill();
  }

  if (facing === 'down' || facing === 'left' || facing === 'right') {
    const dx = facing === 'left' ? -2.5 : facing === 'right' ? 2.5 : 0;
    ctx.fillStyle = '#3a2a1c';
    ctx.beginPath();
    ctx.arc(-3.2 + dx, -37.5, 1.2, 0, Math.PI * 2);
    ctx.arc(3.2 + dx, -37.5, 1.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c98f6a';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0 + dx, -34.5, 2.2, 0.25, Math.PI - 0.25);
    ctx.stroke();
  }

  // Straw hat
  ctx.fillStyle = '#e8c96a';
  ctx.beginPath();
  ctx.ellipse(0, -45, 14.5, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c8a84a';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0, -48, 8.6, 6.2, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#b5472f';
  ctx.fillRect(-8.4, -48.4, 16.8, 2.6);

  // Tool in hand
  if (tool === 'can') {
    ctx.save();
    ctx.translate(13, -18);
    ctx.scale(0.7, 0.7);
    drawWateringCan(ctx, 0, 0, waterRatio ?? 1, false);
    ctx.restore();
  } else if (tool === 'hoe') {
    ctx.strokeStyle = '#8a5f3a';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(11, -26);
    ctx.lineTo(15, -6);
    ctx.stroke();
    ctx.fillStyle = '#9aa3a8';
    ctx.fillRect(11, -8, 8, 3.4);
  } else if (tool === 'sickle') {
    ctx.strokeStyle = '#8a5f3a';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(11, -26);
    ctx.lineTo(14, -10);
    ctx.stroke();
    ctx.strokeStyle = '#c9ced2';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(17, -9, 5, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
  }

  ctx.restore();
}

export function drawChicken(ctx, animal, time) {
  const bob = Math.sin(time * 3 + animal.x) * 1.4;
  shadow(ctx, animal.x, animal.y, 11, 4);
  ctx.save();
  ctx.translate(animal.x, animal.y + bob);
  ctx.fillStyle = '#fdf8ec';
  ctx.beginPath();
  ctx.ellipse(0, -10, 10, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(7, -18, 5.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c8463a';
  ctx.beginPath();
  ctx.moveTo(5, -24);
  ctx.lineTo(8, -19);
  ctx.lineTo(3, -20);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e5a63c';
  ctx.beginPath();
  ctx.moveTo(12, -18);
  ctx.lineTo(17, -16);
  ctx.lineTo(12, -14);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c8463a';
  ctx.beginPath();
  ctx.arc(-9, -12, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e5a63c';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-3, -2);
  ctx.lineTo(-3, 1);
  ctx.moveTo(3, -2);
  ctx.lineTo(3, 1);
  ctx.stroke();
  ctx.restore();
}

export function drawCow(ctx, animal, time) {
  const bob = Math.sin(time * 2 + animal.x) * 0.8;
  shadow(ctx, animal.x, animal.y, 24, 8);
  ctx.save();
  ctx.translate(animal.x, animal.y + bob);
  ctx.fillStyle = '#f2e5d2';
  ctx.beginPath();
  ctx.roundRect(-22, -32, 44, 24, 9);
  ctx.fill();
  ctx.fillStyle = '#5a4030';
  ctx.beginPath();
  ctx.ellipse(-9, -24, 8, 7, -0.2, 0, Math.PI * 2);
  ctx.ellipse(11, -18, 6, 5, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8d6c0';
  ctx.beginPath();
  ctx.roundRect(-16, -10, 6, 10, 2);
  ctx.roundRect(9, -10, 6, 10, 2);
  ctx.fill();
  // head
  ctx.fillStyle = '#f2e5d2';
  ctx.beginPath();
  ctx.roundRect(20, -38, 16, 16, 6);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(36, -28, 7, 5, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#e8d6c0';
  ctx.fill();
  ctx.fillStyle = '#d9b48a';
  ctx.beginPath();
  ctx.arc(37, -29, 1.4, 0, Math.PI * 2);
  ctx.arc(37, -25, 1.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d8cbb6';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(22, -38);
  ctx.quadraticCurveTo(18, -46, 24, -44);
  ctx.moveTo(32, -38);
  ctx.quadraticCurveTo(36, -46, 30, -44);
  ctx.stroke();
  ctx.fillStyle = '#3a2a1c';
  ctx.beginPath();
  ctx.arc(31, -33, 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#f2e5d2';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-22, -28);
  ctx.quadraticCurveTo(-30, -20, -26, -12);
  ctx.stroke();
  ctx.restore();
}

export function drawGoat(ctx, animal, time) {
  const bob = Math.sin(time * 2.4 + animal.x) * 0.9;
  shadow(ctx, animal.x, animal.y, 17, 6);
  ctx.save();
  ctx.translate(animal.x, animal.y + bob);
  ctx.fillStyle = '#e6e0d2';
  ctx.beginPath();
  ctx.roundRect(-16, -26, 32, 18, 8);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(11, -34, 12, 14, 5);
  ctx.fill();
  ctx.strokeStyle = '#a89c84';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(14, -34);
  ctx.quadraticCurveTo(12, -42, 17, -41);
  ctx.moveTo(21, -34);
  ctx.quadraticCurveTo(24, -42, 19, -41);
  ctx.stroke();
  ctx.fillStyle = '#3a2a1c';
  ctx.beginPath();
  ctx.arc(19, -30, 1.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#cfc7b6';
  ctx.beginPath();
  ctx.moveTo(17, -22);
  ctx.lineTo(20, -25);
  ctx.lineTo(21, -21);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d8d2c4';
  ctx.beginPath();
  ctx.roundRect(-12, -9, 5, 9, 2);
  ctx.roundRect(7, -9, 5, 9, 2);
  ctx.fill();
  ctx.strokeStyle = '#e6e0d2';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-16, -22);
  ctx.quadraticCurveTo(-21, -16, -18, -10);
  ctx.stroke();
  ctx.restore();
}

export function drawChief(ctx, x, y, time) {
  const bob = Math.sin(time * 1.4) * 1;
  shadow(ctx, x, y, 15, 5);
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.fillStyle = '#6f5a8a';
  ctx.beginPath();
  ctx.roundRect(-11, -30, 22, 30, 6);
  ctx.fill();
  ctx.fillStyle = '#f2e2c4';
  ctx.beginPath();
  ctx.roundRect(-9, -26, 18, 14, 4);
  ctx.fill();
  ctx.fillStyle = '#eec095';
  ctx.beginPath();
  ctx.arc(0, -38, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d8d2c4';
  ctx.beginPath();
  ctx.arc(0, -39, 9.2, Math.PI * 1.05, Math.PI * 1.95);
  ctx.fill();
  ctx.fillStyle = '#f0f0ea';
  ctx.beginPath();
  ctx.moveTo(-6, -30);
  ctx.lineTo(0, -22);
  ctx.lineTo(6, -30);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3a2a1c';
  ctx.beginPath();
  ctx.arc(-3, -38, 1.2, 0, Math.PI * 2);
  ctx.arc(3, -38, 1.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#7d5a3a';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(11, -28);
  ctx.lineTo(11, 0);
  ctx.stroke();
  ctx.fillStyle = '#c4543b';
  ctx.beginPath();
  ctx.arc(11, -30, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawAnimal(ctx, animal, time) {
  if (animal.kind === 'chicken') drawChicken(ctx, animal, time);
  else if (animal.kind === 'cow') drawCow(ctx, animal, time);
  else drawGoat(ctx, animal, time);
  if (animal.pet > 0) {
    ctx.globalAlpha = Math.min(1, animal.pet);
    ctx.fillStyle = '#e0607a';
    const x = animal.x;
    const y = animal.y - 44 - (1 - animal.pet) * 14;
    ctx.beginPath();
    ctx.moveTo(x, y + 5);
    ctx.bezierCurveTo(x - 10, y - 2, x - 6, y - 10, x, y - 4);
    ctx.bezierCurveTo(x + 6, y - 10, x + 10, y - 2, x, y + 5);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}

export { COLORS };
