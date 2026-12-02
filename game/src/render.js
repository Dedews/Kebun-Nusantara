// The camera and the picture. Everything on the map is drawn into one sorted list by the y of its
// feet, so the farmer passes behind the barn and in front of the fence; the weather, the dusk and the
// interface are laid over the top in that order.

import { COLORS, VIEW, WORLD } from './config.js';
import {
  BENCHES, BUILDINGS, CAVE, DECOR, FOUNTAIN, MARKET_STALL, PLOTS, TREES, WELL, isLocked,
} from './map.js';
import { seasonOf, dayInSeason } from './crops.js';
import { drawBuilding } from './art/buildings.js';
import { drawAnimal, drawChief, drawFarmer } from './art/cast.js';
import {
  drawBench, drawBunting, drawCave, drawDecor, drawFieldFence, drawFountain, drawGround,
  drawLanterns, drawMarketStall, drawPaths, drawPlot, drawRiver, drawBridge, drawTree, drawWell,
} from './art/world.js';
import { drawHud } from './hud.js';
import { drawPanels } from './panels.js';
import { drawTooltip } from './tooltip.js';
import { roundRect } from './ui.js';

export function cameraFor(player) {
  const x = Math.max(0, Math.min(WORLD.w - VIEW.w, player.x - VIEW.w / 2));
  const y = Math.max(0, Math.min(WORLD.h - VIEW.h, player.y - VIEW.h / 2));
  return { x, y };
}

export function screenToWorld(screen, cam) {
  return { x: screen.x + cam.x, y: screen.y + cam.y };
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / VIEW.w, height / VIEW.h);
    view.x = (width - VIEW.w * view.scale) / 2;
    view.y = (height - VIEW.h * view.scale) / 2;
  }

  function drawWorld(state, player, effects, time, cam, hoverPlot) {
    const seasonId = seasonOf(state.day);
    const festival = seasonId === 'autumn' && dayInSeason(state.day) === 7;

    drawGround(ctx, cam, seasonId);
    drawPaths(ctx);
    drawRiver(ctx, cam, time);
    drawFieldFence(ctx);
    for (const plot of PLOTS) {
      drawPlot(ctx, plot, state.plots[plot.index], seasonId, time, isLocked(plot, state));
      if (hoverPlot !== null && hoverPlot === plot.index) {
        roundRect(ctx, plot.x - 2, plot.y - 2, plot.w + 4, plot.h + 4, 9);
        ctx.strokeStyle = 'rgba(255,255,255,0.9)';
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }
    }
    for (const decor of DECOR) drawDecor(ctx, decor);

    const items = [];
    for (const tree of TREES) {
      const [x, y, size] = tree;
      items.push({ y: y + 2, draw: () => drawTree(ctx, x, y, size, seasonId, time) });
    }
    for (const building of BUILDINGS) {
      items.push({ y: building.y + building.h, draw: () => drawBuilding(ctx, building, time, seasonId) });
    }
    for (const bench of BENCHES) items.push({ y: bench.y, draw: () => drawBench(ctx, bench) });
    items.push({ y: WELL.y + 6, draw: () => drawWell(ctx, time) });
    items.push({ y: FOUNTAIN.y + 6, draw: () => drawFountain(ctx, time) });
    items.push({ y: CAVE.y + CAVE.h, draw: () => drawCave(ctx) });
    items.push({ y: MARKET_STALL.y + MARKET_STALL.h, draw: () => drawMarketStall(ctx, time) });
    for (const animal of state.animals) {
      items.push({ y: animal.y, draw: () => drawAnimal(ctx, animal, time) });
    }
    if (festival || state.festival) {
      items.push({ y: 470, draw: () => drawChief(ctx, 1010, 470, time) });
    }
    items.push({
      y: player.y,
      draw: () => drawFarmer(ctx, player, time, state.tool, state.water / (state.upgrades.can > 0 ? 15 : 10)),
    });

    items.sort((a, b) => a.y - b.y);
    for (const item of items) item.draw();

    if (festival || state.festivalOpen) {
      drawBunting(ctx, time);
      drawLanterns(ctx, time);
    }

    // Weather in screen space, drawn over the map.
    for (const drop of effects.weather) {
      ctx.globalAlpha = 0.55;
      ctx.strokeStyle = '#dceaf6';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(drop.x, drop.y);
      ctx.lineTo(drop.x - 3, drop.y + drop.length);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  function drawEffects(effects) {
    for (const item of effects.items) {
      const alpha = Math.max(0, Math.min(1, item.life / item.max));
      ctx.globalAlpha = alpha;
      if (item.kind === 'drop') {
        ctx.beginPath();
        ctx.ellipse(item.x, item.y, item.size * 0.7, item.size, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#9ad8f0';
        ctx.fill();
      } else if (item.kind === 'heart') {
        ctx.fillStyle = '#e0607a';
        ctx.beginPath();
        ctx.moveTo(item.x, item.y + 5);
        ctx.bezierCurveTo(item.x - 10, item.y - 2, item.x - 6, item.y - 10, item.x, item.y - 4);
        ctx.bezierCurveTo(item.x + 6, item.y - 10, item.x + 10, item.y - 2, item.x, item.y + 5);
        ctx.fill();
      } else if (item.kind === 'text') {
        ctx.font = `600 ${item.size}px "Segoe UI", sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillStyle = item.color;
        ctx.fillText(item.text, item.x, item.y);
      } else {
        ctx.beginPath();
        ctx.arc(item.x, item.y, item.size, 0, Math.PI * 2);
        ctx.fillStyle = item.color ?? '#d8b98a';
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }

  function drawLight(state) {
    const hour = state.minute / 60;
    if (hour <= 17.4) return;
    const t = Math.min(1, (hour - 17.4) / 2.6);
    ctx.fillStyle = `rgba(44, 44, 96, ${0.07 + t * 0.7})`;
    ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    // Warm lantern light pools once the lamps are lit.
    if (t > 0.25) {
      ctx.save();
      ctx.globalAlpha = (t - 0.25) * 0.5;
      for (let i = 0; i < 6; i += 1) {
        const x = 700 + i * 66;
        const y = 240 + Math.sin(i * 1.4) * 18;
        const glow = ctx.createRadialGradient(x, y, 2, x, y, 90);
        glow.addColorStop(0, 'rgba(255, 208, 128, 0.9)');
        glow.addColorStop(1, 'rgba(255, 208, 128, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(x, y, 90, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function draw(state, player, effects, time, cam, hoverPlot) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = COLORS.page;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);

    const sky = ctx.createLinearGradient(0, 0, 0, VIEW.h);
    const season = { spring: '#cfe8f7', summer: '#bfe4f7', autumn: '#d8e2ee', winter: '#c8d8e0' }[seasonOf(state.day)];
    sky.addColorStop(0, season);
    sky.addColorStop(1, '#e8f2e2');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, VIEW.w, VIEW.h);

    ctx.save();
    ctx.translate(-Math.round(cam.x), -Math.round(cam.y));
    drawWorld(state, player, effects, time, cam, hoverPlot);
    drawEffects(effects);
    ctx.restore();

    drawLight(state);
    drawHud(ctx, state, player);
    drawTooltip(ctx, state, player);
    drawPanels(ctx, state);
  }

  /** The pointer's view position in the 1280x720 frame. */
  function toView(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) * (canvas.width / rect.width) - view.x) / view.scale,
      y: ((clientY - rect.top) * (canvas.height / rect.height) - view.y) / view.scale,
    };
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw, resize, toView, ctx };
}
