// main.js — titik masuk Mercusuar Tanjung Senja: merakit state game,
// mengeksekusi aksi hotspot (Pak Darma berjalan dulu, aksi menyusul saat
// tiba), mengelola loop requestAnimationFrame dan seluruh input.

import { DARMA_HOME_X, DARMA_MAX_X, DARMA_MIN_X, ENDING_RESTART_BTN, INVENTORY_SLOTS } from './layout.js';
import { buildLighthouseTextures } from './textures.js';
import {
  createPuzzleState,
  inspectPainting,
  interactChest,
  interactLamp,
  readLogbook,
  talkToDarma,
} from './puzzle.js';
import {
  chestDialogue,
  darmaDialogue,
  lampDialogue,
  logbookDialogue,
  openingDialogue,
  paintingDialogue,
  toastMessageFor,
  wrongItemDialogue,
} from './dialog.js';
import { createDarmaState, updateDarmaWalk, walkDarmaTo } from './character.js';
import { createInventoryState, toggleInventorySlot } from './inventory.js';
import { HIT_ORDER, hotspotAt, isFloorPoint, walkTargetFor } from './hotspots.js';
import { isCloseLogbookHit, isInsideLogbookPanel } from './logbook.js';
import { attachGameInput } from './input.js';
import { drawGameFrame } from './render-hud.js';
import { applyShotPreset, parseShotNumber } from './shots.js';

export function createMercusuarGame() {
  return {
    texture: buildLighthouseTextures(),
    puzzle: createPuzzleState(),
    darma: createDarmaState(DARMA_HOME_X),
    inventory: createInventoryState(),
    dialog: openingDialogue(),
    logbookOpen: false,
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
  };
}

function showToast(game, event) {
  const text = toastMessageFor(event);
  if (text) game.toast = { text, at: game.time };
}

function pulseHotspot(game, id) {
  game.pulse = { id, at: game.time };
}

// Menjalankan aksi hotspot sekarang juga (Darma sudah di posisi / memang diam).
export function executeHotspotAction(game, id, selectedItem) {
  const puzzle = game.puzzle;

  if (id === 'darma') {
    const phase = talkToDarma(puzzle);
    game.dialog = darmaDialogue(phase);
    return;
  }

  // Validasi salah item: benda terpilih hanya cocok di satu hotspot.
  if (selectedItem === 'key' && id !== 'chest') {
    game.dialog = wrongItemDialogue('key', id);
    game.inventory.selected = null;
    pulseHotspot(game, id);
    return;
  }
  if (selectedItem === 'oil' && id !== 'lamp') {
    game.dialog = wrongItemDialogue('oil', id);
    game.inventory.selected = null;
    pulseHotspot(game, id);
    return;
  }

  if (id === 'logbook') {
    const result = readLogbook(puzzle);
    game.logbookOpen = true;
    game.dialog = logbookDialogue(result === 'code_found');
    showToast(game, result);
    return;
  }
  if (id === 'painting') {
    const result = inspectPainting(puzzle);
    game.dialog = paintingDialogue(result);
    showToast(game, result);
    return;
  }
  if (id === 'chest') {
    const result = interactChest(puzzle);
    if (result === 'opened' || result === 'oil_taken') game.inventory.selected = null;
    game.dialog = chestDialogue(result);
    showToast(game, result);
    return;
  }
  if (id === 'lamp') {
    const result = interactLamp(puzzle);
    if (result === 'lit') game.inventory.selected = null;
    game.dialog = lampDialogue(result, puzzle);
    showToast(game, result);
  }
}

function activateHotspot(game, id) {
  if (id === 'darma') {
    executeHotspotAction(game, 'darma', null);
    return;
  }
  const item = game.inventory.selected;
  walkDarmaTo(game.darma, walkTargetFor(id, game.darma.x));
  if (Math.abs(game.darma.targetX - game.darma.x) <= 2) {
    executeHotspotAction(game, id, item);
  } else {
    game.pendingAction = { id, item };
  }
}

function pointInRect(x, y, rect) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

function handleClick(game, x, y, resetGame) {
  if (game.frozen) return;

  if (game.logbookOpen) {
    if (isCloseLogbookHit(x, y) || !isInsideLogbookPanel(x, y)) {
      game.logbookOpen = false;
      game.hover = hotspotAt(x, y, game.darma.x);
    }
    return;
  }

  if (game.puzzle.lampLit && pointInRect(x, y, ENDING_RESTART_BTN)) {
    resetGame();
    return;
  }

  for (let i = 0; i < INVENTORY_SLOTS.length; i += 1) {
    if (pointInRect(x, y, INVENTORY_SLOTS[i])) {
      toggleInventorySlot(game.inventory, game.puzzle, i);
      return;
    }
  }

  const hitId = hotspotAt(x, y, game.darma.x);
  if (hitId) {
    activateHotspot(game, hitId);
    return;
  }

  if (isFloorPoint(x, y)) {
    const targetX = Math.max(DARMA_MIN_X, Math.min(DARMA_MAX_X, x));
    walkDarmaTo(game.darma, targetX);
    game.pendingAction = null;
    game.ripples.push({ x: targetX, y: 362, at: game.time });
    if (game.ripples.length > 6) game.ripples.splice(0, game.ripples.length - 6);
  }
}

function handleKey(game, event, resetGame) {
  if (event.key === 'Tab') {
    if (game.frozen || game.logbookOpen) return;
    event.preventDefault();
    const current = game.focusId ? HIT_ORDER.indexOf(game.focusId) : -1;
    const next = HIT_ORDER[(current + 1) % HIT_ORDER.length];
    game.focusId = next;
    game.hover = next;
    return;
  }
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    if (game.logbookOpen) {
      game.logbookOpen = false;
      return;
    }
    if (!game.frozen && game.focusId) activateHotspot(game, game.focusId);
    return;
  }
  if (event.key === '1' || event.key === '2') {
    if (game.frozen || game.logbookOpen) return;
    toggleInventorySlot(game.inventory, game.puzzle, Number(event.key) - 1);
    return;
  }
  if (event.key === 'Escape') {
    if (game.logbookOpen) {
      game.logbookOpen = false;
    } else {
      game.inventory.selected = null;
      game.focusId = null;
    }
    return;
  }
  if ((event.key === 'r' || event.key === 'R') && !game.frozen) {
    resetGame();
  }
}

export function bootBrowserGame() {
  const canvas = document.getElementById('game-canvas');
  if (!canvas) return null;
  const ctx = canvas.getContext('2d');
  let game = createMercusuarGame();

  const shotNumber = parseShotNumber(window.location.search);
  if (shotNumber !== null) applyShotPreset(game, shotNumber);

  const resetGame = () => {
    game = createMercusuarGame();
  };

  attachGameInput(canvas, {
    onMove: (x, y) => {
      game.mouse = { x, y, inside: true };
      if (!game.logbookOpen) game.hover = hotspotAt(x, y, game.darma.x);
    },
    onLeave: () => {
      game.mouse.inside = false;
      game.hover = null;
    },
    onClick: (x, y) => {
      handleClick(game, x, y, resetGame);
    },
    onKey: (event) => {
      handleKey(game, event, resetGame);
    },
  });

  let prevTimestamp = null;
  const tick = (timestamp) => {
    if (prevTimestamp === null) prevTimestamp = timestamp;
    const dt = Math.min(0.05, (timestamp - prevTimestamp) / 1000);
    prevTimestamp = timestamp;
    if (!game.frozen) {
      game.time += dt;
      const arrived = updateDarmaWalk(game.darma, dt);
      if (arrived && game.pendingAction) {
        const act = game.pendingAction;
        game.pendingAction = null;
        executeHotspotAction(game, act.id, act.item);
      }
      if (game.mouse.inside && !game.logbookOpen) {
        game.hover = hotspotAt(game.mouse.x, game.mouse.y, game.darma.x);
      }
      game.ripples = game.ripples.filter((r) => game.time - r.at <= 1);
    }
    drawGameFrame(ctx, game, game.time);
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  return game;
}

bootBrowserGame();
