// The single map, as data: where each building, plot, tree, bench, path and stretch of river stands,
// which of them the farmer can walk through, and which spot in front of each one counts as its door.
// The renderer draws from this list and the actions read the same list, so a shop's sign and its
// doorstep never drift apart.

import { WORLD } from './config.js';

/** Buildings follow the sketch: church and seed shop along the top, the shops down the left, the town
 * hall on the plaza, the blacksmith and clinic by the river, and the farm below the village. */
export const BUILDINGS = [
  { id: 'church', name: 'Church', x: 110, y: 60, w: 160, h: 140, style: 'church', sign: 'cross', door: { x: 190, y: 206 } },
  { id: 'seedshop', name: 'Seed Shop', x: 330, y: 56, w: 170, h: 132, style: 'plaster', roof: 'blue', sign: 'seed', door: { x: 415, y: 194 } },
  { id: 'clinic', name: 'Clinic', x: 1200, y: 600, w: 175, h: 140, style: 'wood', roof: 'blue', sign: 'clinic', door: { x: 1287, y: 746 } },
  { id: 'townhall', name: 'Town Hall', x: 790, y: 170, w: 240, h: 200, style: 'plaster', roof: 'blue', sign: 'clock', door: { x: 910, y: 376 } },
  { id: 'chickenshop', name: 'Chicken Supply', x: 110, y: 280, w: 185, h: 152, style: 'plaster', roof: 'red', sign: 'chicken', door: { x: 202, y: 438 } },
  { id: 'cattleshop', name: 'Cattle & Goat Supply', x: 108, y: 500, w: 205, h: 158, style: 'plaster', roof: 'red', sign: 'cow', door: { x: 210, y: 664 } },
  { id: 'blacksmith', name: 'Blacksmith', x: 1175, y: 300, w: 195, h: 160, style: 'wood', roof: 'brown', sign: 'anvil', door: { x: 1272, y: 466 } },
  { id: 'farmhouse', name: 'Farmhouse', x: 900, y: 556, w: 215, h: 165, style: 'plaster', roof: 'red', sign: 'home', door: { x: 1007, y: 727 } },
  { id: 'coop', name: 'Chicken Coop', x: 700, y: 612, w: 155, h: 118, style: 'wood', roof: 'red', sign: 'coop', door: { x: 777, y: 736 } },
  { id: 'barn', name: 'Cow Barn', x: 390, y: 588, w: 225, h: 172, style: 'plaster', roof: 'red', sign: 'barn', door: { x: 502, y: 766 } },
];

export const BUILDING_BY_ID = new Map(BUILDINGS.map((building) => [building.id, building]));

/** The tilled field: six plots a row, two rows; the last four are bought from the blacksmith. */
export const PLOT = { w: 118, h: 92, gapX: 10, gapY: 10, cols: 6, x: 300, y: 850 };
export const PLOTS = [];
for (let index = 0; index < 12; index += 1) {
  const col = index % PLOT.cols;
  const row = Math.floor(index / PLOT.cols);
  PLOTS.push({
    index,
    x: PLOT.x + col * (PLOT.w + PLOT.gapX),
    y: PLOT.y + row * (PLOT.h + PLOT.gapY),
    w: PLOT.w,
    h: PLOT.h,
    needsLand: index >= 8,
  });
}

/** Dirt roads, drawn as wide strokes, and the stone bridge over the river. */
export const PATHS = [
  [[190, 900], [250, 800], [360, 720], [470, 620], [520, 520], [600, 450], [720, 410], [860, 400], [1000, 390], [1130, 430], [1200, 500]],
  [[700, 400], [690, 320], [650, 250], [600, 210], [500, 200]],
  [[870, 410], [900, 500], [960, 560]],
  [[780, 430], [720, 600], [680, 700], [650, 800], [560, 850], [420, 870]],
  [[1060, 780], [1130, 730], [1200, 700]],
  [[1200, 470], [1300, 490], [1420, 500], [1560, 505]],
];

export const BRIDGE = { x: 1380, y: 468, w: 210, h: 72 };

/** The river's centre line, its banks and the rocks along it. */
export const RIVER = {
  points: [[1480, -40], [1470, 160], [1500, 340], [1522, 520], [1508, 700], [1530, 880], [1512, 1140]],
  width: 108,
};

export const WELL = { x: 236, y: 906, r: 34 };
export const FOUNTAIN = { x: 1320, y: 168, r: 44 };
export const CAVE = { x: 1452, y: 52, w: 150, h: 120 };
export const MARKET_STALL = { x: 800, y: 458, w: 120, h: 62 };
export const FESTIVAL = { x: 860, y: 300, r: 250 };

/** Benches ringing the plaza, with the bunting poles between them. */
export const BENCHES = [];
for (let i = 0; i < 12; i += 1) {
  const angle = (i / 12) * Math.PI * 2 + 0.26;
  BENCHES.push({ x: 870 + Math.cos(angle) * 236, y: 322 + Math.sin(angle) * 152, angle });
}

export const TREES = [
  [60, 260, 34], [70, 440, 30], [64, 700, 32], [80, 1010, 30], [330, 300, 26],
  [560, 120, 30], [730, 90, 28], [1060, 120, 34], [1180, 120, 26], [700, 560, 24],
  [1120, 300, 26], [1150, 560, 28], [1290, 250, 30], [1350, 400, 26], [1400, 640, 30],
  [1330, 870, 30], [1420, 1080, 26], [1300, 1000, 24], [1050, 760, 22], [150, 980, 28],
  [180, 220, 26], [420, 420, 26], [540, 320, 24], [980, 60, 28], [1440, 950, 30],
  [1500, 700, 26], [1480, 260, 28], [640, 480, 22], [1160, 190, 24], [240, 120, 24],
];

/** Flower beds and crates that dress the village but do not block a walk. */
export const DECOR = [
  { kind: 'bed', x: 330, y: 226, w: 170, h: 34 },
  { kind: 'crate', x: 300, y: 452, w: 30, h: 26 },
  { kind: 'crate', x: 336, y: 460, w: 26, h: 22 },
  { kind: 'hay', x: 372, y: 790, w: 46, h: 34 },
  { kind: 'hay', x: 338, y: 800, w: 38, h: 30 },
  { kind: 'sacks', x: 336, y: 470, w: 44, h: 40 },
  { kind: 'crate', x: 1170, y: 520, w: 28, h: 24 },
  { kind: 'barrel', x: 1190, y: 548, w: 26, h: 30 },
  { kind: 'bed', x: 1150, y: 250, w: 120, h: 30 },
  { kind: 'bed', x: 560, y: 232, w: 150, h: 32 },
];

/** Where an owned animal stands, by kind: the coop yard and the barn yard. */
export const ANIMAL_SLOTS = {
  coop: [[742, 752], [778, 764], [714, 770], [806, 748]],
  barn: [[440, 780], [480, 792], [520, 780], [560, 792]],
};

const pathHalfWidth = 24;

function distanceToSegment(px, py, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const lengthSquared = dx * dx + dy * dy || 1;
  let t = ((px - ax) * dx + (py - ay) * dy) / lengthSquared;
  t = Math.max(0, Math.min(1, t));
  const cx = ax + dx * t;
  const cy = ay + dy * t;
  return Math.hypot(px - cx, py - cy);
}

export function distanceToRiver(x, y) {
  let best = Infinity;
  for (let i = 0; i < RIVER.points.length - 1; i += 1) {
    const [ax, ay] = RIVER.points[i];
    const [bx, by] = RIVER.points[i + 1];
    best = Math.min(best, distanceToSegment(x, y, ax, ay, bx, by));
  }
  return best;
}

/** True where the bridge deck carries the road across the water. */
export function onBridge(x, y) {
  return x > BRIDGE.x && x < BRIDGE.x + BRIDGE.w && y > BRIDGE.y && y < BRIDGE.y + BRIDGE.h;
}

export function pointInRect(x, y, rect) {
  return x > rect.x && x < rect.x + rect.w && y > rect.y && y < rect.y + rect.h;
}

export function plotAt(x, y) {
  for (const plot of PLOTS) {
    if (x > plot.x && x < plot.x + plot.w && y > plot.y && y < plot.y + plot.h) return plot;
  }
  return null;
}

/** A plot the blacksmith has not cleared yet. */
export function isLocked(plot, state) {
  return plot.needsLand && !state.upgrades.land;
}

/** Solids the farmer cannot walk through: buildings, the cave rock, tree trunks, the well and the river. */
export function blocked(x, y, radius) {
  if (x < 26 || y < 40 || x > WORLD.w - 26 || y > WORLD.h - 20) return true;
  for (const building of BUILDINGS) {
    if (pointInRect(x, y, { x: building.x - 4, y: building.y + 40, w: building.w + 8, h: building.h - 40 })) return true;
  }
  for (const [tx, ty] of TREES) {
    if (Math.hypot(x - tx, y - ty) < radius + 10) return true;
  }
  if (Math.hypot(x - WELL.x, y - WELL.y) < radius + 26) return true;
  if (Math.hypot(x - FOUNTAIN.x, y - FOUNTAIN.y) < radius + 30) return true;
  if (pointInRect(x, y, { x: CAVE.x, y: CAVE.y + 30, w: CAVE.w, h: CAVE.h - 30 })) return true;
  if (distanceToRiver(x, y) < RIVER.width / 2 - 6 && !onBridge(x, y)) return true;
  return false;
}

/** How close to the water the farmer must stand to fill the can. */
export function nearWater(x, y) {
  return (
    Math.hypot(x - WELL.x, y - WELL.y) < 96 ||
    Math.hypot(x - FOUNTAIN.x, y - FOUNTAIN.y) < 104 ||
    distanceToRiver(x, y) < RIVER.width / 2 + 42
  );
}

export function onPath(x, y) {
  for (const line of PATHS) {
    for (let i = 0; i < line.length - 1; i += 1) {
      const [ax, ay] = line[i];
      const [bx, by] = line[i + 1];
      if (distanceToSegment(x, y, ax, ay, bx, by) < pathHalfWidth) return true;
    }
  }
  return false;
}

export { pathHalfWidth };
