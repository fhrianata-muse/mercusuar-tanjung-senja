// Pengelolaan input mouse & keyboard dengan kursor kontekstual yang berubah per hotspot.
// Menjamin respon seketika tanpa jeda saat klik hotspot, memilih inventory, atau navigasi keyboard.

import { getHotspotActionPrompt, hitTestHotspot, HOTSPOTS } from './hotspots.js';
import { hitTestInventorySlot, INVENTORY_SLOTS } from './inventory.js';
import { ITEM_IDS } from './puzzle.js';

/**
 * Membuat state input awal (koordinat pointer, hotspot sorot, dan fokus keyboard).
 */
export function createInputState() {
  return {
    pointerX: 640,
    pointerY: 220,
    hoveredHotspotId: null,
    hoveredSlotIndex: -1,
    hoveredRestart: false,
    keyboardIndex: 0,
  };
}

/**
 * Mengembalikan informasi kursor dinamis (jenis ikon + teks aksi singkat) untuk posisi pointer saat ini.
 */
export function getCursorFeedback(inputState, puzzleState) {
  if (inputState.hoveredRestart && puzzleState.lampLit) {
    return { kind: 'use', text: 'Main Lagi [R]' };
  }

  if (inputState.hoveredSlotIndex >= 0) {
    const slot = INVENTORY_SLOTS[inputState.hoveredSlotIndex];
    if (slot && puzzleState.inventory.includes(slot.itemId)) {
      const selected = puzzleState.selectedItem === slot.itemId;
      return {
        kind: 'use',
        text: selected ? `Batal Pilih: ${slot.label}` : `Pilih: ${slot.label}`,
      };
    }
    return { kind: 'default', text: 'Slot Kosong' };
  }

  if (inputState.hoveredHotspotId) {
    const hotspot = HOTSPOTS.find((h) => h.id === inputState.hoveredHotspotId);
    const prompt = getHotspotActionPrompt(hotspot, puzzleState);
    return { kind: prompt.cursorKind, text: prompt.verb };
  }

  if (puzzleState.selectedItem === ITEM_IDS.KEY) {
    return { kind: 'carry_key', text: 'Kunci Kuningan' };
  }
  if (puzzleState.selectedItem === ITEM_IDS.OIL) {
    return { kind: 'carry_oil', text: 'Minyak Lampu' };
  }
  return { kind: 'default', text: '' };
}

/**
 * Mengonversi koordinat klien layar menjadi koordinat logis kanvas 1280x480.
 */
function toCanvasCoordinates(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  return {
    x: (clientX - rect.left) * scaleX,
    y: (clientY - rect.top) * scaleY,
  };
}

/**
 * Memperbarui state hover berdasarkan koordinat pointer terkini.
 */
function updateHoverTargets(inputState, puzzleState, restartBounds) {
  const { pointerX, pointerY } = inputState;

  inputState.hoveredRestart =
    puzzleState.lampLit &&
    restartBounds &&
    pointerX >= restartBounds.x &&
    pointerX <= restartBounds.x + restartBounds.w &&
    pointerY >= restartBounds.y &&
    pointerY <= restartBounds.y + restartBounds.h;

  if (inputState.hoveredRestart) {
    inputState.hoveredHotspotId = null;
    inputState.hoveredSlotIndex = -1;
    return;
  }

  const slot = hitTestInventorySlot(pointerX, pointerY);
  if (slot) {
    inputState.hoveredSlotIndex = slot.index;
    inputState.hoveredHotspotId = null;
    return;
  }

  inputState.hoveredSlotIndex = -1;
  // Batas Pak Darma mengikuti posisi berjalannya — teruskan puzzleState ke hit-test.
  const spot = hitTestHotspot(pointerX, pointerY, puzzleState);
  inputState.hoveredHotspotId = spot ? spot.id : null;
}

/**
 * Mengikat event mouse dan keyboard ke kanvas permainan.
 */
export function bindGameInput(canvas, inputState, puzzleState, callbacks) {
  function handleMove(event) {
    const pos = toCanvasCoordinates(canvas, event.clientX, event.clientY);
    inputState.pointerX = pos.x;
    inputState.pointerY = pos.y;
    updateHoverTargets(inputState, puzzleState, callbacks.getRestartBounds());
  }

  function handleClick(event) {
    const pos = toCanvasCoordinates(canvas, event.clientX, event.clientY);
    inputState.pointerX = pos.x;
    inputState.pointerY = pos.y;
    updateHoverTargets(inputState, puzzleState, callbacks.getRestartBounds());

    if (inputState.hoveredRestart) {
      callbacks.onRestart();
      return;
    }

    if (inputState.hoveredSlotIndex >= 0) {
      const slot = INVENTORY_SLOTS[inputState.hoveredSlotIndex];
      if (slot && puzzleState.inventory.includes(slot.itemId)) {
        callbacks.onToggleItem(slot.itemId);
      }
      return;
    }

    if (inputState.hoveredHotspotId) {
      callbacks.onHotspotClick(inputState.hoveredHotspotId);
      return;
    }

    // Klik lantai papan: Darma berjalan ke titik itu + riak langkah instan
    if (pos.y >= 324 && pos.y <= 374) {
      puzzleState.walkTargetX = Math.max(120, Math.min(1160, pos.x));
      puzzleState.footstepRipple = { x: pos.x, y: pos.y, timer: 0.45 };
    }
  }

  function handleKeyDown(event) {
    if (event.key === 'Tab') {
      event.preventDefault();
      inputState.keyboardIndex = (inputState.keyboardIndex + 1) % HOTSPOTS.length;
      const spot = HOTSPOTS[inputState.keyboardIndex];
      inputState.hoveredHotspotId = spot.id;
      inputState.hoveredSlotIndex = -1;
      inputState.pointerX = spot.bounds.x + spot.bounds.w / 2;
      inputState.pointerY = spot.bounds.y + spot.bounds.h / 2;
      return;
    }

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (inputState.hoveredHotspotId) {
        callbacks.onHotspotClick(inputState.hoveredHotspotId);
      } else {
        const spot = HOTSPOTS[inputState.keyboardIndex] ?? HOTSPOTS[0];
        inputState.hoveredHotspotId = spot.id;
        callbacks.onHotspotClick(spot.id);
      }
      return;
    }

    if (event.key === '1') {
      if (puzzleState.inventory.includes(ITEM_IDS.KEY)) {
        callbacks.onToggleItem(ITEM_IDS.KEY);
      }
      return;
    }

    if (event.key === '2') {
      if (puzzleState.inventory.includes(ITEM_IDS.OIL)) {
        callbacks.onToggleItem(ITEM_IDS.OIL);
      }
      return;
    }

    if (event.key === 'r' || event.key === 'R') {
      callbacks.onRestart();
    }
  }

  canvas.addEventListener('mousemove', handleMove);
  canvas.addEventListener('click', handleClick);
  window.addEventListener('keydown', handleKeyDown);

  return function unbindInput() {
    canvas.removeEventListener('mousemove', handleMove);
    canvas.removeEventListener('click', handleClick);
    window.removeEventListener('keydown', handleKeyDown);
  };
}
