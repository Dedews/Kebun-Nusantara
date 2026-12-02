// Dev only: drives headless Chrome over the DevTools protocol to photograph the staged scenes.
// It serves nothing itself (run `node serve.ts` first), waits for window.__shotReady on each scene,
// and writes a 1280x720 image per entry of shots.json into screenshots/. Not part of the entry.

import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { setTimeout as wait } from 'node:timers/promises';

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const PORT = 9333;
const BASE = 'http://127.0.0.1:8080/';
const shots = JSON.parse(readFileSync(new URL('../shots.json', import.meta.url), 'utf8'));

const profile = `${process.env.TEMP ?? '/tmp'}/kebun-shot-profile`;
const chrome = spawn(CHROME, [
  '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
  '--hide-scrollbars', '--force-device-scale-factor=1',
  `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, 'about:blank',
], { stdio: 'ignore' });

let target;
for (let attempt = 0; attempt < 50; attempt += 1) {
  try {
    const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
    target = list.find((entry) => entry.type === 'page');
    if (target) break;
  } catch {
    // Chrome is still starting.
  }
  await wait(200);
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
  if (message.method === 'Log.entryAdded' && message.params.entry.level === 'error') problems.push(message.params.entry.text);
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

await send('Runtime.enable');
await send('Log.enable');
await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
mkdirSync(new URL('../screenshots/', import.meta.url), { recursive: true });

for (const shot of shots) {
  const fresh = `${shot.query}${shot.query.includes('?') ? '&' : '?'}cb=${Date.now()}`;
  await send('Page.navigate', { url: BASE + fresh });
  let ready = false;
  let lastError = null;
  for (let attempt = 0; attempt < 90 && !ready; attempt += 1) {
    await wait(100);
    try {
      const result = await send('Runtime.evaluate', { expression: 'window.__shotReady === true', returnByValue: true });
      ready = result.result.value === true;
    } catch (error) {
      lastError = error;
    }
  }
  if (!ready) throw new Error(`scene ${shot.name} never became ready ${lastError ?? ''}`);
  await wait(300);
  const jpeg = shot.name.endsWith('.jpg');
  const capture = await send('Page.captureScreenshot', {
    format: jpeg ? 'jpeg' : 'png',
    ...(jpeg ? { quality: 92 } : {}),
    clip: { x: 0, y: 0, width: 1280, height: 720, scale: 1 },
  });
  writeFileSync(new URL(`../screenshots/${shot.name}`, import.meta.url), Buffer.from(capture.data, 'base64'));
  console.log(`wrote screenshots/${shot.name}`);
}

if (problems.length > 0) console.log('page problems:\n' + problems.slice(0, 8).join('\n'));
socket.close();
chrome.kill();
