// markerAndInk.js — gold rings on BOTH plates, ink splash, floats, blots.
export function drawFoundMarker(ctx, x, y, pulse) {
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, 27 + pulse * 2, 0, 7);
  ctx.strokeStyle = '#c9920e'; ctx.lineWidth = 5; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, 27 + pulse * 2, 0, 7);
  ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 2; ctx.stroke();
  // check tick
  ctx.beginPath();
  ctx.moveTo(x - 11, y + 1); ctx.lineTo(x - 3, y + 10); ctx.lineTo(x + 13, y - 11);
  ctx.strokeStyle = '#8a5a12'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.restore();
}
export function drawHintPulse(ctx, x, y, radius) {
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, radius, 0, 7);
  ctx.strokeStyle = 'rgba(46,111,142,0.9)'; ctx.lineWidth = 4; ctx.setLineDash([8, 7]); ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, radius * 0.62, 0, 7);
  ctx.strokeStyle = 'rgba(46,111,142,0.55)'; ctx.lineWidth = 3; ctx.setLineDash([]); ctx.stroke();
  ctx.restore();
}
export function drawInkBlot(ctx, x, y, age) {
  ctx.save();
  ctx.globalAlpha = Math.max(0, 0.85 - age * 0.5);
  ctx.fillStyle = '#b54434';
  ctx.beginPath();
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    const r = 13 + ((i * 37) % 9);
    const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
    i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
  }
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 7, y - 7); ctx.lineTo(x + 7, y + 7);
  ctx.moveTo(x + 7, y - 7); ctx.lineTo(x - 7, y + 7);
  ctx.stroke();
  ctx.restore();
}
export function drawInkParticles(ctx, particles, offsetX, offsetY) {
  ctx.save();
  ctx.fillStyle = '#c9920e';
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, 1 - p.age / 0.85);
    ctx.beginPath(); ctx.arc(offsetX + p.x, offsetY + p.y, 3.4, 0, 7); ctx.fill();
  }
  ctx.restore();
}
export function drawScoreFloat(ctx, float, x, y) {
  ctx.save();
  ctx.globalAlpha = Math.max(0, 1 - float.age / 1.8);
  ctx.font = float.big ? '900 30px Georgia, serif' : '900 22px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.lineWidth = 5; ctx.strokeStyle = '#f4ead2';
  ctx.strokeText(float.text, x, y);
  ctx.fillStyle = float.color;
  ctx.fillText(float.text, x, y);
  ctx.restore();
}
