// scene.js — tata letak ruangan dan data tekstur prosedural.
//
// File ini adalah satu-satunya tempat yang tahu DI MANA segala sesuatu
// berada di kanvas 1280x480: jendela, tangga, lukisan, lampu, peti, lantai,
// dan jam. Semua modul lain (hotspot, render, karakter) membaca angka dari
// sini, supaya satu perubahan letak tidak perlu diedit di lima tempat.
//
// Tekstur (bata dinding, papan lantai, bintang, riak laut) juga dibangun di
// sini dari RNG seeded, sekali di awal, lalu dipakai ulang tiap frame.

import { mulberry32, range, rangeInt } from './random.js';

export const CANVAS_W = 1280;
export const CANVAS_H = 480;

// Lantai: garis tempat kaki Pak Darma dan peti berpijak.
export const FLOOR_TOP = 352;
export const FLOOR_BOTTOM = 376;

// Jendela lengkung di tengah: laut senja terlihat dari sini.
export const WINDOW = { x: 426, y: 26, w: 428, h: 304 };
export const WINDOW_ARCH = 64;

// Tangga spiral besi tempa di sisi kiri.
export const STAIRS = { x: 30, y: 60, w: 150, h: 292 };

// Lukisan pinisi di dinding batu kiri-tengah.
export const PAINTING = { x: 348, y: 112, w: 80, h: 104 };

// Lampu Fresnel kuningan, titik fokus scene, di tengah-atas. y 48 supaya
// tudung (puncak kurva di y+5 = 53) utuh di bawah puncak lengkung jendela
// (y 41) — sebelumnya di y 34 tudung terpotong bingkai lengkung. Lensa
// tetap di LAMP_LENS_Y 118, jendela tidak berubah.
export const LAMP = { x: 552, y: 48, w: 176, h: 168 };
export const LAMP_CENTER_X = 640;
export const LAMP_LENS_Y = 118;

// Peti kayu jati berikat besi di kanan-bawah. Dasarnya di y 362 supaya
// ada margin 6 px ke kotak dialog (tepi atas 368), tidak lagi menempel HUD.
export const CHEST = { x: 936, y: 270, w: 224, h: 92 };

// Jam barometer bundar di dinding kanan.
export const BAROMETER = { x: 1130, y: 66, r: 34 };

// Posisi awal Pak Darma dan kecepatan jalannya (piksel per detik).
export const DARMA_HOME_X = 258;
export const WALK_SPEED = 150;

// HUD bawah: kotak dialog 72 px (cukup untuk nama + 2 baris teks 16 px
// dengan padding bawah) di atas strip inventory 32 px.
export const DIALOG_BOX = { x: 16, y: 368, w: 1248, h: 72 };
export const INVENTORY_STRIP = { x: 16, y: 444, w: 1248, h: 32 };
export const INVENTORY_SLOTS = [
  { x: 950, y: 447, w: 148, h: 26 },
  { x: 1106, y: 447, w: 148, h: 26 },
];

// Palet senja ruangan, satu tempat supaya render konsisten.
export const PALETTE = {
  wallTop: '#313447',
  wallBottom: '#252C3E',
  wallEdge: '#4A4F66',
  floorTop: '#322624',
  floorBottom: '#1A1518',
  brass: '#D9A441',
  brassDark: '#9A6F24',
  brassLight: '#FFE9A8',
  lensGlass: '#FFF3C4',
  dialogBgTop: '#162033',
  dialogBgBottom: '#0D1421',
  dialogText: '#F6EEDC',
  speakerGold: '#F7C96D',
  darmaCoat: '#1B2B42',
  darmaHat: '#0E1624',
  darmaHatBand: '#C8923E',
  darmaSkin: '#CFA078',
  darmaBeard: '#F5EFE2',
};

// Langit senja di jendela: lima pemberhentian gradien, atas ke bawah.
export const SKY_STOPS = ['#131D3B', '#3B284D', '#A44337', '#E37E3C', '#FFD479'];
// Langit yang sama sesudah lampu menyala: malam tiba, berkas jadi kontras.
export const NIGHT_STOPS = ['#070B1A', '#141233', '#3A2340', '#7A3A28', '#C96A2E'];

/**
 * Membangun semua data tekstur prosedural dari seed 282. Dipanggil sekali
 * saat game dimulai; hasilnya deterministik dan dipakai tiap frame.
 *
 * Mengembalikan:
 * - stones: baris bata dinding (x, y, w, h, shade)
 * - planks: papan lantai (x, w, shade, grainY[])
 * - stars: bintang di langit jendela (x, y, r, twinklePhase)
 * - ripples: riak laut (x, y, len, speed, phase)
 * - sunGlints: kilau matahari di laut (x, y, len)
 * - wallSpecks: bercak gelap/terang di dinding (x, y, r, light)
 */
export function buildSceneTexture() {
  const rng = mulberry32(282);

  const stones = [];
  const rowH = 26;
  for (let row = 0; row * rowH < FLOOR_TOP + 4; row += 1) {
    const y = row * rowH;
    const offset = row % 2 === 0 ? 0 : 34;
    let x = -offset;
    while (x < CANVAS_W) {
      const w = rangeInt(rng, 58, 92);
      stones.push({
        x, y, w, h: rowH - 2,
        shade: range(rng, -14, 14),
      });
      x += w + 3;
    }
  }

  const planks = [];
  let px = 0;
  while (px < CANVAS_W) {
    const w = rangeInt(rng, 110, 190);
    const grain = [];
    for (let g = 0; g < 4; g += 1) grain.push(range(rng, 2, 20));
    planks.push({ x: px, w, shade: range(rng, -10, 10), grain });
    px += w + 2;
  }

  const stars = [];
  for (let i = 0; i < 46; i += 1) {
    stars.push({
      x: range(rng, WINDOW.x + 8, WINDOW.x + WINDOW.w - 8),
      y: range(rng, WINDOW.y + 8, WINDOW.y + 120),
      r: range(rng, 0.7, 1.9),
      phase: range(rng, 0, Math.PI * 2),
    });
  }

  const ripples = [];
  for (let i = 0; i < 26; i += 1) {
    ripples.push({
      x: range(rng, WINDOW.x + 10, WINDOW.x + WINDOW.w - 60),
      y: range(rng, WINDOW.y + 190, WINDOW.y + WINDOW.h - 12),
      len: range(rng, 22, 64),
      speed: range(rng, 6, 18),
      phase: range(rng, 0, Math.PI * 2),
    });
  }

  const sunGlints = [];
  for (let i = 0; i < 18; i += 1) {
    sunGlints.push({
      x: range(rng, WINDOW.x + 150, WINDOW.x + WINDOW.w - 150),
      y: range(rng, WINDOW.y + 205, WINDOW.y + WINDOW.h - 8),
      len: range(rng, 14, 44),
    });
  }

  const wallSpecks = [];
  for (let i = 0; i < 90; i += 1) {
    wallSpecks.push({
      x: range(rng, 0, CANVAS_W),
      y: range(rng, 0, FLOOR_TOP),
      r: range(rng, 1, 4),
      light: rng() > 0.6,
    });
  }

  return { stones, planks, stars, ripples, sunGlints, wallSpecks };
}

/** Titik-titik tangga spiral: anak tangga dari bawah ke atas, kiri. */
export function buildStairSteps() {
  const steps = [];
  const count = 9;
  for (let i = 0; i < count; i += 1) {
    const t = i / (count - 1);
    steps.push({
      x: STAIRS.x + 8 + t * 26,
      y: STAIRS.y + STAIRS.h - 18 - t * (STAIRS.h - 44),
      w: 118 - t * 44,
      h: 9,
    });
  }
  return steps;
}
