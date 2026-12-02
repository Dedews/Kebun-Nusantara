// The passing of time and the working of a night: the clock from 06:00 to 20:00, then the night's
// growth, thirst, pests, weather and animal produce, and the new day's orders. Everything that
// happens while the farmer sleeps is decided here, in one readable pass.

import { CLOCK, ENERGY, SEASONS } from './config.js';
import { CROPS, cropsForSeason, cropById, dayInSeason, seasonOf } from './crops.js';
import { notice, rollWeather } from './state.js';

export function isMarketDay(state) {
  return dayInSeason(state.day) === 7;
}

export function clockText(minute) {
  const hours = Math.floor(minute / 60);
  const minutes = Math.floor(minute % 60);
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

/** True once the light has gone amber: the last fifteen seconds of the day. */
export function isDusk(state) {
  return state.phase === 'dusk';
}

/** Advance the clock; returns true when the day ran out and the farmer must sleep. */
export function tick(state, dt) {
  const rate = state.phase === 'day' ? (CLOCK.duskHour - CLOCK.startHour) * 60 / CLOCK.daySeconds : 120 / CLOCK.duskSeconds;
  state.minute += dt * rate;
  if (state.phase === 'day' && state.minute >= CLOCK.duskHour * 60) {
    state.phase = 'dusk';
    notice(state, 'Dusk settles over the village', 'info');
  }
  if (state.minute >= CLOCK.endHour * 60) {
    state.minute = CLOCK.endHour * 60;
    return true;
  }
  return false;
}

/** The season's colour set for the current day. */
export function seasonNow(state) {
  return SEASONS[seasonOf(state.day)];
}

function wither(plot, state, reason) {
  const crop = cropById(plot.cropId);
  plot.cropId = null;
  plot.growth = 0;
  plot.readyDays = 0;
  plot.pest = false;
  plot.pestDays = 0;
  plot.watered = false;
  notice(state, `${crop?.name ?? 'A crop'} ${reason}`, 'bad');
}

/** One night: returns a short report the sleeping scene and the notices use. */
export function advanceDay(state) {
  const season = seasonOf(state.day);
  const rain = state.weather === 'rain';
  const heat = state.weather === 'heat';
  const storm = state.weather === 'storm';
  const report = { grew: 0, ready: [], ruined: [], produce: 0, storm: null };

  const growable = state.plots.filter((plot) => plot.cropId !== null);
  const stormTarget = storm && growable.length > 0 ? growable[Math.floor(Math.random() * growable.length)] : null;

  for (const plot of state.plots) {
    if (plot.cropId === null) continue;
    const crop = cropById(plot.cropId);

    if (crop.season !== season) {
      wither(plot, state, 'wilted out of season');
      report.ruined.push(plot.index);
      continue;
    }
    if (stormTarget === plot) {
      wither(plot, state, 'was flattened by the storm');
      report.storm = plot.index;
      report.ruined.push(plot.index);
      continue;
    }
    if (plot.pest) {
      plot.pestDays += 1;
      if (plot.pestDays >= 2) {
        wither(plot, state, 'was eaten by caterpillars');
        report.ruined.push(plot.index);
        continue;
      }
    }

    const watered = plot.watered || rain;
    if (plot.growth < crop.days) {
      if (watered) {
        plot.growth += 1;
        report.grew += 1;
        if (plot.growth >= crop.days) report.ready.push(plot.index);
      } else if (heat) {
        plot.growth = Math.max(0, plot.growth - 1);
      }
    } else {
      plot.readyDays += 1;
      if (plot.readyDays >= 2) {
        wither(plot, state, 'over-ripened and spoiled');
        report.ruined.push(plot.index);
        continue;
      }
    }

    plot.watered = false;
    if (plot.pesticide > 0) plot.pesticide -= 1;
  }

  // Animals: a fed animal leaves its egg or milk by the door.
  for (const animal of state.animals) {
    if (animal.fed) {
      state.inventory.goods[animal.produce] += 1;
      report.produce += 1;
    }
    animal.fed = false;
  }

  state.day += 1;
  state.stats.daysPlayed += 1;
  state.minute = CLOCK.startHour * 60;
  state.phase = 'day';
  state.energy = ENERGY.max;
  state.weather = state.tomorrow;
  state.tomorrow = rollWeather(state.day, Math.random);
  const newSeason = seasonOf(state.day);

  if (state.weather === 'rain') {
    for (const plot of state.plots) if (plot.cropId !== null) plot.watered = true;
    notice(state, 'Rain — every plot is watered for free', 'good');
  } else if (state.weather === 'heat') {
    notice(state, 'Heat wave — dry soil loses growth', 'bad');
  } else if (state.weather === 'storm') {
    notice(state, 'A storm rolls in over the village', 'bad');
  }
  if (newSeason !== season) notice(state, `${SEASONS[newSeason].name} has begun`, 'info');
  if (report.ready.length > 0) {
    const names = new Set(report.ready.map((index) => cropById(state.plots[index].cropId)?.name).filter(Boolean));
    notice(state, `${[...names].join(', ')} ready to harvest!`, 'good');
  }

  // Caterpillars pick one planted plot a day.
  const planted = state.plots.filter((plot) => plot.cropId !== null && !plot.pest && plot.pesticide <= 0);
  if (planted.length > 0 && Math.random() < 0.1) {
    const target = planted[Math.floor(Math.random() * planted.length)];
    target.pest = true;
    target.pestDays = 0;
    notice(state, `Pests on plot ${target.index + 1}! Press E to remove them`, 'bad');
  }

  refreshQuests(state);
  state.festivalOpen = state.day === 21;
  if (state.day > 28) state.over = true;
  return report;
}

/** Three orders for the day, drawn from the season's crops and the animals. */
export function refreshQuests(state) {
  const season = seasonOf(state.day);
  const pool = cropsForSeason(season);
  const crop = pool[Math.floor(Math.random() * pool.length)];
  const other = pool[(pool.indexOf(crop) + 1) % pool.length];
  const need = 3 + Math.floor(Math.random() * 3);
  const sellNeed = 4 + Math.floor(Math.random() * 4);
  const quests = [
    {
      id: 'harvest',
      kind: 'harvest',
      cropId: crop.id,
      text: `Harvest ${need} ${crop.name}`,
      need,
      got: 0,
      reward: 25 + need * 6,
      done: false,
    },
    {
      id: 'sell',
      kind: 'sell',
      cropId: other.id,
      text: `Sell ${sellNeed} ${other.name}`,
      need: sellNeed,
      got: 0,
      reward: 20 + sellNeed * 5,
      done: false,
    },
  ];
  if (state.animals.length > 0) {
    quests.push({
      id: 'produce',
      kind: 'produce',
      cropId: null,
      text: 'Collect 2 animal produce',
      need: 2,
      got: 0,
      reward: 30,
      done: false,
    });
  }
  state.quests = quests;
}

export function questProgress(state, kind, cropId, amount) {
  for (const quest of state.quests) {
    if (quest.done || quest.kind !== kind) continue;
    if (quest.cropId !== null && quest.cropId !== cropId) continue;
    quest.got = Math.min(quest.need, quest.got + amount);
    if (quest.got >= quest.need) {
      quest.done = true;
      state.coins += quest.reward;
      state.stats.earned += quest.reward;
      notice(state, `Order complete: ${quest.text} (+${quest.reward} coins)`, 'gold');
    }
  }
}

/** The village's festival day: the last day of autumn. */
export function isFestivalDay(state) {
  return seasonOf(state.day) === 'autumn' && dayInSeason(state.day) === 7;
}

export { CROPS };
