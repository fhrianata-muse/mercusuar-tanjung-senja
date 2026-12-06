// input.js — mouse dan keyboard pemain.
//
// Modul ini menerjemahkan event mentah browser menjadi niat game:
// klik kanvas -> posisi piksel di kanvas 1280x480, tombol keyboard ->
// aksi bernama. Semua keputusan game (hotspot apa, jalan ke mana, dialog
// apa) tinggal di main.js; file ini hanya memanggil balik (callback) yang
// diberikan main.js saat memasang listener.
//
// Keyboard:
//   Tab          pindah fokus antar hotspot (berurutan, melingkar)
//   Enter/Space  aktifkan hotspot yang sedang fokus
//   1 / 2        pilih slot inventory 1 / 2
//   R            mulai ulang game
//   Escape       batalkan pilihan inventory

import { HIT_ORDER } from './hotspots.js';

/**
 * Memasang semua listener input pada kanvas. `handlers` berisi callback:
 *   onClick(x, y)      klik mouse di posisi kanvas
 *   onMove(x, y)       mouse bergerak di atas kanvas
 *   onLeave()          mouse keluar dari kanvas
 *   onFocusHotspot(id) Tab ditekan: fokus pindah ke hotspot id
 *   onActivate()       Enter/Space: aktifkan hotspot fokus
 *   onSelectSlot(n)    tombol 1/2: pilih slot inventory n (0 atau 1)
 *   onRestart()        tombol R: mulai ulang
 *   onEscape()         Escape: batalkan pilihan
 * Mengembalikan fungsi lepas (detach) untuk melepas semua listener.
 */
export function attachInput(canvas, handlers) {
  const toCanvas = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * 1280,
      y: ((event.clientY - rect.top) / rect.height) * 480,
    };
  };

  const onClick = (event) => {
    const pos = toCanvas(event);
    handlers.onClick(pos.x, pos.y);
  };
  const onMove = (event) => {
    const pos = toCanvas(event);
    handlers.onMove(pos.x, pos.y);
  };
  const onLeave = () => handlers.onLeave();

  let focusIndex = -1;
  const onKey = (event) => {
    const key = event.key;
    if (key === 'Tab') {
      event.preventDefault();
      focusIndex = (focusIndex + 1) % HIT_ORDER.length;
      handlers.onFocusHotspot(HIT_ORDER[focusIndex]);
      return;
    }
    if (key === 'Enter' || key === ' ') {
      event.preventDefault();
      handlers.onActivate();
      return;
    }
    if (key === '1' || key === '2') {
      handlers.onSelectSlot(key === '1' ? 0 : 1);
      return;
    }
    if (key === 'r' || key === 'R') {
      handlers.onRestart();
      return;
    }
    if (key === 'Escape') {
      handlers.onEscape();
    }
  };

  canvas.addEventListener('click', onClick);
  canvas.addEventListener('mousemove', onMove);
  canvas.addEventListener('mouseleave', onLeave);
  window.addEventListener('keydown', onKey);

  return function detach() {
    canvas.removeEventListener('click', onClick);
    canvas.removeEventListener('mousemove', onMove);
    canvas.removeEventListener('mouseleave', onLeave);
    window.removeEventListener('keydown', onKey);
  };
}

/**
 * Posisi kursor kustom di dalam kanvas untuk mode screenshot: kursor
 * digambar di titik tetap, bukan mengikuti mouse nyata.
 */
export function fixedCursor(x, y) {
  return { x, y, fixed: true };
}
