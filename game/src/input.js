// input.js — mouse marking, hold-for-loupe, keyboard reticle and shortcuts.
import { LAYOUT } from './hudPlates.js';

// Canvas point -> {side, x, y} in panel space, or null outside both plates.
export function panelPointAt(canvasX, canvasY) {
  for (const [side, panel] of [['left', LAYOUT.leftPanel], ['right', LAYOUT.rightPanel]]) {
    const x = canvasX - panel.x - LAYOUT.inner.dx;
    const y = canvasY - panel.y - LAYOUT.inner.dy;
    if (x >= 0 && x <= LAYOUT.inner.w && y >= 0 && y <= LAYOUT.inner.h) return { side, x, y };
  }
  return null;
}
export function panelOrigin(side) {
  const panel = side === 'left' ? LAYOUT.leftPanel : LAYOUT.rightPanel;
  return { x: panel.x + LAYOUT.inner.dx, y: panel.y + LAYOUT.inner.dy };
}

// handlers: {onMark(x,y), onCanvasClick(x,y), onKey(key,down), onLoupeHold(on), onMove(x,y)}
export function attachInput(canvas, handlers) {
  let downAt = 0, downX = 0, downY = 0, loupeTimer = null, loupeHeld = false;
  const toCanvas = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * LAYOUT.width,
      y: ((event.clientY - rect.top) / rect.height) * LAYOUT.height,
    };
  };
  canvas.addEventListener('mousemove', (event) => {
    const p = toCanvas(event);
    handlers.onMove(p.x, p.y);
  });
  canvas.addEventListener('mousedown', (event) => {
    const p = toCanvas(event);
    downAt = performance.now(); downX = p.x; downY = p.y;
    handlers.onMove(p.x, p.y);
    loupeTimer = setTimeout(() => { loupeHeld = true; handlers.onLoupeHold(true); }, 170);
  });
  canvas.addEventListener('mouseup', (event) => {
    const p = toCanvas(event);
    clearTimeout(loupeTimer);
    if (loupeHeld) { loupeHeld = false; handlers.onLoupeHold(false); return; }
    if (performance.now() - downAt < 450 && Math.hypot(p.x - downX, p.y - downY) < 14) {
      handlers.onCanvasClick(p.x, p.y);
    }
  });
  canvas.addEventListener('mouseleave', () => {
    clearTimeout(loupeTimer);
    if (loupeHeld) { loupeHeld = false; handlers.onLoupeHold(false); }
  });
  window.addEventListener('keydown', (event) => {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(event.key)) event.preventDefault();
    handlers.onKey(event.key, true, event.repeat);
  });
  window.addEventListener('keyup', (event) => handlers.onKey(event.key, false, false));
}

// Move the keyboard reticle inside the twin plates; crossing the seam flips side.
export function moveReticle(reticle, dx, dy) {
  reticle.x += dx;
  reticle.y += dy;
  const left = LAYOUT.leftPanel, right = LAYOUT.rightPanel;
  const top = left.y + LAYOUT.inner.dy, bottom = top + LAYOUT.inner.h;
  reticle.y = Math.max(top + 8, Math.min(bottom - 8, reticle.y));
  if (reticle.x > left.x + left.w - 4 && reticle.x < right.x + 4) {
    reticle.x = dx > 0 ? right.x + LAYOUT.inner.dx + 10 : left.x + left.w - LAYOUT.inner.dx - 10;
  }
  reticle.x = Math.max(left.x + LAYOUT.inner.dx + 8, Math.min(right.x + right.w - LAYOUT.inner.dx - 8, reticle.x));
  return reticle;
}
