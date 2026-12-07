// hotspots.js — lima kotak hotspot, urutan hit-test anti-oklusi (objek statis
// selalu sebelum Pak Darma), target jalan per hotspot, nama tampil, dan kata
// kerja kursor. Target jalan dipilih di koridor bersih antar objek.

import { CANVAS_W, DARMA_HOME_X, DARMA_MAX_X, DARMA_MIN_X } from './layout.js';

export const STATIC_HOTSPOTS = {
  painting: { x: 314, y: 100, w: 90, h: 120 },
  lamp: { x: 558, y: 40, w: 164, h: 176 },
  logbook: { x: 856, y: 194, w: 96, h: 160 },
  chest: { x: 1076, y: 248, w: 188, h: 110 },
};

export const HIT_ORDER = ['painting', 'lamp', 'logbook', 'chest', 'darma'];

export const WALK_TARGETS = {
  painting: DARMA_HOME_X,
  lamp: 788,
  logbook: 788,
  chest: 1012,
};

const HOTSPOT_NAMES = {
  darma: 'Pak Darma',
  painting: 'Lukisan Pinisi',
  lamp: 'Lampu Fresnel',
  logbook: 'Buku Jaga',
  chest: 'Peti Kayu',
};

export function darmaBox(darmaX) {
  return { x: darmaX - 52, y: 116, w: 104, h: 240 };
}

export function hotspotBox(id, darmaX) {
  if (id === 'darma') return darmaBox(darmaX);
  return STATIC_HOTSPOTS[id] ?? null;
}

export function pointInBox(x, y, box) {
  return box !== null && x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h;
}

export function hotspotAt(x, y, darmaX) {
  for (const id of HIT_ORDER) {
    if (pointInBox(x, y, hotspotBox(id, darmaX))) return id;
  }
  return null;
}

export function walkTargetFor(id, darmaX) {
  if (id === 'darma') return darmaX;
  const target = WALK_TARGETS[id];
  if (target === undefined) return darmaX;
  return Math.max(DARMA_MIN_X, Math.min(DARMA_MAX_X, target));
}

export function hotspotName(id) {
  return HOTSPOT_NAMES[id] ?? id;
}

export function isFloorPoint(x, y) {
  return y >= 346 && y <= 368 && x >= 0 && x <= CANVAS_W;
}

// Kata kerja yang diucapkan kursor untuk hotspot pada state puzzle tertentu.
export function cursorVerb(id, puzzle, selectedItem) {
  switch (id) {
    case 'darma':
      return 'Bicara';
    case 'logbook':
      return puzzle.logbookRead ? 'Baca Ulang' : 'Baca';
    case 'painting':
      return puzzle.keyTaken ? 'Amati' : 'Geser';
    case 'chest':
      if (puzzle.chestOpen) return puzzle.oilTaken ? 'Amati' : 'Ambil Minyak';
      if (selectedItem === 'key') return 'Pakai Kunci';
      if (puzzle.keyTaken && puzzle.logbookRead) return 'Buka';
      return 'Periksa';
    case 'lamp':
      if (puzzle.lampLit) return 'Amati';
      if (selectedItem === 'oil' || puzzle.oilTaken) return 'Nyalakan';
      return 'Periksa';
    default:
      return 'Jalan';
  }
}
