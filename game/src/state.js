// The whole of a run in one object: the calendar and clock, the purse, the pantry, the animals, the
// twelve plots, the day's orders and the festival record. Every other module reads this and changes
// it through the actions, so a save is just this object written to localStorage.

import { CAN, ENERGY, START_COINS } from './config.js';
import { PLOTS } from './map.js';
import { CROPS, seasonOf } from './crops.js';

const SAVE_KEY = 'kebun-nusantara.save.v1';

export const ACHIEVEMENTS = [
  { id: 'firstharvest', name: 'First Basket', note: 'Harvest your first crop', test: (s) => s.stats.harvests >= 1 },
  { id: 'harvest100', name: 'Hundred Hands', note: 'Harvest 100 crops', test: (s) => s.stats.harvests >= 100 },
  { id: 'earn1000', name: 'Thousand Coins', note: 'Earn 1,000 coins in all', test: (s) => s.stats.earned >= 1000 },
  { id: 'animals', name: 'Good Neighbours', note: 'Keep four animals', test: (s) => s.animals.length >= 4 },
  { id: 'festival', name: 'Village Champion', note: 'Win the Harvest Festival', test: (s) => s.festival.won },
  { id: 'rich', name: 'Coffers Full', note: 'Hold 1,000 coins at once', test: (s) => s.coins >= 1000 },
];

export function createState(seed) {
  const state = {
    seed,
    day: 1,
    minute: 6 * 60,
    phase: 'day',
    paused: false,
    coins: START_COINS,
    energy: ENERGY.max,
    water: CAN.max,
    weather: 'sunny',
    tomorrow: 'sunny',
    stats: { earned: 0, harvests: 0, festivalWins: 0, daysPlayed: 0 },
    inventory: {
      seeds: {},
      harvest: [],
      goods: { egg: 0, milk: 0, goatmilk: 0 },
      supplies: { fertilizer: 0, pesticide: 0, chickenFeed: 0, cattleFeed: 0 },
    },
    plots: PLOTS.map((plot) => ({
      index: plot.index,
      tilled: false,
      cropId: null,
      growth: 0,
      watered: false,
      quality: 0,
      pesticide: 0,
      pest: false,
      pestDays: 0,
      readyDays: 0,
    })),
    animals: [],
    quests: [],
    achievements: {},
    festival: { entered: false, won: false, judged: false, bestValue: 0, rank: null },
    trophy: false,
    upgrades: { hoe: 0, can: 0, land: false },
    panel: null,
    tool: 'hoe',
    seedChoice: 'carrot',
    notices: [],
    log: [],
    muted: false,
    over: false,
    yearEnd: null,
    festivalOpen: false,
  };
  state.weather = rollWeather(state.day, null);
  state.tomorrow = state.weather;
  return state;
}

/** The weather for a day: rain anywhere, heat in summer, storms in winter, else sun. */
export function rollWeather(day, random) {
  const rng = random ?? Math.random;
  const season = seasonOf(day);
  const roll = rng();
  if (season === 'summer' && roll < 0.15) return 'heat';
  if (season === 'winter' && roll < 0.05) return 'storm';
  if (roll < 0.2 || (season === 'winter' && roll < 0.4)) return 'rain';
  return 'sunny';
}

export function seasonCrops(seasonId) {
  return CROPS.filter((crop) => crop.season === seasonId);
}

export function harvestCount(state, cropId) {
  let total = 0;
  for (const unit of state.inventory.harvest) if (unit.cropId === cropId) total += 1;
  return total;
}

export function addHarvest(state, cropId, quality) {
  state.inventory.harvest.push({ cropId, quality });
  state.stats.harvests += 1;
}

export function removeHarvest(state, cropId, count) {
  let taken = 0;
  for (let i = state.inventory.harvest.length - 1; i >= 0 && taken < count; i -= 1) {
    if (state.inventory.harvest[i].cropId === cropId) {
      state.inventory.harvest.splice(i, 1);
      taken += 1;
    }
  }
  return taken;
}

export function seedCount(state, cropId) {
  return state.inventory.seeds[cropId] ?? 0;
}

export function addSeeds(state, cropId, count) {
  state.inventory.seeds[cropId] = seedCount(state, cropId) + count;
}

export function notice(state, text, tone) {
  state.notices.push({ text, tone: tone ?? 'info', life: 4.2, max: 4.2 });
  if (state.notices.length > 4) state.notices.shift();
}

export function saveGame(state, player) {
  try {
    const payload = {
      state: {
        ...state,
        notices: [],
        panel: null,
        log: [],
      },
      player: { x: player.x, y: player.y },
    };
    localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}

export function loadGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.state || parsed.state.day === undefined) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function clearSave() {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch {
    // Storage can be unavailable; a missing save simply starts a new year.
  }
}

export function achievementList(state) {
  return ACHIEVEMENTS.map((entry) => ({ ...entry, earned: Boolean(state.achievements[entry.id]) }));
}

export function checkAchievements(state) {
  for (const entry of ACHIEVEMENTS) {
    if (!state.achievements[entry.id] && entry.test(state)) {
      state.achievements[entry.id] = true;
      notice(state, `Achievement: ${entry.name}`, 'gold');
    }
  }
}
