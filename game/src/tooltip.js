// The plot tooltip: hover a plot and a small card names the crop, its stage, how far along it is,
// whether the soil is wet and how many days are left, plus the one thing worth doing there.

import { COLORS, VIEW } from './config.js';
import { PLOTS, isLocked, pointInRect } from './map.js';
import { STAGE_NAMES, cropById, stageOf } from './crops.js';
import { bold, card, roundRect, text } from './ui.js';

export function plotUnder(x, y) {
  for (const plot of PLOTS) if (pointInRect(x, y, plot)) return plot;
  return null;
}

export function drawTooltip(ctx, state, player) {
  if (state.panel) return;
  if (state.pointer === undefined) return;
  const plot = plotUnder(state.pointer.world.x, state.pointer.world.y);
  if (plot === null) return;
  const data = state.plots[plot.index];
  if (isLocked(plot, state)) {
    drawCard(ctx, state.pointer.x, state.pointer.y, ['Locked plot', 'Clear it at the blacksmith (400 coins)']);
    return;
  }
  if (data.cropId === null) {
    drawCard(ctx, state.pointer.x, state.pointer.y, [
      data.tilled ? 'Tilled soil' : 'Grass plot',
      data.tilled ? 'Pick a seed and plant it' : 'Use the hoe to till this plot',
      data.watered ? 'Watered today' : 'Dry soil',
    ]);
    return;
  }
  const crop = cropById(data.cropId);
  const stage = stageOf(data, crop);
  const grown = Math.round((data.growth / crop.days) * 100);
  const days = Math.max(0, crop.days - data.growth);
  const lines = [
    `${crop.name}  ·  ${STAGE_NAMES[stage]}`,
    `${grown}% grown  ·  ${days === 0 ? 'ready to pick' : `${days} day${days === 1 ? '' : 's'} to harvest`}`,
    data.watered ? 'Soil wet today' : 'Soil dry — water it',
  ];
  if (data.quality > 0) lines.push(`Quality ${data.quality + 1} (sells 1.${data.quality * 5}×)`);
  if (data.pest) lines.push('Caterpillars! Press E to pick them off');
  if (data.pesticide > 0) lines.push(`Protected for ${data.pesticide} more day${data.pesticide === 1 ? '' : 's'}`);
  drawCard(ctx, state.pointer.x, state.pointer.y, lines);
  void player;
}

function drawCard(ctx, px, py, lines) {
  const width = 236;
  const height = 22 + lines.length * 16;
  let x = px + 20;
  let y = py + 18;
  if (x + width > VIEW.w - 12) x = px - width - 20;
  if (y + height > VIEW.h - 12) y = VIEW.h - height - 12;
  if (y < 8) y = 8;
  card(ctx, { x, y, w: width, h: height }, 9);
  bold(ctx, lines[0], x + 12, y + 20, 13, COLORS.ink);
  for (let i = 1; i < lines.length; i += 1) {
    text(ctx, lines[i], x + 12, y + 20 + i * 16, 10, i === lines.length - 1 && lines[i].includes('!') ? COLORS.red : COLORS.inkSoft);
  }
  roundRect(ctx, x, y, width, height, 9);
  void ctx;
}
