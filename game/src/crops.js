// The crop almanac: four seasons of seven days, twelve crops with their seed price, sell price and
// growing days, and the five shapes a crop passes through. A crop planted out of its season withers.

import { SEASONS } from './config.js';

export const STAGE_NAMES = ['Seed', 'Sprout', 'Growing', 'Fruiting', 'Ready'];

export const CROPS = [
  // spring
  { id: 'carrot', name: 'Carrot', season: 'spring', days: 3, seed: 10, sell: 25, color: '#e07a2c', leaf: '#4f9a45' },
  { id: 'spinach', name: 'Spinach', season: 'spring', days: 2, seed: 8, sell: 18, color: '#4f8f3c', leaf: '#62a848' },
  { id: 'lettuce', name: 'Lettuce', season: 'spring', days: 2, seed: 8, sell: 20, color: '#8dc45a', leaf: '#79b44b' },
  // summer
  { id: 'tomato', name: 'Tomato', season: 'summer', days: 4, seed: 20, sell: 45, color: '#cf4b32', leaf: '#3f8038' },
  { id: 'chili', name: 'Chili', season: 'summer', days: 3, seed: 15, sell: 35, color: '#c2382a', leaf: '#468a3c' },
  { id: 'corn', name: 'Corn', season: 'summer', days: 4, seed: 18, sell: 40, color: '#e8b93f', leaf: '#55933f' },
  // autumn
  { id: 'pumpkin', name: 'Pumpkin', season: 'autumn', days: 5, seed: 25, sell: 60, color: '#e08a2a', leaf: '#4c8b3d' },
  { id: 'sweetpotato', name: 'Sweet Potato', season: 'autumn', days: 4, seed: 15, sell: 35, color: '#b0623a', leaf: '#48883c' },
  { id: 'cassava', name: 'Cassava', season: 'autumn', days: 4, seed: 12, sell: 30, color: '#c9a26a', leaf: '#4f8f45' },
  // winter
  { id: 'rice', name: 'Rice', season: 'winter', days: 5, seed: 20, sell: 50, color: '#dfc164', leaf: '#6a9a4a' },
  { id: 'waterspinach', name: 'Water Spinach', season: 'winter', days: 2, seed: 8, sell: 18, color: '#5aa347', leaf: '#4f9a45' },
  { id: 'mustard', name: 'Mustard Greens', season: 'winter', days: 3, seed: 10, sell: 22, color: '#7aa83f', leaf: '#5f9438' },
];

const BY_ID = new Map(CROPS.map((crop) => [crop.id, crop]));
const BY_SEASON = {};
for (const crop of CROPS) {
  BY_SEASON[crop.season] = BY_SEASON[crop.season] ?? [];
  BY_SEASON[crop.season].push(crop);
}

export function cropById(id) {
  return BY_ID.get(id) ?? null;
}

export function cropsForSeason(seasonId) {
  return BY_SEASON[seasonId] ?? [];
}

export function seasonOf(day) {
  const index = Math.floor((((day - 1) % 28) + 28) % 28 / 7);
  return ['spring', 'summer', 'autumn', 'winter'][index];
}

export function dayInSeason(day) {
  return ((day - 1) % 7) + 1;
}

export function seasonName(seasonId) {
  return SEASONS[seasonId].name;
}

/** 0 sown, 1 sprout, 2 growing, 3 fruiting, 4 ready. */
export function stageOf(plot, crop) {
  if (crop === null) return -1;
  if (plot.growth >= crop.days) return 4;
  const progress = plot.growth / crop.days;
  if (progress >= 0.66) return 3;
  if (progress >= 0.33) return 2;
  return plot.growth === 0 ? 0 : 1;
}

/** Sell price of one unit, with the plot's fertilizer tier and the Sunday market bonus. */
export function sellPrice(crop, quality, marketBonus) {
  const qualityBonus = quality > 0 ? 1.5 : 1;
  return Math.round(crop.sell * qualityBonus * (marketBonus ? 1.2 : 1));
}
