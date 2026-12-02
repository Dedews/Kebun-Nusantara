// The farmer on foot: walking on both axes with a wall test per axis, turning to face the way he
// goes, and the little bob and arm swing that make a walk read as a walk.

import { PLAYER } from './config.js';
import { blocked } from './map.js';

export function createPlayer(x, y) {
  return {
    x,
    y,
    vx: 0,
    vy: 0,
    facing: 'down',
    walking: false,
    step: 0,
    hat: '#e8c96a',
    shirt: '#d9644a',
    overalls: '#4a6fa5',
  };
}

/** `dir` is {x, y} each -1, 0 or 1 from the keyboard. */
export function updatePlayer(player, dir, dt) {
  const length = Math.hypot(dir.x, dir.y) || 1;
  const nx = (dir.x / length) * PLAYER.speed * dt;
  const ny = (dir.y / length) * PLAYER.speed * dt;
  player.walking = dir.x !== 0 || dir.y !== 0;

  if (player.walking) {
    player.step += dt * 9;
    if (Math.abs(dir.x) > Math.abs(dir.y)) player.facing = dir.x > 0 ? 'right' : 'left';
    else player.facing = dir.y > 0 ? 'down' : 'up';
  } else {
    player.step *= 0.9;
  }

  if (nx !== 0 && !blocked(player.x + nx, player.y, PLAYER.radius)) player.x += nx;
  if (ny !== 0 && !blocked(player.x, player.y + ny, PLAYER.radius)) player.y += ny;
}

export function teleport(player, x, y, facing) {
  player.x = x;
  player.y = y;
  if (facing) player.facing = facing;
  player.vx = 0;
  player.vy = 0;
}
