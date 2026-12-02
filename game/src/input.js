// Keyboard and mouse: held keys read as a walk direction, one-shot presses queued so nothing is lost
// between frames, the pointer's view position, and a list of clicks for the loop to take.

const LEFT = new Set(['ArrowLeft', 'KeyA']);
const RIGHT = new Set(['ArrowRight', 'KeyD']);
const UP = new Set(['ArrowUp', 'KeyW']);
const DOWN = new Set(['ArrowDown', 'KeyS']);

export function createInput(canvas) {
  const held = new Set();
  const pressed = [];
  const clicks = [];
  const pointer = { x: 640, y: 360, world: { x: 800, y: 550 } };
  let wheel = 0;

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(event.code)) event.preventDefault();
    held.add(event.code);
    pressed.push(event.code);
  });
  window.addEventListener('keyup', (event) => held.delete(event.code));
  window.addEventListener('blur', () => held.clear());

  canvas.addEventListener('pointermove', (event) => {
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * 1280;
    pointer.y = ((event.clientY - rect.top) / rect.height) * 720;
  });
  canvas.addEventListener('pointerdown', (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 1280;
    const y = ((event.clientY - rect.top) / rect.height) * 720;
    clicks.push({ x, y, button: event.button });
  });
  canvas.addEventListener('wheel', (event) => {
    wheel += Math.sign(event.deltaY);
    event.preventDefault();
  }, { passive: false });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  return {
    dir() {
      return {
        x: (held.has('KeyD') || held.has('ArrowRight') ? 1 : 0) - (held.has('KeyA') || held.has('ArrowLeft') ? 1 : 0),
        y: (held.has('KeyS') || held.has('ArrowDown') ? 1 : 0) - (held.has('KeyW') || held.has('ArrowUp') ? 1 : 0),
      };
    },
    takePressed() {
      const list = pressed.slice();
      pressed.length = 0;
      return list;
    },
    takeClicks() {
      const list = clicks.slice();
      clicks.length = 0;
      return list;
    },
    takeWheel() {
      const value = wheel;
      wheel = 0;
      return value;
    },
    pointer,
  };
}
