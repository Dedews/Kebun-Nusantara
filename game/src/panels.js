// Every panel that opens over the garden: the market, the animal shops, the blacksmith, the satchel,
// the calendar, the crop book, orders, awards, pause, help, the sleep and rest prompts and the
// festival. Each panel is described once as a layout of columns, rows and buttons, and that same
// description both draws it and answers a click, so nothing can be drawn but not pressable.

import { COLORS, SEASONS, VIEW } from './config.js';
import { CROPS, cropById, cropsForSeason, dayInSeason, seasonOf, sellPrice } from './crops.js';
import { isFestivalDay } from './clock.js';
import { ANIMAL_KINDS, GOODS, SUPPLIES, UPGRADES, animalCapacity, harvestValueTotal, marketBonus } from './economy.js';
import { achievementList, harvestCount } from './state.js';
import { bold, button, card, chip, label, roundRect, rule, text } from './ui.js';
import { drawCoin, drawDroplet, drawEgg, drawMilk, drawStar } from './art/icons.js';

export const PANEL = { x: 180, y: 86, w: 920, h: 548 };

const ROW_H = 46;

function panelOf(state) {
  return state.panel;
}

function closeRect() {
  return { x: PANEL.x + PANEL.w - 46, y: PANEL.y + 16, w: 30, h: 30 };
}

function columnX(index) {
  return index === 0 ? PANEL.x + 28 : PANEL.x + 478;
}

function rowRect(column, index) {
  return { x: columnX(column), y: PANEL.y + 128 + index * ROW_H, w: 414, h: ROW_H - 6 };
}

/** A row's slot in its column, so a sub-heading can take one and keep the rows lined up. */
function slotOf(row, index) {
  return row.slot ?? index;
}

function footRect(index, total) {
  const width = 160;
  const gap = 12;
  const totalWidth = total * width + (total - 1) * gap;
  return { x: PANEL.x + (PANEL.w - totalWidth) / 2 + index * (width + gap), y: PANEL.y + PANEL.h - 62, w: width, h: 42 };
}

function goodIcon(good) {
  return good === 'egg' ? drawEgg : drawMilk;
}

/** The layout of the open panel: its text, its rows and every button, in drawing order. */
export function panelLayout(state) {
  const panel = panelOf(state);
  if (!panel) return null;
  const season = phaseSeason(state.seasonNow ?? seasonOf(state.day));
  const layout = { title: '', subtitle: '', columns: [], buttons: [], notes: [], panel };
  const close = { rect: closeRect(), label: '×', action: 'close', tone: 'ghost', size: 18 };

  if (panel === 'market') {
    layout.title = 'Village Market';
    layout.subtitle = marketBonus(state)
      ? `Sunday market day — all produce sells for 20% more  ·  coins ${state.coins}`
      : `Seasonal stock: ${SEASONS[season].name}  ·  coins ${state.coins}`;
    const seeds = cropsForSeason(season);
    layout.columns.push({
      heading: 'SEEDS',
      rows: seeds.map((crop) => ({
        kind: 'crop',
        id: crop.id,
        name: crop.name,
        sub: `${crop.days} days  ·  sells ${crop.sell}`,
        right: `${crop.seed} c`,
        button: { label: 'Buy', action: `buySeed:${crop.id}`, tone: 'green', disabled: state.coins < crop.seed },
      })),
    });
    const supplyRows = ['fertilizer', 'pesticide'].map((id) => ({
      kind: 'supply',
      id,
      name: SUPPLIES[id].name,
      sub: SUPPLIES[id].note,
      right: `${SUPPLIES[id].price} c`,
      button: { label: 'Buy', action: `supply:${id}`, tone: 'green', disabled: state.coins < SUPPLIES[id].price },
    }));
    supplyRows[0].slot = 4;
    supplyRows[1].slot = 5;
    layout.columns[0].rows.push({ kind: 'heading', name: 'SUPPLIES', slot: 3 }, ...supplyRows);

    const kinds = [];
    for (const unit of state.inventory.harvest) {
      const row = kinds.find((entry) => entry.id === unit.cropId);
      if (row) row.count += 1;
      else kinds.push({ id: unit.cropId, count: 1 });
    }
    const sellRows = kinds.map((kind) => {
      const crop = cropById(kind.id);
      const price = sellPrice(crop, 0, marketBonus(state));
      return {
        kind: 'crop',
        id: crop.id,
        name: `${crop.name} ×${kind.count}`,
        sub: `sells ${price} each${marketBonus(state) ? ' (market day)' : ''}`,
        right: `${price * kind.count} c`,
        button: { label: 'Sell', action: `sell:${crop.id}`, tone: 'gold' },
      };
    });
    for (const good of Object.values(GOODS)) {
      if (state.inventory.goods[good.id] > 0) {
        sellRows.push({
          kind: 'good',
          id: good.id,
          name: `${good.name} ×${state.inventory.goods[good.id]}`,
          sub: `sells ${good.price} each`,
          right: `${Math.round(good.price * state.inventory.goods[good.id] * (marketBonus(state) ? 1.2 : 1))} c`,
          button: { label: 'Sell', action: `good:${good.id}`, tone: 'gold' },
        });
      }
    }
    if (sellRows.length === 0) sellRows.push({ kind: 'empty', name: 'Nothing to sell yet', sub: 'Harvest a ripe plot first' });
    layout.columns.push({ heading: 'YOUR PRODUCE', rows: sellRows });
    layout.buttons.push({ rect: footRect(0, 2), label: 'Sell everything', action: 'sellAll', tone: 'gold' });
    layout.buttons.push({ rect: footRect(1, 2), label: 'Close', action: 'close', tone: 'ghost' });
    layout.buttons.push(close);
    layout.note = `Basket value ${harvestValueTotal(state)} coins`;
  } else if (panel === 'livestock') {
    layout.title = 'Chicken Supply  ·  Cattle & Goat Supply';
    layout.subtitle = 'Feed is bought here too; a fed animal leaves its produce by morning.';
    layout.columns.push({
      heading: 'ANIMALS',
      rows: Object.values(ANIMAL_KINDS).map((spec) => {
        const capacity = animalCapacity(state, spec.kind);
        return {
          kind: 'animal',
          id: spec.kind,
          name: spec.name,
          sub: `${spec.produceName} sells ${spec.price}  ·  ${capacity.owned}/${capacity.max} kept`,
          right: `${spec.cost} c`,
          button: { label: 'Buy', action: `animal:${spec.kind}`, tone: 'green', disabled: state.coins < spec.cost || capacity.owned >= capacity.max },
        };
      }),
    });
    layout.columns.push({
      heading: 'FEED',
      rows: ['chickenFeed', 'cattleFeed'].map((id) => ({
        kind: 'supply',
        id,
        name: SUPPLIES[id].name,
        sub: `${SUPPLIES[id].note}  ·  held ${state.inventory.supplies[id]}`,
        right: `${SUPPLIES[id].price} c`,
        button: { label: 'Buy', action: `supply:${id}`, tone: 'green', disabled: state.coins < SUPPLIES[id].price },
      })),
    });
    layout.buttons.push({ rect: footRect(0, 1), label: 'Close', action: 'close', tone: 'ghost' });
    layout.buttons.push(close);
    layout.note = `Animals kept: ${state.animals.length}`;
  } else if (panel === 'smith') {
    layout.title = 'Blacksmith';
    layout.subtitle = 'Steel for the soil, copper for the well, and cleared land for more plots.';
    layout.columns.push({
      heading: 'WORK FOR HIRE',
      rows: Object.values(UPGRADES).map((upgrade) => {
        const owned = upgrade.id === 'land' ? state.upgrades.land : state.upgrades[upgrade.id] > 0;
        return {
          kind: 'upgrade',
          id: upgrade.id,
          name: upgrade.name,
          sub: upgrade.note,
          right: owned ? 'owned' : `${upgrade.cost} c`,
          button: owned ? null : { label: 'Buy', action: `upgrade:${upgrade.id}`, tone: 'green', disabled: state.coins < upgrade.cost },
        };
      }),
    });
    layout.buttons.push({ rect: footRect(0, 1), label: 'Close', action: 'close', tone: 'ghost' });
    layout.buttons.push(close);
  } else if (panel === 'inventory') {
    layout.title = 'Satchel';
    layout.subtitle = `Coins ${state.coins}  ·  watering can ${state.water}/${state.upgrades.can > 0 ? 15 : 10}`;
    const seedRows = CROPS.filter((crop) => (state.inventory.seeds[crop.id] ?? 0) > 0).map((crop) => ({
      kind: 'crop',
      id: crop.id,
      name: crop.name,
      sub: `${crop.days} days  ·  ${SEASONS[crop.season].name}`,
      right: `×${state.inventory.seeds[crop.id] ?? 0}`,
      rowAction: { action: `pick:${crop.id}` },
    }));
    if (seedRows.length === 0) seedRows.push({ kind: 'empty', name: 'No seeds in the satchel', sub: 'The market sells them by season' });
    if (seedRows.length > 7) seedRows.splice(7, seedRows.length - 7, { kind: 'empty', name: 'and more in the bag', sub: 'they show up here as you carry them' });
    layout.columns.push({ heading: 'SEEDS', rows: seedRows });
    const harvestRows = CROPS.filter((crop) => harvestCount(state, crop.id) > 0).map((crop) => ({
      kind: 'crop',
      id: crop.id,
      name: crop.name,
      sub: `sells ${sellPrice(crop, 0, marketBonus(state))} each`,
      right: `×${harvestCount(state, crop.id)}`,
      button: { label: 'Eat', action: `eat:${crop.id}`, tone: 'ghost' },
    }));
    if (harvestRows.length === 0) harvestRows.push({ kind: 'empty', name: 'No harvest yet', sub: 'Ripe crops sparkle in the field' });
    if (harvestRows.length > 7) harvestRows.splice(7, harvestRows.length - 7, { kind: 'empty', name: 'and more in the basket', sub: 'sell the rest at the market' });
    layout.columns.push({ heading: 'HARVEST', rows: harvestRows });
    layout.note = `Seeds and harvest sell at the market (P); the orders board pays extra.`;
    layout.buttons.push({ rect: footRect(0, 1), label: 'Close', action: 'close', tone: 'ghost' });
    layout.buttons.push(close);
  } else if (panel === 'calendar') {
    layout.title = 'Season Calendar';
    layout.subtitle = 'Seven days a season, four seasons a year. The Harvest Festival is the seventh of Autumn.';
    layout.buttons.push({ rect: footRect(0, 1), label: 'Close', action: 'close', tone: 'ghost' });
    layout.buttons.push(close);
  } else if (panel === 'book') {
    layout.title = 'Crop Book';
    layout.subtitle = 'What each seed asks for, and what the market pays.';
    layout.columns.push({ heading: 'SPRING & SUMMER', rows: CROPS.slice(0, 6).map(bookRow) });
    layout.columns.push({ heading: 'AUTUMN & WINTER', rows: CROPS.slice(6).map(bookRow) });
    layout.buttons.push({ rect: footRect(0, 1), label: 'Close', action: 'close', tone: 'ghost' });
    layout.buttons.push(close);
  } else if (panel === 'quests') {
    layout.title = "Today's Orders";
    layout.subtitle = 'The village pays for what it needs; orders refresh at dawn.';
    layout.columns.push({
      heading: 'ORDERS',
      rows: state.quests.map((quest) => ({
        kind: 'quest',
        id: quest.id,
        name: quest.text,
        sub: `${quest.got}/${quest.need}  ·  ${quest.done ? 'complete' : 'in progress'}`,
        right: `+${quest.reward} c`,
      })),
    });
    layout.buttons.push({ rect: footRect(0, 1), label: 'Close', action: 'close', tone: 'ghost' });
    layout.buttons.push(close);
  } else if (panel === 'achievements') {
    layout.title = 'Awards';
    layout.subtitle = 'Small marks of a year well spent.';
    layout.columns.push({
      heading: 'AWARDS',
      rows: achievementList(state).map((entry) => ({
        kind: 'award',
        earned: entry.earned,
        name: entry.name,
        sub: entry.note,
        right: entry.earned ? 'earned' : '—',
      })),
    });
    layout.buttons.push({ rect: footRect(0, 1), label: 'Close', action: 'close', tone: 'ghost' });
    layout.buttons.push(close);
  } else if (panel === 'pause') {
    layout.title = 'Paused';
    layout.subtitle = 'The village waits while you are away.';
    layout.buttons.push({ rect: footRect(0, 4), label: 'Continue', action: 'close', tone: 'green' });
    layout.buttons.push({ rect: footRect(1, 4), label: 'Save', action: 'save', tone: 'gold' });
    layout.buttons.push({ rect: footRect(2, 4), label: 'Help', action: 'help', tone: 'ghost' });
    layout.buttons.push({ rect: footRect(3, 4), label: 'New year', action: 'newYear', tone: 'ghost' });
  } else if (panel === 'help') {
    layout.title = 'How to farm';
    layout.subtitle = 'A short page for a long year.';
    layout.buttons.push({ rect: footRect(0, 1), label: 'Close', action: 'close', tone: 'ghost' });
    layout.buttons.push(close);
  } else if (panel === 'sleep') {
    layout.title = 'Go to bed?';
    layout.subtitle = `Day ${state.day} will close. Crops grow, animals leave their produce, the weather turns.`;
    layout.buttons.push({ rect: footRect(0, 2), label: 'Sleep', action: 'sleep', tone: 'green' });
    layout.buttons.push({ rect: footRect(1, 2), label: 'Not yet', action: 'close', tone: 'ghost' });
  } else if (panel === 'church') {
    layout.title = 'Church';
    layout.subtitle = state.energy >= 100 ? 'You are already rested.' : 'A quiet hour restores 25 energy.';
    layout.buttons.push({ rect: footRect(0, 2), label: 'Rest', action: 'church', tone: 'green' });
    layout.buttons.push({ rect: footRect(1, 2), label: 'Leave', action: 'close', tone: 'ghost' });
  } else if (panel === 'clinic') {
    layout.title = 'Clinic';
    layout.subtitle = `A tonic restores 40 energy for 30 coins.  Coins ${state.coins}`;
    layout.buttons.push({ rect: footRect(0, 2), label: 'Buy tonic', action: 'clinic', tone: 'green' });
    layout.buttons.push({ rect: footRect(1, 2), label: 'Leave', action: 'close', tone: 'ghost' });
  } else if (panel === 'festival') {
    layout.title = 'Harvest Festival';
    layout.subtitle = isFestivalDay(state)
      ? 'The chief looks over the village entries on the festival field.'
      : 'The festival field is quiet today; the judging is on the seventh of Autumn.';
    layout.buttons.push({ rect: footRect(0, 2), label: 'Enter the judging', action: 'festivalJudge', tone: 'gold' });
    layout.buttons.push({ rect: footRect(1, 2), label: 'Close', action: 'close', tone: 'ghost' });
    layout.buttons.push(close);
  }
  return layout;
}

function phaseSeason(season) {
  return season;
}

function bookRow(crop) {
  return {
    kind: 'crop',
    id: crop.id,
    name: crop.name,
    sub: `${SEASONS[crop.season].name}  ·  ${crop.days} days  ·  seed ${crop.seed}`,
    right: `sells ${crop.sell}`,
  };
}

/** A round badge with a tiny hand-drawn head, so the shops read without any picture files. */
function drawAnimalBadge(ctx, kind, x, y) {
  ctx.beginPath();
  ctx.arc(x, y, 13, 0, Math.PI * 2);
  ctx.fillStyle = kind === 'chicken' ? '#f6e9c9' : kind === 'cow' ? '#efe4cf' : '#e0dacb';
  ctx.fill();

  if (kind === 'chicken') {
    ctx.fillStyle = '#d9483f';
    ctx.beginPath();
    ctx.arc(x - 2.4, y - 6, 2.6, 0, Math.PI * 2);
    ctx.arc(x + 1.8, y - 6.6, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fdf7e8';
    ctx.beginPath();
    ctx.arc(x - 1, y + 1, 7.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e0862f';
    ctx.beginPath();
    ctx.moveTo(x + 5, y);
    ctx.lineTo(x + 11, y + 2.4);
    ctx.lineTo(x + 5, y + 4.8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#3a3226';
    ctx.beginPath();
    ctx.arc(x + 1.8, y - 1.4, 1.4, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'cow') {
    ctx.fillStyle = '#3f3a34';
    ctx.beginPath();
    ctx.moveTo(x - 6, y - 5);
    ctx.lineTo(x - 11, y - 10);
    ctx.lineTo(x - 3.4, y - 8);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + 6, y - 5);
    ctx.lineTo(x + 11, y - 10);
    ctx.lineTo(x + 3.4, y - 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fbf6ec';
    ctx.beginPath();
    ctx.ellipse(x, y, 8.6, 7.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a5f3a';
    ctx.beginPath();
    ctx.ellipse(x - 4.4, y - 2.4, 3.2, 2.4, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x + 4.8, y + 2.4, 2.4, 1.8, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e0a094';
    ctx.beginPath();
    ctx.ellipse(x, y + 6.4, 4.4, 2.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3a3226';
    ctx.beginPath();
    ctx.arc(x - 3.6, y - 1.6, 1.2, 0, Math.PI * 2);
    ctx.arc(x + 3.6, y - 1.6, 1.2, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.strokeStyle = '#8b7a5c';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 4.4, y - 5);
    ctx.quadraticCurveTo(x - 8, y - 10, x - 3, y - 10);
    ctx.moveTo(x + 4.4, y - 5);
    ctx.quadraticCurveTo(x + 8, y - 10, x + 3, y - 10);
    ctx.stroke();
    ctx.fillStyle = '#e4e0d6';
    ctx.beginPath();
    ctx.ellipse(x, y - 0.6, 7, 7.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c9c3b4';
    ctx.beginPath();
    ctx.ellipse(x, y + 7.4, 3.4, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3a3226';
    ctx.beginPath();
    ctx.arc(x - 2.6, y - 1.2, 1.1, 0, Math.PI * 2);
    ctx.arc(x + 2.6, y - 1.2, 1.1, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Feed sack and anvil for the supply and blacksmith rows. */
function drawShopIcon(ctx, kind, x, y) {
  ctx.beginPath();
  ctx.arc(x, y, 12, 0, Math.PI * 2);
  ctx.fillStyle = kind === 'supply' ? '#ece2cb' : '#dcd5c8';
  ctx.fill();
  if (kind === 'supply') {
    ctx.fillStyle = '#cfa76c';
    ctx.beginPath();
    ctx.moveTo(x - 6, y - 2);
    ctx.quadraticCurveTo(x, y + 9, x + 6, y - 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#a8834c';
    ctx.fillRect(x - 3.4, y - 8, 6.8, 4.4);
    ctx.strokeStyle = 'rgba(120, 90, 50, 0.6)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x - 4.4, y + 1.6);
    ctx.lineTo(x + 4.4, y + 1.6);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#6c665c';
    ctx.beginPath();
    ctx.moveTo(x - 8.4, y - 4);
    ctx.lineTo(x + 8.4, y - 4);
    ctx.lineTo(x + 5, y + 0.4);
    ctx.lineTo(x + 2.4, y + 0.4);
    ctx.lineTo(x + 2.4, y + 5.4);
    ctx.lineTo(x - 2.4, y + 5.4);
    ctx.lineTo(x - 2.4, y + 0.4);
    ctx.lineTo(x - 5, y + 0.4);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(x - 6.4, y + 5.4, 12.8, 2.6);
  }
}

function drawRow(ctx, row, rect, hot) {
  if (row.kind === 'heading') {
    label(ctx, row.name, rect.x, rect.y + rect.h - 8, 9, COLORS.inkSoft);
    return;
  }
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 8);
  ctx.fillStyle = hot ? '#f7ecd6' : '#fbf4e6';
  ctx.fill();

  let tx = rect.x + 12;
  if (row.kind === 'crop') {
    const crop = cropById(row.id);
    ctx.beginPath();
    ctx.arc(rect.x + 26, rect.y + rect.h / 2, 12, 0, Math.PI * 2);
    ctx.fillStyle = crop?.color ?? COLORS.leaf;
    ctx.fill();
    tx = rect.x + 48;
  } else if (row.kind === 'animal') {
    drawAnimalBadge(ctx, row.id, rect.x + 26, rect.y + rect.h / 2);
    tx = rect.x + 48;
  } else if (row.kind === 'good') {
    goodIcon(row.id)(ctx, rect.x + 26, rect.y + rect.h / 2, 9);
    tx = rect.x + 48;
  } else if (row.kind === 'supply' || row.kind === 'upgrade') {
    drawShopIcon(ctx, row.kind, rect.x + 26, rect.y + rect.h / 2);
    tx = rect.x + 48;
  } else if (row.kind === 'award') {
    drawStar(ctx, rect.x + 26, rect.y + rect.h / 2, 9, row.earned ? COLORS.gold : '#ddd3c0');
    tx = rect.x + 48;
  } else if (row.kind === 'quest') {
    tx = rect.x + 16;
  }

  bold(ctx, row.name, tx, rect.y + 20, 13, COLORS.ink);
  text(ctx, row.sub, tx, rect.y + 34, 10, COLORS.inkSoft);
  if (row.right) text(ctx, row.right, rect.x + rect.w - (row.button ? 86 : 14), rect.y + 27, 12, COLORS.inkSoft, 'right');
  if (row.button) {
    const rect2 = { x: rect.x + rect.w - 76, y: rect.y + 8, w: 66, h: rect.h - 16 };
    button(ctx, rect2, row.button.label, hot, row.button.tone);
  }
}

function drawCalendar(ctx, state) {
  const cellW = 292;
  const cellH = 150;
  SEASONS_LIST.forEach((season, index) => {
    const x = PANEL.x + 28 + (index % 2) * (cellW + 24);
    const y = PANEL.y + 116 + Math.floor(index / 2) * (cellH + 16);
    roundRect(ctx, x, y, cellW, cellH, 10);
    ctx.fillStyle = season.pale ?? '#f6eeda';
    ctx.fill();
    bold(ctx, season.name, x + 14, y + 24, 14, COLORS.ink);
    const crops = cropsForSeason(season.id).map((crop) => crop.name).join(', ');
    text(ctx, crops, x + 14, y + 42, 10, COLORS.inkSoft);
    for (let day = 1; day <= 7; day += 1) {
      const px = x + 14 + (day - 1) * 38;
      const py = y + 74;
      const isToday = season.id === seasonOf(state.day) && day === dayInSeason(state.day);
      ctx.beginPath();
      ctx.arc(px + 12, py, 14, 0, Math.PI * 2);
      ctx.fillStyle = isToday ? COLORS.gold : '#fffaf0';
      ctx.fill();
      ctx.strokeStyle = season.color ?? COLORS.cardEdge;
      ctx.lineWidth = 1.4;
      ctx.stroke();
      text(ctx, String(day), px + 12, py + 4, 9, isToday ? COLORS.white : COLORS.inkSoft, 'center');
      if (season.id === 'autumn' && day === 7) drawStar(ctx, px + 12, py - 20, 5, '#c4543b');
    }
    text(ctx, season.id === 'autumn' ? 'Harvest Festival on day 7' : '', x + 14, y + 108, 10, COLORS.goldDeep);
  });
}

const SEASONS_LIST = [SEASONS.spring, SEASONS.summer, SEASONS.autumn, SEASONS.winter].map((season) => ({ ...season, pale: { spring: '#eef8e4', summer: '#e6f4e0', autumn: '#f9edda', winter: '#e9f0f4' }[season.id], color: { spring: '#7cb85a', summer: '#4f9440', autumn: '#c98a2c', winter: '#7d9c86' }[season.id] }));

const HELP_LINES = [
  ['WASD / arrows', 'walk around the village and the farm'],
  ['Click a plot', 'use the tool in hand on that plot'],
  ['1 – 8', 'hoe, can, seeds, fertilizer, pesticide, sickle, feed, hand'],
  ['E', 'the one useful thing where you stand: fill the can, use a door, pet or feed an animal, pick a crop'],
  ['P / M / K / I', 'market, mute, calendar, satchel'],
  ['B / J / H', 'crop book, orders, help'],
  ['Menu bar', 'click a button for the satchel, market, awards and pause'],
  ['Esc', 'pause, save, help'],
  ['Sleep', 'press E at the farmhouse door to end the day'],
];

export function drawPanels(ctx, state) {
  const layout = panelLayout(state);
  if (layout === null) return;

  ctx.fillStyle = 'rgba(26, 30, 24, 0.45)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  card(ctx, PANEL, 18);
  bold(ctx, layout.title, PANEL.x + 28, PANEL.y + 44, 24, COLORS.ink);
  text(ctx, layout.subtitle, PANEL.x + 28, PANEL.y + 68, 12, COLORS.inkSoft);
  rule(ctx, PANEL.x + 28, PANEL.x + PANEL.w - 28, PANEL.y + 84);

  if (layout.panel === 'calendar') {
    drawCalendar(ctx, state);
  } else if (layout.panel === 'help') {
    HELP_LINES.forEach(([keys, note], index) => {
      const y = PANEL.y + 132 + index * 40;
      chip(ctx, keys, PANEL.x + 28, y - 15, 118, 24, COLORS.cardDeep, COLORS.ink, 10);
      text(ctx, note, PANEL.x + 162, y + 1, 12, COLORS.inkSoft);
    });
  } else if (layout.panel === 'festival') {
    const best = state.festival;
    roundRect(ctx, PANEL.x + 28, PANEL.y + 116, PANEL.w - 56, 220, 12);
    ctx.fillStyle = '#fbf1dc';
    ctx.fill();
    drawStar(ctx, PANEL.x + 76, PANEL.y + 168, 26, COLORS.gold);
    bold(ctx, state.festival.judged ? (best.won ? 'First place — the village chief is delighted' : 'The judging is done') : 'Bring your best crop', PANEL.x + 122, PANEL.y + 160, 18, COLORS.ink);
    const bestCrop = state.inventory.harvest.slice().sort((a, b) => sellPrice(cropById(b.cropId), b.quality, false) - sellPrice(cropById(a.cropId), a.quality, false))[0];
    const bestText = bestCrop
      ? `${cropById(bestCrop.cropId).name} at quality ${bestCrop.quality + 1} — judged at ${sellPrice(cropById(bestCrop.cropId), bestCrop.quality, false)} coins`
      : 'Your basket is empty; the chief has nothing to judge.';
    text(ctx, bestText, PANEL.x + 122, PANEL.y + 188, 12, COLORS.inkSoft);
    if (state.festival.judged) {
      text(ctx, best.won ? `You take the prize: ${500} coins and a trophy for the mantel.` : `You placed ${best.rank}. Next year the fields will do better.`, PANEL.x + 122, PANEL.y + 214, 12, best.won ? COLORS.goldDeep : COLORS.inkSoft);
      if (state.trophy) {
        drawStar(ctx, PANEL.x + 76, PANEL.y + 232, 14, '#e8c14a');
        text(ctx, 'Harvest Trophy', PANEL.x + 122, PANEL.y + 244, 11, COLORS.goldDeep);
      }
    } else {
      text(ctx, 'The judging is free; the prize is 500 coins and the trophy.', PANEL.x + 122, PANEL.y + 214, 12, COLORS.inkSoft);
      text(ctx, 'Quality comes from fertilizer; price comes from the crop.', PANEL.x + 122, PANEL.y + 236, 12, COLORS.inkSoft);
    }
  } else {
    for (const column of layout.columns) {
      label(ctx, column.heading, columnX(layout.columns.indexOf(column)), PANEL.y + 108, 9, COLORS.inkSoft);
      column.rows.forEach((row, index) => {
        const columnIndex = layout.columns.indexOf(column);
        drawRow(ctx, row, rowRect(columnIndex, slotOf(row, index)), state.hotRow === `${columnIndex}:${index}`);
      });
    }
    if (layout.note) text(ctx, layout.note, PANEL.x + 28, PANEL.y + PANEL.h - 32, 11, COLORS.inkSoft);
  }

  for (const buttonSpec of layout.buttons) {
    if (buttonSpec.tone === 'ghost' && buttonSpec.label === '×') {
      roundRect(ctx, buttonSpec.rect.x, buttonSpec.rect.y, buttonSpec.rect.w, buttonSpec.rect.h, 15);
      ctx.fillStyle = '#f2e8d4';
      ctx.fill();
      text(ctx, '×', buttonSpec.rect.x + buttonSpec.rect.w / 2, buttonSpec.rect.y + 22, 18, COLORS.inkSoft, 'center');
    } else {
      button(ctx, buttonSpec.rect, buttonSpec.label, false, buttonSpec.tone);
    }
  }
}

/** The button under the pointer, as an action string, or null. */
export function panelClick(x, y, state) {
  const layout = panelLayout(state);
  if (layout === null) return null;
  for (const buttonSpec of layout.buttons) {
    if (x >= buttonSpec.rect.x && x <= buttonSpec.rect.x + buttonSpec.rect.w && y >= buttonSpec.rect.y && y <= buttonSpec.rect.y + buttonSpec.rect.h) {
      return buttonSpec.action;
    }
  }
  if (layout.columns.length > 0) {
    layout.columns.forEach((column, columnIndex) => {
      column.rows.forEach((row, index) => {
        const rect = rowRect(columnIndex, slotOf(row, index));
        if (x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h) {
          if (row.button) layout.pressed = row.button.action;
          else if (row.rowAction) layout.pressed = row.rowAction.action;
        }
      });
    });
    if (layout.pressed) return layout.pressed;
  }
  return null;
}

export { drawCoin, drawDroplet, harvestValueTotal };
