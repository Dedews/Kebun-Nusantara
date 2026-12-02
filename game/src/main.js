// Boot and the one loop: keys and clicks arrive, the session takes the action, the picture is drawn.
// The game has three screens (the opening card, the year, the year's end) and a day is 45 seconds of
// light and 15 of dusk; at 20:00 the farmer goes to bed whether he meant to or not. The game is put
// together here and nowhere else. ?shot=<name> stages one of the four picture scenes and paints it.

import { CROPS, cropById, seasonOf } from './crops.js';
import { isLocked, plotAt } from './map.js';
import {
  TOOLS, animalNear, eat, enterFestival, interact, interactAnimal, nearestDoor, openDoor,
  sleep, submitFestival, workPlot,
} from './actions.js';
import { advanceDay, tick } from './clock.js';
import { buyAnimal, buySeed, buySupply, buyUpgrade, sellCrop, sellEverything, sellGoods } from './economy.js';
import { createEffects } from './effects.js';
import { createInput } from './input.js';
import { createPlayer, updatePlayer } from './player.js';
import { cameraFor, createRenderer, screenToWorld } from './render.js';
import { createState, notice, saveGame, clearSave, checkAchievements } from './state.js';
import { createAudio } from './audio.js';
import { hitHud } from './ui.js';
import { panelClick } from './panels.js';
import { drawTitleScreen, drawYearEnd, TITLE_BUTTON, END_BUTTON } from './screens.js';
import { stageShot } from './shots.js';
import { plotUnder } from './tooltip.js';

const BEST_KEY = 'kebun-nusantara.best';
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 20261201;

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const renderer = createRenderer(canvas);
const effects = createEffects();
const audio = createAudio();
const input = createInput(canvas);

const state = createState(seed);
const player = createPlayer(1007, 772);
let screen = 'title';
let best = readBest();
let time = 0;
let endSummary = null;
let lastWeather = state.weather;

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Private windows keep the record for this visit only.
  }
}

function announce(value) {
  status.textContent = value;
}

function startGame() {
  screen = 'play';
  state.panel = null;
  audio.resume();
  announce('Spring, day 1. Walk with WASD, work plots with a click, press E to interact.');
  notice(state, 'Spring, day 1 — the market has carrot, spinach and lettuce seed', 'info');
}

function newYear() {
  clearSave();
  const fresh = createState(Math.floor(Math.random() * 4294967296));
  Object.assign(state, fresh);
  player.x = 1007;
  player.y = 772;
  player.facing = 'up';
  screen = 'play';
  endSummary = null;
  effects.clear();
  lastWeather = state.weather;
  effects.setWeather(state.weather);
  announce('A new year begins.');
}

function rankFor() {
  const earned = state.stats.earned;
  const won = state.festival.won;
  if (earned >= 3000 && won) return earned >= 4500 || state.stats.harvests >= 120 ? 'S' : 'A';
  if (won || earned >= 3000) return 'B';
  if (earned >= 1500) return 'C';
  return 'D';
}

function endYear() {
  if (endSummary !== null) return;
  endSummary = {
    rank: rankFor(),
    earned: state.stats.earned,
    harvests: state.stats.harvests,
    festivalWon: state.festival.won,
    coins: state.coins,
  };
  screen = 'end';
  state.panel = null;
  if (state.stats.earned > best) {
    best = state.stats.earned;
    saveBest(best);
  }
  announce(`The year is over. Rank ${endSummary.rank}.`);
}

function turnTheNight() {
  const report = advanceDay(state);
  player.x = 1007;
  player.y = 760;
  player.facing = 'up';
  effects.clear();
  audio.dawn();
  lastWeather = state.weather;
  effects.setWeather(state.weather);
  if (report.produce > 0) notice(state, `${report.produce} animal produce collected overnight`, 'good');
  if (report.ready.length > 0) effects.sparkle(1007, 730, '#f2d06a');
  if (state.day > 28) endYear();
  announce(`Day ${state.day}. ${state.weather}.`);
}

function handlePanelAction(action) {
  if (action === null) return;
  const [verb, arg] = action.split(':');
  if (verb === 'close') state.panel = null;
  else if (verb === 'buySeed') buySeed(state, arg);
  else if (verb === 'supply') buySupply(state, arg);
  else if (verb === 'animal') buyAnimal(state, arg);
  else if (verb === 'upgrade') buyUpgrade(state, arg);
  else if (verb === 'sell') sellCrop(state, arg);
  else if (verb === 'good') sellGoods(state);
  else if (verb === 'sellAll') {
    const total = sellEverything(state);
    if (total > 0) effects.floatText(640, 130, `+${total}`, '#e0a02b', 18);
  } else if (verb === 'eat') eat(state, arg);
  else if (verb === 'pick') state.seedChoice = arg;
  else if (verb === 'save') {
    if (saveGame(state, player)) notice(state, 'Game saved in this browser', 'good');
    else notice(state, 'This browser will not store the save', 'bad');
  } else if (verb === 'help') state.panel = 'help';
  else if (verb === 'newYear') newYear();
  else if (verb === 'sleep') turnTheNight();
  else if (verb === 'church') {
    state.energy = Math.min(100, state.energy + 25);
    notice(state, 'A quiet hour restores 25 energy', 'good');
    state.panel = null;
  } else if (verb === 'clinic') {
    if (state.coins >= 30) {
      state.coins -= 30;
      state.energy = Math.min(100, state.energy + 40);
      notice(state, 'The tonic restores 40 energy', 'good');
    } else {
      notice(state, 'The clinic needs 30 coins', 'bad');
    }
    state.panel = null;
  } else if (verb === 'festivalJudge') {
    submitFestival(state);
    audio.festival();
    if (state.festival.won) effects.sparkle(880, 320, '#f2d06a');
  }
  checkAchievements(state);
}

function openPanelFor(id) {
  if (state.panel === id) {
    state.panel = null;
    return;
  }
  state.panel = id;
  audio.door();
}

function useToolOn(plot) {
  if (isLocked(plot, state)) {
    notice(state, 'This plot is still wild; the blacksmith can clear it', 'bad');
    return;
  }
  const plotData = state.plots[plot.index];
  const before = { tool: state.tool, cropId: plotData.cropId };
  const ok = workPlot(state, plotData);
  const cx = plot.x + plot.w / 2;
  const cy = plot.y + plot.h / 2;
  if (!ok) {
    audio.error();
    return;
  }
  if (before.tool === 'hoe') {
    audio.till();
    effects.dirt(cx, cy);
  } else if (before.tool === 'can') {
    audio.water();
    effects.droplets(cx, cy - 8);
  } else if (before.tool === 'seed') {
    audio.plant();
    effects.dirt(cx, cy);
  } else if (before.tool === 'sickle') {
    audio.harvest();
    const crop = before.cropId ? cropById(before.cropId) : null;
    effects.sparkle(cx, cy - 12, '#f2d06a');
    if (crop) effects.floatText(cx, cy - 34, `${crop.sell}`, '#e0a02b', 17);
  } else if (before.tool === 'fertilizer' || before.tool === 'pesticide') {
    audio.plant();
    effects.sparkle(cx, cy - 8, '#9ad4f0');
  }
  checkAchievements(state);
}

function clickWorld(worldX, worldY) {
  const animal = animalNear(state, worldX, worldY);
  if (animal !== null) {
    interactAnimal(state, animal);
    effects.heart(animal.x, animal.y);
    audio.animal();
    return;
  }
  const plot = plotAt(worldX, worldY);
  if (plot !== null) {
    useToolOn(plot);
    return;
  }
  if (plotUnder(worldX, worldY) !== null) {
    notice(state, 'This plot is still wild; the blacksmith can clear it', 'bad');
    return;
  }
  const door = nearestDoor(state, worldX, worldY);
  if (door !== null) {
    openDoor(state, door);
    audio.door();
  }
}

function handleKey(code) {
  if (screen === 'title') {
    if (code === 'Space' || code === 'Enter') startGame();
    return;
  }
  if (screen === 'end') {
    if (code === 'KeyR') newYear();
    return;
  }
  if (code === 'Escape') {
    state.panel = state.panel ? null : 'pause';
    return;
  }
  if (code === 'KeyM') {
    state.muted = !state.muted;
    audio.mute(state.muted);
    notice(state, state.muted ? 'Sound off' : 'Sound on', 'info');
    return;
  }
  if (state.panel) {
    if (code === 'KeyP' && state.panel === 'market') state.panel = null;
    else if (code === 'KeyI' && state.panel === 'inventory') state.panel = null;
    else if (code === 'KeyK' && state.panel === 'calendar') state.panel = null;
    else if (code === 'KeyB' && state.panel === 'book') state.panel = null;
    else if (code === 'KeyJ' && state.panel === 'quests') state.panel = null;
    else if (code === 'KeyA' && state.panel === 'achievements') state.panel = null;
    else if (code === 'KeyH' && state.panel === 'help') state.panel = null;
    return;
  }
  const toolIndex = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7', 'Digit8'].indexOf(code);
  if (toolIndex !== -1) {
    state.tool = TOOLS[toolIndex].id;
    return;
  }
  if (code === 'KeyP') openPanelFor('market');
  else if (code === 'KeyI') openPanelFor('inventory');
  else if (code === 'KeyK') openPanelFor('calendar');
  else if (code === 'KeyB') openPanelFor('book');
  else if (code === 'KeyJ') openPanelFor('quests');
  else if (code === 'KeyA') openPanelFor('achievements');
  else if (code === 'KeyH') openPanelFor('help');
  else if (code === 'KeyE') {
    if (state.festivalOpen && Math.hypot(player.x - 1010, player.y - 470) < 96) {
      enterFestival(state);
      audio.door();
      return;
    }
    const animal = animalNear(state, player.x, player.y);
    if (animal !== null) {
      interactAnimal(state, animal);
      effects.heart(animal.x, animal.y);
      audio.animal();
      return;
    }
    if (interact(state, player)) {
      audio.door();
      checkAchievements(state);
    }
  }
}

function handleMouse(screenX, screenY, cam) {
  const world = screenToWorld({ x: screenX, y: screenY }, cam);
  if (screen === 'title') {
    if (screenX > TITLE_BUTTON.x && screenX < TITLE_BUTTON.x + TITLE_BUTTON.w && screenY > TITLE_BUTTON.y && screenY < TITLE_BUTTON.y + TITLE_BUTTON.h) startGame();
    return;
  }
  if (screen === 'end') {
    if (screenX > END_BUTTON.x && screenX < END_BUTTON.x + END_BUTTON.w && screenY > END_BUTTON.y && screenY < END_BUTTON.y + END_BUTTON.h) {
      screen = 'play';
      notice(state, 'The year goes on — keep farming as long as you like', 'info');
    }
    return;
  }
  if (state.panel) {
    handlePanelAction(panelClick(screenX, screenY, state));
    return;
  }
  const hud = hitHud(screenX, screenY);
  if (hud.kind === 'slot') {
    state.tool = TOOLS[hud.index].id;
    if (state.tool === 'seed') {
      const owned = CROPS.filter((crop) => (state.inventory.seeds[crop.id] ?? 0) > 0);
      if (owned.length > 0) {
        const at = owned.findIndex((crop) => crop.id === state.seedChoice);
        state.seedChoice = owned[(at + 1) % owned.length].id;
      }
    }
    return;
  }
  if (hud.kind === 'menu') {
    openPanelFor(hud.id);
    return;
  }
  if (hud.kind === 'world') clickWorld(world.x, world.y);
}

function paint(cam) {
  state.seasonNow = seasonOf(state.day);
  state.pointer = state.pointer ?? { x: 640, y: 360, world: { x: 800, y: 550 } };
  renderer.draw(state, player, effects, time, cam, state.hoverPlot ?? null);
  if (screen === 'title') drawTitleScreen(renderer.ctx, best);
  if (screen === 'end' && endSummary) drawYearEnd(renderer.ctx, endSummary);
}

if (shot) {
  screen = 'play';
  stageShot(shot, { state, player, effects, setScreen: (value) => { screen = value; } });
  time = 2.4;
  lastWeather = state.weather;
  effects.setWeather(state.weather);
  const cam = cameraFor(player);
  state.pointer = state.pointer ?? { x: 640, y: 360 };
  state.pointer = {
    x: state.pointer.x,
    y: state.pointer.y,
    world: { x: state.pointer.x + cam.x, y: state.pointer.y + cam.y },
  };
  state.hoverPlot = plotAt(state.pointer.world.x, state.pointer.world.y)?.index ?? null;
  let painted = 0;
  function paintShot() {
    paint(cam);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paintShot);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paintShot);
} else {
  let last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    time += dt;
    for (const code of input.takePressed()) handleKey(code);

    const cam = cameraFor(player);
    const pointer = input.pointer;
    state.pointer = { x: pointer.x, y: pointer.y, world: screenToWorld({ x: pointer.x, y: pointer.y }, cam) };

    for (const click of input.takeClicks()) handleMouse(click.x, click.y, cam);

    const frozen = screen !== 'play' || state.panel !== null;
    if (!frozen) {
      updatePlayer(player, input.dir(), dt);
      const hovered = plotAt(state.pointer.world.x, state.pointer.world.y);
      state.hoverPlot = hovered ? hovered.index : null;
      if (tick(state, dt)) turnTheNight();
      effects.step(dt);
    }
    if (lastWeather !== state.weather) {
      lastWeather = state.weather;
      effects.setWeather(state.weather);
    }
    for (const toast of state.notices) toast.life -= dt;
    state.notices = state.notices.filter((toast) => toast.life > 0);
    for (const animal of state.animals) if (animal.pet > 0) animal.pet = Math.max(0, animal.pet - dt * 0.8);

    paint(cam);
  }

  effects.setWeather(state.weather);
  paint(cameraFor(player));
  requestAnimationFrame(frame);
}

export { state, player };
