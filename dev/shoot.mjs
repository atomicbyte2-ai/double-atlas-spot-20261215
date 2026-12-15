// dev/shoot.mjs — drives headless Chromium over CDP: real screenshots of the
// staged ?shot= states, plus a scripted full-scene browser playtest.
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const CHROME = '/home/hatch/.cache/ms-playwright/chromium-1148/chrome-linux/chrome';
const PORT = 9341;
const BASE = 'http://127.0.0.1:8917';
const SHOTS = [
  ['1-twin-plates-cover.jpg', 'cover'],
  ['2-loupe-and-hint.jpg', 'loupe'],
  ['3-atlas-board.jpg', 'board'],
  ['4-results-page.jpg', 'results'],
];

const chrome = spawn(CHROME, [
  '--headless=new', '--no-sandbox', '--disable-gpu',
  `--remote-debugging-port=${PORT}`, '--window-size=1280,800',
  '--user-data-dir=/home/hatch/workspace/makefun/spot-20261215-r2/chrome-profile',
  'about:blank',
], { stdio: 'ignore' });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitForDebugger() {
  for (let i = 0; i < 60; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/json/version`);
      if (res.ok) return;
    } catch { /* not up yet */ }
    await sleep(250);
  }
  throw new Error('chromium debugger never came up');
}

let msgId = 0;
const pending = new Map();
const consoleErrors = [];
let ws;
function send(method, params = {}) {
  const id = ++msgId;
  ws.send(JSON.stringify({ id, method, params }));
  return new Promise((resolve, reject) => pending.set(id, { resolve, reject }));
}
async function evaluate(expression) {
  const res = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (res.exceptionDetails) throw new Error(`evaluate failed: ${JSON.stringify(res.exceptionDetails).slice(0, 400)}`);
  return res.result.value;
}
async function navigate(url) {
  await send('Page.navigate', { url });
  await sleep(700);
}

async function main() {
  await waitForDebugger();
  const target = await (await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: 'PUT' })).json();
  ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve) => ws.addEventListener('open', resolve, { once: true }));
  ws.addEventListener('message', (event) => {
    const msg = JSON.parse(event.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(JSON.stringify(msg.error)));
      else resolve(msg.result);
    }
    if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
      consoleErrors.push(msg.params.args.map((a) => a.value || a.description).join(' '));
    }
    if (msg.method === 'Runtime.exceptionThrown') {
      consoleErrors.push(msg.params.exceptionDetails.text || 'exception');
    }
  });
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });

  // ---- scripted full-scene playtest in the real browser ----
  await navigate(`${BASE}/?seed=20261215`);
  const playtest = await evaluate(`(async () => {
    const log = [];
    const canvas = document.getElementById('game');
    const rect = canvas.getBoundingClientRect();
    const click = (cx, cy) => {
      const opts = { clientX: rect.left + cx * rect.width / 1280, clientY: rect.top + cy * rect.height / 800, bubbles: true };
      canvas.dispatchEvent(new MouseEvent('mousedown', opts));
      canvas.dispatchEvent(new MouseEvent('mouseup', opts));
    };
    const key = (k, type = 'keydown') => window.dispatchEvent(new KeyboardEvent(type, { key: k, bubbles: true }));
    const g = window.__atlas;
    log.push('screen=' + g.screen);
    click(200, 260); // board card 1
    log.push('after board click screen=' + g.screen + ' scene=' + g.scene.name + ' diffs=' + g.differences.length);
    const d0 = g.differences[0];
    click(18 + 13 + d0.x, 96 + 13 + d0.y); // mark on LEFT plate
    log.push('left-plate mark found=' + g.differences.filter(d => d.found).length + ' score=' + g.score);
    const d1 = g.differences.find(d => !d.found);
    click(656 + 13 + d1.x, 96 + 13 + d1.y); // mark on RIGHT plate
    log.push('right-plate mark found=' + g.differences.filter(d => d.found).length + ' combo=x' + g.combo);
    // wrong click far from every unfound difference
    let wx = 60, wy = 60, best = -1;
    for (let x = 40; x < 560; x += 40) for (let y = 40; y < 450; y += 40) {
      const m = Math.min(...g.differences.filter(d => !d.found).map(d => Math.hypot(d.x - x, d.y - y)));
      if (m > best) { best = m; wx = x; wy = y; }
    }
    const before = g.secondsLeft;
    click(18 + 13 + wx, 96 + 13 + wy);
    log.push('wrong click mistakes=' + g.mistakes + ' notches=' + g.notchesLost + ' timeCut=' + Math.round(before - g.secondsLeft));
    key('l'); log.push('loupe on=' + g.loupeOn);
    key('l', 'keyup'); log.push('loupe off=' + !g.loupeOn);
    const seals = g.seals;
    key('h');
    log.push('hint seals ' + seals + '->' + g.seals + ' targetUnfound=' + (g.hintTarget && !g.hintTarget.found));
    key('p'); log.push('paused=' + g.paused);
    key('p'); log.push('resumed=' + !g.paused);
    key('ArrowRight'); key('ArrowDown');
    log.push('reticle moved ok');
    // clear the scene through real clicks
    for (const d of g.differences.filter(d => !d.found)) {
      click(656 + 13 + d.x, 96 + 13 + d.y);
      await new Promise(r => setTimeout(r, 30));
    }
    log.push('cleared finished=' + g.finished + ' won=' + g.won + ' banner=' + g.banner + ' grade=' + g.lastRecord.grade);
    key('Enter');
    log.push('next plate scene=' + g.scene.name + ' screen=' + g.screen);
    key('b'); log.push('board screen=' + g.screen + ' unlocked=' + g.unlocked);
    return log.join('\\n');
  })()`);
  console.log('BROWSER PLAYTEST:\n' + playtest);

  // ---- screenshots ----
  for (const [file, shot] of SHOTS) {
    await navigate(`${BASE}/?shot=${shot}&seed=20261215`);
    for (let i = 0; i < 40; i++) {
      if (await evaluate('window.__shotReady === true')) break;
      await sleep(150);
    }
    await sleep(250);
    const state = await evaluate(`(() => {
      const g = window.__atlas;
      return g.screen + ' found=' + g.differences.filter(d => d.found).length + '/' + g.differences.length +
        ' remain=' + g.differences.filter(d => !d.found).length + ' combo=x' + g.combo +
        ' score=' + g.score + ' seals=' + g.seals + ' time=' + Math.round(g.secondsLeft) +
        ' loupe=' + g.loupeOn + ' charge=' + Math.round(g.loupeCharge);
    })()`);
    const shotRes = await send('Page.captureScreenshot', { format: 'jpeg', quality: 82 });
    const bytes = Buffer.from(shotRes.data, 'base64');
    writeFileSync(new URL(`../screenshots/${file}`, import.meta.url), bytes);
    console.log(`shot ${file}: ${bytes.length} bytes · ${state}`);
  }
  console.log('console errors: ' + (consoleErrors.length ? consoleErrors.join(' | ') : 'none'));
  ws.close();
  chrome.kill('SIGTERM');
}
main().catch((err) => { console.error(err); chrome.kill('SIGTERM'); process.exit(1); });
