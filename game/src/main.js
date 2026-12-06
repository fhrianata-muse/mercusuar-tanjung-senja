// Titik masuk utama game Mercusuar Tanjung Senja.
// Mengelola state utama, loop animasi deterministik, interaksi, dan mode screenshot ?shot=1|2|3.

import { createDialogState, setDialogByKey } from './dialog.js';
import { bindGameInput, createInputState } from './input.js';
import {
  createInitialPuzzleState,
  evaluatePuzzleTransition,
  resetPuzzleState,
} from './puzzle.js';
import { DEFAULT_SEED } from './random.js';
import { getRestartButtonBounds, renderGameFrame } from './render.js';
import { createSceneGeometryCache } from './scene.js';
import { applyStagedShotState, parseShotNumber } from './shots.js';

/**
 * Memperbarui timer efek visual non-pemblokir secara deterministik.
 */
function stepVisualTimers(puzzleState, dt) {
  if (puzzleState.pulseTimer > 0) {
    puzzleState.pulseTimer = Math.max(0, puzzleState.pulseTimer - dt);
    if (puzzleState.pulseTimer === 0) {
      puzzleState.pulseHotspotId = null;
    }
  }
  if (puzzleState.toastTimer > 0) {
    puzzleState.toastTimer = Math.max(0, puzzleState.toastTimer - dt);
  }
  if (puzzleState.footstepRipple) {
    puzzleState.footstepRipple.timer -= dt;
    if (puzzleState.footstepRipple.timer <= 0) {
      puzzleState.footstepRipple = null;
    }
  }
}

/**
 * Memulai permainan pada elemen kanvas 1280x480.
 */
export function startMercusuarGame() {
  const canvas = document.getElementById('game-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const sceneCache = createSceneGeometryCache(DEFAULT_SEED);
  const puzzleState = createInitialPuzzleState();
  const dialogState = createDialogState();
  const inputState = createInputState();

  const shotNumber = parseShotNumber(window.location.search);

  // Mode staged screenshot (?shot=1|2|3): render satu frame beku identik setiap kali dimuat
  if (shotNumber !== null) {
    const frozenTime = applyStagedShotState(shotNumber, puzzleState, dialogState, inputState);
    renderGameFrame(ctx, sceneCache, puzzleState, dialogState, inputState, frozenTime);
    return;
  }

  // Hubungkan kontrol mouse & keyboard untuk permainan interaktif penuh
  bindGameInput(canvas, inputState, puzzleState, {
    getRestartBounds: getRestartButtonBounds,
    onHotspotClick(hotspotId) {
      const outcome = evaluatePuzzleTransition(puzzleState, hotspotId);
      if (outcome.kind !== 'none') {
        setDialogByKey(dialogState, outcome.kind);
      }
    },
    onToggleItem(itemId) {
      puzzleState.selectedItem = puzzleState.selectedItem === itemId ? null : itemId;
    },
    onRestart() {
      resetPuzzleState(puzzleState);
      setDialogByKey(dialogState, 'opening');
      inputState.hoveredRestart = false;
    },
  });

  // Loop animasi dengan langkah waktu terukur dan sepenuhnya deterministik
  let elapsedSec = 0;
  let lastTimestampMs = null;

  function animationTick(timestampMs) {
    const dt =
      lastTimestampMs === null
        ? 1 / 60
        : Math.min(0.05, Math.max(0, (timestampMs - lastTimestampMs) / 1000));
    lastTimestampMs = timestampMs;
    elapsedSec += dt;

    stepVisualTimers(puzzleState, dt);
    renderGameFrame(ctx, sceneCache, puzzleState, dialogState, inputState, elapsedSec);
    window.requestAnimationFrame(animationTick);
  }

  window.requestAnimationFrame(animationTick);
}

startMercusuarGame();
