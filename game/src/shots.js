// The four scenes behind ?shot=1-kebun-siang and its neighbours. Each one sets the real session up as
// a farmer would have left it — the day, the plots, the purse, the satchel, the open panel — and then
// lets the ordinary renderer paint it, so every picture is the game's own drawing.

import { addHarvest } from './state.js';

function setDay(state, day) {
  state.day = day;
  state.minute = 9 * 60;
  state.phase = 'day';
  state.weather = 'sunny';
  state.tomorrow = 'sunny';
}

function plot(state, index, cropId, growth, watered, quality) {
  const data = state.plots[index];
  data.tilled = true;
  data.cropId = cropId;
  data.growth = growth;
  data.watered = Boolean(watered);
  data.quality = quality ?? 0;
  data.pest = false;
  return data;
}

function grow(state, index, cropId, growth) {
  plot(state, index, cropId, growth, true, 0);
}

function harvest(state, cropId, count, quality) {
  for (let i = 0; i < count; i += 1) addHarvest(state, cropId, quality ?? 0);
}

function baseFarm(state, player) {
  setDay(state, 14);
  state.minute = 9 * 60 + 40;
  state.seasonNow = 'summer';
  state.coins = 486;
  state.stats.earned = 1240;
  state.stats.harvests = 34;
  state.energy = 72;
  state.water = 7;
  state.tool = 'can';
  state.seedChoice = 'tomato';
  state.weather = 'sunny';
  state.quests = [
    { id: 'harvest', kind: 'harvest', cropId: 'tomato', text: 'Harvest 5 Tomatoes', need: 5, got: 3, reward: 45, done: false },
    { id: 'sell', kind: 'sell', cropId: 'corn', text: 'Sell 4 Corn', need: 4, got: 4, reward: 40, done: true },
    { id: 'produce', kind: 'produce', cropId: null, text: 'Collect 2 animal produce', need: 2, got: 1, reward: 30, done: false },
  ];
  state.inventory.seeds = { tomato: 4, corn: 2, chili: 3, pumpkin: 1 };
  state.inventory.harvest = [];
  state.inventory.goods = { egg: 2, milk: 1, goatmilk: 0 };
  state.inventory.supplies = { fertilizer: 2, pesticide: 1, chickenFeed: 3, cattleFeed: 2 };
  state.animals = [
    { id: 'chicken-1', kind: 'chicken', name: 'Chicken 1', x: 742, y: 752, fed: true, pet: 0 },
    { id: 'chicken-2', kind: 'chicken', name: 'Chicken 2', x: 778, y: 764, fed: true, pet: 0 },
    { id: 'cow-1', kind: 'cow', name: 'Cow 1', x: 452, y: 780, fed: true, pet: 0 },
    { id: 'goat-1', kind: 'goat', name: 'Goat 1', x: 540, y: 792, fed: false, pet: 0 },
  ];
  grow(state, 0, 'tomato', 4);
  grow(state, 1, 'corn', 2);
  grow(state, 2, 'chili', 3);
  grow(state, 3, 'tomato', 1);
  grow(state, 4, 'corn', 4);
  grow(state, 5, 'chili', 2);
  plot(state, 6, null, 0, true, 0);
  grow(state, 7, 'tomato', 4);
  player.x = 690;
  player.y = 902;
  player.facing = 'up';
}

function sceneFarm(context) {
  const { state, player } = context;
  baseFarm(state, player);
  state.pointer = { x: 500, y: 470 };
}

function sceneMarket(context) {
  const { state, player } = context;
  baseFarm(state, player);
  setDay(state, 3);
  state.seasonNow = 'spring';
  state.coins = 486;
  state.inventory.seeds = { carrot: 3, lettuce: 2, tomato: 2 };
  state.panel = 'market';
  state.inventory.harvest = [];
  harvest(state, 'tomato', 6, 0);
  harvest(state, 'corn', 4, 1);
  harvest(state, 'chili', 3, 0);
  state.inventory.goods = { egg: 3, milk: 2, goatmilk: 1 };
  state.tool = 'seed';
  player.x = 820;
  player.y = 520;
  player.facing = 'up';
  state.pointer = { x: 640, y: 360 };
}

function sceneHarvest(context) {
  const { state, player, effects } = context;
  baseFarm(state, player);
  setDay(state, 12);
  state.coins = 320;
  state.stats.earned = 980;
  state.stats.harvests = 41;
  state.energy = 58;
  state.water = 4;
  state.tool = 'sickle';
  plot(state, 0, 'tomato', 4, true, 1);
  plot(state, 1, 'tomato', 4, true, 0);
  plot(state, 2, 'corn', 4, true, 1);
  plot(state, 3, 'chili', 3, true, 0);
  plot(state, 4, 'corn', 3, true, 0);
  plot(state, 5, 'tomato', 2, true, 0);
  state.inventory.harvest = [];
  harvest(state, 'tomato', 5, 1);
  harvest(state, 'corn', 3, 0);
  harvest(state, 'chili', 2, 0);
  harvest(state, 'pumpkin', 2, 1);
  harvest(state, 'sweetpotato', 1, 0);
  harvest(state, 'rice', 1, 1);
  state.inventory.goods = { egg: 2, milk: 1, goatmilk: 0 };
  state.inventory.seeds = { tomato: 2, corn: 1, chili: 1, carrot: 3, lettuce: 1, pumpkin: 2 };
  // No modal here: the satchel pad is opaque and would hide every bed. The always-on satchel card
  // and the sickle in hand carry the inventory side, while the ready beds sparkle in the open.
  player.x = 560;
  player.y = 780;
  player.facing = 'down';
  state.pointer = { x: 640, y: 680 };
  state.hoverPlot = null;
  effects.sparkle(370, 884, '#f2d06a');
  effects.sparkle(505, 882, '#f2d06a');
  effects.sparkle(645, 886, '#f2d06a');
  effects.sparkle(782, 880, '#f2d06a');
  effects.sparkle(920, 884, '#f2d06a');
  effects.floatText(700, 900, '+45', '#e0a02b', 18);
}

function sceneFestival(context) {
  const { state, player } = context;
  setDay(state, 21);
  state.seasonNow = 'autumn';
  state.phase = 'dusk';
  state.minute = 18 * 60 + 45;
  state.coins = 1620;
  state.stats.earned = 2780;
  state.stats.harvests = 74;
  state.energy = 64;
  state.water = 5;
  state.tool = 'hand';
  state.festivalOpen = true;
  state.panel = null;
  state.quests = [
    { id: 'harvest', kind: 'harvest', cropId: 'pumpkin', text: 'Harvest 3 Pumpkins', need: 3, got: 3, reward: 60, done: true },
    { id: 'sell', kind: 'sell', cropId: 'cassava', text: 'Sell 5 Cassava', need: 5, got: 2, reward: 55, done: false },
  ];
  state.inventory.seeds = { pumpkin: 2, sweetpotato: 1, cassava: 2 };
  state.inventory.harvest = [];
  harvest(state, 'pumpkin', 3, 1);
  harvest(state, 'sweetpotato', 2, 1);
  state.inventory.goods = { egg: 1, milk: 1, goatmilk: 0 };
  state.inventory.supplies = { fertilizer: 1, pesticide: 0, chickenFeed: 2, cattleFeed: 1 };
  state.animals = [
    { id: 'chicken-1', kind: 'chicken', name: 'Chicken 1', x: 742, y: 752, fed: true, pet: 0 },
    { id: 'cow-1', kind: 'cow', name: 'Cow 1', x: 452, y: 780, fed: true, pet: 0 },
  ];
  state.upgrades.land = true;
  grow(state, 0, 'pumpkin', 5);
  grow(state, 1, 'sweetpotato', 3);
  grow(state, 2, 'cassava', 4);
  grow(state, 3, 'pumpkin', 2);
  grow(state, 4, 'sweetpotato', 1);
  grow(state, 8, 'cassava', 2);
  grow(state, 9, 'pumpkin', 4);
  grow(state, 10, 'sweetpotato', 4);
  grow(state, 11, 'cassava', 1);
  player.x = 880;
  player.y = 574;
  player.facing = 'up';
  state.pointer = { x: 640, y: 300 };
}

const SCENES = {
  '1-kebun-siang': sceneFarm,
  '2-pasar': sceneMarket,
  '3-panen': sceneHarvest,
  '4-festival': sceneFestival,
};

export function stageShot(name, context) {
  const scene = SCENES[name] ?? sceneFarm;
  scene(context);
  return context;
}

