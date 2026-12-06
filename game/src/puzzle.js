// puzzle.js — mesin state rantai puzzle empat langkah.
//
// Tahap cerita (stage) berjalan 0 -> 4 dan tidak pernah mundur, kecuali
// restart yang mengembalikan semuanya ke 0:
//
//   0  awal: lampu mati, belum bicara dengan Pak Darma
//   1  petunjuk didapat: Darma memberi petunjuk samar
//   2  Kunci Kuningan didapat dari balik lukisan pinisi
//   3  Minyak Lampu didapat dari peti yang terbuka
//   4  lampu menyala: SENJA TERJAGA, game selesai
//
// File ini murni logika: tidak menggambar apa pun dan tidak menyentuh DOM,
// supaya aturan rantai bisa diuji dari Node tanpa browser.

/** State puzzle baru, persis seperti saat game pertama dibuka. */
export function createPuzzleState() {
  return {
    stage: 0,
    hintGiven: false,
    keyTaken: false,
    chestOpen: false,
    oilTaken: false,
    lampLit: false,
    paintingShifted: false,
  };
}

/** Apakah rantai sudah selesai (lampu menyala)? */
export function isFinished(puzzle) {
  return puzzle.stage >= 4;
}

/** Apakah pemain sudah memegang Kunci Kuningan? */
export function hasKey(puzzle) {
  return puzzle.keyTaken;
}

/** Apakah pemain sudah memegang Minyak Lampu? */
export function hasOil(puzzle) {
  return puzzle.oilTaken;
}

/**
 * Hasil bicara dengan Pak Darma: memberi petunjuk samar di tahap 0 dan
 * memajukan stage 0 -> 1. Di tahap lain hanya mengembalikan dialog yang
 * cocok dengan tahap berjalan; stage tidak berubah.
 */
export function talkToDarma(puzzle) {
  if (puzzle.stage === 0) {
    puzzle.hintGiven = true;
    puzzle.stage = 1;
    return 'hint';
  }
  return 'repeat';
}

/**
 * Hasil klik lukisan pinisi. Klik pertama SELALU berhasil: lukisan
 * bergeser, kunci masuk inventory, stage maju ke 2. Pemain yang sudah
 * bicara dengan Pak Darma datang berbekal petunjuk samar; pemain yang
 * menjelajah sendiri menemukannya dari bingkai yang miring — kedua jalur
 * sama-sama sah, dan kunci tidak pernah terkunci di balik dialog.
 * Klik sesudah kunci diambil hanya observasi.
 */
export function usePainting(puzzle) {
  if (puzzle.keyTaken) return 'already';
  puzzle.paintingShifted = true;
  puzzle.keyTaken = true;
  puzzle.stage = 2;
  return 'key';
}

/**
 * Hasil klik peti kayu. Tanpa kunci: tetap terkunci. Dengan kunci: gembok
 * terbuka, minyak masuk inventory, stage 2 -> 3. Klik peti yang sudah
 * terbuka hanya observasi.
 */
export function useChest(puzzle) {
  if (puzzle.chestOpen) return 'already';
  if (!puzzle.keyTaken) return 'locked';
  puzzle.chestOpen = true;
  puzzle.oilTaken = true;
  puzzle.stage = 3;
  return 'oil';
}

/**
 * Hasil klik lampu Fresnel. Tanpa minyak: sumbu kering, tidak terjadi apa
 * pun. Dengan minyak: lampu menyala, stage 3 -> 4, game selesai.
 */
export function useLamp(puzzle) {
  if (puzzle.lampLit) return 'already';
  if (!puzzle.oilTaken) return 'dry';
  puzzle.lampLit = true;
  puzzle.stage = 4;
  return 'lit';
}

/** Daftar item yang sedang ada di inventory, sesuai urutan slot. */
export function inventoryItems(puzzle) {
  const items = [];
  if (puzzle.keyTaken) items.push('key');
  if (puzzle.oilTaken) items.push('oil');
  return items;
}

/** Jumlah pip tahap yang sudah terisi di kotak dialog (0 sampai 4). */
export function filledStagePips(puzzle) {
  return puzzle.stage;
}
