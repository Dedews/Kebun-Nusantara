// Dev only: boots the real page in headless Chrome and presses the buttons a player would press, so
// a crash in any panel or click path shows up as a console error instead of a blank screen.
// Usage: node tools/smoke.mjs (needs `node serve.ts` running on 8080)

import { spawn } from 'node:child_process';
import { setTimeout as wait } from 'node:timers/promises';

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const PORT = 9334;
const BASE = 'http://127.0.0.1:8080/';
const profile = `${process.env.TEMP ?? '/tmp'}/kebun-smoke-profile`;
const chrome = spawn(CHROME, [
  '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
  '--hide-scrollbars', '--force-device-scale-factor=1',
  `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, 'about:blank',
], { stdio: 'ignore' });

let target;
for (let attempt = 0; attempt < 50 && !target; attempt += 1) {
  try {
    const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
    target = list.find((entry) => entry.type === 'page');
  } catch {
    // still starting
  }
  if (!target) await wait(200);
}
if (!target) {
  chrome.kill();
  throw new Error('Chrome did not expose a debugging target');
}

const socket = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve, reject) => {
  socket.addEventListener('open', resolve, { once: true });
  socket.addEventListener('error', reject, { once: true });
});

let nextId = 0;
const pending = new Map();
const problems = [];
socket.addEventListener('message', (event) => {
  const message = JSON.parse(event.data);
  if (message.id && pending.has(message.id)) {
    const { resolve, reject } = pending.get(message.id);
    pending.delete(message.id);
    if (message.error) reject(new Error(JSON.stringify(message.error)));
    else resolve(message.result);
    return;
  }
  if (message.method === 'Runtime.exceptionThrown') problems.push(message.params.exceptionDetails.exception?.description ?? message.params.exceptionDetails.text);
  if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') problems.push(message.params.args.map((arg) => arg.value ?? arg.description ?? '').join(' '));
});

function send(method, params) {
  nextId += 1;
  const id = nextId;
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject });
    socket.send(JSON.stringify({ id, method, params }));
  });
}

async function key(code, keyName, keyCode) {
  await send('Input.dispatchKeyEvent', { type: 'keyDown', windowsVirtualKeyCode: keyCode, code, key: keyName });
  await send('Input.dispatchKeyEvent', { type: 'keyUp', windowsVirtualKeyCode: keyCode, code, key: keyName });
  await wait(120);
}

async function click(x, y) {
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, button: 'none', clickCount: 0 });
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
  await wait(160);
}

await send('Runtime.enable');
await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: BASE });
await wait(1500);

const start = await send('Runtime.evaluate', { expression: 'document.querySelector("canvas") !== null', returnByValue: true });
if (start.result.value !== true) problems.push('the canvas never appeared');

// The real pointer must stay visible over the canvas and the page around it.
const cursor = await send('Runtime.evaluate', {
  expression: '(() => [getComputedStyle(document.querySelector("canvas")).cursor, getComputedStyle(document.body).cursor])()',
  returnByValue: true,
});
for (const value of cursor.result.value) {
  if (value === 'none' || value === '') problems.push(`the page hides the mouse cursor (cursor: ${value})`);
}

// Start the year, then walk, swap tools and open every panel.
await click(640, 493);
await key('KeyW', 'w', 87);
await click(640, 420);
for (const slot of ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7', 'Digit8']) {
  const code = Number(slot.slice(-1));
  await key(slot, String(code), 48 + code);
}
for (const [code, keyName, keyCode] of [['KeyI', 'i', 73], ['KeyP', 'p', 80], ['KeyK', 'k', 75], ['KeyB', 'b', 66], ['KeyJ', 'j', 74], ['KeyH', 'h', 72], ['Escape', 'Escape', 27], ['Escape', 'Escape', 27]]) {
  await key(code, keyName, keyCode);
}
// The awards panel has no letter shortcut any more: it opens from the menu bar only.
await click(1076, 686);
await key('Escape', 'Escape', 27);
await wait(400);

const hudPixel = async () => send('Runtime.evaluate', {
  expression: '(() => { const c = document.querySelector("canvas"); const d = c.getContext("2d").getImageData(30, 40, 1, 1).data; return [d[0], d[1], d[2]]; })()',
  returnByValue: true,
});
const worldPixels = async () => send('Runtime.evaluate', {
  expression: '(() => { const ctx = document.querySelector("canvas").getContext("2d"); return [[620,300],[560,420],[700,520]].flatMap(([x, y]) => Array.from(ctx.getImageData(x, y, 1, 1).data.slice(0, 3))); })()',
  returnByValue: true,
});

// Hold A: the farmer must walk left and no panel may open (a panel dims the static HUD card).
const hudBefore = (await hudPixel()).result.value;
const frameBefore = (await worldPixels()).result.value;
await send('Input.dispatchKeyEvent', { type: 'keyDown', windowsVirtualKeyCode: 65, code: 'KeyA', key: 'a' });
await wait(600);
await send('Input.dispatchKeyEvent', { type: 'keyUp', windowsVirtualKeyCode: 65, code: 'KeyA', key: 'a' });
await wait(150);
const hudAfter = (await hudPixel()).result.value;
const frameAfter = (await worldPixels()).result.value;
const hudShift = Math.abs(hudBefore[0] - hudAfter[0]) + Math.abs(hudBefore[1] - hudAfter[1]) + Math.abs(hudBefore[2] - hudAfter[2]);
if (hudShift > 30) problems.push('holding A dimmed the HUD, so a panel opened on a movement key');
if (frameBefore.every((value, index) => value === frameAfter[index])) problems.push('holding A changed nothing on screen, so the farmer did not walk');

const canvas = await send('Runtime.evaluate', {
  expression: '(() => { const c = document.querySelector("canvas"); return c ? c.toDataURL().length : 0; })()',
  returnByValue: true,
});
if (!(canvas.result.value > 10000)) problems.push('the canvas drew nothing after the clicks');

socket.close();
chrome.kill();

if (problems.length > 0) {
  console.log('problems:\n' + problems.join('\n'));
  process.exit(1);
}
console.log(`ok   booted, clicked a plot, pressed all eight tools and every panel — no console errors (canvas ${canvas.result.value} bytes)`);
