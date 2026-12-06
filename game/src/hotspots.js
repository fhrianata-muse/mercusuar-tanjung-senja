// hotspots.js — empat hotspot yang bisa diklik dan cara mereka menjawab.
//
// Hotspot di game ini:
//   darma     Pak Darma, penjaga mercusuar (bergerak mengikuti posisinya)
//   painting  lukisan pinisi di dinding kiri-tengah
//   lamp      lampu Fresnel kuningan di tengah-atas
//   chest     peti kayu jati di kanan-bawah
//
// Dua aturan penting tinggal di file ini:
//   1. Target jalan Pak Darma SELALU 200 piksel di sisi objek yang tidak
//      menutupi hotspot lain. Target lampu ada di KANAN lampu (x 840),
//      bukan di kiri — target kiri dulu menutupi lukisan dan membuat
//      pemain yang klik lampu dulu praktis tak bisa klik lukisan.
//   2. Hit-test memeriksa lukisan, lampu, dan peti SEBELUM Pak Darma,
//      supaya Darma yang sedang berjalan tidak pernah menelan klik yang
//      sebenarnya ditujukan ke objek di belakangnya.

import {
  PAINTING, LAMP, CHEST, DARMA_HOME_X, FLOOR_TOP,
} from './scene.js';

// Kotak klik tiap hotspot statis (lukisan, lampu, peti).
const STATIC_BOXES = {
  painting: { x: PAINTING.x - 6, y: PAINTING.y - 10, w: PAINTING.w + 12, h: PAINTING.h + 20 },
  lamp: { x: LAMP.x - 8, y: LAMP.y - 6, w: LAMP.w + 16, h: LAMP.h + 14 },
  chest: { x: CHEST.x - 8, y: CHEST.y - 16, w: CHEST.w + 18, h: CHEST.h + 16 },
};

/** Urutan hit-test: objek statis dulu, Pak Darma terakhir. */
export const HIT_ORDER = ['painting', 'lamp', 'chest', 'darma'];

/**
 * Kotak klik Pak Darma mengikuti posisi berjalannya: 72 piksel ke kiri dan
 * 80 piksel ke kanan dari pusatnya, y dari 108 sampai 350.
 */
export function darmaBox(darmaX) {
  return { x: darmaX - 72, y: 108, w: 152, h: 242 };
}

/** Kotak klik sebuah hotspot berdasarkan id-nya dan posisi Darma saat ini. */
export function hotspotBox(id, darmaX) {
  if (id === 'darma') return darmaBox(darmaX);
  return STATIC_BOXES[id];
}

/** Apakah titik (x, y) berada di dalam kotak? */
export function pointInBox(x, y, box) {
  return x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h;
}

/**
 * Hotspot apa yang ada di titik (x, y)? Mengembalikan id hotspot atau null.
 * Objek statis diperiksa dulu supaya Darma yang lewat tidak menelan klik.
 */
export function hotspotAt(x, y, darmaX) {
  for (const id of HIT_ORDER) {
    if (pointInBox(x, y, hotspotBox(id, darmaX))) return id;
  }
  return null;
}

/**
 * Ke mana Pak Darma berjalan saat hotspot diklik. Selalu berhenti 200
 * piksel di sisi objek, supaya ia tidak menutupi hotspot yang dituju maupun
 * hotspot lain:
 *   lukisan (pusat ~388) -> berdiri di 188, di kiri lukisan
 *   lampu   (pusat ~640) -> berdiri di 840, di kanan lampu
 *   peti    (pusat ~1048) -> berdiri di 848, di kiri peti
 * Darma sendiri tidak perlu didatangi: klik Darma langsung bicara.
 */
export function walkTargetFor(id, darmaX) {
  if (id === 'painting') return 188;
  if (id === 'lamp') return 840;
  if (id === 'chest') return 848;
  if (id === 'darma') return darmaX;
  return darmaX;
}

/** Label nama yang tampil di atas hotspot saat di-hover. */
export function hotspotName(id) {
  if (id === 'darma') return 'Pak Darma';
  if (id === 'painting') return 'Lukisan Pinisi';
  if (id === 'lamp') return 'Lampu Fresnel';
  if (id === 'chest') return 'Peti Kayu';
  return '';
}

/**
 * Kata kerja kursor untuk sebuah hotspot, tergantung tahap puzzle:
 *   Darma    selalu "Bicara"
 *   Lukisan  "Geser" bila kunci belum diambil, "Amati" sesudahnya
 *   Peti     "Buka" bila kunci sudah ada, "Periksa" bila masih terkunci
 *   Lampu    "Nyalakan" bila minyak sudah ada, "Periksa" sebelumnya
 * Kata kerja inilah yang dibaca kursor kustom di layar.
 */
export function cursorVerb(id, puzzle) {
  if (id === 'darma') return 'Bicara';
  if (id === 'painting') return puzzle.keyTaken ? 'Amati' : 'Geser';
  if (id === 'chest') return puzzle.keyTaken && !puzzle.chestOpen ? 'Buka' : 'Periksa';
  if (id === 'lamp') return puzzle.oilTaken && !puzzle.lampLit ? 'Nyalakan' : 'Periksa';
  return 'Jalan';
}

/** Apakah titik (x, y) berada di area lantai yang bisa diklik untuk jalan? */
export function floorClicked(x, y) {
  return y >= FLOOR_TOP && y <= FLOOR_TOP + 24 && x >= 0 && x <= 1280;
}

/** Posisi awal Darma di tiap awal game. */
export function homeX() {
  return DARMA_HOME_X;
}
