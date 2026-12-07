// input.js — penerjemah event mouse & keyboard kanvas menjadi callback
// terstruktur. Tidak memuat logika game: semua keputusan ada di main.js.

import { CANVAS_H, CANVAS_W } from './layout.js';

export function attachGameInput(canvas, handlers) {
  canvas.style.cursor = 'none';

  const toGamePoint = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * CANVAS_W,
      y: ((event.clientY - rect.top) / rect.height) * CANVAS_H,
    };
  };

  canvas.addEventListener('mousemove', (event) => {
    const point = toGamePoint(event);
    handlers.onMove(point.x, point.y);
  });
  canvas.addEventListener('mouseenter', (event) => {
    const point = toGamePoint(event);
    handlers.onMove(point.x, point.y);
  });
  canvas.addEventListener('mouseleave', () => {
    handlers.onLeave();
  });
  canvas.addEventListener('click', (event) => {
    const point = toGamePoint(event);
    handlers.onClick(point.x, point.y);
  });

  window.addEventListener('keydown', (event) => {
    handlers.onKey(event);
  });
}
