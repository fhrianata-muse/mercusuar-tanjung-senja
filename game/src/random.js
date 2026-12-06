// Generator bilangan acak deterministik (mulberry32) untuk tekstur lukisan prosedural.
// Semua pola batu, ombak, bintang, dan serat kayu memakai seed tetap agar render selalu konsisten.

export const DEFAULT_SEED = 282;

/**
 * Membuat generator pseudo-acak mulberry32 yang mengembalikan nilai [0, 1).
 */
export function createMulberry32(seed = DEFAULT_SEED) {
  let state = seed >>> 0;
  return function nextRandom() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Mengembalikan bilangan real deterministik pada rentang [min, max).
 */
export function randomRange(rng, min, max) {
  return min + (max - min) * rng();
}

/**
 * Mengembalikan bilangan bulat deterministik pada rentang inklusif [min, max].
 */
export function randomInt(rng, min, max) {
  return Math.floor(randomRange(rng, min, max + 1));
}

/**
 * Menghasilkan daftar titik bintang dan partikel cahaya deterministik untuk latar senja.
 */
export function generateSeededPoints(seed, count, bounds) {
  const rng = createMulberry32(seed);
  const points = [];
  for (let i = 0; i < count; i += 1) {
    points.push({
      x: randomRange(rng, bounds.x, bounds.x + bounds.w),
      y: randomRange(rng, bounds.y, bounds.y + bounds.h),
      r: randomRange(rng, bounds.minR ?? 0.8, bounds.maxR ?? 2.2),
      alpha: randomRange(rng, 0.25, 0.9),
      phase: randomRange(rng, 0, Math.PI * 2),
    });
  }
  return points;
}
