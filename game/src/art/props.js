// Loose props drawn on their own: the watering can the farmer carries, and the small crates and sacks
// that dress the shop fronts.

export function drawWateringCan(ctx, x, y, fill, pouring) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(pouring ? -0.45 : -0.1);

  ctx.fillStyle = 'rgba(40,30,20,0.18)';
  ctx.beginPath();
  ctx.ellipse(2, 20, 18, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#8f9ea6';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.arc(-5, -3, 10, Math.PI * 1.0, Math.PI * 2.1);
  ctx.stroke();

  ctx.fillStyle = '#a7b7be';
  ctx.beginPath();
  ctx.moveTo(14, -2);
  ctx.lineTo(30, -12);
  ctx.lineTo(33, -8);
  ctx.lineTo(17, 5);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(31, -10, 4.4, 3.6, -0.7, 0, Math.PI * 2);
  ctx.fillStyle = '#c2d0d6';
  ctx.fill();

  ctx.beginPath();
  ctx.roundRect(-15, -6, 31, 21, 6);
  ctx.fillStyle = '#7f939c';
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(-15, -6, 31, 21, 6);
  ctx.clip();
  const level = 15 - 15 * fill;
  ctx.fillStyle = 'rgba(104, 186, 226, 0.9)';
  ctx.fillRect(-15, level - 6, 31, 21);
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fillRect(-12, level - 6, 25, 2);
  ctx.restore();
  ctx.beginPath();
  ctx.roundRect(-15, -6, 31, 21, 6);
  ctx.strokeStyle = 'rgba(58,74,82,0.5)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.restore();
}
