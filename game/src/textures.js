// textures.js — pembangkit acak deterministik mulberry32, tekstur ruangan
// prosedural (batu, lantai, bintang, awan, riak, kilau) dan geometri tangga
// spiral besi tempa 3D. Tidak ada Math.random di sini: semua dari seed tetap.

import { CANVAS_W, FLOOR_TOP, STAIRS_BOUNDS } from './layout.js';

export const SCENE_SEED = 28202;

export function createSeededRng(seed) {
  let state = seed >>> 0;
  return function nextFloat() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function seededRange(rng, min, max) {
  return min + rng() * (max - min);
}

export function seededInt(rng, min, max) {
  return Math.floor(seededRange(rng, min, max + 1));
}

// Geometri satu putaran heliks: 13 anak tangga radial menyapu hampir 1,9π rad,
// menyempit ke atas, diproyeksikan elips (ellipseY 0,30) agar terbaca 3D.
export function buildSpiralStairs() {
  const { poleX, topY, bottomY, outerRadius, innerRadius, stepCount } = STAIRS_BOUNDS;
  const startAngle = 0.82 * Math.PI;
  const endAngle = -1.08 * Math.PI;
  const angularWidth = 0.34;
  const ellipseY = 0.3;
  const steps = [];
  for (let i = 0; i < stepCount; i += 1) {
    const t = i / (stepCount - 1);
    const centerY = bottomY - 12 - t * (bottomY - topY - 26);
    const angle = startAngle + t * (endAngle - startAngle);
    const a0 = angle - angularWidth / 2;
    const a1 = angle + angularWidth / 2;
    const scale = 1 - t * 0.22;
    const rIn = innerRadius * (1 - t * 0.12);
    const rOut = outerRadius * scale;
    const pt = (r, a) => ({
      x: poleX + Math.cos(a) * r,
      y: centerY + Math.sin(a) * r * ellipseY,
    });
    const railBase = pt(rOut - 4, angle);
    steps.push({
      index: i,
      t,
      centerY,
      angle,
      quad: [pt(rIn, a0), pt(rOut, a0), pt(rOut, a1), pt(rIn, a1)],
      railBase,
      railTop: { x: railBase.x, y: railBase.y - (38 - t * 8) },
      inFront: Math.sin(angle) >= -0.05,
      thickness: 6.5 - t * 1.4,
      facingLight: Math.cos(angle),
    });
  }
  return steps;
}

// Urutan pemanggilan rng di bawah ini adalah kontrak: mengubah urutan akan
// mengubah seluruh komposisi ruangan. Jangan ditata ulang.
export function buildLighthouseTextures(seed = SCENE_SEED) {
  const rng = createSeededRng(seed);

  const stones = [];
  const rowH = 26;
  for (let row = 0; row * rowH < FLOOR_TOP + 2; row += 1) {
    const stagger = row % 2 === 0 ? 0 : 38;
    let x = -stagger;
    while (x < CANVAS_W + 20) {
      const w = seededInt(rng, 56, 98);
      const centerRatio = Math.abs((x + w * 0.5 - 640) / 640);
      const cylinderShade = -Math.round(centerRatio * centerRatio * 20);
      const shade = seededRange(rng, -11, 11) + cylinderShade;
      const warmth = rng() > 0.65 ? seededRange(rng, 4, 12) : 0;
      stones.push({ x, y: row * rowH, w, h: 24, shade, warmth });
      x += w + 3;
    }
  }

  const wallSpecks = [];
  for (let i = 0; i < 110; i += 1) {
    wallSpecks.push({
      x: seededRange(rng, 0, 1280),
      y: seededRange(rng, 0, 350),
      r: seededRange(rng, 0.9, 3.6),
      light: rng() > 0.58,
    });
  }

  const planks = [];
  let px = 0;
  while (px < 1280) {
    const w = seededInt(rng, 108, 184);
    const grain = [
      seededRange(rng, 3, 18),
      seededRange(rng, 3, 18),
      seededRange(rng, 3, 18),
      seededRange(rng, 3, 18),
    ];
    planks.push({ x: px, w, shade: seededRange(rng, -9, 9), grain });
    px += w + 2;
  }

  const stars = [];
  for (let i = 0; i < 52; i += 1) {
    stars.push({
      x: seededRange(rng, 446, 834),
      y: seededRange(rng, 32, 152),
      r: seededRange(rng, 0.7, 1.9),
      phase: seededRange(rng, 0, Math.PI * 2),
    });
  }

  const clouds = [];
  for (let i = 0; i < 6; i += 1) {
    clouds.push({
      x: seededRange(rng, 470, 786),
      y: seededRange(rng, 96, 174),
      rx: seededRange(rng, 38, 76),
      ry: seededRange(rng, 6, 12),
    });
  }

  const ripples = [];
  for (let i = 0; i < 28; i += 1) {
    ripples.push({
      x: seededRange(rng, 446, 782),
      y: seededRange(rng, 218, 320),
      len: seededRange(rng, 22, 64),
      speed: seededRange(rng, 5, 16),
      phase: seededRange(rng, 0, Math.PI * 2),
    });
  }

  const sunGlints = [];
  for (let i = 0; i < 20; i += 1) {
    sunGlints.push({
      x: seededRange(rng, 570, 710),
      y: seededRange(rng, 226, 322),
      len: seededRange(rng, 14, 48),
    });
  }

  const stairs = buildSpiralStairs();
  return { stones, wallSpecks, planks, stars, clouds, ripples, sunGlints, stairs };
}
