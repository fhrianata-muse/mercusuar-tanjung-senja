// shots.js — parser ?shot=1|2|3 dan tiga preset state/waktu beku yang
// deterministik untuk pemotretan dossier. Preset menyusun ulang state puzzle
// persis seperti capaian main sah pada tahap cerita yang sama.

import { chestDialogue, darmaDialogue } from './dialog.js';

export const SHOT_FROZEN_TIMES = { 1: 2.8, 2: 1.6, 3: 4.2 };

export function parseShotNumber(search) {
  const params = new URLSearchParams(search);
  const raw = params.get('shot');
  if (raw === '1' || raw === '2' || raw === '3') return Number(raw);
  return null;
}

function setPuzzle(game, flags) {
  Object.assign(game.puzzle, {
    talkedToDarma: false,
    logbookRead: false,
    paintingShifted: false,
    keyTaken: false,
    chestOpen: false,
    oilTaken: false,
    lampLit: false,
    ...flags,
  });
}

function setDarma(game, darma) {
  Object.assign(game.darma, {
    x: 236,
    targetX: 236,
    walking: false,
    phase: 0,
    facing: 1,
    bob: 0,
    ...darma,
  });
}

export function applyShotPreset(game, shotNumber) {
  game.frozen = true;
  game.toast = null;
  game.time = SHOT_FROZEN_TIMES[shotNumber] ?? 0;
  game.logbookOpen = false;
  game.hover = null;
  game.cursorOverride = null;

  if (shotNumber === 1) {
    setPuzzle(game, {
      talkedToDarma: true,
      logbookRead: true,
      paintingShifted: true,
      keyTaken: true,
      chestOpen: true,
      oilTaken: true,
    });
    setDarma(game, { x: 1012, targetX: 1012, walking: true, phase: Math.PI * 0.45, facing: 1 });
    game.darma.bob = Math.abs(Math.sin(game.darma.phase)) * 3.2;
    game.dialog = chestDialogue('oil_taken');
    game.hover = 'lamp';
    game.cursorOverride = { x: 640, y: 120, verb: 'Nyalakan' };
  } else if (shotNumber === 2) {
    setPuzzle(game, {
      talkedToDarma: true,
      logbookRead: true,
      paintingShifted: true,
      keyTaken: true,
    });
    setDarma(game, { x: 788, targetX: 788 });
    game.dialog = darmaDialogue('both_ready');
    game.logbookOpen = true;
    game.cursorOverride = { x: 962, y: 50, verb: 'Tutup' };
  } else if (shotNumber === 3) {
    setPuzzle(game, {
      talkedToDarma: true,
      logbookRead: true,
      paintingShifted: true,
      keyTaken: true,
      chestOpen: true,
      oilTaken: true,
      lampLit: true,
    });
    setDarma(game, { x: 236, targetX: 236 });
    game.dialog = darmaDialogue('lit');
    game.mouse = { x: 640, y: 220, inside: false };
  }
  return game;
}
