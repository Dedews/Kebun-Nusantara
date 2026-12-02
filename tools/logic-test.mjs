// Dev only: plays a short season headlessly through the game's own modules, to check the rules that
// the screenshots cannot show — energy, growth, thirst, withering, selling, the festival and the year.
// The modules are the browser's own files, copied to a temp folder so Node reads them as ES modules.
// Usage: node tools/logic-test.mjs

import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const work = join(tmpdir(), 'kebun-logic');
rmSync(work, { recursive: true, force: true });
mkdirSync(join(work, 'art'), { recursive: true });
cpSync(join(root, 'game/src'), join(work), { recursive: true });
cpSync(join(root, 'game/src/art'), join(work, 'art'), { recursive: true });
writeFileSync(join(work, 'package.json'), '{"type":"module"}');

const load = (name) => import(pathToFileURL(join(work, name)).href);
const { createState } = await load('state.js');
const { PLOTS, isLocked, nearWater } = await load('map.js');
const { advanceDay } = await load('clock.js');
const actions = await load('actions.js');
const economy = await load('economy.js');
const { sellPrice, cropById } = await load('crops.js');

let failures = 0;
function check(label, condition, detail) {
  if (condition) {
    console.log(`ok   ${label}`);
    return;
  }
  failures += 1;
  console.log(`FAIL ${label}${detail === undefined ? '' : `  (${JSON.stringify(detail)})`}`);
}

const random = Math.random;
Math.random = () => 0.99; // no pests, no storms while the rules are checked

const s = createState(7);
const plot = s.plots[0];
check('a new run starts with 200 coins, 100 energy and a full can', s.coins === 200 && s.energy === 100 && s.water === 10, { coins: s.coins, energy: s.energy, water: s.water });
check('the first eight plots are open and the last four need cleared land', PLOTS.length === 12 && PLOTS.slice(0, 8).every((entry) => !isLocked(entry, s)) && PLOTS.slice(8).every((entry) => isLocked(entry, s)));

s.tool = 'hoe';
check('tilling costs 2 energy', actions.workPlot(s, plot) && plot.tilled && s.energy === 98, { energy: s.energy });
s.tool = 'seed';
s.seedChoice = 'carrot';
s.inventory.seeds.carrot = 2;
check('planting costs 1 energy and one seed', actions.workPlot(s, plot) && plot.cropId === 'carrot' && s.energy === 97 && s.inventory.seeds.carrot === 1, { energy: s.energy, seeds: s.inventory.seeds.carrot });
check('a second crop cannot be planted on the same plot', actions.plant(s, plot) === false);

s.tool = 'can';
check('watering costs 1 energy and one can of water', actions.water(s, plot) && plot.watered && s.energy === 96 && s.water === 9, { energy: s.energy, water: s.water });
check('a plot only needs watering once a day', actions.water(s, plot) === false);

const tomato = cropById('carrot');
s.weather = 'sunny';
s.tomorrow = 'sunny';
for (let day = 0; day < tomato.days; day += 1) {
  advanceDay(s);
  s.weather = 'sunny';
  s.tomorrow = 'sunny';
  if (day < tomato.days - 1) actions.water(s, plot);
}
check(`a watered ${tomato.name.toLowerCase()} ripens in ${tomato.days} days`, plot.growth === tomato.days, { growth: plot.growth });
check('a new day restores full energy', s.energy === 100, { energy: s.energy });

const before = s.inventory.harvest.length;
check('harvesting a ripe plot costs 1 energy and fills the basket', actions.harvest(s, plot) && s.inventory.harvest.length === before + 1 && s.energy === 99, { energy: s.energy });
check('the plot is bare again after harvest', plot.cropId === null && plot.tilled);

const coins = s.coins;
check('selling a carrot pays its market price', economy.sellCrop(s, 'carrot') && s.coins === coins + tomato.sell, { coins: s.coins });

// Thirst: a dry plot does not grow.
const dry = s.plots[1];
actions.till(s, dry);
s.seedChoice = 'spinach';
s.inventory.seeds.spinach = 1;
actions.plant(s, dry);
s.weather = 'sunny';
s.tomorrow = 'sunny';
advanceDay(s);
check('a plot left dry does not grow', dry.growth === 0, { growth: dry.growth });

// Out of season: a summer crop planted in winter wilts overnight.
s.seasonNow = 'summer';
s.day = 8; // summer, so a spring crop is out of season
s.weather = 'sunny';
s.tomorrow = 'sunny';
advanceDay(s);
check('an out-of-season crop wilts the next day', dry.cropId === null, { cropId: dry.cropId });

// Over-ripe: a ripe plot left alone for two days spoils.
s.day = 8;
s.seasonNow = 'summer';
const ripe = s.plots[2];
ripe.tilled = true;
ripe.cropId = 'corn';
ripe.growth = cropById('corn').days;
ripe.watered = true;
for (let i = 0; i < 2; i += 1) {
  s.weather = 'sunny';
  s.tomorrow = 'sunny';
  advanceDay(s);
}
check('a ripe crop left for two days spoils', ripe.cropId === null, { cropId: ripe.cropId });

// The can refills only at water.
const wellPoint = { x: 236, y: 906 };
check('the well is a place to fill the can', nearWater(wellPoint.x, wellPoint.y), wellPoint);
s.water = 0;
check('refilling at the well fills the can to ten', actions.refill(s) && s.water === 10, { water: s.water });

// Sunday: the seventh day of the season pays 20% more.
s.day = 21;
check('the seventh day of a season is a market day', economy.marketBonus(s) === true, economy.marketBonus(s));
check('market day raises every sale by a fifth', sellPrice(tomato, 0, true) === Math.round(tomato.sell * 1.2), sellPrice(tomato, 0, true));
check('a fertilized crop sells for half again', sellPrice(tomato, 1, false) === Math.round(tomato.sell * 1.5), sellPrice(tomato, 1, false));

// The festival: a top-quality pumpkin clears the bar, a cheap crop does not.
const poor = createState(3);
poor.inventory.harvest = [{ cropId: 'spinach', quality: 0 }, { cropId: 'lettuce', quality: 0 }];
economy.judgeFestival(poor);
check('a basket of cheap greens loses the festival', poor.festival.judged && !poor.festival.won && poor.coins === 200, { coins: poor.coins });

const rich = createState(3);
rich.inventory.harvest = [{ cropId: 'pumpkin', quality: 1 }, { cropId: 'pumpkin', quality: 1 }, { cropId: 'rice', quality: 1 }];
economy.judgeFestival(rich);
check('a top-quality pumpkin wins 500 coins and the trophy', rich.festival.won && rich.trophy === true && rich.coins === 700, { coins: rich.coins, won: rich.festival.won });

// Animals: a fed chicken leaves an egg, an unfed one does not.
const farm = createState(5);
farm.animals = [
  { id: 'chicken-1', kind: 'chicken', produce: 'egg', name: 'Chicken 1', x: 0, y: 0, fed: true, pet: 0 },
  { id: 'chicken-2', kind: 'chicken', produce: 'egg', name: 'Chicken 2', x: 0, y: 0, fed: false, pet: 0 },
];
farm.weather = 'sunny';
farm.tomorrow = 'sunny';
advanceDay(farm);
check('only a fed chicken lays an egg', farm.inventory.goods.egg === 1, { egg: farm.inventory.goods.egg });
check('animals need feeding again the next day', farm.animals.every((animal) => animal.fed === false));

// A year ends after four seasons and is scored.
const year = createState(11);
year.day = 28;
year.stats.earned = 3400;
year.trophy = true;
year.coins = 5000;
year.weather = 'sunny';
year.tomorrow = 'sunny';
advanceDay(year);
check('the year ends after 28 days', year.over === true, { day: year.day });
check('the year keeps its earnings for the end-of-year rank', year.stats.earned === 3400 && year.trophy === true, { earned: year.stats.earned });

Math.random = random;
console.log(failures === 0 ? '\nall checks passed' : `\n${failures} check(s) failed`);
process.exit(failures === 0 ? 0 : 1);
