// random.js — angka acak seeded untuk game ini.
//
// Semua keacakan visual di Mercusuar Tanjung Senja berasal dari sini, supaya
// setiap gambar yang digambar prosedural selalu sama di setiap jalan. Tidak
// ada sumber acak lain di mana pun di game: satu-satunya generator adalah
// mulberry32 dengan seed tetap 282.

/** Membuat generator mulberry32 dari sebuah seed bilangan bulat. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Bilangan acak di antara min (inklusif) dan max (eksklusif) dari rng. */
export function range(rng, min, max) {
  return min + rng() * (max - min);
}

/** Bilangan bulat acak di antara min dan max (keduanya inklusif) dari rng. */
export function rangeInt(rng, min, max) {
  return Math.floor(range(rng, min, max + 1));
}

/** Memilih satu anggota array secara acak dari rng. */
export function pick(rng, items) {
  return items[Math.floor(rng() * items.length)];
}

/** Mengocok salinan array dengan rng (Fisher-Yates), array asli tidak berubah. */
export function shuffled(rng, items) {
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = out[i];
    out[i] = out[j];
    out[j] = tmp;
  }
  return out;
}
