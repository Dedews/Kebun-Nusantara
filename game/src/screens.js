// The two full-screen moments: the opening card that names the game and the year's end with its rank
// and summary. Both are drawn over a paused map and both take a click to move on.

import { COLORS, VIEW } from './config.js';
import { bold, button, card, label, roundRect, text } from './ui.js';
import { drawStar } from './art/icons.js';

export const TITLE_BUTTON = { x: VIEW.w / 2 - 120, y: 470, w: 240, h: 46 };
export const END_BUTTON = { x: VIEW.w / 2 - 120, y: 512, w: 240, h: 46 };

export function drawTitleScreen(ctx, best) {
  ctx.fillStyle = 'rgba(24, 32, 22, 0.45)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  const width = 640;
  const height = 330;
  const x = (VIEW.w - width) / 2;
  const y = 150;
  card(ctx, { x, y, w: width, h: height }, 20);

  label(ctx, 'A FARMING YEAR IN FOUR SEASONS', VIEW.w / 2 - 140, y + 42, 10, COLORS.inkSoft);
  bold(ctx, 'Kebun Nusantara', VIEW.w / 2, y + 100, 50, COLORS.ink, 'center');
  text(ctx, 'Plant, water and harvest a garden at the edge of a village.', VIEW.w / 2, y + 128, 13, COLORS.inkSoft, 'center');
  text(ctx, 'Buy seed at the market, keep animals fed, and bring your best crop to the Autumn festival.', VIEW.w / 2, y + 152, 12, COLORS.inkSoft, 'center');

  bold(ctx, 'Earn 3,000 coins and win the Harvest Festival before the year is out.', VIEW.w / 2, y + 196, 13, COLORS.goldDeep, 'center');
  text(ctx, 'WASD to walk  ·  click a plot to work it  ·  E to interact  ·  1-8 for tools', VIEW.w / 2, y + 226, 12, COLORS.inkSoft, 'center');

  button(ctx, TITLE_BUTTON, 'Start the year', false, 'gold');
  text(ctx, `Best year so far: ${best} coins`, VIEW.w / 2, y + 300, 11, COLORS.inkFaint, 'center');
}

const RANKS = {
  S: 'A year the village will tell stories about.',
  A: 'A fine year: the prize and the purse both.',
  B: 'A good year, one target short of the best.',
  C: 'A modest year, but the farm stands.',
  D: 'A hard year. The soil will wait for you.',
};

export function drawYearEnd(ctx, summary) {
  ctx.fillStyle = 'rgba(20, 26, 20, 0.55)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  const width = 560;
  const height = 420;
  const x = (VIEW.w - width) / 2;
  const y = 120;
  card(ctx, { x, y, w: width, h: height }, 20);
  label(ctx, 'END OF THE YEAR', VIEW.w / 2 - 58, y + 40, 10, COLORS.inkSoft);
  bold(ctx, `Year's rank ${summary.rank}`, VIEW.w / 2, y + 96, 40, COLORS.ink, 'center');

  const rows = [
    ['Coins earned', `${summary.earned}`],
    ['Harvests', `${summary.harvests}`],
    ['Harvest Festival', summary.festivalWon ? 'won' : 'not won'],
    ['Coins in hand', `${summary.coins}`],
  ];
  rows.forEach(([name, value], index) => {
    const rowY = y + 150 + index * 36;
    roundRect(ctx, x + 48, rowY - 20, width - 96, 30, 7);
    ctx.fillStyle = '#fbf4e6';
    ctx.fill();
    text(ctx, name, x + 62, rowY, 13, COLORS.inkSoft);
    bold(ctx, value, x + width - 62, rowY, 14, COLORS.ink, 'right');
  });

  text(ctx, RANKS[summary.rank], VIEW.w / 2, y + 318, 12, COLORS.inkSoft, 'center');
  if (summary.rank === 'S' || summary.rank === 'A') drawStar(ctx, VIEW.w / 2, y + 116, 16, COLORS.gold);
  button(ctx, END_BUTTON, 'Keep playing', false, 'gold');
  text(ctx, 'or press R for a new year', VIEW.w / 2, y + 392, 11, COLORS.inkFaint, 'center');
}
