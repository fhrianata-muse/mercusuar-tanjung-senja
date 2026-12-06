// Mode screenshot staged deterministik (?shot=1|2|3) untuk evaluasi visual dan contact sheet.
// Membekukan waktu animasi pada nilai tetap t sehingga setiap pemanggilan merender frame identik.

import { setDialogByKey } from './dialog.js';
import { ITEM_IDS, PUZZLE_STAGES } from './puzzle.js';

/**
 * Membaca parameter query ?shot=1|2|3 dari URL browser.
 * Mengembalikan nomor shot (1, 2, atau 3) atau null untuk mode bermain normal.
 */
export function parseShotNumber(searchString) {
  const params = new URLSearchParams(searchString);
  const raw = params.get('shot');
  if (raw === '1' || raw === '2' || raw === '3') {
    return Number(raw);
  }
  return null;
}

/**
 * Mengatur seluruh state permainan, dialog, dan posisi kursor ke keadaan tetap untuk shot 1, 2, atau 3.
 * Mengembalikan waktu tetap (frozenTimeSec) agar animasi dibekukan secara deterministik.
 */
export function applyStagedShotState(shotNumber, puzzleState, dialogState, inputState) {
  if (shotNumber === 1) {
    // Shot 1 (COVER — file 1-*, pertama menurut nama): kunci ditemukan, lukisan
    // bergeser, peti terbuka, 2 objek di inventory, Darma sudah berjalan ke peti.
    // Frame dengan keenam elemen kriteria 1 sekaligus (seperti shot 3).
    puzzleState.stage = PUZZLE_STAGES.OIL_FOUND;
    puzzleState.inventory = [ITEM_IDS.KEY, ITEM_IDS.OIL];
    puzzleState.selectedItem = ITEM_IDS.OIL;
    puzzleState.paintingShifted = true;
    puzzleState.chestOpen = true;
    puzzleState.lampLit = false;
    puzzleState.keyUsed = true;
    puzzleState.oilUsed = false;
    puzzleState.pulseHotspotId = 'peti';
    puzzleState.pulseTimer = 0.45;
    puzzleState.lastActionToast = '+ Minyak Lampu diambil dari peti kayu';
    puzzleState.toastTimer = 2.0;
    // Darma berdiri di kiri peti (berjalan ke sana: target 1048-200=848), pose mid-stride
    puzzleState.darmaX = 848;
    puzzleState.walkTargetX = null;
    puzzleState.walking = true;
    puzzleState.walkPhase = 0.5;
    puzzleState.footstepRipple = { x: 848, y: 347, timer: 0.2 };

    setDialogByKey(dialogState, 'darma_after_oil');

    inputState.pointerX = 674;
    inputState.pointerY = 128;
    inputState.hoveredHotspotId = 'lampu';
    inputState.hoveredSlotIndex = -1;
    inputState.hoveredRestart = false;
    return 2.8;
  }

  if (shotNumber === 2) {
    // Shot 2: awal permainan — dialog Pak Darma, 3 hotspot jelas aktif, inventory kosong
    puzzleState.stage = PUZZLE_STAGES.INTRO;
    puzzleState.inventory = [];
    puzzleState.selectedItem = null;
    puzzleState.paintingShifted = false;
    puzzleState.chestOpen = false;
    puzzleState.lampLit = false;
    puzzleState.keyUsed = false;
    puzzleState.oilUsed = false;
    puzzleState.pulseHotspotId = null;
    puzzleState.pulseTimer = 0;
    puzzleState.lastActionToast = '';
    puzzleState.toastTimer = 0;
    puzzleState.darmaX = 258;
    puzzleState.walkTargetX = null;
    puzzleState.walking = false;
    puzzleState.walkPhase = 0;
    puzzleState.footstepRipple = null;

    setDialogByKey(dialogState, 'opening');

    inputState.pointerX = 292;
    inputState.pointerY = 205;
    inputState.hoveredHotspotId = 'pak_darma';
    inputState.hoveredSlotIndex = -1;
    inputState.hoveredRestart = false;
    return 1.4;
  }

  // Shot 3 (Akhir): lampu menyala, sorot emas menyapu laut senja, layar akhir "Senja Terjaga"
  puzzleState.stage = PUZZLE_STAGES.LAMP_LIT;
  puzzleState.inventory = [ITEM_IDS.KEY, ITEM_IDS.OIL];
  puzzleState.selectedItem = null;
  puzzleState.paintingShifted = true;
  puzzleState.chestOpen = true;
  puzzleState.lampLit = true;
  puzzleState.keyUsed = true;
  puzzleState.oilUsed = true;
  puzzleState.pulseHotspotId = null;
  puzzleState.pulseTimer = 0;
  puzzleState.lastActionToast = '';
  puzzleState.toastTimer = 0;
  puzzleState.darmaX = 258;
  puzzleState.walkTargetX = null;
  puzzleState.walking = false;
  puzzleState.walkPhase = 0;
  puzzleState.footstepRipple = null;

  setDialogByKey(dialogState, 'lamp_ignited');

  inputState.pointerX = 1138;
  inputState.pointerY = 116;
  inputState.hoveredHotspotId = null;
  inputState.hoveredSlotIndex = -1;
  // hoveredRestart sengaja false: label kursor "Main Lagi [R]" menumpuk teks tombol bila true
  inputState.hoveredRestart = false;
  return 4.2;
}
