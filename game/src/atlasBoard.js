// atlasBoard.js — the atlas index: all six plates, counts, times, grades.
import { SCENES } from './sceneCatalog.js';
import { formatClock } from './candleTimer.js';
import { FOOTER_LINE } from './hudPlates.js';

export function boardCardRect(index) {
  const col = index % 3, row = Math.floor(index / 3);
  return { x: 36 + col * 416, y: 150 + row * 262, w: 392, h: 238 };
}

export function drawAtlasBoard(ctx, game) {
  ctx.save();
  ctx.fillStyle = '#33302a'; ctx.fillRect(0, 0, 1280, 132);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9a8'; ctx.font = '900 52px Georgia, serif';
  ctx.fillText('THE DOUBLE ATLAS', 640, 58);
  ctx.fillStyle = '#f4ead2'; ctx.font = '700 22px Georgia, serif';
  ctx.fillText('Every plate was printed twice. The second printing quietly changed. Find every change before the candle dies.', 640, 96);
  ctx.fillStyle = '#f2c14e'; ctx.font = '900 20px Georgia, serif';
  ctx.fillText(`TOTAL SCORE ${game.totalScore}   ·   BEST COMBO x${game.bestCombo}   ·   CLICK A PLATE OR PRESS 1-6`, 640, 124);

  SCENES.forEach((scene, i) => {
    const r = boardCardRect(i);
    const record = game.records[i];
    const locked = i >= game.unlocked;
    ctx.fillStyle = locked ? '#b8ab8c' : '#f4ead2';
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.strokeStyle = '#8a5a12'; ctx.lineWidth = 5; ctx.strokeRect(r.x, r.y, r.w, r.h);
    // mini twin-plate motif
    for (const dx of [22, r.w / 2 + 12]) {
      const g = ctx.createLinearGradient(r.x + dx, r.y + 74, r.x + dx, r.y + 152);
      g.addColorStop(0, scene.sky[0]); g.addColorStop(1, scene.ground);
      ctx.fillStyle = locked ? '#9a8f74' : g;
      ctx.fillRect(r.x + dx, r.y + 74, r.w / 2 - 34, 78);
      ctx.strokeStyle = '#33302a'; ctx.lineWidth = 2.4;
      ctx.strokeRect(r.x + dx, r.y + 74, r.w / 2 - 34, 78);
    }
    ctx.beginPath(); ctx.arc(r.x + 92, r.y + 112, 17, 0, 7);
    ctx.strokeStyle = '#c9920e'; ctx.lineWidth = 4; ctx.stroke();
    ctx.beginPath(); ctx.arc(r.x + r.w / 2 + 82, r.y + 112, 17, 0, 7); ctx.stroke();
    ctx.textAlign = 'left';
    ctx.fillStyle = '#33302a'; ctx.font = '900 23px Georgia, serif';
    ctx.fillText(`${i + 1}. PLATE ${scene.plate}`, r.x + 22, r.y + 34);
    ctx.font = '900 20px Georgia, serif';
    ctx.fillText(scene.name, r.x + 22, r.y + 60);
    ctx.font = '700 19px Georgia, serif';
    ctx.fillText(`${scene.differences} DIFFERENCES · ${formatClock(scene.seconds)} CANDLE`, r.x + 22, r.y + 182);
    ctx.font = '600 16px Georgia, serif'; ctx.fillStyle = '#57493a';
    ctx.fillText([...new Set(scene.kinds)].join(' · '), r.x + 22, r.y + 206, r.w - 44);
    ctx.textAlign = 'right';
    if (locked) {
      ctx.fillStyle = '#6b5d45'; ctx.font = '900 26px Georgia, serif';
      ctx.fillText('LOCKED', r.x + r.w - 22, r.y + 38);
      ctx.font = '700 15px Georgia, serif';
      ctx.fillText('clear the plate before', r.x + r.w - 22, r.y + 60);
    } else if (record) {
      ctx.fillStyle = record.grade === 'S' ? '#c9920e' : '#2e6f8e';
      ctx.font = '900 50px Georgia, serif';
      ctx.fillText(record.grade, r.x + r.w - 22, r.y + 50);
      ctx.fillStyle = '#33302a'; ctx.font = '900 15px Georgia, serif';
      ctx.fillText(`BEST ${record.score}`, r.x + r.w - 22, r.y + 69);
    } else {
      ctx.fillStyle = '#b54434'; ctx.font = '900 24px Georgia, serif';
      ctx.fillText('UNMAPPED', r.x + r.w - 22, r.y + 40);
    }
  });

  ctx.fillStyle = '#33302a'; ctx.fillRect(0, 700, 1280, 100);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f4ead2'; ctx.font = '700 19px Georgia, serif';
  ctx.fillText('Wrong mark: -10s and a candle notch (3 notches snuff the plate) · Hint seal -75 · Combo chains inside 8s · Clean plate +300', 640, 736);
  ctx.fillStyle = '#ffe9a8'; ctx.font = '900 21px Georgia, serif';
  ctx.fillText(FOOTER_LINE, 640, 772);
  ctx.restore();
}
