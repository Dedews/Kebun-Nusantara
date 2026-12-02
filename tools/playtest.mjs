// Dev only: clicks through a short real session in headless Chrome and prints the session state after
// each step, so a mis-hit coordinate or a stray action shows up. Not part of the entry.

import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { setTimeout as wait } from 'node:timers/promises';

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const PORT = 9334;
const profile = `${process.env.TEMP ?? '/tmp'}/kebun-play-profile`;

const chrome = spawn(CHROME, [
  '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
  '--hide-scrollbars', '--force-device-scale-factor=1',
  `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, 'about:blank',
], { stdio: 'ignore' });

let target;
for (let i = 0; i < 50 && !target; i += 1) {
  try {
    const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
    target = list.find((entry) => entry.type === 'page');
  } catch { /* starting */ }
  if (!target) await wait(200);
}
const socket = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve) => socket.addEventListener('open', resolve, { once: true }));

let nextId = 0;
const pending = new Map();
const errors = [];
socket.addEventListener('message', (event) => {
  const message = JSON.parse(event.data);
  if (message.id && pending.has(message.id)) {
    const entry = pending.get(message.id);
    pending.delete(message.id);
    message.error ? entry.reject(new Error(JSON.stringify(message.error))) : entry.resolve(message.result);
    return;
  }
  if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails.exception?.description ?? message.params.exceptionDetails.text);
  if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') errors.push(message.params.args.map((a) => a.value ?? a.description).join(' '));
});

function send(method, params) {
  const id = ++nextId;
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject });
    socket.send(JSON.stringify({ id, method, params }));
  });
}

async function evaluate(expression) {
  const result = await send('Runtime.evaluate', { expression, returnByValue: true });
  return result.result.value;
}

async function state() {
  return evaluate(`(() => { const g = window.__game(); return JSON.stringify({
    screen: g.screen, day: g.garden.state.day, tank: g.garden.state.tank, coins: g.economy.state.coins,
    tool: g.tool, seed: g.selectedSeedId,
    plots: g.garden.plots.map((p) => p.cropId === null ? '-' : p.cropId + ':' + p.growth).join(','),
  }); })()`);
}

async function click(x, y, label) {
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, button: 'none' });
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
  await wait(60);
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
  await wait(140);
  console.log(label.padEnd(26), await state());
}

await send('Runtime.enable');
await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: 'http://127.0.0.1:8080/?debug=1' });
await wait(900);

await click(640, 300, 'start');
await click(120, 246, 'pick bayam');
await click(340, 240, 'plant bed 0');
await click(128, 552, 'tool: water');
await click(340, 240, 'water bed 0');
await click(640, 240, 'water bed 2');
await click(1144, 551, 'end day');

const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality: 85, clip: { x: 0, y: 0, width: 1280, height: 720, scale: 1 } });
writeFileSync(new URL('../playtest.jpg', import.meta.url), Buffer.from(shot.data, 'base64'));
console.log(errors.length === 0 ? 'no page errors' : 'page errors:\n' + errors.join('\n'));
socket.close();
chrome.kill();
