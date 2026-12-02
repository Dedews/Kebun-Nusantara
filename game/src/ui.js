// The frame: every fixed rectangle the interface uses, the shared card and text helpers, and the hit
// test that turns a pointer position into a hotbar slot, a menu icon or a click on the world. Because
// the panels and the clicks both read these rectangles, a drawn button is always the button you press.

import { COLORS, FONT, FONT_TITLE } from './config.js';

const PAD = 12;

export const HUD = {
  farmer: { x: 16, y: 14, w: 250, h: 86 },
  clock: { x: 438, y: 14, w: 404, h: 86 },
  coins: { x: 1032, y: 14, w: 232, h: 44 },
  minimap: { x: 1032, y: 64, w: 232, h: 150 },
  orders: { x: 1032, y: 224, w: 232, h: 236 },
  inventory: { x: 16, y: 512, w: 306, h: 194 },
  hotbar: { x: 370, y: 636, w: 540, h: 68 },
  menu: { x: 1032, y: 566, w: 232, h: 140 },
};

export const HOTBAR_SLOTS = 8;
export const MENU_BUTTONS = [
  { id: 'inventory', label: 'Bag', key: 'I' },
  { id: 'market', label: 'Market', key: 'P' },
  { id: 'calendar', label: 'Calendar', key: 'K' },
  { id: 'achievements', label: 'Awards', key: 'Click' },
  { id: 'help', label: 'Help', key: 'H' },
  { id: 'pause', label: 'Pause', key: 'Esc' },
];

export function hotbarSlotRect(index) {
  const slot = 60;
  const gap = 6;
  const total = HOTBAR_SLOTS * slot + (HOTBAR_SLOTS - 1) * gap;
  const x = HUD.hotbar.x + (HUD.hotbar.w - total) / 2 + index * (slot + gap);
  return { x, y: HUD.hotbar.y + 6, w: slot, h: 56 };
}

export function menuButtonRect(index) {
  const cols = 3;
  const gap = 8;
  const w = (HUD.menu.w - PAD * 2 - gap * (cols - 1)) / cols;
  const h = 52;
  const col = index % cols;
  const row = Math.floor(index / cols);
  return {
    x: HUD.menu.x + PAD + col * (w + gap),
    y: HUD.menu.y + 34 + row * (h + 8),
    w,
    h,
  };
}

export function pointIn(rect, x, y) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

/** HUD hits only; the world falls through as {kind:'world'}. Panels handle their own clicks. */
export function hitHud(x, y) {
  for (let i = 0; i < HOTBAR_SLOTS; i += 1) {
    if (pointIn(hotbarSlotRect(i), x, y)) return { kind: 'slot', index: i };
  }
  for (let i = 0; i < MENU_BUTTONS.length; i += 1) {
    if (pointIn(menuButtonRect(i), x, y)) return { kind: 'menu', id: MENU_BUTTONS[i].id };
  }
  if (pointIn(HUD.inventory, x, y)) return { kind: 'menu', id: 'inventory' };
  return { kind: 'world' };
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r ?? 10);
}

export function text(ctx, value, x, y, size, color, align, font) {
  ctx.font = `${size}px ${font ?? FONT}`;
  ctx.fillStyle = color;
  ctx.textAlign = align ?? 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(value, x, y);
}

export function bold(ctx, value, x, y, size, color, align, weight) {
  ctx.font = `${weight ?? 600} ${size}px ${FONT}`;
  ctx.fillStyle = color;
  ctx.textAlign = align ?? 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(value, x, y);
}

export function label(ctx, value, x, y, size, color) {
  ctx.font = `600 ${size}px ${FONT}`;
  ctx.fillStyle = color;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.letterSpacing = '1.4px';
  ctx.fillText(value, x, y);
  ctx.letterSpacing = '0px';
}

export function card(ctx, rect, radius, fill) {
  ctx.save();
  ctx.shadowColor = 'rgba(40, 28, 16, 0.18)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 5;
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, radius ?? 12);
  ctx.fillStyle = fill ?? COLORS.card;
  ctx.fill();
  ctx.restore();
  roundRect(ctx, rect.x + 0.5, rect.y + 0.5, rect.w - 1, rect.h - 1, radius ?? 12);
  ctx.strokeStyle = COLORS.cardEdge;
  ctx.lineWidth = 1;
  ctx.stroke();
}

export function chip(ctx, value, x, y, w, h, fill, color, size) {
  roundRect(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = fill;
  ctx.fill();
  text(ctx, value, x + w / 2, y + h / 2 + (size ?? 10) * 0.36, size ?? 10, color, 'center');
}

export function rule(ctx, x1, x2, y, color) {
  ctx.beginPath();
  ctx.moveTo(x1, y);
  ctx.lineTo(x2, y);
  ctx.strokeStyle = color ?? COLORS.cardEdge;
  ctx.lineWidth = 1;
  ctx.stroke();
}

/** A pill button; `hot` lightens it when the pointer is over it. */
export function button(ctx, rect, labelText, hot, tone) {
  const base = tone === 'ghost' ? '#f2e8d4' : tone === 'green' ? COLORS.leaf : COLORS.gold;
  const hover = tone === 'ghost' ? '#e9dcc2' : tone === 'green' ? '#3f7a35' : '#c98c22';
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, Math.min(12, rect.h / 2));
  ctx.fillStyle = hot ? hover : base;
  ctx.fill();
  text(ctx, labelText, rect.x + rect.w / 2, rect.y + rect.h / 2 + 5, Math.min(15, rect.h * 0.36), tone === 'ghost' ? COLORS.ink : COLORS.white, 'center');
}

/** Text cut to a width with an ellipsis, for the narrow panel rows. */
export function fit(ctx, value, maxWidth, size) {
  ctx.font = `${size}px ${FONT}`;
  if (ctx.measureText(value).width <= maxWidth) return value;
  let trimmed = value;
  while (trimmed.length > 1 && ctx.measureText(`${trimmed}…`).width > maxWidth) trimmed = trimmed.slice(0, -1);
  return `${trimmed}…`;
}

export { FONT_TITLE, PAD };
