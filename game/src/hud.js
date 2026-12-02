// The always-on interface: the farmer's frame and energy, the season calendar and clock, the purse,
// the little map of the farm, the day's orders, the hotbar of tools, the satchel and the menu icons.

import { COLORS, SEASONS, VIEW } from './config.js';
import { CROPS, cropById, dayInSeason, seasonOf } from './crops.js';
import { BUILDINGS, PLOTS, RIVER, WELL } from './map.js';
import { HUD, MENU_BUTTONS, bold, card, chip, hotbarSlotRect, label, menuButtonRect, roundRect, rule, text } from './ui.js';
import { TOOLS } from './actions.js';
import { clockText, isMarketDay } from './clock.js';
import { drawCoin, drawDroplet, drawStar, drawWeather } from './art/icons.js';
import { drawTool } from './art/icons.js';
import { harvestCount, seedCount } from './state.js';

export const FARMER_NAME = 'Pak Bakti';

function energyColor(ratio) {
  if (ratio > 0.55) return '#7cb85a';
  if (ratio > 0.25) return '#e0a02b';
  return '#c4543b';
}

function drawFarmerFrame(ctx, state) {
  const rect = HUD.farmer;
  card(ctx, rect);
  ctx.fillStyle = '#e8c96a';
  ctx.beginPath();
  ctx.ellipse(rect.x + 34, rect.y + 32, 17, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(rect.x + 34, rect.y + 26, 10, 8, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#eec095';
  ctx.beginPath();
  ctx.arc(rect.x + 34, rect.y + 35, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2a1c';
  ctx.beginPath();
  ctx.arc(rect.x + 30, rect.y + 35, 1.6, 0, Math.PI * 2);
  ctx.arc(rect.x + 38, rect.y + 35, 1.6, 0, Math.PI * 2);
  ctx.fill();

  const level = 1 + Math.floor(state.stats.harvests / 20);
  bold(ctx, FARMER_NAME, rect.x + 60, rect.y + 26, 16, COLORS.ink);
  text(ctx, `Level ${level}  ·  Day ${state.day}`, rect.x + 60, rect.y + 44, 11, COLORS.inkSoft);

  label(ctx, 'ENERGY', rect.x + 16, rect.y + 66, 9, COLORS.inkSoft);
  roundRect(ctx, rect.x + 16, rect.y + 72, rect.w - 32, 9, 5);
  ctx.fillStyle = '#e6dcc6';
  ctx.fill();
  const ratio = state.energy / 100;
  if (ratio > 0) {
    roundRect(ctx, rect.x + 16, rect.y + 72, (rect.w - 32) * ratio, 9, 5);
    ctx.fillStyle = energyColor(ratio);
    ctx.fill();
  }
  text(ctx, `${Math.round(state.energy)}`, rect.x + rect.w - 16, rect.y + 66, 10, COLORS.inkSoft, 'right');
}

function drawClockFrame(ctx, state) {
  const rect = HUD.clock;
  const season = SEASONS[seasonOf(state.day)];
  card(ctx, rect);
  const weatherLabel = { sunny: 'Sunny', rain: 'Rain', heat: 'Heat wave', storm: 'Storm' }[state.weather];
  drawWeather(ctx, state.weather, rect.x + 32, rect.y + 42, 13);
  bold(ctx, `${season.name}, Day ${dayInSeason(state.day)}/7`, rect.x + 56, rect.y + 32, 17, COLORS.ink);
  text(ctx, `${weatherLabel}  ·  ${clockText(state.minute)}`, rect.x + 56, rect.y + 52, 12, COLORS.inkSoft);
  if (isMarketDay(state)) {
    chip(ctx, 'MARKET DAY +20%', rect.x + 56, rect.y + 60, 118, 18, COLORS.goldPale, COLORS.goldDeep, 9);
  }

  // Seven day pips with the festival day marked.
  const startX = rect.x + 246;
  for (let day = 1; day <= 7; day += 1) {
    const x = startX + (day - 1) * 21;
    const festival = season.id === 'autumn' && day === 7;
    ctx.beginPath();
    ctx.arc(x, rect.y + 40, 7, 0, Math.PI * 2);
    if (day < dayInSeason(state.day)) ctx.fillStyle = season.leaf;
    else if (day === dayInSeason(state.day)) ctx.fillStyle = COLORS.gold;
    else ctx.fillStyle = '#ece2cc';
    ctx.fill();
    if (festival) {
      drawStar(ctx, x, rect.y + 40, 4.5, '#c4543b');
    }
    if (day === dayInSeason(state.day)) {
      ctx.beginPath();
      ctx.arc(x, rect.y + 40, 9.5, 0, Math.PI * 2);
      ctx.strokeStyle = '#e0d3b8';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
    text(ctx, String(day), x, rect.y + 62, 8, COLORS.inkFaint, 'center');
  }
  label(ctx, 'SEASON', rect.x + 246, rect.y + 24, 8, COLORS.inkFaint);
  text(ctx, `Year coins ${state.stats.earned}`, rect.x + 246, rect.y + 80, 9, COLORS.inkFaint);
  void VIEW;
}

function drawCoins(ctx, state) {
  const rect = HUD.coins;
  card(ctx, rect);
  drawCoin(ctx, rect.x + 24, rect.y + 22, 11);
  bold(ctx, String(state.coins), rect.x + 42, rect.y + 30, 20, COLORS.ink);
  text(ctx, `${state.water}/${state.upgrades.can > 0 ? 15 : 10} water`, rect.x + rect.w - 14, rect.y + 28, 11, COLORS.waterDeep, 'right');
  drawDroplet(ctx, rect.x + rect.w - 66, rect.y + 23, 5, COLORS.water);
}

function drawMinimap(ctx, state, player) {
  const rect = HUD.minimap;
  card(ctx, rect);
  label(ctx, 'FARM MAP', rect.x + 12, rect.y + 22, 8, COLORS.inkSoft);
  const mapX = rect.x + 12;
  const mapY = rect.y + 30;
  const mapW = rect.w - 24;
  const mapH = rect.h - 42;
  const sx = mapW / 1600;
  const sy = mapH / 1100;
  roundRect(ctx, mapX, mapY, mapW, mapH, 6);
  ctx.fillStyle = '#a9cd88';
  ctx.fill();

  ctx.strokeStyle = '#6fb8e0';
  ctx.lineWidth = 7;
  ctx.beginPath();
  for (let i = 0; i < RIVER.points.length; i += 1) {
    const [x, y] = RIVER.points[i];
    if (i === 0) ctx.moveTo(mapX + x * sx, mapY + y * sy);
    else ctx.lineTo(mapX + x * sx, mapY + y * sy);
  }
  ctx.stroke();

  for (const building of BUILDINGS) {
    ctx.fillStyle = '#c98a54';
    ctx.fillRect(mapX + building.x * sx, mapY + building.y * sy, Math.max(3, building.w * sx), Math.max(3, building.h * sy));
  }
  for (const plot of PLOTS) {
    const data = state.plots[plot.index];
    if (plot.locked) ctx.fillStyle = '#9aa884';
    else if (data.cropId !== null && data.growth >= (cropById(data.cropId)?.days ?? 99)) ctx.fillStyle = '#e8c14a';
    else if (data.cropId !== null) ctx.fillStyle = data.watered ? '#4f97c6' : '#7da04f';
    else if (data.tilled) ctx.fillStyle = '#7b5133';
    else ctx.fillStyle = '#8fb264';
    ctx.fillRect(mapX + plot.x * sx, mapY + plot.y * sy, Math.max(4, plot.w * sx), Math.max(3, plot.h * sy));
  }

  ctx.beginPath();
  ctx.arc(mapX + WELL.x * sx, mapY + WELL.y * sy, 2, 0, Math.PI * 2);
  ctx.fillStyle = '#5fb8e6';
  ctx.fill();

  const px = mapX + player.x * sx;
  const py = mapY + player.y * sy;
  ctx.beginPath();
  ctx.arc(px, py, 3.4, 0, Math.PI * 2);
  ctx.fillStyle = COLORS.red;
  ctx.fill();
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Legend: ready / watered / dry.
  const legend = [['#e8c14a', 'ready'], ['#4f97c6', 'wet'], ['#7b5133', 'soil']];
  legend.forEach(([color, name], index) => {
    ctx.fillStyle = color;
    ctx.fillRect(rect.x + 12 + index * 70, rect.y + rect.h - 8, 7, 5);
    text(ctx, name, rect.x + 22 + index * 70, rect.y + rect.h - 3, 8, COLORS.inkSoft);
  });
}

function drawOrders(ctx, state) {
  const rect = HUD.orders;
  card(ctx, rect);
  label(ctx, "TODAY'S ORDERS", rect.x + 12, rect.y + 22, 9, COLORS.inkSoft);
  text(ctx, `${state.quests.filter((quest) => quest.done).length}/${state.quests.length}`, rect.x + rect.w - 12, rect.y + 22, 11, COLORS.inkSoft, 'right');
  let y = rect.y + 42;
  for (const quest of state.quests) {
    roundRect(ctx, rect.x + 10, y, rect.w - 20, 50, 8);
    ctx.fillStyle = quest.done ? '#eef3e2' : '#fbf4e6';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(rect.x + 26, y + 18, 7, 0, Math.PI * 2);
    ctx.fillStyle = quest.done ? COLORS.leaf : '#e6dcc6';
    ctx.fill();
    if (quest.done) {
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(rect.x + 22, y + 18);
      ctx.lineTo(rect.x + 25, y + 21);
      ctx.lineTo(rect.x + 30, y + 14);
      ctx.stroke();
    } else {
      text(ctx, `${quest.got}/${quest.need}`, rect.x + 26, y + 40, 9, COLORS.inkSoft, 'center');
    }
    text(ctx, quest.text, rect.x + 40, y + 22, 11, COLORS.ink);
    drawCoin(ctx, rect.x + rect.w - 46, y + 17, 5);
    text(ctx, `+${quest.reward}`, rect.x + rect.w - 38, y + 21, 10, COLORS.goldDeep);
    if (!quest.done) {
      roundRect(ctx, rect.x + 40, y + 32, rect.w - 56, 4, 2);
      ctx.fillStyle = '#e6dcc6';
      ctx.fill();
      roundRect(ctx, rect.x + 40, y + 32, (rect.w - 56) * (quest.got / quest.need), 4, 2);
      ctx.fillStyle = COLORS.leaf;
      ctx.fill();
    }
    y += 56;
  }
  if (state.quests.length === 0) text(ctx, 'Orders arrive with the morning.', rect.x + 12, y + 12, 11, COLORS.inkFaint);
}

function drawSatchel(ctx, state) {
  const rect = HUD.inventory;
  card(ctx, rect);
  label(ctx, 'SATCHEL', rect.x + 12, rect.y + 20, 9, COLORS.inkSoft);
  text(ctx, `${state.inventory.supplies.fertilizer} fertilizer · ${state.inventory.supplies.pesticide} pesticide`, rect.x + rect.w - 12, rect.y + 20, 8, COLORS.inkFaint, 'right');

  const cell = (x, y, color, name, count) => {
    roundRect(ctx, x, y, 138, 28, 6);
    ctx.fillStyle = '#f7eeda';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + 13, y + 14, 7, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    text(ctx, name, x + 26, y + 18, 10, COLORS.ink);
    text(ctx, count, x + 128, y + 18, 10, COLORS.inkSoft, 'right');
  };

  label(ctx, 'SEEDS', rect.x + 12, rect.y + 38, 8, COLORS.inkFaint);
  const owned = CROPS.filter((crop) => seedCount(state, crop.id) > 0);
  if (owned.length === 0) text(ctx, 'no seeds — the market sells them', rect.x + 60, rect.y + 38, 9, COLORS.inkFaint);
  owned.slice(0, 4).forEach((crop, index) => {
    cell(rect.x + 12 + (index % 2) * 142, rect.y + 44 + Math.floor(index / 2) * 30, crop.color, crop.name, `×${seedCount(state, crop.id)}`);
  });
  if (owned.length > 4) text(ctx, `+${owned.length - 4} more`, rect.x + rect.w - 12, rect.y + 38, 8, COLORS.inkFaint, 'right');

  label(ctx, 'HARVEST', rect.x + 12, rect.y + 118, 8, COLORS.inkFaint);
  const kinds = [];
  for (const unit of state.inventory.harvest) {
    const row = kinds.find((entry) => entry.id === unit.cropId);
    if (row) row.count += 1;
    else kinds.push({ id: unit.cropId, count: 1 });
  }
  const goods = Object.entries(state.inventory.goods).filter(([, count]) => count > 0);
  if (kinds.length === 0 && goods.length === 0) text(ctx, 'nothing picked yet', rect.x + 70, rect.y + 118, 9, COLORS.inkFaint);
  kinds.slice(0, 4).forEach((kind, index) => {
    const crop = cropById(kind.id);
    cell(rect.x + 12 + (index % 2) * 142, rect.y + 124 + Math.floor(index / 2) * 30, crop?.color ?? COLORS.leaf, crop?.name ?? 'crop', `×${kind.count}`);
  });
  if (kinds.length > 4) text(ctx, `+${kinds.length - 4} more`, rect.x + rect.w - 12, rect.y + 118, 8, COLORS.inkFaint, 'right');

  const goodsText = goods.length > 0
    ? goods.map(([id, count]) => `${id === 'egg' ? 'Egg' : id === 'milk' ? 'Milk' : 'Goat milk'} ×${count}`).join('  ·  ')
    : 'I opens the whole satchel';
  text(ctx, goodsText, rect.x + 12, rect.y + 186, 9, COLORS.inkFaint);
}

function drawHotbar(ctx, state) {
  const rect = HUD.hotbar;
  card(ctx, rect, 14);
  TOOLS.forEach((tool, index) => {
    const slot = hotbarSlotRect(index);
    const active = state.tool === tool.id;
    roundRect(ctx, slot.x, slot.y, slot.w, slot.h, 9);
    ctx.fillStyle = active ? COLORS.leaf : '#f7eeda';
    ctx.fill();
    ctx.strokeStyle = active ? '#3a6b2e' : COLORS.cardEdge;
    ctx.lineWidth = active ? 2 : 1;
    ctx.stroke();
    const ink = active ? COLORS.white : '#5c4a36';
    drawTool(ctx, tool.id, slot.x + slot.w / 2, slot.y + 24, 30, ink);
    text(ctx, tool.name, slot.x + slot.w / 2, slot.y + 50, 8, ink, 'center');
    chip(ctx, tool.key, slot.x + 4, slot.y + 4, 13, 13, active ? 'rgba(255,255,255,0.3)' : '#e8ddc6', ink, 8);
    if (tool.id === 'seed') {
      const crop = cropById(state.seedChoice);
      text(ctx, `${crop?.name ?? 'seed'} ×${seedCount(state, state.seedChoice)}`, slot.x + slot.w / 2, slot.y + 42, 7, ink, 'center');
    }
    if (tool.id === 'can') {
      text(ctx, `${state.water}`, slot.x + slot.w - 6, slot.y + 12, 9, active ? COLORS.white : COLORS.waterDeep, 'right');
    }
  });
  text(ctx, 'click a plot to use the tool in hand', HUD.hotbar.x + HUD.hotbar.w / 2, HUD.hotbar.y + HUD.hotbar.h + 12, 9, 'rgba(48, 62, 42, 0.6)', 'center');
}

function menuIcon(ctx, id, x, y, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2;
  if (id === 'inventory') {
    ctx.beginPath();
    ctx.roundRect(x - 9, y - 4, 18, 13, 3);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y - 4, 5, Math.PI, 0);
    ctx.stroke();
  } else if (id === 'market') {
    ctx.beginPath();
    ctx.arc(x, y, 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillText('$', x - 3, y + 4);
  } else if (id === 'calendar') {
    ctx.strokeRect(x - 8, y - 7, 16, 15);
    ctx.beginPath();
    ctx.moveTo(x - 8, y - 2);
    ctx.lineTo(x + 8, y - 2);
    ctx.stroke();
  } else if (id === 'achievements') {
    drawStar(ctx, x, y, 8, color);
  } else if (id === 'help') {
    ctx.beginPath();
    ctx.arc(x, y, 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('?', x, y + 4);
  } else {
    ctx.fillRect(x - 6, y - 8, 4, 16);
    ctx.fillRect(x + 2, y - 8, 4, 16);
  }
  ctx.restore();
}

function drawMenu(ctx, state, hovered) {
  const rect = HUD.menu;
  card(ctx, rect);
  label(ctx, 'MENU', rect.x + 12, rect.y + 22, 9, COLORS.inkSoft);
  MENU_BUTTONS.forEach((item, index) => {
    const button = menuButtonRect(index);
    const hot = hovered === item.id;
    roundRect(ctx, button.x, button.y, button.w, button.h, 8);
    ctx.fillStyle = hot ? '#f0e4cc' : '#f8f0dd';
    ctx.fill();
    menuIcon(ctx, item.id, button.x + 16, button.y + 18, COLORS.inkSoft);
    text(ctx, item.label, button.x + 30, button.y + 20, 9, COLORS.ink);
    text(ctx, item.key, button.x + 30, button.y + 32, 7, COLORS.inkFaint);
  });
}

function drawToasts(ctx, state) {
  let y = 112;
  for (const toast of state.notices) {
    const alpha = Math.min(1, toast.life * 3);
    ctx.globalAlpha = alpha;
    roundRect(ctx, 438, y, 404, 30, 15);
    ctx.fillStyle = toast.tone === 'bad' ? 'rgba(150, 62, 48, 0.94)' : toast.tone === 'good' ? 'rgba(62, 108, 54, 0.94)' : toast.tone === 'gold' ? 'rgba(176, 124, 30, 0.95)' : 'rgba(52, 44, 34, 0.9)';
    ctx.fill();
    text(ctx, toast.text, 640, y + 20, 12, '#fff8ea', 'center');
    ctx.globalAlpha = 1;
    y += 34;
  }
}

export function drawHud(ctx, state, player) {
  drawOrders(ctx, state);
  drawFarmerFrame(ctx, state);
  drawClockFrame(ctx, state);
  drawCoins(ctx, state);
  drawMinimap(ctx, state, player);
  drawSatchel(ctx, state);
  drawHotbar(ctx, state);
  drawMenu(ctx, state, state.hotMenu ?? null);
  drawToasts(ctx, state);
  text(ctx, 'E interact  ·  M mute  ·  H help', VIEW.w / 2, 716, 9, 'rgba(44, 58, 38, 0.55)', 'center');
  void harvestCount;
}

export { rule };
