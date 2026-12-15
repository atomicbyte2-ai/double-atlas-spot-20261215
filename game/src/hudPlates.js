// hudPlates.js — brass frames, candle bar, counters and the footer strip.
import { formatClock, candleFraction, isCandleLow, MAX_CANDLE_NOTCHES } from './candleTimer.js';
import { kindLegendLine } from './differenceKinds.js';
import { TOTAL_DIFFERENCES } from './sceneCatalog.js';

export const LAYOUT = {
  width: 1280, height: 800,
  leftPanel: { x: 18, y: 96, w: 606, h: 496 },
  rightPanel: { x: 656, y: 96, w: 606, h: 496 },
  inner: { dx: 13, dy: 13, w: 580, h: 470 },
};
export const FOOTER_LINE = `6 PLATES · ${TOTAL_DIFFERENCES} DIFFERENCES · 7 KINDS · LOUPE 2.0x · 3 HINT SEALS · COMBO x4`;

export function paperBackground(ctx) {
  ctx.fillStyle = '#e9dcbc';
  ctx.fillRect(0, 0, LAYOUT.width, LAYOUT.height);
  ctx.strokeStyle = 'rgba(107,74,47,0.16)'; ctx.lineWidth = 1;
  for (let x = 0; x < LAYOUT.width; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, LAYOUT.height); ctx.stroke(); }
  for (let y = 0; y < LAYOUT.height; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(LAYOUT.width, y); ctx.stroke(); }
}
export function brassPanel(ctx, panel, label) {
  ctx.save();
  // inner plate image is drawn first; the frame overlays only its rim
  ctx.strokeStyle = '#8a5a12'; ctx.lineWidth = 13;
  ctx.strokeRect(panel.x + 6.5, panel.y + 6.5, panel.w - 13, panel.h - 13);
  ctx.strokeStyle = '#d99a2b'; ctx.lineWidth = 5;
  ctx.strokeRect(panel.x + 6.5, panel.y + 6.5, panel.w - 13, panel.h - 13);
  // corner rivets
  ctx.fillStyle = '#6b4a2f';
  for (const [cx, cy] of [[panel.x + 7, panel.y + 7], [panel.x + panel.w - 7, panel.y + 7], [panel.x + 7, panel.y + panel.h - 7], [panel.x + panel.w - 7, panel.y + panel.h - 7]]) {
    ctx.beginPath(); ctx.arc(cx, cy, 4, 0, 7); ctx.fill();
  }
  // plate label tab
  ctx.font = '900 20px Georgia, serif';
  const w = ctx.measureText(label).width + 30;
  ctx.fillStyle = '#33302a';
  ctx.fillRect(panel.x + panel.w / 2 - w / 2, panel.y - 14, w, 30);
  ctx.strokeStyle = '#d99a2b'; ctx.lineWidth = 2;
  ctx.strokeRect(panel.x + panel.w / 2 - w / 2, panel.y - 14, w, 30);
  ctx.fillStyle = '#ffe9a8'; ctx.textAlign = 'center';
  ctx.fillText(label, panel.x + panel.w / 2, panel.y + 8);
  ctx.restore();
}

export function drawTopBar(ctx, game, remain, found) {
  const scene = game.scene;
  ctx.save();
  ctx.fillStyle = '#33302a'; ctx.fillRect(0, 0, LAYOUT.width, 88);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffe9a8'; ctx.font = '900 27px Georgia, serif';
  ctx.fillText('THE DOUBLE ATLAS', 20, 34);
  ctx.fillStyle = '#f4ead2'; ctx.font = '700 19px Georgia, serif';
  ctx.fillText(`PLATE ${scene.plate} — ${scene.name}`, 20, 64);
  // candle bar
  const barX = 430, barW = 420;
  ctx.fillStyle = '#57493a'; ctx.fillRect(barX, 18, barW, 22);
  const frac = candleFraction(game.secondsLeft, game.secondsTotal);
  ctx.fillStyle = isCandleLow(game.secondsLeft) ? '#b54434' : frac < 0.35 ? '#e2703a' : '#f2c14e';
  ctx.fillRect(barX, 18, barW * frac, 22);
  ctx.strokeStyle = '#f4ead2'; ctx.lineWidth = 2; ctx.strokeRect(barX, 18, barW, 22);
  // candle notches
  for (let i = 0; i < MAX_CANDLE_NOTCHES; i++) {
    ctx.fillStyle = i < game.notchesLost ? '#b54434' : '#ffe9a8';
    ctx.beginPath(); ctx.arc(barX + 16 + i * 30, 64, 10, 0, 7); ctx.fill();
    ctx.fillStyle = '#33302a'; ctx.font = '900 13px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(i < game.notchesLost ? 'X' : 'I', barX + 16 + i * 30, 69);
  }
  ctx.textAlign = 'left'; ctx.fillStyle = '#f4ead2'; ctx.font = '700 17px Georgia, serif';
  ctx.fillText(isCandleLow(game.secondsLeft) ? 'CANDLE LOW!' : 'CANDLE', barX + 112, 70);
  // big clock + remain
  ctx.textAlign = 'center';
  ctx.fillStyle = isCandleLow(game.secondsLeft) ? '#ff9a86' : '#ffe9a8';
  ctx.font = '900 52px Georgia, serif';
  ctx.fillText(formatClock(game.secondsLeft), 948, 62);
  ctx.fillStyle = '#b54434'; ctx.fillRect(1036, 10, 226, 68);
  ctx.fillStyle = '#fff6d8'; ctx.font = '900 44px Georgia, serif';
  ctx.fillText(`${remain} REMAIN`, 1149, 58);
  ctx.font = '900 17px Georgia, serif'; ctx.fillStyle = '#f2c14e'; ctx.textAlign = 'left';
  ctx.fillText(`FOUND ${found}/${game.differences.length}`, 20, 84);
  ctx.restore();
}

export function drawBottomBar(ctx, game) {
  ctx.save();
  ctx.fillStyle = '#33302a'; ctx.fillRect(0, 604, LAYOUT.width, 196);
  // score / combo / seals / loupe blocks
  const blocks = [
    ['SCORE', `${game.score}`, '#ffe9a8'],
    ['COMBO', `x${game.combo}`, game.combo > 1 ? '#f2c14e' : '#f4ead2'],
    ['HINT SEALS', `${game.seals}/3  [H] -75`, '#a8d3e6'],
    ['LOUPE 2.0x', game.loupeOn ? `CHARGE ${Math.ceil(game.loupeCharge)}s` : `HOLD / L · ${Math.ceil(game.loupeCharge)}s`, '#a8d3e6'],
    ['MISTAKES', `${game.mistakes}  (-10s)`, '#ff9a86'],
  ];
  blocks.forEach(([label, value, color], i) => {
    const x = 22 + i * 252;
    ctx.strokeStyle = '#57493a'; ctx.lineWidth = 2; ctx.strokeRect(x, 618, 236, 76);
    ctx.fillStyle = '#cbbd97'; ctx.font = '700 16px Georgia, serif'; ctx.textAlign = 'left';
    ctx.fillText(label, x + 14, 642);
    ctx.fillStyle = color; ctx.font = '900 32px Georgia, serif';
    ctx.fillText(value, x + 14, 680);
  });
  // loupe charge bar
  ctx.fillStyle = '#57493a'; ctx.fillRect(22 + 3 * 252 + 14, 686, 208, 6);
  ctx.fillStyle = '#2e6f8e'; ctx.fillRect(22 + 3 * 252 + 14, 686, 208 * (game.loupeCharge / 12), 6);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f4ead2'; ctx.font = '700 19px Georgia, serif';
  ctx.fillText(`7 KINDS:  ${kindLegendLine()}`, 640, 728);
  ctx.fillStyle = '#cbbd97'; ctx.font = '600 16px Georgia, serif';
  ctx.fillText('CLICK either plate to mark · HOLD mouse or L for loupe · H hint seal · P pause · R restart · arrows + Enter mark · M mute', 640, 754);
  ctx.fillStyle = '#ffe9a8'; ctx.font = '900 19px Georgia, serif';
  ctx.fillText(FOOTER_LINE, 640, 784);
  ctx.restore();
}

export function drawBanner(ctx, text, sub) {
  ctx.save();
  ctx.fillStyle = 'rgba(51,48,42,0.88)';
  ctx.fillRect(240, 300, 800, sub ? 132 : 96);
  ctx.strokeStyle = '#d99a2b'; ctx.lineWidth = 4; ctx.strokeRect(240, 300, 800, sub ? 132 : 96);
  ctx.textAlign = 'center'; ctx.fillStyle = '#ffe9a8';
  ctx.font = '900 44px Georgia, serif';
  ctx.fillText(text, 640, 362);
  if (sub) { ctx.fillStyle = '#f4ead2'; ctx.font = '700 22px Georgia, serif'; ctx.fillText(sub, 640, 402); }
  ctx.restore();
}
