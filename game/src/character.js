// character.js — Pak Darma: cara ia berjalan dan cara ia digambar.
//
// Pak Darma adalah satu-satunya karakter: penjaga tua tegap agak bungkuk,
// topi pelaut bertepi lebar berpita kuningan, janggut putih lebat, mantel
// navy panjang sampai lutut. Siluetnya dirancang supaya langsung terbaca
// bahkan saat screenshot diperkecil: topi lebar + janggut putih + mantel
// panjang, dengan rim-light senja di sisi kanan tubuh.
//
// Berjalan: kecepatan 150 piksel per detik menuju target, pose mid-stride
// (kaki bergantian, badan naik-turun kecil). Berdiri di lantai, tidak
// melayang: telapak kaki selalu di garis FLOOR_TOP + 24.

import { FLOOR_TOP, WALK_SPEED, PALETTE } from './scene.js';

/** State karakter baru di posisi x awal. */
export function createDarma(x) {
  return {
    x,
    targetX: x,
    walking: false,
    phase: 0,
    facing: 1,
    bob: 0,
  };
}

/** Apakah Darma sedang berjalan? */
export function isWalking(darma) {
  return darma.walking;
}

/**
 * Memerintahkan Darma berjalan ke x tujuan. Bila sudah di sana (selisih
 * di bawah 2 piksel), ia langsung berhenti.
 */
export function walkTo(darma, targetX) {
  darma.targetX = targetX;
  darma.walking = Math.abs(targetX - darma.x) > 2;
  if (darma.walking) darma.facing = targetX > darma.x ? 1 : -1;
}

/**
 * Memajukan animasi jalan sebesar dt detik. Mengembalikan true tepat di
 * frame saat Darma tiba di tujuan (dipakai pemanggil untuk menjalankan
 * aksi hotspot yang tertunda).
 */
export function updateDarma(darma, dt) {
  if (!darma.walking) {
    darma.bob = Math.sin(darma.phase * 0.4) * 0;
    return false;
  }
  const distance = darma.targetX - darma.x;
  const step = WALK_SPEED * dt;
  darma.phase += dt * 9;
  if (Math.abs(distance) <= step) {
    darma.x = darma.targetX;
    darma.walking = false;
    darma.phase = Math.round(darma.phase / Math.PI) * Math.PI;
    darma.bob = 0;
    return true;
  }
  darma.x += Math.sign(distance) * step;
  darma.bob = Math.abs(Math.sin(darma.phase)) * 3;
  return false;
}

/** Garis tanah tempat kaki Darma berpijak. */
export function groundY() {
  return FLOOR_TOP + 24;
}

/**
 * Menggambar Pak Darma di (darma.x, groundY). `time` menggerakkan napas
 * idle dan goyangan lentera; `lit` memberi rim-light lebih hangat saat
 * lampu sudah menyala. `pulse` 0..1 memperbesar siluet sedikit sesaat
 * setelah Darma dipakai (denyut umpan balik).
 */
export function drawDarma(ctx, darma, time, lit, pulse) {
  const cx = darma.x;
  const ground = groundY();
  const breathe = Math.sin(time * 1.1) * 1.6;
  const bob = darma.walking ? darma.bob : 0;
  const lift = 1 + (pulse || 0) * 0.02;
  const stride = darma.walking ? Math.sin(darma.phase) : 0;

  ctx.save();
  ctx.translate(cx, ground - bob);
  ctx.scale(lift, lift);

  // Bayangan lembut di lantai: bukti ia menempel tanah.
  ctx.fillStyle = 'rgba(8, 8, 14, 0.45)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 46, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // --- Kaki: dua kaki bergantian saat berjalan, rapat saat diam. ---
  const leftStep = stride * 14;
  const rightStep = -stride * 14;
  ctx.fillStyle = '#101826';
  drawLeg(ctx, -13, leftStep);
  drawLeg(ctx, 13, rightStep);

  // --- Mantel navy panjang sampai lutut, agak bungkuk ke depan. ---
  ctx.fillStyle = PALETTE.darmaCoat;
  ctx.beginPath();
  ctx.moveTo(-34, -138 + breathe);
  ctx.quadraticCurveTo(-40, -80, -36, -34);
  ctx.lineTo(38, -34);
  ctx.quadraticCurveTo(42, -84, 34, -138 + breathe);
  ctx.quadraticCurveTo(0, -150 + breathe, -34, -138 + breathe);
  ctx.fill();

  // Lipatan mantel: garis lembut vertikal.
  ctx.strokeStyle = 'rgba(10, 16, 30, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-14, -132 + breathe);
  ctx.quadraticCurveTo(-18, -84, -15, -38);
  ctx.moveTo(16, -132 + breathe);
  ctx.quadraticCurveTo(20, -84, 17, -38);
  ctx.stroke();

  // Kancing kuningan di dada mantel.
  ctx.fillStyle = PALETTE.brass;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.arc(2, -118 + i * 18 + breathe, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // --- Lengan kiri memegang lentera kecil yang bergoyang pelan. ---
  const sway = Math.sin(time * 0.9) * 4;
  ctx.strokeStyle = PALETTE.darmaCoat;
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-30, -126 + breathe);
  ctx.quadraticCurveTo(-52, -104, -56 + sway * 0.4, -78);
  ctx.stroke();
  drawLantern(ctx, -56 + sway * 0.4, -66, time, lit);

  // --- Lengan kanan di sisi tubuh. ---
  ctx.beginPath();
  ctx.moveTo(32, -126 + breathe);
  ctx.quadraticCurveTo(50, -100, 46, -72);
  ctx.stroke();

  // --- Kepala: kulit hangat, janggut putih lebat, mata dan alis. ---
  const headY = -158 + breathe;
  ctx.fillStyle = PALETTE.darmaSkin;
  ctx.beginPath();
  ctx.arc(0, headY, 17, 0, Math.PI * 2);
  ctx.fill();

  // Janggut putih menutupi dagu sampai dada atas.
  ctx.fillStyle = PALETTE.darmaBeard;
  ctx.beginPath();
  ctx.moveTo(-15, headY - 2);
  ctx.quadraticCurveTo(-18, headY + 26, -8, headY + 34);
  ctx.quadraticCurveTo(0, headY + 40, 8, headY + 34);
  ctx.quadraticCurveTo(18, headY + 26, 15, headY - 2);
  ctx.quadraticCurveTo(0, headY + 8, -15, headY - 2);
  ctx.fill();

  // Mata dan alis putih.
  ctx.fillStyle = '#1A1410';
  ctx.beginPath();
  ctx.arc(-6, headY - 3, 1.8, 0, Math.PI * 2);
  ctx.arc(6, headY - 3, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.darmaBeard;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-10, headY - 9);
  ctx.lineTo(-2, headY - 8);
  ctx.moveTo(2, headY - 8);
  ctx.lineTo(10, headY - 9);
  ctx.stroke();

  // --- Topi pelaut bertepi lebar dengan pita kuningan. ---
  ctx.fillStyle = PALETTE.darmaHat;
  ctx.beginPath();
  ctx.ellipse(0, headY - 14, 34, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-19, headY - 14);
  ctx.quadraticCurveTo(-20, headY - 34, 0, headY - 35);
  ctx.quadraticCurveTo(20, headY - 34, 19, headY - 14);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.darmaHatBand;
  ctx.fillRect(-19, headY - 19, 38, 5);

  // --- Rim-light senja di sisi kanan siluet: garis hangat tipis. ---
  const rim = lit ? 'rgba(255, 214, 130, 0.95)' : 'rgba(255, 170, 100, 0.75)';
  ctx.strokeStyle = rim;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(34, -136 + breathe);
  ctx.quadraticCurveTo(41, -84, 37, -36);
  ctx.moveTo(19, headY - 32);
  ctx.quadraticCurveTo(24, headY - 16, 17, headY - 6);
  ctx.stroke();

  ctx.restore();
}

/** Satu kaki mantel: persegi membulat yang bergeser maju-mundur saat jalan. */
function drawLeg(ctx, baseX, step) {
  ctx.beginPath();
  ctx.roundRect(baseX - 8 + step * 0.4, -38, 16, 38, 5);
  ctx.fill();
}

/** Lentera kecil di tangan kiri Darma, apinya bergoyang pelan. */
function drawLantern(ctx, x, y, time, lit) {
  const flicker = 0.75 + Math.sin(time * 5.2 + x) * 0.12 + Math.sin(time * 9.1) * 0.08;
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = '#3A2C14';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-7, -12);
  ctx.lineTo(0, -18);
  ctx.lineTo(7, -12);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 214, 120, 0.28)';
  ctx.beginPath();
  ctx.arc(0, -2, 11 * flicker, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = lit ? '#FFE9A8' : '#FFC978';
  ctx.beginPath();
  ctx.arc(0, -2, 4.5 * flicker, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2C2110';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(-8, -12, 16, 20, 3);
  ctx.stroke();
  ctx.restore();
}
