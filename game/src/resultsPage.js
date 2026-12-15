// resultsPage.js — the atlas ledger: per-plate table, totals, final title.
import { SCENES } from './sceneCatalog.js';
import { formatClock } from './candleTimer.js';
import { overallTitle } from './comboScoring.js';
import { FOOTER_LINE } from './hudPlates.js';

export function drawResultsPage(ctx, game, totals) {
  const title = overallTitle(totals.grades, totals.cleared);
  const won = totals.cleared === 6;
  ctx.save();
  ctx.fillStyle = '#33302a'; ctx.fillRect(0, 0, 1280, 150);
  ctx.textAlign = 'center';
  ctx.fillStyle = won ? '#ffe9a8' : '#ff9a86'; ctx.font = '900 54px Georgia, serif';
  ctx.fillText(won ? 'THE ATLAS IS TRUE AGAIN' : 'THE EXPEDITION ENDS', 640, 62);
  ctx.fillStyle = '#f2c14e'; ctx.font = '900 34px Georgia, serif';
  ctx.fillText(`TITLE: ${title}`, 640, 108);
  ctx.fillStyle = '#f4ead2'; ctx.font = '700 21px Georgia, serif';
  ctx.fillText(`${totals.cleared}/6 PLATES MAPPED · ${totals.finds}/51 DIFFERENCES FOUND · ACCURACY ${totals.accuracy}% · BEST COMBO x${game.bestCombo}`, 640, 138);

  // ledger table
  const x0 = 90, y0 = 182, rowH = 62;
  const cols = [
    ['PLATE', 300], ['FOUND', 130], ['TIME LEFT', 150], ['MISTAKES', 150],
    ['HINTS', 110], ['SCORE', 150], ['GRADE', 110],
  ];
  ctx.fillStyle = '#f4ead2'; ctx.fillRect(x0, y0, 1100, rowH * 7 + 8);
  ctx.strokeStyle = '#8a5a12'; ctx.lineWidth = 5; ctx.strokeRect(x0, y0, 1100, rowH * 7 + 8);
  let cx = x0;
  ctx.textAlign = 'center';
  for (const [label, w] of cols) {
    ctx.fillStyle = '#33302a'; ctx.fillRect(cx, y0, w, rowH);
    ctx.fillStyle = '#ffe9a8'; ctx.font = '900 20px Georgia, serif';
    ctx.fillText(label, cx + w / 2, y0 + 39);
    cx += w;
  }
  SCENES.forEach((scene, i) => {
    const r = game.records[i];
    const y = y0 + rowH * (i + 1);
    if (i % 2) { ctx.fillStyle = '#e9dcbc'; ctx.fillRect(x0, y, 1100, rowH); }
    ctx.strokeStyle = 'rgba(107,74,47,0.35)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + 1100, y); ctx.stroke();
    const cells = r
      ? [`${scene.plate} · ${scene.name}`, `${r.found}/${r.total}`, formatClock(r.secondsLeft), `${r.mistakes}`, `${r.hints}`, `${r.score}`, r.grade]
      : [`${scene.plate} · ${scene.name}`, '—', '—', '—', '—', '—', 'UNMAPPED'];
    cx = x0;
    cells.forEach((cell, ci) => {
      const w = cols[ci][1];
      ctx.textAlign = ci === 0 ? 'left' : 'center';
      ctx.fillStyle = ci === 6 ? (cell === 'S' ? '#c9920e' : '#2e6f8e') : '#33302a';
      ctx.font = ci === 6 ? '900 34px Georgia, serif' : ci === 0 ? '700 19px Georgia, serif' : '900 24px Georgia, serif';
      ctx.fillText(cell, ci === 0 ? cx + 18 : cx + w / 2, y + 41, w - 16);
      cx += w;
    });
  });

  ctx.fillStyle = '#33302a'; ctx.fillRect(0, 646, 1280, 154);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9a8'; ctx.font = '900 44px Georgia, serif';
  ctx.fillText(`TOTAL SCORE ${totals.score}`, 640, 700);
  ctx.fillStyle = '#f4ead2'; ctx.font = '700 20px Georgia, serif';
  ctx.fillText('Press B for the atlas board · R to replay the last plate · 1-6 to hunt a plate again', 640, 736);
  ctx.fillStyle = '#cbbd97'; ctx.font = '900 18px Georgia, serif';
  ctx.fillText(FOOTER_LINE, 640, 772);
  ctx.restore();
}
