// Small moving things that answer an action: water droplets, dirt puffs, hearts over a petted
// animal, sparkles on ripe crops, coin and crop text floating up, rain and snow. Plain numbers that
// the renderer paints; nothing here draws.

export function createEffects() {
  const items = [];
  const weather = [];

  function push(item) {
    if (items.length > 260) items.shift();
    items.push(item);
  }

  function droplets(x, y) {
    for (let i = 0; i < 8; i += 1) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.2;
      const speed = 70 + Math.random() * 70;
      push({ kind: 'drop', x: x + (Math.random() - 0.5) * 34, y: y + (Math.random() - 0.5) * 12, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed * 0.3, life: 0.5, max: 0.5, size: 2 + Math.random() * 2 });
    }
  }

  function dirt(x, y) {
    for (let i = 0; i < 8; i += 1) {
      push({ kind: 'dot', x: x + (Math.random() - 0.5) * 30, y: y + (Math.random() - 0.5) * 10, vx: (Math.random() - 0.5) * 60, vy: -30 - Math.random() * 40, life: 0.5, max: 0.5, size: 2 + Math.random() * 2, color: '#7b5133' });
    }
  }

  function sparkle(x, y, color) {
    for (let i = 0; i < 9; i += 1) {
      const angle = (i / 9) * Math.PI * 2;
      push({ kind: 'dot', x, y, vx: Math.cos(angle) * (40 + i * 4), vy: Math.sin(angle) * (28 + i * 3), life: 0.6, max: 0.6, size: 2.4, color: color ?? '#f2d06a' });
    }
  }

  function heart(x, y) {
    push({ kind: 'heart', x, y: y - 26, vx: 0, vy: -22, life: 1.1, max: 1.1, size: 9 });
  }

  function floatText(x, y, text, color, size) {
    push({ kind: 'text', x, y, vx: 0, vy: -26, life: 1.4, max: 1.4, text, color: color ?? '#e0a02b', size: size ?? 15 });
  }

  function step(dt) {
    for (let i = items.length - 1; i >= 0; i -= 1) {
      const item = items[i];
      item.life -= dt;
      if (item.life <= 0) {
        items.splice(i, 1);
        continue;
      }
      item.vy += (item.kind === 'drop' ? 400 : 10) * dt;
      item.x += item.vx * dt;
      item.y += item.vy * dt;
    }
    for (let i = weather.length - 1; i >= 0; i -= 1) {
      const drop = weather[i];
      drop.y += drop.speed * dt;
      drop.x += drop.drift * dt;
      if (drop.y > 740) {
        if (drop.keep) {
          drop.y = -20;
          drop.x = Math.random() * 1320;
        } else {
          weather.splice(i, 1);
        }
      }
    }
  }

  /** Rain or snow over the view, seeded once so the scene does not flicker. */
  function setWeather(kind) {
    weather.length = 0;
    if (kind === 'rain' || kind === 'storm') {
      for (let i = 0; i < 130; i += 1) {
        weather.push({ x: Math.random() * 1320 - 20, y: Math.random() * 740, speed: 520 + Math.random() * 180, drift: -50, length: 14, keep: true });
      }
    } else if (kind === 'snow') {
      for (let i = 0; i < 90; i += 1) {
        weather.push({ x: Math.random() * 1320 - 20, y: Math.random() * 740, speed: 40 + Math.random() * 30, drift: 10, length: 3, keep: true });
      }
    }
  }

  function clear() {
    items.length = 0;
  }

  return { items, weather, droplets, dirt, sparkle, heart, floatText, step, setWeather, clear };
}
