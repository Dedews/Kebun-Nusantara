// Tuning, colours and the fixed frame. The world is a single map drawn at WORLD size, seen through a
// 1280x720 camera that follows the farmer; every rectangle the interface draws comes from ui.js so a
// clickable control and its picture are the same shape.

export const VIEW = { w: 1280, h: 720 };
export const WORLD = { w: 1600, h: 1240 };

/** One game day is 45 seconds of daylight and 15 of dusk, 06:00 to 20:00. */
export const CLOCK = {
  daySeconds: 45,
  duskSeconds: 15,
  startHour: 6,
  duskHour: 18,
  endHour: 20,
  minutesPerSecond: (12 * 60) / 45,
};

export const PLAYER = { speed: 152, radius: 13, near: 78 };

export const ENERGY = { max: 100, till: 2, plant: 1, water: 1, harvest: 1, feed: 1, eat: 15 };

export const CAN = { max: 10 };

export const START_COINS = 200;

export const FESTIVAL = { season: 'autumn', day: 7, prize: 500, trophy: 'Harvest Trophy' };

export const WIN = { coinsEarned: 3000 };

export const SEASON_IDS = ['spring', 'summer', 'autumn', 'winter'];

export const SEASONS = {
  spring: { id: 'spring', name: 'Spring', grass: '#9ed67b', grassAlt: '#8cc96a', leaf: '#4f9a45', leafAlt: '#7cbb55', flower: true, sky: '#cfe8f7' },
  summer: { id: 'summer', name: 'Summer', grass: '#79bd5c', grassAlt: '#69ad4f', leaf: '#2f7a3a', leafAlt: '#4f9440', flower: true, sky: '#bfe4f7' },
  autumn: { id: 'autumn', name: 'Autumn', grass: '#a9c26a', grassAlt: '#98b25c', leaf: '#b9702f', leafAlt: '#d99a3c', flower: false, sky: '#d8e2ee' },
  winter: { id: 'winter', name: 'Winter', grass: '#93b39a', grassAlt: '#84a58c', leaf: '#5f8272', leafAlt: '#7d9c86', flower: false, sky: '#c8d8e0' },
};

export const COLORS = {
  ink: '#33261c',
  inkSoft: '#7b6957',
  inkFaint: '#a29280',
  card: '#fdf6e8',
  cardDeep: '#f3e7d0',
  cardEdge: '#ded0b4',
  gold: '#e0a02b',
  goldDeep: '#a9731b',
  goldPale: '#f8e6bb',
  water: '#5fb8e6',
  waterDeep: '#2f7fae',
  leaf: '#4b8f3f',
  leafDark: '#2f6330',
  red: '#c4543b',
  redDeep: '#8f3b28',
  pink: '#d47ea6',
  white: '#fffdf6',
  dirt: '#c9a474',
  dirtDeep: '#ab8657',
  soil: '#9a6a44',
  tilled: '#8a5c39',
  tilledWet: '#61412a',
  wood: '#b17c48',
  woodDeep: '#7f542f',
  stone: '#c9c3b4',
  stoneDeep: '#9c9587',
  shadow: 'rgba(46, 34, 22, 0.2)',
  night: 'rgba(36, 42, 92, 0.42)',
};

export const FONT = '"Segoe UI", system-ui, -apple-system, "Helvetica Neue", sans-serif';
export const FONT_TITLE = 'Georgia, "Iowan Old Style", "Times New Roman", serif';

/** Short interface words kept in one place so the panels and the notices agree. */
export const TEXT = {
  title: 'Kebun Nusantara',
  subtitle: 'a garden at the edge of the village',
  controls: 'WASD / arrows walk  ·  click a plot to work it  ·  E interact  ·  1-8 tools  ·  P market  ·  Esc pause',
};
