// render.js — semua yang tergambar di kanvas 1280x480.
//
// Urutan gambar (belakang ke depan):
//   dinding batu -> jendela laut senja -> lantai kayu -> tangga -> lukisan
//   -> lampu Fresnel -> peti -> jam barometer -> Pak Darma -> hotspot
//   -> HUD (dialog, inventory, toast, spanduk) -> kursor kustom
//
// Semua warna dan ukuran diambil dari scene.js; semua kata dari dialog.js.
// File ini tidak menyimpan state game — ia menerima objek game dan waktu,
// lalu menggambar satu frame penuh.

import {
  CANVAS_W, CANVAS_H, FLOOR_TOP, WINDOW, WINDOW_ARCH, STAIRS, PAINTING,
  LAMP, LAMP_CENTER_X, LAMP_LENS_Y, CHEST, BAROMETER, DIALOG_BOX,
  INVENTORY_STRIP, INVENTORY_SLOTS, PALETTE, SKY_STOPS, NIGHT_STOPS,
  buildStairSteps,
} from './scene.js';
import { drawDarma, groundY } from './character.js';
import { hotspotBox, hotspotName, cursorVerb, HIT_ORDER } from './hotspots.js';
import { ITEMS } from './inventory.js';
import { wrapText, endingBanner } from './dialog.js';

/** Satu frame penuh game pada waktu `time` (detik). */
export function drawGame(ctx, game, time) {
  drawWalls(ctx, game.texture);
  drawWindow(ctx, game, time);
  drawFloor(ctx, game.texture);
  drawStairs(ctx, game);
  drawPainting(ctx, game, time);
  drawLamp(ctx, game, time);
  drawChest(ctx, game, time);
  drawBarometer(ctx, game, time);
  drawTitle(ctx);
  drawDarma(ctx, game.darma, time, game.puzzle.lampLit, hotspotPulse(game, 'darma', time));
  drawHotspots(ctx, game, time);
  drawRipples(ctx, game, time);
  drawHud(ctx, game, time);
  drawCursor(ctx, game, time);
}

/* ------------------------------------------------------------------ */
/* Ruangan: dinding, lantai, jendela                                   */
/* ------------------------------------------------------------------ */

/** Dinding batu karang: bata prosedural + bercak + garis tepi hangat. */
function drawWalls(ctx, texture) {
  const grad = ctx.createLinearGradient(0, 0, 0, FLOOR_TOP);
  grad.addColorStop(0, PALETTE.wallTop);
  grad.addColorStop(1, PALETTE.wallBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CANVAS_W, FLOOR_TOP);

  for (const stone of texture.stones) {
    ctx.fillStyle = shadeColor('#313447', stone.shade);
    ctx.fillRect(stone.x + 1, stone.y + 1, stone.w, stone.h);
    ctx.fillStyle = 'rgba(255, 220, 160, 0.10)';
    ctx.fillRect(stone.x + 1, stone.y + 1, stone.w, 3);
    ctx.fillStyle = 'rgba(6, 8, 16, 0.35)';
    ctx.fillRect(stone.x + 1, stone.y + stone.h - 2, stone.w, 2);
  }

  for (const speck of texture.wallSpecks) {
    ctx.fillStyle = speck.light ? 'rgba(255, 220, 170, 0.07)' : 'rgba(5, 7, 14, 0.16)';
    ctx.beginPath();
    ctx.arc(speck.x, speck.y, speck.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Garis tepi hangat di pertemuan dinding dan lantai.
  ctx.fillStyle = 'rgba(217, 164, 65, 0.35)';
  ctx.fillRect(0, FLOOR_TOP - 3, CANVAS_W, 3);
}

/** Lantai papan kayu jati: papan horizontal + serat + sambungan. */
function drawFloor(ctx, texture) {
  const grad = ctx.createLinearGradient(0, FLOOR_TOP, 0, CANVAS_H);
  grad.addColorStop(0, PALETTE.floorTop);
  grad.addColorStop(1, PALETTE.floorBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, FLOOR_TOP, CANVAS_W, CANVAS_H - FLOOR_TOP);

  for (const plank of texture.planks) {
    ctx.fillStyle = shadeColor('#2E211D', plank.shade);
    ctx.fillRect(plank.x, FLOOR_TOP + 4, plank.w, 24);
    ctx.strokeStyle = 'rgba(12, 8, 6, 0.5)';
    ctx.lineWidth = 1;
    ctx.strokeRect(plank.x + 0.5, FLOOR_TOP + 4.5, plank.w, 24);
    ctx.strokeStyle = 'rgba(214, 164, 110, 0.20)';
    for (const gy of plank.grain) {
      ctx.beginPath();
      ctx.moveTo(plank.x + 4, FLOOR_TOP + 4 + gy);
      ctx.lineTo(plank.x + plank.w - 4, FLOOR_TOP + 4 + gy + 1);
      ctx.stroke();
    }
  }
  // Bayangan lembut tepat di bawah dinding.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.fillRect(0, FLOOR_TOP, CANVAS_W, 6);
}

/** Jendela lengkung: langit senja, matahari, laut, pinisi, bintang. */
function drawWindow(ctx, game, time) {
  const { x, y, w, h } = WINDOW;
  const lit = game.puzzle.lampLit;
  const stops = lit ? NIGHT_STOPS : SKY_STOPS;

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + WINDOW_ARCH);
  ctx.quadraticCurveTo(x + w / 2, y - 34, x + w, y + WINDOW_ARCH);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.clip();

  const sky = ctx.createLinearGradient(0, y, 0, y + 200);
  stops.forEach((color, i) => sky.addColorStop(i / (stops.length - 1), color));
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, 210);

  // Matahari terbenam: bundaran emas rendah di cakrawala.
  const sunY = y + 168;
  const sunGlow = ctx.createRadialGradient(LAMP_CENTER_X, sunY, 4, LAMP_CENTER_X, sunY, 90);
  sunGlow.addColorStop(0, lit ? 'rgba(255, 190, 110, 0.55)' : 'rgba(255, 214, 120, 0.85)');
  sunGlow.addColorStop(1, 'rgba(255, 180, 90, 0)');
  ctx.fillStyle = sunGlow;
  ctx.fillRect(x, y, w, 210);
  ctx.fillStyle = lit ? '#E8A05C' : '#FFD479';
  ctx.beginPath();
  ctx.arc(LAMP_CENTER_X, sunY, lit ? 26 : 32, 0, Math.PI * 2);
  ctx.fill();

  // Bintang: samar saat senja, jelas saat malam tiba.
  const starAlpha = lit ? 0.95 : 0.35;
  for (const star of game.texture.stars) {
    const twinkle = 0.6 + 0.4 * Math.sin(time * 1.7 + star.phase);
    ctx.fillStyle = 'rgba(255, 244, 214, ' + (starAlpha * twinkle).toFixed(3) + ')';
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Laut: biru gelap kehijauan di bawah cakrawala.
  const sea = ctx.createLinearGradient(0, y + 200, 0, y + h);
  sea.addColorStop(0, lit ? '#0E2036' : '#1D3A4A');
  sea.addColorStop(1, lit ? '#081222' : '#122A38');
  ctx.fillStyle = sea;
  ctx.fillRect(x, y + 200, w, h - 200);

  // Kilau matahari di permukaan laut.
  for (const glint of game.texture.sunGlints) {
    ctx.fillStyle = lit ? 'rgba(232, 160, 92, 0.35)' : 'rgba(255, 190, 110, 0.5)';
    ctx.fillRect(glint.x, glint.y, glint.len, 2);
  }

  // Riak laut yang bergerak pelan.
  ctx.strokeStyle = 'rgba(190, 220, 235, 0.28)';
  ctx.lineWidth = 1.5;
  for (const ripple of game.texture.ripples) {
    const drift = Math.sin(time * 0.4 + ripple.phase) * ripple.speed;
    ctx.beginPath();
    ctx.moveTo(ripple.x + drift, ripple.y);
    ctx.lineTo(ripple.x + drift + ripple.len, ripple.y);
    ctx.stroke();
  }

  drawPinisi(ctx, time, lit);
  if (lit) drawBeam(ctx, game, time);

  ctx.restore();

  // Bingkai batu jendela + kusen kuningan tipis.
  ctx.strokeStyle = '#1B2030';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + WINDOW_ARCH);
  ctx.quadraticCurveTo(x + w / 2, y - 34, x + w, y + WINDOW_ARCH);
  ctx.lineTo(x + w, y + h);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(217, 164, 65, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 5, y + h);
  ctx.lineTo(x + 5, y + WINDOW_ARCH);
  ctx.quadraticCurveTo(x + w / 2, y - 28, x + w - 5, y + WINDOW_ARCH);
  ctx.lineTo(x + w - 5, y + h);
  ctx.stroke();
}

/** Perahu pinisi Nusantara berlayar di laut senja, di tengah jendela. */
function drawPinisi(ctx, time, lit) {
  const bob = Math.sin(time * 0.8) * 1.5;
  const bx = 600;
  const by = 252 + bob;
  ctx.save();
  ctx.translate(bx, by);
  // Lambung kayu gelap.
  ctx.fillStyle = lit ? '#1A1210' : '#2A1A12';
  ctx.beginPath();
  ctx.moveTo(-52, 0);
  ctx.lineTo(52, 0);
  ctx.lineTo(40, 12);
  ctx.lineTo(-38, 12);
  ctx.closePath();
  ctx.fill();
  // Haluan melengkung ke atas.
  ctx.beginPath();
  ctx.moveTo(52, 0);
  ctx.quadraticCurveTo(62, -8, 58, -16);
  ctx.lineTo(50, -2);
  ctx.closePath();
  ctx.fill();
  // Dua tiang layar.
  ctx.strokeStyle = lit ? '#241A12' : '#3A2A18';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-24, 0);
  ctx.lineTo(-24, -44);
  ctx.moveTo(18, 0);
  ctx.lineTo(18, -52);
  ctx.stroke();
  // Layar segitiga krem menangkap senja.
  ctx.fillStyle = lit ? '#8A6A4A' : '#E8C9A0';
  ctx.beginPath();
  ctx.moveTo(-24, -42);
  ctx.lineTo(-24, -4);
  ctx.lineTo(-44, -4);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(18, -50);
  ctx.lineTo(18, -4);
  ctx.lineTo(42, -4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * Berkas lampu saat menyala: dua berkas emas lebar menyapu laut dari
 * lensa, satu inti putih sempit di tengah, dan pantulan emas di permukaan
 * laut. Sudut sapuan bergerak pelan mengikuti waktu.
 */
function drawBeam(ctx, game, time) {
  const originX = LAMP_CENTER_X;
  const originY = LAMP_LENS_Y + 40;
  const sweep = Math.sin(time * 0.45) * 0.22;
  const { x, y, w, h } = WINDOW;
  const horizonY = y + 200;

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const side of [-1, 1]) {
    const spread = 0.55 + side * sweep * 0.4;
    const grad = ctx.createLinearGradient(originX, originY, originX + side * 320, horizonY + 60);
    grad.addColorStop(0, 'rgba(255, 226, 140, 0.7)');
    grad.addColorStop(1, 'rgba(255, 200, 90, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(originX, originY);
    ctx.lineTo(originX + side * 150 - 26, horizonY + 96);
    ctx.lineTo(originX + side * 330 + 30, horizonY + 96);
    ctx.closePath();
    ctx.fill();
  }
  // Inti putih sempit di tengah sapuan.
  const core = ctx.createLinearGradient(originX, originY, originX, horizonY + 80);
  core.addColorStop(0, 'rgba(255, 248, 220, 0.8)');
  core.addColorStop(1, 'rgba(255, 240, 190, 0)');
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.moveTo(originX - 8, originY);
  ctx.lineTo(originX - 46, horizonY + 92);
  ctx.lineTo(originX + 46, horizonY + 92);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Pantulan emas di permukaan laut, bergetar pelan.
  ctx.save();
  for (let i = 0; i < 7; i += 1) {
    const py = horizonY + 8 + i * 12;
    const wobble = Math.sin(time * 1.3 + i * 1.7) * 8;
    const width = 120 - i * 10;
    ctx.fillStyle = 'rgba(255, 205, 110, ' + (0.5 - i * 0.05).toFixed(3) + ')';
    ctx.fillRect(originX - width / 2 + wobble, py, width, 3);
  }
  ctx.restore();
}

/** Tangga spiral besi tempa di sisi kiri ruangan. */
function drawStairs(ctx, game) {
  const steps = buildStairSteps();
  ctx.save();
  // Tiang pusat besi.
  ctx.fillStyle = '#14161F';
  ctx.fillRect(STAIRS.x + 6, STAIRS.y, 22, STAIRS.h);
  // Susuran melengkung.
  ctx.strokeStyle = '#1E222E';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(STAIRS.x + 18, STAIRS.y + STAIRS.h);
  ctx.quadraticCurveTo(STAIRS.x + 150, STAIRS.y + 170, STAIRS.x + 132, STAIRS.y + 8);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(217, 164, 65, 0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(STAIRS.x + 18, STAIRS.y + STAIRS.h);
  ctx.quadraticCurveTo(STAIRS.x + 150, STAIRS.y + 170, STAIRS.x + 132, STAIRS.y + 8);
  ctx.stroke();
  // Anak tangga kayu.
  for (const step of steps) {
    ctx.fillStyle = '#4A3226';
    ctx.beginPath();
    ctx.roundRect(step.x, step.y, step.w, step.h, 3);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 210, 150, 0.18)';
    ctx.fillRect(step.x + 2, step.y + 1, step.w - 4, 2);
  }
  ctx.restore();
}

/** Lukisan pinisi: bingkai kayu, laut kecil di dalamnya, bergeser saat kunci diambil. */
function drawPainting(ctx, game, time) {
  const shifted = game.puzzle.paintingShifted;
  const tilt = shifted ? 0.10 : -0.045;
  const drop = shifted ? 7 : 0;
  const cx = PAINTING.x + PAINTING.w / 2;
  const cy = PAINTING.y + PAINTING.h / 2;

  ctx.save();
  ctx.translate(cx, cy + drop);
  ctx.rotate(tilt);
  ctx.translate(-cx, -cy);

  // Bingkai kayu gelap + garis emas dalam.
  ctx.fillStyle = '#3A2418';
  ctx.fillRect(PAINTING.x - 7, PAINTING.y - 7, PAINTING.w + 14, PAINTING.h + 14);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  ctx.strokeRect(PAINTING.x - 4.5, PAINTING.y - 4.5, PAINTING.w + 9, PAINTING.h + 9);

  // Isi lukisan: langit, laut, dan pinisi kecil.
  const sky = ctx.createLinearGradient(0, PAINTING.y, 0, PAINTING.y + 58);
  sky.addColorStop(0, '#E37E3C');
  sky.addColorStop(1, '#A44337');
  ctx.fillStyle = sky;
  ctx.fillRect(PAINTING.x, PAINTING.y, PAINTING.w, 58);
  ctx.fillStyle = '#FFD479';
  ctx.beginPath();
  ctx.arc(PAINTING.x + 58, PAINTING.y + 40, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1D3A4A';
  ctx.fillRect(PAINTING.x, PAINTING.y + 58, PAINTING.w, PAINTING.h - 58);
  ctx.fillStyle = '#2A1A12';
  ctx.beginPath();
  ctx.moveTo(PAINTING.x + 18, PAINTING.y + 74);
  ctx.lineTo(PAINTING.x + 62, PAINTING.y + 74);
  ctx.lineTo(PAINTING.x + 56, PAINTING.y + 82);
  ctx.lineTo(PAINTING.x + 24, PAINTING.y + 82);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#E8C9A0';
  ctx.beginPath();
  ctx.moveTo(PAINTING.x + 40, PAINTING.y + 74);
  ctx.lineTo(PAINTING.x + 40, PAINTING.y + 44);
  ctx.lineTo(PAINTING.x + 56, PAINTING.y + 74);
  ctx.closePath();
  ctx.fill();

  // Ceruk gelap di balik lukisan sesudah ia bergeser.
  if (shifted) {
    ctx.fillStyle = 'rgba(5, 5, 10, 0.85)';
    ctx.fillRect(PAINTING.x + 6, PAINTING.y + PAINTING.h - 4, 26, 10);
  }
  ctx.restore();
}

/** Lampu Fresnel kuningan: rumah sumbu, lensa berlapis, dan cahaya. */
function drawLamp(ctx, game, time) {
  const lit = game.puzzle.lampLit;
  const cx = LAMP_CENTER_X;
  const topY = LAMP.y;
  const flicker = lit ? 0.9 + Math.sin(time * 6.3) * 0.06 + Math.sin(time * 11.7) * 0.04 : 1;

  ctx.save();
  // Rantai gantung dari langit-langit.
  ctx.strokeStyle = '#6E5322';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, 0);
  ctx.lineTo(cx, topY + 6);
  ctx.stroke();

  // Tudung kuningan di atas lensa, sedikit lebih lebar supaya lampu
  // terbaca sebagai titik fokus ruangan.
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.moveTo(cx - 58, topY + 26);
  ctx.quadraticCurveTo(cx, topY - 16, cx + 58, topY + 26);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(cx, topY + 4, 8, 0, Math.PI * 2);
  ctx.fill();

  // Halo cahaya saat menyala.
  if (lit) {
    const halo = ctx.createRadialGradient(cx, LAMP_LENS_Y, 8, cx, LAMP_LENS_Y, 150 * flicker);
    halo.addColorStop(0, 'rgba(255, 233, 168, 0.55)');
    halo.addColorStop(1, 'rgba(255, 210, 110, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(cx - 160, LAMP_LENS_Y - 160, 320, 320);
  } else {
    // Halo hangat halus bahkan sebelum menyala, supaya mata tertuju
    // ke lampu dulu sebelum ke peti dan jam di sekelilingnya.
    const idleHalo = ctx.createRadialGradient(cx, LAMP_LENS_Y, 10, cx, LAMP_LENS_Y, 175);
    idleHalo.addColorStop(0, 'rgba(255, 205, 110, 0.20)');
    idleHalo.addColorStop(0.55, 'rgba(255, 190, 90, 0.08)');
    idleHalo.addColorStop(1, 'rgba(255, 190, 90, 0)');
    ctx.fillStyle = idleHalo;
    ctx.fillRect(cx - 180, LAMP_LENS_Y - 180, 360, 360);
  }

  // Rangka kuningan lensa, diperbesar ~10% dari ukuran semula.
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.roundRect(cx - 64, LAMP_LENS_Y - 50, 128, 100, 13);
  ctx.fill();
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(cx - 64, LAMP_LENS_Y - 50, 128, 10);
  ctx.fillRect(cx - 64, LAMP_LENS_Y + 40, 128, 10);

  // Kaca lensa: cincin Fresnel berlapis.
  const lensGrad = ctx.createLinearGradient(cx - 54, 0, cx + 54, 0);
  if (lit) {
    lensGrad.addColorStop(0, '#FFF3C4');
    lensGrad.addColorStop(0.5, '#FFE9A8');
    lensGrad.addColorStop(1, '#FFD479');
  } else {
    lensGrad.addColorStop(0, '#8A7A58');
    lensGrad.addColorStop(0.5, '#B09A6A');
    lensGrad.addColorStop(1, '#7A6A48');
  }
  ctx.fillStyle = lensGrad;
  ctx.beginPath();
  ctx.roundRect(cx - 54, LAMP_LENS_Y - 40, 108, 80, 9);
  ctx.fill();
  ctx.strokeStyle = lit ? 'rgba(255, 250, 225, 0.9)' : 'rgba(60, 50, 30, 0.6)';
  ctx.lineWidth = 2;
  // Alur prisma horizontal khas lensa Fresnel + satu garis tegak tengah.
  for (let i = -3; i <= 3; i += 1) {
    const ry = LAMP_LENS_Y + i * 11;
    ctx.beginPath();
    ctx.moveTo(cx - 50, ry);
    ctx.lineTo(cx + 50, ry);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(cx, LAMP_LENS_Y - 38);
  ctx.lineTo(cx, LAMP_LENS_Y + 38);
  ctx.stroke();
  // Sorot putih miring di kaca.
  ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.beginPath();
  ctx.moveTo(cx - 38, LAMP_LENS_Y - 34);
  ctx.lineTo(cx - 16, LAMP_LENS_Y - 34);
  ctx.lineTo(cx - 34, LAMP_LENS_Y + 32);
  ctx.lineTo(cx - 50, LAMP_LENS_Y + 32);
  ctx.closePath();
  ctx.fill();

  // Rumah sumbu + tangki minyak di bawah lensa.
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.roundRect(cx - 33, LAMP_LENS_Y + 48, 66, 26, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(cx, LAMP_LENS_Y + 61, 5, 0, Math.PI * 2);
  ctx.fill();

  // Api kecil di sumbu saat menyala.
  if (lit) {
    ctx.fillStyle = '#FFF6CF';
    ctx.beginPath();
    ctx.ellipse(cx, LAMP_LENS_Y - 2, 7 * flicker, 12 * flicker, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** Peti kayu jati berikat besi: terkunci, lalu terbuka berisi minyak. */
function drawChest(ctx, game, time) {
  const open = game.puzzle.chestOpen;
  const { x, y, w, h } = CHEST;

  ctx.save();
  // Bayangan di lantai.
  ctx.fillStyle = 'rgba(8, 8, 14, 0.45)';
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + h + 2, w / 2 + 8, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Badan peti: papan jati + serat.
  const wood = ctx.createLinearGradient(0, y, 0, y + h);
  wood.addColorStop(0, '#6B4A2E');
  wood.addColorStop(1, '#4A2F1C');
  ctx.fillStyle = wood;
  ctx.beginPath();
  ctx.roundRect(x, y + 18, w, h - 18, 6);
  ctx.fill();
  ctx.strokeStyle = 'rgba(30, 18, 8, 0.6)';
  ctx.lineWidth = 1.5;
  for (let i = 1; i < 5; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + (w / 5) * i, y + 20);
    ctx.lineTo(x + (w / 5) * i, y + h);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(220, 180, 120, 0.22)';
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + 10, y + 34 + i * 14);
    ctx.lineTo(x + w - 10, y + 36 + i * 14);
    ctx.stroke();
  }

  // Tutup peti: tertutup rapat, atau terangkat miring di engsel kiri saat terbuka.
  ctx.fillStyle = '#7A5433';
  ctx.save();
  if (open) {
    ctx.translate(x + 10, y + 16);
    ctx.rotate(-1.05);
    ctx.beginPath();
    ctx.roundRect(0, -22, 132, 22, 7);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.roundRect(x - 4, y, w + 8, 24, 8);
    ctx.fill();
  }
  ctx.restore();

  // Ikatan besi di kedua sisi.
  ctx.fillStyle = '#2C2C30';
  ctx.fillRect(x + 26, y, 12, h);
  ctx.fillRect(x + w - 38, y, 12, h);
  ctx.fillStyle = 'rgba(200, 200, 210, 0.25)';
  ctx.fillRect(x + 26, y, 3, h);
  ctx.fillRect(x + w - 38, y, 3, h);

  if (!open) {
    // Gembok kuningan di depan peti.
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.roundRect(x + w / 2 - 14, y + 34, 28, 24, 4);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(x + w / 2, y + 34, 10, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = '#2C2110';
    ctx.beginPath();
    ctx.arc(x + w / 2, y + 46, 3.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Isi peti: botol minyak hijau di atas kain tua.
    ctx.fillStyle = '#C9B18A';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + 26, 52, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    drawOilBottle(ctx, x + w / 2, y + 6, 1);
  }
  ctx.restore();
}

/** Jam barometer bundar di dinding kanan, jarum menunjuk senja. */
function drawBarometer(ctx, game, time) {
  const { x, y, r } = BAROMETER;
  ctx.save();
  ctx.fillStyle = '#3A2418';
  ctx.beginPath();
  ctx.arc(x, y, r + 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#F2E8D0';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2C2110';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * (r - 4), y + Math.sin(a) * (r - 4));
    ctx.lineTo(x + Math.cos(a) * (r - 10), y + Math.sin(a) * (r - 10));
    ctx.stroke();
  }
  // Jarum menunjuk angka senja (sekitar jam 6 sore).
  const needle = Math.PI * 0.72 + Math.sin(time * 0.2) * 0.02;
  ctx.strokeStyle = '#8A2A20';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + Math.cos(needle) * (r - 12), y + Math.sin(needle) * (r - 12));
  ctx.stroke();
  ctx.fillStyle = '#2C2110';
  ctx.beginPath();
  ctx.arc(x, y, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Judul lokasi kiri-atas: plakat 17 px emas pekat + subjudul 13 px terang,
 * supaya terbaca tegas dari jauh. */
function drawTitle(ctx) {
  ctx.save();
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillStyle = '#F7C96D';
  ctx.fillText('Mercusuar Tanjung Senja', 18, 24);
  ctx.fillStyle = 'rgba(246, 238, 220, 0.8)';
  ctx.font = '13px Georgia, serif';
  ctx.fillText('magang penjaga mercusuar', 18, 43);
  ctx.restore();
}

/* ------------------------------------------------------------------ */
/* Hotspot, riak langkah, HUD, kursor                                  */
/* ------------------------------------------------------------------ */

/** Denyut (pulse) sebuah hotspot: 1 sesaat sesudah dipakai, lalu 0. */
function hotspotPulse(game, id, time) {
  if (!game.pulse || game.pulse.id !== id) return 0;
  const age = time - game.pulse.at;
  if (age < 0 || age > 0.9) return 0;
  return 1 - age / 0.9;
}

/** Bracket sudut kuningan di semua hotspot + label aksi saat hover/fokus. */
function drawHotspots(ctx, game, time) {
  for (const id of HIT_ORDER) {
    const box = hotspotBox(id, game.darma.x);
    const isHover = game.hover === id;
    const isFocus = game.focusId === id;
    const pulse = hotspotPulse(game, id, time);
    const alpha = isHover || isFocus ? 0.95 : 0.80 + pulse * 0.15;
    const line = isHover || isFocus ? 3.0 : 2.6;

    ctx.save();
    ctx.strokeStyle = 'rgba(217, 164, 65, ' + alpha.toFixed(3) + ')';
    ctx.fillStyle = 'rgba(217, 164, 65, ' + alpha.toFixed(3) + ')';
    ctx.lineWidth = line;
    ctx.lineCap = 'round';
    const corner = 13;
    const { x, y, w, h } = box;
    // Empat bracket sudut.
    ctx.beginPath();
    ctx.moveTo(x, y + corner);
    ctx.lineTo(x, y);
    ctx.lineTo(x + corner, y);
    ctx.moveTo(x + w - corner, y);
    ctx.lineTo(x + w, y);
    ctx.lineTo(x + w, y + corner);
    ctx.moveTo(x + w, y + h - corner);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x + w - corner, y + h);
    ctx.moveTo(x + corner, y + h);
    ctx.lineTo(x, y + h);
    ctx.lineTo(x, y + h - corner);
    ctx.stroke();
    // Pip emas di tiap sudut.
    for (const [px, py] of [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]) {
      ctx.beginPath();
      ctx.arc(px, py, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    // Label aksi di atas hotspot saat hover atau fokus keyboard: pill
    // gelap pekat berborder kuningan, teks emas terang 14 px, supaya
    // kontrasnya tegas dan terbaca dari jauh.
    if (isHover || isFocus) {
      const verb = cursorVerb(id, game.puzzle);
      const label = verb + ': ' + hotspotName(id);
      ctx.font = 'bold 14px Georgia, serif';
      const tw = ctx.measureText(label).width;
      const lx = Math.max(8, Math.min(1280 - tw - 20, box.x + box.w / 2 - tw / 2 - 6));
      const ly = Math.max(8, box.y - 26);
      ctx.fillStyle = 'rgba(13, 20, 33, 0.95)';
      ctx.beginPath();
      ctx.roundRect(lx, ly, tw + 12, 20, 5);
      ctx.fill();
      ctx.strokeStyle = 'rgba(217, 164, 65, 0.9)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = PALETTE.brassLight;
      ctx.fillText(label, lx + 6, ly + 15);
    }
    ctx.restore();
  }
}

/** Riak langkah di lantai tempat Darma diperintah berjalan. */
function drawRipples(ctx, game, time) {
  for (const ripple of game.ripples) {
    const age = time - ripple.at;
    if (age < 0 || age > 1.1) continue;
    const progress = age / 1.1;
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 220, 150, ' + (0.7 * (1 - progress)).toFixed(3) + ')';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(ripple.x, ripple.y, 8 + progress * 26, 3 + progress * 7, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

/** HUD bawah: kotak dialog + pip tahap + strip inventory + toast + spanduk. */
function drawHud(ctx, game, time) {
  drawDialogBox(ctx, game);
  drawInventoryStrip(ctx, game);
  drawToast(ctx, game, time);
  if (game.puzzle.lampLit) drawEndingBanner(ctx, game);
}

/** Kotak dialog bawah: nama pembicara, teks Georgia, 4 pip tahap cerita. */
function drawDialogBox(ctx, game) {
  const box = DIALOG_BOX;
  const grad = ctx.createLinearGradient(0, box.y, 0, box.y + box.h);
  grad.addColorStop(0, PALETTE.dialogBgTop);
  grad.addColorStop(1, PALETTE.dialogBgBottom);
  ctx.save();
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(box.x, box.y, box.w, box.h, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(217, 164, 65, 0.6)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Nama pembicara di kiri atas kotak, dengan garis emas di bawahnya.
  ctx.fillStyle = PALETTE.speakerGold;
  ctx.font = 'bold 14px Georgia, serif';
  const name = game.dialog.speaker;
  const nameW = ctx.measureText(name).width;
  ctx.fillText(name, box.x + 16, box.y + 20);
  ctx.fillStyle = 'rgba(247, 201, 109, 0.4)';
  ctx.fillRect(box.x + 16, box.y + 25, nameW, 1);

  // Teks dialog: dibungkus maksimal dua baris 16 px, baseline 44 dan 62
  // di kotak 72 px — baris kedua berakhir ~66 px, masih di dalam kotak
  // dengan padding bawah 6 px.
  ctx.fillStyle = PALETTE.dialogText;
  ctx.font = '16px Georgia, serif';
  const measure = (s) => ctx.measureText(s).width;
  const lines = wrapText(game.dialog.text, box.w - 190, measure).slice(0, 2);
  lines.forEach((line, i) => {
    ctx.fillText(line, box.x + 16, box.y + 44 + i * 18);
  });

  // 4 pip tahap cerita di kanan kotak dialog.
  for (let i = 0; i < 4; i += 1) {
    const px = box.x + box.w - 96 + i * 22;
    const py = box.y + 30;
    ctx.beginPath();
    ctx.arc(px, py, 7, 0, Math.PI * 2);
    if (i < game.puzzle.stage) {
      ctx.fillStyle = PALETTE.brass;
      ctx.fill();
    } else {
      ctx.strokeStyle = 'rgba(246, 238, 220, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }
  ctx.restore();
}

/** Strip inventory: 2 slot besar berborder kuningan + label + status item. */
function drawInventoryStrip(ctx, game) {
  const strip = INVENTORY_STRIP;
  ctx.save();
  ctx.fillStyle = 'rgba(10, 14, 24, 0.9)';
  ctx.fillRect(strip.x, strip.y, strip.w, strip.h);
  ctx.strokeStyle = 'rgba(217, 164, 65, 0.55)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(strip.x + 0.5, strip.y + 0.5, strip.w - 1, strip.h - 1);
  ctx.fillStyle = PALETTE.speakerGold;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('TAS MAGANG (2 SLOT)', strip.x + 8, strip.y + 21);
  ctx.fillStyle = 'rgba(246, 238, 220, 0.55)';
  ctx.font = '11px Georgia, serif';
  ctx.fillText('[1] [2]', strip.x + 168, strip.y + 21);

  INVENTORY_SLOTS.forEach((slot, index) => {
    const item = ITEMS[index];
    const owned = item.id === 'key' ? game.puzzle.keyTaken : game.puzzle.oilTaken;
    const selected = game.inventory.selected === item.id;
    // Status item: belum didapat, siap dipakai, atau sudah dipakai.
    let status = 'Belum didapat';
    if (owned) {
      const used = item.id === 'key' ? game.puzzle.chestOpen : game.puzzle.lampLit;
      status = used ? 'Sudah dipakai' : 'Siap digunakan';
    }
    ctx.save();
    if (owned) {
      ctx.fillStyle = selected ? 'rgba(217, 164, 65, 0.35)' : 'rgba(217, 164, 65, 0.16)';
      ctx.beginPath();
      ctx.roundRect(slot.x, slot.y, slot.w, slot.h, 4);
      ctx.fill();
      ctx.strokeStyle = selected ? '#FFE9A8' : PALETTE.brass;
      ctx.lineWidth = selected ? 2.5 : 2;
      ctx.stroke();
      if (item.id === 'key') drawKeyIcon(ctx, slot.x + 12, slot.y + 13, 0.5);
      else drawOilBottle(ctx, slot.x + 12, slot.y + 13, 0.5);
      ctx.fillStyle = PALETTE.dialogText;
      ctx.font = 'bold 11px Georgia, serif';
      ctx.fillText(item.name, slot.x + 30, slot.y + 11);
      ctx.fillStyle = 'rgba(246, 238, 220, 0.8)';
      ctx.font = '10px Georgia, serif';
      ctx.fillText(status, slot.x + 30, slot.y + 22);
    } else {
      ctx.fillStyle = 'rgba(10, 14, 24, 0.55)';
      ctx.beginPath();
      ctx.roundRect(slot.x, slot.y, slot.w, slot.h, 4);
      ctx.fill();
      ctx.strokeStyle = 'rgba(246, 238, 220, 0.5)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = 'rgba(246, 238, 220, 0.6)';
      ctx.font = 'bold 11px Georgia, serif';
      ctx.fillText(item.name, slot.x + 10, slot.y + 11);
      ctx.fillStyle = 'rgba(246, 238, 220, 0.45)';
      ctx.font = '10px Georgia, serif';
      ctx.fillText(status, slot.x + 10, slot.y + 22);
    }
    ctx.restore();
  });
  ctx.restore();
}

/** Toast singkat di kanan-atas, memudar sesudah 2,5 detik. */
function drawToast(ctx, game, time) {
  if (!game.toast) return;
  const age = time - game.toast.at;
  if (age < 0 || age > 2.5) return;
  const alpha = age > 2.0 ? (2.5 - age) / 0.5 : 1;
  ctx.save();
  ctx.font = 'bold 14px Georgia, serif';
  const tw = ctx.measureText(game.toast.text).width;
  const tx = 1280 - tw - 28;
  const ty = 56;
  ctx.globalAlpha = alpha;
  ctx.fillStyle = 'rgba(13, 20, 33, 0.92)';
  ctx.beginPath();
  ctx.roundRect(tx - 8, ty, tw + 16, 26, 6);
  ctx.fill();
  ctx.strokeStyle = 'rgba(217, 164, 65, 0.8)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = PALETTE.speakerGold;
  ctx.fillText(game.toast.text, tx, ty + 18);
  ctx.restore();
}

/** Spanduk akhir SENJA TERJAGA + tombol Main Lagi, di kanan-atas (x 900–1260,
 * y 18–144) supaya lentera, berkas, dan lukisan tetap terlihat penuh saat
 * lampu menyala. Judul + baris teks (maks 2 baris) + tombol bertumpuk rapi.
 * Batas klik tombol diperbarui di sini lewat game.restartButton. */
function drawEndingBanner(ctx, game) {
  const banner = endingBanner();
  const bw = 360;
  const bh = 126;
  const bx = 900;
  const by = 18;
  const cx = bx + bw / 2;
  ctx.save();
  ctx.fillStyle = 'rgba(8, 12, 24, 0.88)';
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = PALETTE.brassLight;
  ctx.font = 'bold 34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(banner.title, cx, by + 38);
  ctx.fillStyle = PALETTE.dialogText;
  ctx.font = '15px Georgia, serif';
  const measure = (s) => ctx.measureText(s).width;
  const lines = wrapText(banner.line, bw - 28, measure).slice(0, 2);
  lines.forEach((line, i) => {
    ctx.fillText(line, cx, by + 62 + i * 18);
  });
  // Tombol Main Lagi.
  const btn = { x: cx - 70, y: by + 92, w: 140, h: 24 };
  game.restartButton = btn;
  const hovered = game.mouse.inside
    && game.mouse.x >= btn.x && game.mouse.x <= btn.x + btn.w
    && game.mouse.y >= btn.y && game.mouse.y <= btn.y + btn.h;
  ctx.fillStyle = hovered ? '#E8B95A' : PALETTE.brass;
  ctx.beginPath();
  ctx.roundRect(btn.x, btn.y, btn.w, btn.h, 6);
  ctx.fill();
  ctx.fillStyle = '#1A1410';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText(banner.button, cx, btn.y + 17);
  ctx.textAlign = 'left';
  ctx.restore();
}

/** Kursor kustom: panah kecil + kata kerja di sampingnya (di luar hotspot),
 * atau di bawah kursor saat di atas hotspot (pill di atas hotspot tetap ada). */
function drawCursor(ctx, game, time) {
  const mouse = game.mouse;
  if (!mouse.inside && !game.cursorOverride) return;
  const x = game.cursorOverride ? game.cursorOverride.x : mouse.x;
  const y = game.cursorOverride ? game.cursorOverride.y : mouse.y;
  const hoveringHotspot = game.hover !== null;
  const verb = game.cursorOverride
    ? game.cursorOverride.verb
    : (game.hover ? cursorVerb(game.hover, game.puzzle) : 'Jalan');

  ctx.save();
  // Panah kursor.
  ctx.fillStyle = '#F6EEDC';
  ctx.strokeStyle = '#1A1410';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + 2, y + 16);
  ctx.lineTo(x + 6, y + 12);
  ctx.lineTo(x + 10, y + 18);
  ctx.lineTo(x + 13, y + 16);
  ctx.lineTo(x + 9, y + 10);
  ctx.lineTo(x + 15, y + 10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  if (hoveringHotspot) {
    // Di atas hotspot: cincin emas di kursor + label kata kerja DI BAWAH
    // kursor (+26 px vertikal), supaya tidak bertumpuk dengan pill di
    // atas hotspot yang membawa teks aksinya.
    ctx.strokeStyle = 'rgba(217, 164, 65, 0.95)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x + 7, y + 9, 13, 0, Math.PI * 2);
    ctx.stroke();
    ctx.font = 'bold 13px Georgia, serif';
    const tw = ctx.measureText(verb).width;
    ctx.fillStyle = 'rgba(13, 20, 33, 0.92)';
    ctx.beginPath();
    ctx.roundRect(x + 16, y + 26, tw + 12, 20, 5);
    ctx.fill();
    ctx.fillStyle = PALETTE.speakerGold;
    ctx.fillText(verb, x + 22, y + 40);
  } else {
    // Label kata kerja, hanya di luar hotspot.
    ctx.font = 'bold 13px Georgia, serif';
    const tw = ctx.measureText(verb).width;
    ctx.fillStyle = 'rgba(13, 20, 33, 0.92)';
    ctx.beginPath();
    ctx.roundRect(x + 16, y + 12, tw + 12, 20, 5);
    ctx.fill();
    ctx.fillStyle = PALETTE.speakerGold;
    ctx.fillText(verb, x + 22, y + 26);
  }
  ctx.restore();
}

/* ------------------------------------------------------------------ */
/* Ikon benda inventory                                                */
/* ------------------------------------------------------------------ */

/** Ikon Kunci Kuningan: gagang bundar + batang bergigi. */
function drawKeyIcon(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = PALETTE.brass;
  ctx.fillStyle = PALETTE.brass;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(-8, 0, 7, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-1, 0);
  ctx.lineTo(16, 0);
  ctx.stroke();
  ctx.fillRect(10, 0, 3, 7);
  ctx.fillRect(15, 0, 3, 5);
  ctx.restore();
}

/** Ikon botol Minyak Lampu: kaca hijau + label krem + sumbat. */
function drawOilBottle(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#3E6B3A';
  ctx.beginPath();
  ctx.roundRect(-8, -8, 16, 20, 4);
  ctx.fill();
  ctx.fillStyle = '#5C8A52';
  ctx.fillRect(-3, -14, 6, 7);
  ctx.fillStyle = '#C9A86A';
  ctx.fillRect(-6, -14, 12, 4);
  ctx.fillStyle = '#F2E8D0';
  ctx.fillRect(-6, -2, 12, 9);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
  ctx.fillRect(-6, -6, 3, 16);
  ctx.restore();
}

/** Menggeser warna hex sebesar `amount` (-255..255) di tiap kanal. */
function shadeColor(hex, amount) {
  const num = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, (num >> 16) + amount));
  const g = Math.max(0, Math.min(255, ((num >> 8) & 0xff) + amount));
  const b = Math.max(0, Math.min(255, (num & 0xff) + amount));
  return 'rgb(' + r + ',' + g + ',' + b + ')';
}
