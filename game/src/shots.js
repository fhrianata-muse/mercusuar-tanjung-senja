// shots.js — mode screenshot: tiga frame beku untuk dossier.
//
// Query `?shot=1|2|3` membekukan waktu dan mengatur state tetap, supaya
// screenshot yang diambil selalu identik:
//   shot 1 (cover): peti terbuka, 2 objek di inventory, Darma di x 848
//           mid-stride dekat peti, dialog sesudah minyak ditemukan,
//           kursor di lampu. Waktu beku 2,8 detik.
//   shot 2: awal permainan, dialog pembuka, inventory kosong, Darma di
//           258, kursor di Darma. Waktu beku 1,4 detik.
//   shot 3: lampu menyala, berkas + pantulan emas, spanduk akhir,
//           Darma di 258. Waktu beku 4,2 detik.
//
// Nama file di shots.json: 1-peti-terbuka.jpg (cover, pertama menurut
// nama), 2-senja-awal.jpg, 3-senja-terjaga.jpg.

import { createPuzzleState } from './puzzle.js';
import {
  darmaDialogue, oilFoundDialogue, openingDialogue,
} from './dialog.js';

/** Waktu beku tiap shot, dalam detik. */
export const SHOT_TIMES = { 1: 2.8, 2: 1.4, 3: 4.2 };

/** Membaca nomor shot dari query string (mis. "?shot=2"), atau null. */
export function shotFromQuery(query) {
  const params = new URLSearchParams(query);
  const raw = params.get('shot');
  if (raw === '1' || raw === '2' || raw === '3') return Number(raw);
  return null;
}

/**
 * Menerapkan preset shot ke objek game yang sudah dibuat main.js.
 * Mengembalikan waktu beku shot tersebut. Game yang sudah di-preset
 * tidak lagi merespons input (mode beku).
 */
export function applyShot(game, shot) {
  if (shot === 1) return applyShotOne(game);
  if (shot === 2) return applyShotTwo(game);
  if (shot === 3) return applyShotThree(game);
  return game.time;
}

/** Shot 1 — cover: peti terbuka, 2 objek, Darma dekat peti, kursor di lampu. */
function applyShotOne(game) {
  game.puzzle = createPuzzleState();
  game.puzzle.stage = 3;
  game.puzzle.hintGiven = true;
  game.puzzle.paintingShifted = true;
  game.puzzle.keyTaken = true;
  game.puzzle.chestOpen = true;
  game.puzzle.oilTaken = true;
  game.darma.x = 848;
  game.darma.targetX = 848;
  game.darma.walking = true;
  game.darma.phase = Math.PI / 2;
  game.darma.facing = 1;
  game.dialog = oilFoundDialogue();
  game.toast = null;
  game.cursorOverride = { x: 640, y: 118, verb: 'Nyalakan' };
  game.hover = 'lamp';
  game.frozen = true;
  game.time = SHOT_TIMES[1];
  return SHOT_TIMES[1];
}

/** Shot 2 — awal: dialog pembuka, inventory kosong, Darma di rumah. */
function applyShotTwo(game) {
  game.puzzle = createPuzzleState();
  game.darma.x = 258;
  game.darma.targetX = 258;
  game.darma.walking = false;
  game.darma.phase = 0;
  game.dialog = openingDialogue();
  game.toast = null;
  game.cursorOverride = { x: 258, y: 240, verb: 'Bicara' };
  game.hover = 'darma';
  game.frozen = true;
  game.time = SHOT_TIMES[2];
  return SHOT_TIMES[2];
}

/** Shot 3 — akhir: lampu menyala, berkas emas, spanduk SENJA TERJAGA. */
function applyShotThree(game) {
  game.puzzle = createPuzzleState();
  game.puzzle.stage = 4;
  game.puzzle.hintGiven = true;
  game.puzzle.paintingShifted = true;
  game.puzzle.keyTaken = true;
  game.puzzle.chestOpen = true;
  game.puzzle.oilTaken = true;
  game.puzzle.lampLit = true;
  game.darma.x = 258;
  game.darma.targetX = 258;
  game.darma.walking = false;
  game.darma.phase = 0;
  game.dialog = darmaDialogue(4);
  game.toast = null;
  game.cursorOverride = null;
  game.hover = null;
  game.mouse = { x: 640, y: 220, inside: false };
  game.frozen = true;
  game.time = SHOT_TIMES[3];
  return SHOT_TIMES[3];
}
