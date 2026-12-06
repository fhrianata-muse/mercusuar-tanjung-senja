// Mesin state puzzle cerita untuk Mercusuar Tanjung Senja.
// Semua transisi berakar dari narasi (bukan kombinasi acak) dan mencatat memori progres NPC.

export const PUZZLE_STAGES = Object.freeze({
  INTRO: 0,       // Awal: belum bicara soal petunjuk kunci
  HINT_GIVEN: 1,  // Pak Darma sudah memberi petunjuk lukisan pinisi
  KEY_FOUND: 2,   // Kunci Kuningan diperoleh dari balik lukisan
  OIL_FOUND: 3,   // Peti kayu terbuka, Minyak Lampu diperoleh
  LAMP_LIT: 4,    // Lampu Fresnel menyala, sorot menyapu laut ("Senja Terjaga")
});

export const ITEM_IDS = Object.freeze({
  KEY: 'kunci_kuningan',
  OIL: 'minyak_lampu',
});

/**
 * Membuat state awal permainan yang bersih dan deterministik.
 */
export function createInitialPuzzleState() {
  return {
    stage: PUZZLE_STAGES.INTRO,
    inventory: [],
    selectedItem: null,
    paintingShifted: false,
    chestOpen: false,
    lampLit: false,
    keyUsed: false,
    oilUsed: false,
    talkCount: 0,
    // Posisi berjalan Pak Darma: ia berjalan ke titik klik / hotspot yang diklik.
    darmaX: 258,
    walkTargetX: null,
    walking: false,
    walkPhase: 0,
    inspected: {
      pak_darma: false,
      lukisan: false,
      peti: false,
      lampu: false,
    },
    lastActionToast: '',
    toastTimer: 0,
    pulseHotspotId: null,
    pulseTimer: 0,
    footstepRipple: null,
  };
}

/**
 * Mengembalikan seluruh state puzzle ke awal permainan (untuk tombol Main Lagi / tombol R).
 */
export function resetPuzzleState(state) {
  const fresh = createInitialPuzzleState();
  Object.assign(state, fresh);
  return state;
}

/**
 * Memeriksa apakah objek tertentu sudah dimiliki pemain dalam inventory.
 */
export function hasInventoryItem(state, itemId) {
  return state.inventory.includes(itemId);
}

/**
 * Menambahkan objek ke inventory tanpa duplikasi.
 */
function grantInventoryItem(state, itemId) {
  if (!state.inventory.includes(itemId)) {
    state.inventory.push(itemId);
  }
}

/**
 * Memicu denyut sorot umpan balik instan di hotspot yang baru diklik.
 */
function triggerActionFeedback(state, hotspotId, toastText) {
  state.pulseHotspotId = hotspotId;
  state.pulseTimer = 0.85;
  state.lastActionToast = toastText;
  state.toastTimer = 2.6;
}

/**
 * Mengevaluasi interaksi pemain terhadap hotspot tertentu dan mengembalikan hasil narasi + perubahan state.
 */
export function evaluatePuzzleTransition(state, hotspotId) {
  const selected = state.selectedItem;

  if (hotspotId === 'pak_darma') {
    state.inspected.pak_darma = true;
    state.talkCount += 1;

    if (state.stage === PUZZLE_STAGES.INTRO) {
      state.stage = PUZZLE_STAGES.HINT_GIVEN;
      triggerActionFeedback(state, 'pak_darma', 'Petunjuk didapat: ada yang tersembunyi di ruangan ini');
      return { kind: 'darma_hint', speaker: 'Pak Darma' };
    }
    if (state.stage === PUZZLE_STAGES.HINT_GIVEN) {
      triggerActionFeedback(state, 'pak_darma', 'Pak Darma menunjuk dinding batu di sekitarku');
      return { kind: 'darma_remind_painting', speaker: 'Pak Darma' };
    }
    if (state.stage === PUZZLE_STAGES.KEY_FOUND) {
      triggerActionFeedback(state, 'pak_darma', 'Pak Darma mengingat kunci peninggalan ayahnya');
      return { kind: 'darma_after_key', speaker: 'Pak Darma' };
    }
    if (state.stage === PUZZLE_STAGES.OIL_FOUND) {
      triggerActionFeedback(state, 'pak_darma', 'Pak Darma meminta menyalakan lampu');
      return { kind: 'darma_after_oil', speaker: 'Pak Darma' };
    }
    triggerActionFeedback(state, 'pak_darma', 'Senja terjaga bersama Pak Darma');
    return { kind: 'darma_victory', speaker: 'Pak Darma' };
  }

  if (hotspotId === 'lukisan') {
    const seenBefore = state.inspected.lukisan;
    state.inspected.lukisan = true;

    if (state.stage === PUZZLE_STAGES.INTRO) {
      triggerActionFeedback(state, 'lukisan', 'Lukisan pinisi tua bergantung miring');
      return {
        kind: seenBefore ? 'painting_reexamine' : 'painting_before_hint',
        speaker: 'Catatan Magang',
      };
    }

    if (state.stage === PUZZLE_STAGES.HINT_GIVEN && !state.paintingShifted) {
      state.paintingShifted = true;
      grantInventoryItem(state, ITEM_IDS.KEY);
      state.selectedItem = ITEM_IDS.KEY;
      state.stage = PUZZLE_STAGES.KEY_FOUND;
      triggerActionFeedback(state, 'lukisan', '+ Kunci Kuningan masuk ke Tas Magang');
      return { kind: 'painting_found_key', speaker: 'Catatan Magang' };
    }

    triggerActionFeedback(state, 'lukisan', 'Ceruk batu di balik lukisan kini kosong');
    return { kind: 'painting_after_key', speaker: 'Catatan Magang' };
  }

  if (hotspotId === 'peti') {
    const seenBefore = state.inspected.peti;
    state.inspected.peti = true;

    if (!state.chestOpen) {
      if (hasInventoryItem(state, ITEM_IDS.KEY)) {
        state.chestOpen = true;
        state.keyUsed = true;
        grantInventoryItem(state, ITEM_IDS.OIL);
        state.selectedItem = ITEM_IDS.OIL;
        state.stage = PUZZLE_STAGES.OIL_FOUND;
        triggerActionFeedback(state, 'peti', '+ Minyak Lampu diambil dari peti kayu');
        return { kind: 'chest_unlocked', speaker: 'Catatan Magang' };
      }
      triggerActionFeedback(state, 'peti', 'Peti terkunci gembok kuningan');
      return {
        kind: seenBefore ? 'chest_locked_again' : 'chest_locked',
        speaker: 'Catatan Magang',
      };
    }

    triggerActionFeedback(state, 'peti', 'Peti kayu sudah terbuka');
    return { kind: 'chest_empty', speaker: 'Catatan Magang' };
  }

  if (hotspotId === 'lampu') {
    const seenBefore = state.inspected.lampu;
    state.inspected.lampu = true;

    if (state.lampLit) {
      triggerActionFeedback(state, 'lampu', 'Lensa Fresnel memancarkan cahaya ke selat');
      return { kind: 'lamp_already_lit', speaker: 'Catatan Magang' };
    }

    if (hasInventoryItem(state, ITEM_IDS.OIL)) {
      state.lampLit = true;
      state.oilUsed = true;
      state.selectedItem = null;
      state.stage = PUZZLE_STAGES.LAMP_LIT;
      triggerActionFeedback(state, 'lampu', 'Lampu menyala! Senja Terjaga');
      return { kind: 'lamp_ignited', speaker: 'Pak Darma' };
    }

    if (selected === ITEM_IDS.KEY) {
      triggerActionFeedback(state, 'lampu', 'Kunci bukan untuk sumbu lampu');
      return { kind: 'lamp_wrong_key', speaker: 'Catatan Magang' };
    }

    triggerActionFeedback(state, 'lampu', 'Tangki minyak lampu masih kering');
    return {
      kind: seenBefore ? 'lamp_dry_again' : 'lamp_dry',
      speaker: 'Catatan Magang',
    };
  }

  return { kind: 'none', speaker: 'Catatan Magang' };
}
