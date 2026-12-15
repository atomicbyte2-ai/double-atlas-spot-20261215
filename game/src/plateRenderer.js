// plateRenderer.js — ONE engraved-atlas renderer draws both plates from the
// same object list, so Plate I and Plate II differ only where the forge lied.
import { PANEL_W, PANEL_H } from './plateObjects.js';

const INKS = ['#b54434', '#2e6f8e', '#d99a2b', '#4d7c4f'];
const PAPER = '#f4ead2';

function shape(ctx, fill, ink, path) {
  ctx.beginPath(); path();
  ctx.fillStyle = fill; ctx.fill();
  ctx.strokeStyle = ink; ctx.lineWidth = 2.4; ctx.lineJoin = 'round'; ctx.stroke();
}
function line(ctx, ink, x1, y1, x2, y2, w = 2.2) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = ink; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.stroke();
}
function hatch(ctx, ink, x, y, w, n) {
  ctx.strokeStyle = ink; ctx.globalAlpha = 0.35; ctx.lineWidth = 1.2;
  for (let i = 0; i < n; i++) {
    ctx.beginPath(); ctx.moveTo(x + i * 5, y); ctx.lineTo(x + i * 5 - 4, y + 8); ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

export function drawPlateBackground(ctx, scene, seed) {
  const grad = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  grad.addColorStop(0, scene.sky[0]); grad.addColorStop(0.62, scene.sky[1]); grad.addColorStop(0.63, scene.ground); grad.addColorStop(1, scene.ground);
  ctx.fillStyle = grad; ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  // engraved hill / dune silhouette, identical on both plates
  ctx.beginPath(); ctx.moveTo(0, 296);
  for (let x = 0; x <= PANEL_W; x += 58) ctx.lineTo(x, 282 + Math.sin((x + seed % 97) * 0.021) * 20);
  ctx.lineTo(PANEL_W, PANEL_H); ctx.lineTo(0, PANEL_H); ctx.closePath();
  ctx.fillStyle = scene.ground; ctx.globalAlpha = 0.55; ctx.fill(); ctx.globalAlpha = 1;
  ctx.strokeStyle = scene.ink; ctx.lineWidth = 2; ctx.stroke();
  // hatched ground shading
  ctx.strokeStyle = scene.ink; ctx.globalAlpha = 0.22; ctx.lineWidth = 1.3;
  for (let i = 0; i < 26; i++) {
    const y = 318 + i * 6;
    ctx.beginPath(); ctx.moveTo((i * 67) % 480, y); ctx.lineTo((i * 67) % 480 + 74, y); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // paper vignette
  const v = ctx.createRadialGradient(290, 235, 190, 290, 235, 430);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(58,42,20,0.20)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, PANEL_W, PANEL_H);
}

export function drawPlateObjects(ctx, scene, objects) {
  const sorted = objects.slice().sort((a, b) => a.y - b.y);
  for (const o of sorted) drawObject(ctx, scene, o);
}

function drawObject(ctx, scene, o) {
  const ink = scene.ink;
  const col = INKS[o.c % 4];
  ctx.save();
  ctx.translate(o.x, o.y);
  ctx.scale(o.s * (o.flip ? -1 : 1), o.s);
  switch (o.type) {
    case 'sun': {
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        line(ctx, '#d99a2b', Math.cos(a) * 26, Math.sin(a) * 26, Math.cos(a) * 38, Math.sin(a) * 38, 3.4);
      }
      shape(ctx, '#f2c14e', ink, () => ctx.arc(0, 0, 24, 0, 7));
      shape(ctx, '#f7d98a', ink, () => ctx.arc(-6, -6, 9, 0, 7));
      break;
    }
    case 'moon': {
      shape(ctx, '#f4ead2', ink, () => ctx.arc(0, 0, 24, 0, 7));
      ctx.beginPath(); ctx.arc(11, -6, 19, 0, 7); ctx.fillStyle = scene.sky[0]; ctx.fill();
      shape(ctx, 'rgba(0,0,0,0)', ink, () => ctx.arc(0, 0, 24, 0, 7));
      break;
    }
    case 'star': {
      shape(ctx, o.c === 0 ? '#ffe9a8' : '#fff6d8', ink, () => {
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
          const r = i % 2 ? 5 : 13;
          const x = Math.cos(a) * r, y = Math.sin(a) * r;
          i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
        ctx.closePath();
      });
      break;
    }
    case 'cloud': {
      shape(ctx, PAPER, ink, () => {
        ctx.arc(-20, 4, 15, 0, 7); ctx.arc(0, -5, 20, 0, 7); ctx.arc(22, 4, 15, 0, 7);
        ctx.rect(-32, 2, 66, 13);
      });
      hatch(ctx, ink, -14, 8, 30, 5);
      break;
    }
    case 'gull': {
      ctx.beginPath();
      ctx.moveTo(-20, 2); ctx.quadraticCurveTo(-9, -12, 0, -2);
      ctx.quadraticCurveTo(9, -13, 21, -3);
      ctx.strokeStyle = ink; ctx.lineWidth = 3.4; ctx.lineCap = 'round'; ctx.stroke();
      shape(ctx, col, ink, () => ctx.ellipse(1, 2, 9, 5, 0, 0, 7));
      shape(ctx, '#f2c14e', ink, () => { ctx.moveTo(9, 0); ctx.lineTo(17, 2); ctx.lineTo(9, 5); ctx.closePath(); });
      break;
    }
    case 'lighthouse': {
      shape(ctx, PAPER, ink, () => { ctx.moveTo(-17, 78); ctx.lineTo(-11, -52); ctx.lineTo(11, -52); ctx.lineTo(17, 78); ctx.closePath(); });
      shape(ctx, col, ink, () => ctx.rect(-14.5, -22, 29, 20));
      shape(ctx, col, ink, () => ctx.rect(-16, 26, 32, 20));
      shape(ctx, '#ffe9a8', ink, () => ctx.rect(-10, -74, 20, 22));
      shape(ctx, ink, ink, () => { ctx.moveTo(-15, -74); ctx.lineTo(0, -94); ctx.lineTo(15, -74); ctx.closePath(); });
      ctx.globalAlpha = 0.3; ctx.fillStyle = '#ffe9a8';
      ctx.beginPath(); ctx.moveTo(-10, -63); ctx.lineTo(-86, -88); ctx.lineTo(-86, -40); ctx.closePath(); ctx.fill();
      ctx.globalAlpha = 1;
      hatch(ctx, ink, -12, 56, 24, 5);
      break;
    }
    case 'house': {
      shape(ctx, PAPER, ink, () => ctx.rect(-26, -8, 52, 40));
      shape(ctx, col, ink, () => { ctx.moveTo(-32, -8); ctx.lineTo(0, -38); ctx.lineTo(32, -8); ctx.closePath(); });
      shape(ctx, '#ffe9a8', ink, () => ctx.rect(-16, 4, 12, 14));
      shape(ctx, ink, ink, () => ctx.rect(7, 8, 13, 24));
      shape(ctx, '#8a6a4a', ink, () => ctx.rect(14, -34, 9, 18));
      ctx.beginPath(); ctx.arc(19, -44, 6, 0, 7); ctx.arc(25, -54, 8, 0, 7);
      ctx.fillStyle = 'rgba(244,234,210,0.85)'; ctx.fill(); ctx.strokeStyle = ink; ctx.stroke();
      break;
    }
    case 'boat': {
      shape(ctx, col, ink, () => { ctx.moveTo(-36, 8); ctx.lineTo(38, 8); ctx.lineTo(26, 28); ctx.lineTo(-24, 28); ctx.closePath(); });
      line(ctx, ink, 0, 8, 0, -46, 3);
      shape(ctx, PAPER, ink, () => { ctx.moveTo(2, -44); ctx.lineTo(2, 4); ctx.lineTo(30, 4); ctx.closePath(); });
      shape(ctx, INKS[(o.c + 2) % 4], ink, () => { ctx.moveTo(-2, -38); ctx.lineTo(-2, 4); ctx.lineTo(-24, 4); ctx.closePath(); });
      shape(ctx, '#ffe9a8', ink, () => ctx.arc(-14, 17, 4.5, 0, 7));
      shape(ctx, '#ffe9a8', ink, () => ctx.arc(4, 17, 4.5, 0, 7));
      shape(ctx, '#ffe9a8', ink, () => ctx.arc(20, 17, 4.5, 0, 7));
      break;
    }
    case 'wave': {
      ctx.beginPath(); ctx.moveTo(-22, 0);
      ctx.quadraticCurveTo(-11, -10, 0, 0); ctx.quadraticCurveTo(11, -10, 22, 0);
      ctx.strokeStyle = o.c ? '#eaf4f2' : ink; ctx.lineWidth = 2.6; ctx.stroke();
      break;
    }
    case 'barrel': {
      shape(ctx, o.c === 1 ? '#a9743f' : col, ink, () => ctx.ellipse(0, 0, 15, 19, 0, 0, 7));
      line(ctx, ink, -14, -9, 14, -9); line(ctx, ink, -15, 7, 15, 7);
      break;
    }
    case 'crate': {
      shape(ctx, '#c79a5e', ink, () => ctx.rect(-17, -15, 34, 30));
      line(ctx, ink, -17, -15, 17, 15); line(ctx, ink, 17, -15, -17, 15);
      shape(ctx, col, ink, () => ctx.rect(-17, -15, 34, 7));
      break;
    }
    case 'flag': {
      line(ctx, ink, 0, 30, 0, -34, 3);
      shape(ctx, col, ink, () => { ctx.moveTo(0, -34); ctx.quadraticCurveTo(18, -28, 34, -32); ctx.quadraticCurveTo(18, -20, 0, -15); ctx.closePath(); });
      shape(ctx, '#ffe9a8', ink, () => ctx.arc(12, -25, 4, 0, 7));
      break;
    }
    case 'lamp': {
      line(ctx, ink, 0, 34, 0, -24, 3.4);
      shape(ctx, col, ink, () => { ctx.moveTo(-11, -24); ctx.lineTo(11, -24); ctx.lineTo(7, -40); ctx.lineTo(-7, -40); ctx.closePath(); });
      shape(ctx, '#ffe9a8', ink, () => ctx.arc(0, -31, 6, 0, 7));
      break;
    }
    case 'lantern': {
      shape(ctx, col, ink, () => ctx.ellipse(0, 0, 12, 16, 0, 0, 7));
      line(ctx, ink, 0, -16, 0, -24); line(ctx, ink, -7, 15, 7, 15, 3);
      shape(ctx, '#ffe9a8', ink, () => ctx.ellipse(0, 0, 5.5, 9, 0, 0, 7));
      break;
    }
    case 'sign': {
      line(ctx, ink, 0, 26, 0, -8, 3.4);
      shape(ctx, PAPER, ink, () => { ctx.moveTo(-24, -26); ctx.lineTo(14, -26); ctx.lineTo(26, -15); ctx.lineTo(14, -4); ctx.lineTo(-24, -4); ctx.closePath(); });
      shape(ctx, col, ink, () => ctx.arc(-12, -15, 5, 0, 7));
      line(ctx, ink, -2, -19, 13, -19); line(ctx, ink, -2, -11, 9, -11);
      break;
    }
    case 'banner': {
      shape(ctx, col, ink, () => { ctx.moveTo(-13, -16); ctx.lineTo(13, -16); ctx.lineTo(13, 12); ctx.lineTo(0, 4); ctx.lineTo(-13, 12); ctx.closePath(); });
      shape(ctx, '#ffe9a8', ink, () => ctx.arc(0, -4, 5, 0, 7));
      break;
    }
    case 'stall': {
      shape(ctx, '#8a6a4a', ink, () => ctx.rect(-42, 6, 84, 34));
      line(ctx, ink, -40, 6, -40, -30, 3.4); line(ctx, ink, 40, 6, 40, -30, 3.4);
      for (let i = 0; i < 5; i++) {
        shape(ctx, i % 2 ? PAPER : col, ink, () => {
          ctx.moveTo(-50 + i * 20, -30); ctx.lineTo(-30 + i * 20, -30);
          ctx.lineTo(-26 + i * 20, -8); ctx.quadraticCurveTo(-40 + i * 20, 0, -54 + i * 20, -8); ctx.closePath();
        });
      }
      for (let i = 0; i < 6; i++) shape(ctx, INKS[(o.c + i) % 4], ink, () => ctx.arc(-32 + i * 13, 18, 6, 0, 7));
      hatch(ctx, ink, -36, 30, 60, 8);
      break;
    }
    case 'jar': {
      shape(ctx, col, ink, () => { ctx.moveTo(-7, -16); ctx.lineTo(7, -16); ctx.quadraticCurveTo(15, -4, 12, 12); ctx.quadraticCurveTo(0, 19, -12, 12); ctx.quadraticCurveTo(-15, -4, -7, -16); ctx.closePath(); });
      shape(ctx, PAPER, ink, () => ctx.rect(-8, -20, 16, 6));
      break;
    }
    case 'flower': {
      line(ctx, '#4d7c4f', 0, 16, 0, -2, 2.6);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        shape(ctx, col, ink, () => ctx.ellipse(Math.cos(a) * 8, -8 + Math.sin(a) * 8, 7, 5, a, 0, 7));
      }
      shape(ctx, '#f2c14e', ink, () => ctx.arc(0, -8, 5, 0, 7));
      break;
    }
    case 'cart': {
      shape(ctx, '#a9743f', ink, () => ctx.rect(-38, -16, 76, 26));
      shape(ctx, col, ink, () => ctx.rect(-38, -16, 76, 9));
      for (const wx of [-24, 24]) {
        shape(ctx, PAPER, ink, () => ctx.arc(wx, 18, 13, 0, 7));
        line(ctx, ink, wx - 11, 18, wx + 11, 18); line(ctx, ink, wx, 7, wx, 29);
      }
      line(ctx, ink, 38, -4, 58, 8, 3);
      break;
    }
    case 'pine': {
      shape(ctx, '#6b4a2f', ink, () => ctx.rect(-5, 22, 10, 22));
      const greens = ['#2e5d3a', '#3a7350', '#274e46'];
      for (let i = 0; i < 3; i++) {
        shape(ctx, greens[(o.c + i) % 3], ink, () => {
          const w = 34 - i * 8, y = 26 - i * 26;
          ctx.moveTo(-w, y); ctx.lineTo(0, y - 40); ctx.lineTo(w, y); ctx.closePath();
        });
      }
      break;
    }
    case 'tent': {
      shape(ctx, col, ink, () => { ctx.moveTo(-44, 34); ctx.lineTo(0, -40); ctx.lineTo(44, 34); ctx.closePath(); });
      shape(ctx, ink, ink, () => { ctx.moveTo(-14, 34); ctx.lineTo(4, -12); ctx.lineTo(20, 34); ctx.closePath(); });
      shape(ctx, PAPER, ink, () => { ctx.moveTo(-44, 34); ctx.lineTo(0, -40); ctx.lineTo(-8, -40); ctx.lineTo(-34, 34); ctx.closePath(); });
      line(ctx, ink, 0, -40, 0, -52, 2.6);
      shape(ctx, '#f2c14e', ink, () => { ctx.moveTo(0, -52); ctx.lineTo(16, -47); ctx.lineTo(0, -41); ctx.closePath(); });
      break;
    }
    case 'campfire': {
      line(ctx, '#6b4a2f', -26, 22, 24, 8, 6); line(ctx, '#8a6a4a', -24, 8, 26, 22, 6);
      shape(ctx, '#e2703a', ink, () => { ctx.moveTo(0, -44); ctx.quadraticCurveTo(20, -8, 12, 12); ctx.quadraticCurveTo(0, 20, -12, 12); ctx.quadraticCurveTo(-20, -10, 0, -44); ctx.closePath(); });
      shape(ctx, '#f2c14e', ink, () => { ctx.moveTo(0, -24); ctx.quadraticCurveTo(11, -4, 6, 10); ctx.quadraticCurveTo(0, 15, -6, 10); ctx.quadraticCurveTo(-11, -5, 0, -24); ctx.closePath(); });
      for (let i = 0; i < 5; i++) shape(ctx, '#ffe9a8', ink, () => ctx.arc(-18 + i * 9, -30 - (i % 3) * 9, 2.6, 0, 7));
      break;
    }
    case 'firefly': {
      ctx.globalAlpha = 0.35; ctx.fillStyle = '#ffe9a8';
      ctx.beginPath(); ctx.arc(0, 0, 13, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
      shape(ctx, o.c ? '#f2c14e' : '#ffe9a8', ink, () => ctx.ellipse(0, 0, 6, 8, 0.4, 0, 7));
      line(ctx, ink, -4, -6, -13, -14); line(ctx, ink, 4, -6, 13, -14);
      break;
    }
    case 'mushroom': {
      shape(ctx, PAPER, ink, () => ctx.rect(-6, -2, 12, 18));
      shape(ctx, col, ink, () => ctx.arc(0, -2, 19, Math.PI, 0));
      shape(ctx, PAPER, ink, () => ctx.arc(-8, -12, 3.6, 0, 7));
      shape(ctx, PAPER, ink, () => ctx.arc(6, -16, 3, 0, 7));
      break;
    }
    case 'rock': {
      shape(ctx, o.c ? '#9aa3a8' : '#7d8a91', ink, () => {
        ctx.moveTo(-20, 12); ctx.lineTo(-12, -8); ctx.lineTo(4, -15); ctx.lineTo(20, -2); ctx.lineTo(16, 12); ctx.closePath();
      });
      hatch(ctx, ink, -8, 2, 20, 4);
      break;
    }
    case 'dome': {
      shape(ctx, PAPER, ink, () => ctx.rect(-52, 8, 104, 58));
      shape(ctx, col, ink, () => ctx.arc(0, 10, 52, Math.PI, 0));
      shape(ctx, ink, ink, () => { ctx.moveTo(6, -40); ctx.lineTo(30, -40); ctx.lineTo(24, 8); ctx.lineTo(2, 8); ctx.closePath(); });
      shape(ctx, '#ffe9a8', ink, () => ctx.rect(-36, 26, 15, 20));
      shape(ctx, '#ffe9a8', ink, () => ctx.rect(20, 26, 15, 20));
      shape(ctx, ink, ink, () => ctx.rect(-8, 34, 16, 32));
      hatch(ctx, ink, -44, 52, 40, 7);
      break;
    }
    case 'telescope': {
      ctx.save(); ctx.rotate(-0.62);
      shape(ctx, col, ink, () => ctx.rect(-8, -58, 17, 72));
      shape(ctx, '#f2c14e', ink, () => ctx.rect(-11, -66, 23, 12));
      shape(ctx, PAPER, ink, () => ctx.rect(-8, -30, 17, 9));
      ctx.restore();
      line(ctx, ink, 0, 12, -22, 46, 3.6); line(ctx, ink, 0, 12, 22, 46, 3.6); line(ctx, ink, 0, 12, 0, 46, 3.6);
      shape(ctx, ink, ink, () => ctx.arc(0, 10, 7, 0, 7));
      break;
    }
    case 'window': {
      shape(ctx, o.c === 2 ? '#5a6b8a' : '#ffe9a8', ink, () => ctx.rect(-11, -15, 22, 30));
      line(ctx, ink, 0, -15, 0, 15); line(ctx, ink, -11, 0, 11, 0);
      break;
    }
    case 'palm': {
      ctx.beginPath(); ctx.moveTo(0, 52); ctx.quadraticCurveTo(8, 0, 2, -44);
      ctx.strokeStyle = '#8a6a4a'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.stroke();
      for (let i = 0; i < 6; i++) {
        const a = -2.7 + i * 0.52;
        ctx.beginPath(); ctx.moveTo(2, -44);
        ctx.quadraticCurveTo(2 + Math.cos(a) * 34, -44 + Math.sin(a) * 30 - 12, 2 + Math.cos(a) * 58, -44 + Math.sin(a) * 44 + 16);
        ctx.strokeStyle = ['#3a7350', '#2e5d3a', '#4d7c4f'][o.c % 3]; ctx.lineWidth = 6; ctx.stroke();
      }
      shape(ctx, '#a9743f', ink, () => ctx.arc(-4, -38, 6, 0, 7));
      shape(ctx, '#a9743f', ink, () => ctx.arc(9, -36, 6, 0, 7));
      break;
    }
    case 'camel': {
      shape(ctx, ['#c98f4e', '#b57e40', '#d9a55e'][o.c % 3], ink, () => {
        ctx.moveTo(-38, 6); ctx.quadraticCurveTo(-30, -22, -8, -20);
        ctx.quadraticCurveTo(0, -38, 14, -22); ctx.quadraticCurveTo(34, -24, 38, -2);
        ctx.lineTo(34, 14); ctx.lineTo(-30, 14); ctx.closePath();
      });
      ctx.beginPath(); ctx.moveTo(34, -8); ctx.quadraticCurveTo(48, -30, 52, -42);
      ctx.strokeStyle = '#c98f4e'; ctx.lineWidth = 11; ctx.lineCap = 'round'; ctx.stroke();
      shape(ctx, '#d9a55e', ink, () => ctx.ellipse(58, -44, 13, 8, 0.3, 0, 7));
      shape(ctx, ink, ink, () => ctx.arc(61, -47, 2.4, 0, 7));
      shape(ctx, col, ink, () => ctx.rect(-16, -30, 30, 17));
      for (const lx of [-26, -12, 20, 32]) line(ctx, ink, lx, 12, lx + (lx < 0 ? -3 : 3), 42, 5);
      line(ctx, ink, -38, -2, -48, 18, 4);
      break;
    }
    case 'dune': {
      shape(ctx, o.c ? '#e8bc7e' : '#dcab68', ink, () => {
        ctx.moveTo(-72, 22); ctx.quadraticCurveTo(-10, -30, 72, 22); ctx.closePath();
      });
      ctx.beginPath(); ctx.moveTo(-40, 8); ctx.quadraticCurveTo(0, -14, 44, 8);
      ctx.strokeStyle = ink; ctx.globalAlpha = 0.4; ctx.lineWidth = 1.6; ctx.stroke(); ctx.globalAlpha = 1;
      break;
    }
    case 'snowball': {
      shape(ctx, o.c ? '#ffffff' : '#dfeaf2', ink, () => ctx.arc(0, 0, 14, 0, 7));
      shape(ctx, '#ffffff', ink, () => ctx.arc(-5, -5, 5, 0, 7));
      break;
    }
    default: {
      shape(ctx, col, ink, () => ctx.arc(0, 0, 14, 0, 7));
    }
  }
  ctx.restore();
}
