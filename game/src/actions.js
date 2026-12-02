// What a click, a tool or the E key actually does: till, plant, water, fertilise, spray, harvest, feed
// and pet, fill the can at the water, open a shop's door and go to bed. Every rule about energy, the
// can, growth and money meets here, so the panels only have to call one of these.

import { CAN, ENERGY } from './config.js';
import {
  BUILDINGS,
  MARKET_STALL,
  WELL,
  FOUNTAIN,
  distanceToRiver,
  nearWater,
  plotAt,
} from './map.js';
import { cropById, stageOf } from './crops.js';
import { advanceDay, questProgress, refreshQuests } from './clock.js';
import { ANIMAL_KINDS, judgeFestival } from './economy.js';
import { addHarvest, checkAchievements, notice, seedCount } from './state.js';

export const TOOLS = [
  { id: 'hoe', name: 'Hoe', key: '1' },
  { id: 'can', name: 'Watering Can', key: '2' },
  { id: 'seed', name: 'Seeds', key: '3' },
  { id: 'fertilizer', name: 'Fertilizer', key: '4' },
  { id: 'pesticide', name: 'Pesticide', key: '5' },
  { id: 'sickle', name: 'Sickle', key: '6' },
  { id: 'feed', name: 'Feed', key: '7' },
  { id: 'hand', name: 'Hand', key: '8' },
];

export function canCapacity(state) {
  return state.upgrades.can > 0 ? CAN.max + 5 : CAN.max;
}

function spend(state, amount) {
  if (state.energy < amount) {
    notice(state, 'Too tired — eat something or go to bed', 'bad');
    return false;
  }
  state.energy -= amount;
  return true;
}

export function plotDistance(plot, x, y) {
  const cx = plot.x + plot.w / 2;
  const cy = plot.y + plot.h / 2;
  return Math.hypot(cx - x, cy - y);
}

export function nearestPlot(state, x, y, range) {
  let best = null;
  let bestDistance = range;
  for (const plot of state.plots) {
    const data = state.plots[plot.index];
    const distance = plotDistance(plot, x, y);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = data;
    }
  }
  return best;
}

export function plotRect(state, plot) {
  return state.plots.find((entry) => entry.index === plot.index) ? plot : plot;
}

function seedFor(state) {
  if (seedCount(state, state.seedChoice) > 0) return state.seedChoice;
  const owned = Object.entries(state.inventory.seeds).find(([, count]) => count > 0);
  return owned ? owned[0] : null;
}

export function till(state, plot) {
  if (plot.cropId !== null) {
    notice(state, 'Something is already growing here', 'bad');
    return false;
  }
  if (plot.tilled) return false;
  const cost = state.upgrades.hoe > 0 ? 1 : ENERGY.till;
  if (!spend(state, cost)) return false;
  plot.tilled = true;
  return true;
}

export function plant(state, plot) {
  if (!plot.tilled) {
    notice(state, 'Till the plot first', 'bad');
    return false;
  }
  if (plot.cropId !== null) {
    notice(state, 'This plot is taken', 'bad');
    return false;
  }
  const cropId = seedFor(state);
  if (cropId === null) {
    notice(state, 'No seeds in the pouch — buy some at the market', 'bad');
    return false;
  }
  if (!spend(state, ENERGY.plant)) return false;
  state.inventory.seeds[cropId] -= 1;
  plot.cropId = cropId;
  plot.growth = 0;
  plot.readyDays = 0;
  plot.pest = false;
  return true;
}

export function water(state, plot) {
  if (state.water <= 0) {
    notice(state, 'The can is empty — fill it at the well, river or fountain', 'bad');
    return false;
  }
  if (plot.cropId === null && !plot.tilled) {
    notice(state, 'Water the soil once it is tilled', 'bad');
    return false;
  }
  if (plot.watered) return false;
  if (!spend(state, ENERGY.water)) return false;
  state.water -= 1;
  plot.watered = true;
  return true;
}

export function fertilize(state, plot) {
  if (state.inventory.supplies.fertilizer <= 0) {
    notice(state, 'No fertilizer — the seed shop sells it', 'bad');
    return false;
  }
  if (!plot.tilled || plot.cropId === null) {
    notice(state, 'Fertilize a growing crop', 'bad');
    return false;
  }
  if (plot.quality >= 1) {
    notice(state, 'This plot is already at top quality', 'bad');
    return false;
  }
  state.inventory.supplies.fertilizer -= 1;
  plot.quality += 1;
  notice(state, 'The soil is richer — this crop will sell higher', 'good');
  return true;
}

export function spray(state, plot) {
  if (state.inventory.supplies.pesticide <= 0) {
    notice(state, 'No pesticide — the seed shop sells it', 'bad');
    return false;
  }
  plot.pesticide = 3;
  plot.pest = false;
  plot.pestDays = 0;
  state.inventory.supplies.pesticide -= 1;
  notice(state, 'Pests will keep off this plot for three days', 'good');
  return true;
}

export function harvest(state, plot) {
  if (plot.cropId === null) return false;
  const crop = cropById(plot.cropId);
  if (plot.growth < crop.days) {
    notice(state, `The ${crop.name.toLowerCase()} is not ready yet`, 'bad');
    return false;
  }
  if (!spend(state, ENERGY.harvest)) return false;
  addHarvest(state, crop.id, plot.quality);
  questProgress(state, 'harvest', crop.id, 1);
  notice(state, `${crop.name} harvested`, 'good');
  plot.cropId = null;
  plot.growth = 0;
  plot.readyDays = 0;
  plot.quality = 0;
  plot.pest = false;
  plot.pestDays = 0;
  checkAchievements(state);
  return true;
}

export function clearPest(state, plot) {
  if (!plot.pest) return false;
  plot.pest = false;
  plot.pestDays = 0;
  notice(state, 'Caterpillars picked off by hand', 'good');
  return true;
}

/** Apply the tool in hand to a plot. */
export function workPlot(state, plot) {
  switch (state.tool) {
    case 'hoe':
      return till(state, plot);
    case 'can':
      return water(state, plot);
    case 'seed':
      return plant(state, plot);
    case 'fertilizer':
      return fertilize(state, plot);
    case 'pesticide':
      return spray(state, plot);
    case 'sickle':
      return harvest(state, plot);
    default:
      return false;
  }
}

/** The E key: the one thing that makes sense where the farmer is standing. */
export function interact(state, player) {
  const plot = nearestPlot(state, player.x, player.y, 96);
  const animal = animalNear(state, player.x, player.y);
  if (animal !== null) return interactAnimal(state, animal);
  if (nearWater(player.x, player.y)) return refill(state);
  const door = nearestDoor(state, player.x, player.y);
  if (door !== null) return openDoor(state, door);
  if (plot !== null) {
    if (plot.pest) return clearPest(state, plot);
    if (plot.cropId !== null && plot.growth >= cropById(plot.cropId).days) return harvest(state, plot);
    if (!plot.tilled) return till(state, plot);
    if (!plot.watered && plot.cropId !== null) return water(state, plot);
    return plant(state, plot);
  }
  notice(state, 'Nothing within reach', 'info');
  return false;
}

export function refill(state) {
  const capacity = canCapacity(state);
  if (state.water >= capacity) {
    notice(state, 'The can is already full', 'info');
    return false;
  }
  state.water = capacity;
  notice(state, 'Watering can filled', 'good');
  return true;
}

export function animalNear(state, x, y) {
  let best = null;
  let bestDistance = 64;
  for (const animal of state.animals) {
    const distance = Math.hypot(animal.x - x, animal.y - y);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = animal;
    }
  }
  return best;
}

export function interactAnimal(state, animal) {
  const spec = ANIMAL_KINDS[animal.kind];
  if (!animal.fed && state.inventory.supplies[spec.feed] > 0) {
    if (!spend(state, ENERGY.feed)) return false;
    state.inventory.supplies[spec.feed] -= 1;
    animal.fed = true;
    animal.pet = 1;
    notice(state, `${animal.name} is fed and happy`, 'good');
    return true;
  }
  if (!animal.fed && state.inventory.supplies[spec.feed] === 0 && state.coins >= 5) {
    state.coins -= 5;
    if (!spend(state, ENERGY.feed)) return false;
    animal.fed = true;
    animal.pet = 1;
    notice(state, `Bought feed for ${animal.name} (5 coins)`, 'good');
    return true;
  }
  animal.pet = 1;
  notice(state, `${animal.name} leans into your hand`, 'info');
  return true;
}

export function nearestDoor(state, x, y) {
  let best = null;
  let bestDistance = 78;
  for (const building of BUILDINGS) {
    const distance = Math.hypot(building.door.x - x, building.door.y - y);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = building;
    }
  }
  if (Math.hypot(MARKET_STALL.x + MARKET_STALL.w / 2 - x, MARKET_STALL.y + MARKET_STALL.h / 2 - y) < 86) {
    return { id: 'marketstall', name: 'Market Stall' };
  }
  return best;
}

export function openDoor(state, building) {
  switch (building.id) {
    case 'seedshop':
      state.panel = 'market';
      return true;
    case 'chickenshop':
      state.panel = 'livestock';
      return true;
    case 'cattleshop':
      state.panel = 'livestock';
      return true;
    case 'blacksmith':
      state.panel = 'smith';
      return true;
    case 'townhall':
      state.panel = 'calendar';
      return true;
    case 'church':
      state.panel = 'church';
      return true;
    case 'clinic':
      state.panel = 'clinic';
      return true;
    case 'farmhouse':
      state.panel = 'sleep';
      return true;
    case 'marketstall':
      state.panel = 'market';
      return true;
    default:
      notice(state, `${building.name}: closed today`, 'info');
      return false;
  }
}

/** Sleep at home: the night runs, the farmer wakes at the door with a full tank of energy. */
export function sleep(state, player) {
  state.panel = null;
  const report = advanceDay(state);
  player.x = 1007;
  player.y = 760;
  player.facing = 'up';
  refreshQuests(state);
  state.festivalOpen = state.day === 21;
  if (state.day > 28) state.over = true;
  return report;
}

export function eat(state, cropId) {
  const index = state.inventory.harvest.findIndex((unit) => unit.cropId === cropId);
  if (index === -1) return false;
  state.inventory.harvest.splice(index, 1);
  state.energy = Math.min(ENERGY.max, state.energy + ENERGY.eat);
  notice(state, `Ate a raw ${cropById(cropId).name} (+${ENERGY.eat} energy)`, 'good');
  return true;
}

export function festival() {
  return { x: 860, y: 300 };
}

export function enterFestival(state) {
  state.festivalOpen = true;
  state.panel = 'festival';
  return true;
}

export function submitFestival(state) {
  judgeFestival(state);
  state.panel = 'festival';
  checkAchievements(state);
  return state.festival;
}

export { distanceToRiver, WELL, FOUNTAIN, stageOf };
