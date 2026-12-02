// Buying and selling: the market's seasonal seed stock, the shops' feed and animals, the smith's
// upgrades, and the festival's judging. Prices live here so the panels, the tooltips and the sale
// itself always quote the same number.

import { CAN, FESTIVAL } from './config.js';
import { ANIMAL_SLOTS, BUILDING_BY_ID } from './map.js';
import { cropById, cropsForSeason, sellPrice } from './crops.js';
import { questProgress } from './clock.js';
import { addSeeds, notice, seedCount } from './state.js';

export const ANIMAL_KINDS = {
  chicken: { kind: 'chicken', name: 'Chicken', cost: 100, produce: 'egg', produceName: 'Egg', price: 15, home: 'coop', max: 4, feed: 'chickenFeed' },
  cow: { kind: 'cow', name: 'Cow', cost: 300, produce: 'milk', produceName: 'Milk', price: 40, home: 'barn', max: 2, feed: 'cattleFeed' },
  goat: { kind: 'goat', name: 'Goat', cost: 200, produce: 'goatmilk', produceName: 'Goat Milk', price: 30, home: 'barn', max: 2, feed: 'cattleFeed' },
};

export const GOODS = {
  egg: { id: 'egg', name: 'Egg', price: 15 },
  milk: { id: 'milk', name: 'Milk', price: 40 },
  goatmilk: { id: 'goatmilk', name: 'Goat Milk', price: 30 },
};

export const SUPPLIES = {
  fertilizer: { id: 'fertilizer', name: 'Fertilizer', price: 15, note: 'Raises one plot a quality tier' },
  pesticide: { id: 'pesticide', name: 'Pesticide', price: 30, note: 'Keeps pests off a plot for 3 days' },
  chickenFeed: { id: 'chickenFeed', name: 'Chicken Feed', price: 5, note: 'One chicken, one day' },
  cattleFeed: { id: 'cattleFeed', name: 'Cattle Feed', price: 5, note: 'One cow or goat, one day' },
};

export const UPGRADES = {
  hoe: { id: 'hoe', name: 'Steel Hoe', cost: 120, note: 'Tilling costs 1 energy' },
  can: { id: 'can', name: 'Copper Can', cost: 100, note: 'Holds 15 water' },
  land: { id: 'land', name: 'Clear New Land', cost: 400, note: 'Opens four more plots' },
};

export function marketBonus(state) {
  return state.day % 7 === 0;
}

/** Seed stock: the four crops of the season on the board, plus next season the last day before it. */
export function seedStock(state) {
  return cropsForSeason(state.seasonNow ?? 'spring');
}

export function buySeed(state, cropId, count) {
  const crop = cropById(cropId);
  if (crop === null) return false;
  const units = count ?? 1;
  const cost = crop.seed * units;
  if (state.coins < cost) {
    notice(state, 'Not enough coins for that seed', 'bad');
    return false;
  }
  state.coins -= cost;
  addSeeds(state, crop.id, units);
  notice(state, `Bought ${units} × ${crop.name} seed${units > 1 ? 's' : ''}`, 'info');
  return true;
}

export function buySupply(state, id, count) {
  const supply = SUPPLIES[id];
  if (!supply) return false;
  const units = count ?? 1;
  const cost = supply.price * units;
  if (state.coins < cost) {
    notice(state, 'Not enough coins', 'bad');
    return false;
  }
  state.coins -= cost;
  state.inventory.supplies[id] += units;
  notice(state, `Bought ${units} × ${supply.name}`, 'info');
  return true;
}

export function animalsOf(state, home) {
  return state.animals.filter((animal) => ANIMAL_KINDS[animal.kind].home === home);
}

export function buyAnimal(state, kind) {
  const spec = ANIMAL_KINDS[kind];
  if (!spec) return false;
  const current = state.animals.filter((animal) => animal.kind === kind).length;
  if (current >= spec.max) {
    notice(state, `No room left for another ${spec.name.toLowerCase()}`, 'bad');
    return false;
  }
  if (state.animals.length >= 8) {
    notice(state, 'The yard is full', 'bad');
    return false;
  }
  if (state.coins < spec.cost) {
    notice(state, 'Not enough coins for that animal', 'bad');
    return false;
  }
  state.coins -= spec.cost;
  const slots = ANIMAL_SLOTS[spec.home];
  const used = animalsOf(state, spec.home).length;
  const slot = slots[Math.min(slots.length - 1, used)];
  state.animals.push({
    id: `${kind}-${state.animals.length + 1}`,
    kind,
    name: `${spec.name} ${current + 1}`,
    x: slot[0] + (Math.random() - 0.5) * 10,
    y: slot[1] + (Math.random() - 0.5) * 8,
    fed: false,
    pet: 0,
  });
  notice(state, `${spec.name} joins the farm`, 'gold');
  return true;
}

export function buyUpgrade(state, id) {
  const upgrade = UPGRADES[id];
  if (!upgrade) return false;
  if (id === 'land' && state.upgrades.land) return false;
  if (id !== 'land' && state.upgrades[id] > 0) return false;
  if (state.coins < upgrade.cost) {
    notice(state, 'Not enough coins for that upgrade', 'bad');
    return false;
  }
  state.coins -= upgrade.cost;
  if (id === 'land') {
    state.upgrades.land = true;
    notice(state, 'Four new plots cleared and fenced', 'gold');
  } else {
    state.upgrades[id] = 1;
    if (id === 'can') state.water = CAN.max + 5;
    notice(state, `${upgrade.name} ready`, 'gold');
  }
  return true;
}

/** One crop's harvest, sold at once; quality and the market day decide the price. */
export function sellCrop(state, cropId) {
  const crop = cropById(cropId);
  if (crop === null) return 0;
  const units = state.inventory.harvest.filter((unit) => unit.cropId === cropId);
  if (units.length === 0) return 0;
  let total = 0;
  for (const unit of units) total += sellPrice(crop, unit.quality, marketBonus(state));
  state.inventory.harvest = state.inventory.harvest.filter((unit) => unit.cropId !== cropId);
  state.coins += total;
  state.stats.earned += total;
  notice(state, `Sold ${units.length} ${crop.name} for ${total} coins`, 'gold');
  questProgress(state, 'sell', cropId, units.length);
  return total;
}

export function sellGoods(state) {
  let total = 0;
  let count = 0;
  for (const good of Object.values(GOODS)) {
    const held = state.inventory.goods[good.id];
    if (held > 0) {
      total += Math.round(held * good.price * (marketBonus(state) ? 1.2 : 1));
      count += held;
      state.inventory.goods[good.id] = 0;
    }
  }
  if (total > 0) {
    state.coins += total;
    state.stats.earned += total;
    notice(state, `Sold ${count} animal produce for ${total} coins`, 'gold');
  }
  return total;
}

export function sellEverything(state) {
  let total = 0;
  const ids = new Set(state.inventory.harvest.map((unit) => unit.cropId));
  for (const id of ids) total += sellCrop(state, id);
  total += sellGoods(state);
  return total;
}

export function harvestValueTotal(state) {
  let total = 0;
  for (const unit of state.inventory.harvest) {
    const crop = cropById(unit.cropId);
    if (crop) total += sellPrice(crop, unit.quality, marketBonus(state));
  }
  for (const good of Object.values(GOODS)) total += Math.round(state.inventory.goods[good.id] * good.price * (marketBonus(state) ? 1.2 : 1));
  return total;
}

/** The best crop in the basket, judged by its price with quality. */
export function bestCrop(state) {
  let best = null;
  for (const unit of state.inventory.harvest) {
    const crop = cropById(unit.cropId);
    if (!crop) continue;
    const value = sellPrice(crop, unit.quality, false);
    if (best === null || value > best.value) best = { crop, quality: unit.quality, value };
  }
  return best;
}

export const FESTIVAL_THRESHOLD = 70;

export function judgeFestival(state) {
  if (state.festival.judged) return state.festival;
  const best = bestCrop(state);
  state.festival.judged = true;
  state.festival.entered = best !== null;
  if (best === null) {
    state.festival.rank = 'none';
    notice(state, 'The chief found nothing in your basket', 'bad');
    return state.festival;
  }
  state.festival.bestValue = best.value;
  state.festival.won = best.value >= FESTIVAL_THRESHOLD;
  state.festival.rank = best.value >= 100 ? 'first' : state.festival.won ? 'second' : 'third';
  if (state.festival.won) {
    state.coins += FESTIVAL.prize;
    state.stats.earned += FESTIVAL.prize;
    state.stats.festivalWins += 1;
    state.trophy = true;
    notice(state, `The village chief awards you first place — ${FESTIVAL.prize} coins and the trophy!`, 'gold');
  } else {
    notice(state, `Your ${best.crop.name} placed ${state.festival.rank}, short of the prize`, 'bad');
  }
  return state.festival;
}

export function animalCapacity(state, kind) {
  const spec = ANIMAL_KINDS[kind];
  return { owned: state.animals.filter((animal) => animal.kind === kind).length, max: spec.max };
}

export function shopName(id) {
  return BUILDING_BY_ID.get(id)?.name ?? id;
}

export { seedCount };
