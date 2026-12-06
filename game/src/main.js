// main.js — titik masuk game: merakit state, loop, dan klik.
//
// Alur satu klik hotspot:
//   1. Hit-test: objek statis dulu, Darma terakhir (lihat hotspots.js).
//   2. Klik Darma -> dialog langsung, tanpa jalan.
//   3. Klik lukisan/lampu/peti -> Darma berjalan ke target 200 px di sisi
//      objek; aksi dijalankan TEPAT saat ia tiba (pendingAction).
//   4. Klik lantai -> Darma berjalan ke titik itu + riak langkah.
//   5. Klik tombol Main Lagi di spanduk akhir -> restart.
//   6. Klik slot inventory -> pilih/batalkan item.
//
// Waktu game berasal dari timestamp requestAnimationFrame (bukan Date),
// supaya mode screenshot bisa membekukan waktu di nilai tetap.

import { buildSceneTexture, DARMA_HOME_X } from './scene.js';
import { createPuzzleState, talkToDarma, usePainting, useChest, useLamp } from './puzzle.js';
import {
  darmaDialogue, paintingNote, chestNote, lampNote, chestLockedDialogue,
  lampDryDialogue, keyFoundDialogue, oilFoundDialogue, lampLitDialogue,
  toastFor, openingDialogue,
} from './dialog.js';
import {
  hotspotAt, walkTargetFor, floorClicked, hotspotBox,
} from './hotspots.js';
import { createInventory, selectSlot, selectByKey } from './inventory.js';
import { createDarma, walkTo, updateDarma } from './character.js';
import { attachInput } from './input.js';
import { drawGame } from './render.js';
import { shotFromQuery, applyShot } from './shots.js';
import { INVENTORY_SLOTS } from './scene.js';

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
canvas.style.cursor = 'none';

/** Merakit satu objek game lengkap dari nol (dipakai saat boot & restart). */
export function createGame() {
  return {
    texture: buildSceneTexture(),
    puzzle: createPuzzleState(),
    darma: createDarma(DARMA_HOME_X),
    inventory: createInventory(),
    dialog: openingDialogue(),
    toast: null,
    hover: null,
    focusId: null,
    mouse: { x: 640, y: 240, inside: false },
    cursorOverride: null,
    pendingAction: null,
    ripples: [],
    pulse: null,
    frozen: false,
    time: 0,
    restartButton: null,
  };
}

let game = createGame();

// Mode screenshot: bekukan waktu + state tetap sebelum frame pertama.
const shot = shotFromQuery(window.location.search);
if (shot !== null) {
  applyShot(game, shot);
}

attachInput(canvas, {
  onClick: (x, y) => handleClick(x, y),
  onMove: (x, y) => {
    game.mouse.x = x;
    game.mouse.y = y;
    game.mouse.inside = true;
    if (!game.frozen) game.hover = hotspotAt(x, y, game.darma.x);
  },
  onLeave: () => {
    game.mouse.inside = false;
    game.hover = null;
  },
  onFocusHotspot: (id) => {
    game.focusId = id;
    game.hover = id;
  },
  onActivate: () => {
    if (game.focusId) activateHotspot(game.focusId);
  },
  onSelectSlot: (index) => {
    if (!game.frozen) selectSlot(game.inventory, game.puzzle, index);
  },
  onRestart: () => {
    if (!game.frozen) restartGame();
  },
  onEscape: () => {
    game.inventory.selected = null;
  },
});

/** Menangani satu klik di posisi kanvas (x, y). */
function handleClick(x, y) {
  if (game.frozen) return;

  // Tombol Main Lagi di spanduk akhir.
  if (game.puzzle.lampLit && game.restartButton) {
    const btn = game.restartButton;
    if (x >= btn.x && x <= btn.x + btn.w && y >= btn.y && y <= btn.y + btn.h) {
      restartGame();
      return;
    }
  }

  // Slot inventory.
  for (let i = 0; i < INVENTORY_SLOTS.length; i += 1) {
    const slot = INVENTORY_SLOTS[i];
    if (x >= slot.x && x <= slot.x + slot.w && y >= slot.y && y <= slot.y + slot.h) {
      selectSlot(game.inventory, game.puzzle, i);
      return;
    }
  }

  // Hotspot.
  const id = hotspotAt(x, y, game.darma.x);
  if (id) {
    activateHotspot(id);
    return;
  }

  // Lantai: berjalan ke titik klik + riak langkah.
  if (floorClicked(x, y)) {
    const target = Math.max(90, Math.min(1190, x));
    walkTo(game.darma, target);
    game.pendingAction = null;
    game.ripples.push({ x: target, y: 372, at: game.time });
    if (game.ripples.length > 6) game.ripples.shift();
  }
}

/**
 * Mengaktifkan sebuah hotspot: Darma langsung bicara, atau berjalan dulu
 * ke target lalu menjalankan aksinya saat tiba.
 */
function activateHotspot(id) {
  if (game.frozen) return;
  if (id === 'darma') {
    talkToDarma(game.puzzle);
    game.dialog = darmaDialogue(game.puzzle.stage);
    game.pulse = { id: 'darma', at: game.time };
    return;
  }
  const target = walkTargetFor(id, game.darma.x);
  game.pendingAction = id;
  walkTo(game.darma, target);
}

/**
 * Menjalankan aksi hotspot yang tertunda — dipanggil tepat saat Darma
 * tiba di target jalannya. Setiap hasil memperbarui dialog, toast, dan
 * denyut hotspot.
 */
function runPendingAction(id) {
  const puzzle = game.puzzle;
  if (id === 'painting') {
    const result = usePainting(puzzle);
    if (result === 'key') {
      game.dialog = keyFoundDialogue();
      showToast('key');
    } else {
      game.dialog = paintingNote(puzzle.paintingShifted);
    }
  } else if (id === 'chest') {
    const result = useChest(puzzle);
    if (result === 'oil') {
      game.dialog = oilFoundDialogue();
      showToast('oil');
    } else if (result === 'locked') {
      game.dialog = chestLockedDialogue();
      showToast('locked');
    } else {
      game.dialog = chestNote(true);
    }
  } else if (id === 'lamp') {
    const result = useLamp(puzzle);
    if (result === 'lit') {
      game.dialog = lampLitDialogue();
      showToast('lit');
    } else if (result === 'dry') {
      game.dialog = lampDryDialogue();
      showToast('dry');
    } else {
      game.dialog = lampNote(true);
    }
  }
  game.pulse = { id, at: game.time };
  game.pendingAction = null;
}

/** Menampilkan toast singkat di kanan-atas selama 2,5 detik. */
function showToast(event) {
  game.toast = { text: toastFor(event), at: game.time };
}

/** Mengembalikan game ke awal: state baru, dialog pembuka. */
function restartGame() {
  game = createGame();
}

/* ------------------------------------------------------------------ */
/* Loop utama                                                          */
/* ------------------------------------------------------------------ */

let lastTimestamp = null;

/** Satu frame: majukan waktu, gerakan Darma, lalu gambar. */
function frame(timestamp) {
  if (lastTimestamp === null) lastTimestamp = timestamp;
  const dt = Math.min(0.05, (timestamp - lastTimestamp) / 1000);
  lastTimestamp = timestamp;

  if (!game.frozen) {
    game.time += dt;
    const arrived = updateDarma(game.darma, dt);
    if (arrived && game.pendingAction) runPendingAction(game.pendingAction);
    // Hover mengikuti posisi Darma yang bergerak (kotak kliknya ikut).
    if (game.mouse.inside) game.hover = hotspotAt(game.mouse.x, game.mouse.y, game.darma.x);
  }

  drawGame(ctx, game, game.time);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
