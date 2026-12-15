// loupeLens.js — the brass loupe: BOTH plates enlarged 2x inside one lens,
// side by side, so the exact spot can be compared without eye travel.
export const LOUPE_MAGNIFICATION = 2;
export const LOUPE_RADIUS = 168;

// leftCanvas/rightCanvas are the rendered plates (panel space 580x470).
// focus is the panel-space point under the cursor.
export function drawBrassLoupe(ctx, leftCanvas, rightCanvas, centerX, centerY, focus, chargeSeconds) {
  const r = LOUPE_RADIUS;
  ctx.save();
  // handle
  ctx.beginPath();
  ctx.moveTo(centerX + r * 0.68, centerY + r * 0.68);
  ctx.lineTo(centerX + r * 0.68 + 74, centerY + r * 0.68 + 74);
  ctx.strokeStyle = '#6b4a2f'; ctx.lineWidth = 26; ctx.lineCap = 'round'; ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(centerX + r * 0.68, centerY + r * 0.68);
  ctx.lineTo(centerX + r * 0.68 + 74, centerY + r * 0.68 + 74);
  ctx.strokeStyle = '#8a6a4a'; ctx.lineWidth = 14; ctx.stroke();
  // lens clip
  ctx.beginPath(); ctx.arc(centerX, centerY, r, 0, 7); ctx.clip();
  ctx.fillStyle = '#f4ead2'; ctx.fillRect(centerX - r, centerY - r, r * 2, r * 2);
  const halfW = r; // each half shows one plate at 2x
  const srcW = halfW / LOUPE_MAGNIFICATION;
  const srcH = (r * 2) / LOUPE_MAGNIFICATION;
  const sx = Math.max(0, Math.min(580 - srcW, focus.x - srcW / 2));
  const sy = Math.max(0, Math.min(470 - srcH, focus.y - srcH / 2));
  ctx.drawImage(leftCanvas, sx, sy, srcW, srcH, centerX - r, centerY - r, halfW, r * 2);
  ctx.drawImage(rightCanvas, sx, sy, srcW, srcH, centerX, centerY - r, halfW, r * 2);
  // centre seam + crosshair
  ctx.fillStyle = '#8a5a12'; ctx.fillRect(centerX - 2, centerY - r, 4, r * 2);
  ctx.strokeStyle = 'rgba(138,90,18,0.75)'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(centerX - r, centerY); ctx.lineTo(centerX + r, centerY);
  ctx.stroke();
  ctx.beginPath(); ctx.arc(centerX - r / 2, centerY, 17, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.arc(centerX + r / 2, centerY, 17, 0, 7); ctx.stroke();
  // plate tags inside the lens
  ctx.font = '900 16px Georgia, serif'; ctx.textAlign = 'center';
  for (const [tag, tx] of [['PLATE I · 2x', centerX - r / 2], ['PLATE II · 2x', centerX + r / 2]]) {
    ctx.fillStyle = 'rgba(51,48,42,0.88)';
    ctx.fillRect(tx - 52, centerY - r + 52, 104, 26);
    ctx.fillStyle = '#ffe9a8';
    ctx.fillText(tag, tx, centerY - r + 70);
  }
  ctx.restore();
  // brass rim + charge arc
  ctx.save();
  ctx.beginPath(); ctx.arc(centerX, centerY, r + 7, 0, 7);
  ctx.strokeStyle = '#8a5a12'; ctx.lineWidth = 14; ctx.stroke();
  ctx.beginPath(); ctx.arc(centerX, centerY, r + 7, 0, 7);
  ctx.strokeStyle = '#d99a2b'; ctx.lineWidth = 6; ctx.stroke();
  const frac = Math.max(0, Math.min(1, chargeSeconds / 12));
  ctx.beginPath();
  ctx.arc(centerX, centerY, r + 17, -Math.PI / 2, -Math.PI / 2 + frac * Math.PI * 2);
  ctx.strokeStyle = chargeSeconds < 3 ? '#b54434' : '#2e6f8e'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.stroke();
  ctx.restore();
}
