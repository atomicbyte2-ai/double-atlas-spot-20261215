// main.js — boots THE DOUBLE ATLAS, runs the frame loop, draws every screen.
import { createGame, startScene, markAt, useHintSeal, tickGame, foundCount, remainCount, expeditionTotals } from './gameState.js';
import { drawPlateBackground, drawPlateObjects } from './plateRenderer.js';
import { LAYOUT, paperBackground, brassPanel, drawTopBar, drawBottomBar, drawBanner } from './hudPlates.js';
import { drawAtlasBoard, boardCardRect } from './atlasBoard.js';
import { drawResultsPage } from './resultsPage.js';
import { drawFoundMarker, drawHintPulse, drawInkBlot, drawInkParticles, drawScoreFloat } from './markerAndInk.js';
import { drawBrassLoupe } from './loupeLens.js';
import { hintPulseRadius } from './hintSeals.js';
import { isCandleLow } from './candleTimer.js';
import { attachInput, panelPointAt, panelOrigin, moveReticle } from './input.js';
import { playFindChime, playWrongThud, playHintShimmer, playClearFanfare, playLoupeClick } from './audio.js';
import { seedFromUrl } from './rng.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const game = createGame(seedFromUrl(location.search));
const ui = {
  mouseX: 640, mouseY: 360,
  reticle: { x: LAYOUT.leftPanel.x + 300, y: LAYOUT.leftPanel.y + 250 },
  reticleOn: false,
  loupeFocus: { x: 290, y: 235 },
};

// Offscreen plate renders, redrawn each frame so the loupe can crop them.
const plateCanvases = { left: document.createElement('canvas'), right: document.createElement('canvas') };
for (const c of Object.values(plateCanvases)) { c.width = LAYOUT.inner.w; c.height = LAYOUT.inner.h; }

function renderPlate(side) {
  const c = plateCanvases[side];
  const pctx = c.getContext('2d');
  drawPlateBackground(pctx, game.scene, game.baseSeed + game.sceneIndex * 1013);
  drawPlateObjects(pctx, game.scene, side === 'left' ? game.left : game.right);
  // found markers ring BOTH plates
  for (const d of game.differences) {
    if (d.found) drawFoundMarker(pctx, d.x, d.y, Math.sin(performance.now() / 300) * 0.4);
  }
  if (game.hintTarget) drawHintPulse(pctx, game.hintTarget.x, game.hintTarget.y, hintPulseRadius(game.hintAge));
  for (const b of game.blots) {
    if (b.side === 'both' || b.side === side) drawInkBlot(pctx, b.x, b.y, b.age);
  }
  return c;
}

function drawPlayScreen() {
  paperBackground(ctx);
  drawTopBar(ctx, game, remainCount(game), foundCount(game));
  const left = renderPlate('left');
  const right = renderPlate('right');
  ctx.drawImage(left, LAYOUT.leftPanel.x + LAYOUT.inner.dx, LAYOUT.leftPanel.y + LAYOUT.inner.dy);
  ctx.drawImage(right, LAYOUT.rightPanel.x + LAYOUT.inner.dx, LAYOUT.rightPanel.y + LAYOUT.inner.dy);
  brassPanel(ctx, LAYOUT.leftPanel, `PLATE I · ${game.scene.name}`);
  brassPanel(ctx, LAYOUT.rightPanel, `PLATE II · ${game.scene.name}`);
  // seam counter between the plates
  ctx.save();
  ctx.fillStyle = '#b54434';
  ctx.beginPath(); ctx.arc(640, 344, 30, 0, 7); ctx.fill();
  ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#fff6d8'; ctx.textAlign = 'center';
  ctx.font = '900 30px Georgia, serif';
  ctx.fillText(`${remainCount(game)}`, 640, 346);
  ctx.font = '700 11px Georgia, serif';
  ctx.fillText('LEFT', 640, 362);
  ctx.restore();
  drawInkParticles(ctx, game.particles, LAYOUT.leftPanel.x + LAYOUT.inner.dx, LAYOUT.leftPanel.y + LAYOUT.inner.dy);
  drawInkParticles(ctx, game.particles, LAYOUT.rightPanel.x + LAYOUT.inner.dx, LAYOUT.rightPanel.y + LAYOUT.inner.dy);
  for (const f of game.floats) {
    const fx = Math.max(170, Math.min(1110, LAYOUT.rightPanel.x + LAYOUT.inner.dx + f.x));
    const fy = Math.max(140, LAYOUT.rightPanel.y + LAYOUT.inner.dy + f.y);
    drawScoreFloat(ctx, f, fx, fy);
  }
  drawBottomBar(ctx, game);
  if (ui.reticleOn && !game.finished) {
    ctx.save();
    ctx.strokeStyle = '#b54434'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(ui.reticle.x, ui.reticle.y, 20, 0, 7); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(ui.reticle.x - 28, ui.reticle.y); ctx.lineTo(ui.reticle.x - 10, ui.reticle.y);
    ctx.moveTo(ui.reticle.x + 10, ui.reticle.y); ctx.lineTo(ui.reticle.x + 28, ui.reticle.y);
    ctx.moveTo(ui.reticle.x, ui.reticle.y - 28); ctx.lineTo(ui.reticle.x, ui.reticle.y - 10);
    ctx.moveTo(ui.reticle.x, ui.reticle.y + 10); ctx.lineTo(ui.reticle.x, ui.reticle.y + 28);
    ctx.stroke();
    ctx.restore();
  }
  if (game.loupeOn && !game.finished) {
    const focusPoint = panelPointAt(ui.mouseX, ui.mouseY);
    const focus = focusPoint ? { x: focusPoint.x, y: focusPoint.y } : ui.loupeFocus;
    ui.loupeFocus = focus;
    const cx = Math.max(300, Math.min(980, ui.mouseX));
    const cy = Math.max(278, Math.min(428, ui.mouseY));
    drawBrassLoupe(ctx, left, right, cx, cy, focus, game.loupeCharge);
  }
  if (isCandleLow(game.secondsLeft) && !game.finished) {
    ctx.save();
    const pulse = 0.35 + Math.sin(performance.now() / 160) * 0.2;
    ctx.strokeStyle = `rgba(226,112,58,${pulse})`; ctx.lineWidth = 14;
    ctx.strokeRect(7, 7, LAYOUT.width - 14, LAYOUT.height - 14);
    ctx.restore();
  }
  if (game.paused) drawBanner(ctx, 'PAUSED', 'P or Esc to resume · the candle waits');
  if (game.finished && game.banner) {
    const next = game.won && game.sceneIndex < 5
      ? 'Enter: next plate · B: atlas board · R: replay'
      : 'Enter: expedition ledger · B: atlas board · R: replay';
    drawBanner(ctx, game.banner, `${foundCount(game)}/${game.differences.length} found · score ${game.score} · ${next}`);
  }
}

function draw() {
  if (game.screen === 'board') { paperBackground(ctx); drawAtlasBoard(ctx, game); }
  else if (game.screen === 'results') { paperBackground(ctx); drawResultsPage(ctx, game, expeditionTotals(game)); }
  else drawPlayScreen();
  status.textContent = game.screen === 'play'
    ? `${game.scene.name}: ${remainCount(game)} differences remain, found ${foundCount(game)} of ${game.differences.length}.`
    : 'The Double Atlas board.';
}

function tryMark(canvasX, canvasY) {
  const point = panelPointAt(canvasX, canvasY);
  if (!point || game.screen !== 'play') return;
  const result = markAt(game, point.x, point.y, point.side);
  if (result === 'found') {
    playFindChime(game.combo, game.muted);
    if (game.finished) playClearFanfare(game.muted);
  } else if (result === 'wrong') playWrongThud(game.muted);
}

function advanceAfterFinish() {
  if (game.won && game.sceneIndex < 5) startScene(game, game.sceneIndex + 1);
  else game.screen = 'results';
}

attachInput(canvas, {
  onMove(x, y) { ui.mouseX = x; ui.mouseY = y; },
  onLoupeHold(on) {
    if (game.screen !== 'play' || game.finished) return;
    if (on && game.loupeCharge > 0) { game.loupeOn = true; playLoupeClick(game.muted); }
    else game.loupeOn = false;
  },
  onCanvasClick(x, y) {
    ui.reticleOn = false;
    if (game.screen === 'board') {
      for (let i = 0; i < 6; i++) {
        const r = boardCardRect(i);
        if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h && i < game.unlocked) {
          startScene(game, i);
          return;
        }
      }
      return;
    }
    if (game.screen === 'play' && game.finished) { advanceAfterFinish(); return; }
    tryMark(x, y);
  },
  onKey(key, down, repeat) {
    const k = key.toLowerCase();
    if (k === 'l') {
      if (game.screen === 'play' && !game.finished) {
        game.loupeOn = down && game.loupeCharge > 0;
        if (down) playLoupeClick(game.muted);
      }
      return;
    }
    if (!down) return;
    if (k >= '1' && k <= '6' && game.screen !== 'play') {
      const i = Number(k) - 1;
      if (i < game.unlocked) startScene(game, i);
      return;
    }
    if (k === 'm') { game.muted = !game.muted; return; }
    if (k === 'b' && game.screen === 'play') { game.screen = 'board'; return; }
    if (k === 'b' && game.screen === 'results') { game.screen = 'board'; return; }
    if (game.screen !== 'play') return;
    if (k === 'p' || k === 'escape') { game.paused = !game.paused; return; }
    if (k === 'r') { startScene(game, game.sceneIndex); return; }
    if (k === 'h') { if (useHintSeal(game)) playHintShimmer(game.muted); return; }
    if (k === 'enter') {
      if (game.finished) advanceAfterFinish();
      else if (ui.reticleOn) tryMark(ui.reticle.x, ui.reticle.y);
      return;
    }
    const step = repeat ? 22 : 14;
    if (k === 'arrowleft') { ui.reticleOn = true; moveReticle(ui.reticle, -step, 0); }
    if (k === 'arrowright') { ui.reticleOn = true; moveReticle(ui.reticle, step, 0); }
    if (k === 'arrowup') { ui.reticleOn = true; moveReticle(ui.reticle, 0, -step); }
    if (k === 'arrowdown') { ui.reticleOn = true; moveReticle(ui.reticle, 0, step); }
  },
});

// Staged screenshot states (?shot=cover|loupe|board|results&seed=N)
const shotName = new URLSearchParams(location.search).get('shot');
if (shotName) {
  const staged = stageShot(shotName, game, { startScene, markAt, useHintSeal });
  if (staged.focus) {
    ui.loupeFocus = staged.focus;
    const origin = panelOrigin('right');
    ui.mouseX = origin.x + staged.focus.x;
    ui.mouseY = origin.y + staged.focus.y;
  }
}

window.__atlas = game;
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  tickGame(game, dt);
  draw();
  if (shotName) window.__shotReady = true;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
