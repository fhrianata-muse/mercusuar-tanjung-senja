// Orkestrasi render per frame untuk Mercusuar Tanjung Senja (1280x480).
// Menggabungkan latar lukis, Pak Darma, hotspot, HUD dialog + inventory, spanduk akhir, dan kursor kustom.

import { drawPakDarmaSilhouette } from './character.js';
import { drawDialogBox } from './dialog.js';
import { drawHotspotAffordances } from './hotspots.js';
import { getCursorFeedback } from './input.js';
import { drawInventoryStrip } from './inventory.js';
import { drawTwilightLighthouseScene } from './scene.js';

const RESTART_BUTTON_BOUNDS = Object.freeze({
  x: 1036,
  y: 100,
  w: 178,
  h: 32,
});

/**
 * Mengembalikan kotak tombol "Main Lagi [R]" pada layar akhir Senja Terjaga.
 */
export function getRestartButtonBounds() {
  return RESTART_BUTTON_BOUNDS;
}

/**
 * Menggambar papan judul kecil bergaya plakat kuningan di kiri atas kanvas.
 */
function drawTitlePlaque(ctx, lampLit) {
  ctx.save();
  ctx.fillStyle = 'rgba(13, 20, 33, 0.76)';
  ctx.beginPath();
  ctx.roundRect(16, 14, 246, 32, 6);
  ctx.fill();
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = lampLit ? '#f7cf73' : 'rgba(196, 152, 82, 0.72)';
  ctx.stroke();

  ctx.font = 'bold 14px Georgia, "Times New Roman", serif';
  ctx.fillStyle = '#f8e6bd';
  ctx.textBaseline = 'middle';
  ctx.fillText('MERCUSUAR TANJUNG SENJA', 28, 30.5);
  ctx.restore();
}

/**
 * Menggambar riak langkah halus saat pemain mengklik lantai kayu.
 */
function drawFootstepRipple(ctx, ripple) {
  if (!ripple || ripple.timer <= 0) return;
  const progress = 1 - ripple.timer / 0.45;
  ctx.save();
  ctx.strokeStyle = `rgba(246, 204, 118, ${(1 - progress).toFixed(2)})`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(ripple.x, ripple.y, 10 + progress * 24, 3.5 + progress * 8, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

/**
 * Menggambar notifikasi aksi singkat di kanan atas saat pemain mengambil barang atau membuka peti.
 */
function drawActionToast(ctx, puzzleState) {
  if (!puzzleState.lastActionToast || puzzleState.toastTimer <= 0 || puzzleState.lampLit) {
    return;
  }

  ctx.save();
  ctx.font = 'bold 13px Georgia, "Times New Roman", serif';
  const textW = ctx.measureText(puzzleState.lastActionToast).width;
  const w = textW + 28;
  const h = 30;
  const x = 1262 - w;
  const y = 16;

  ctx.fillStyle = 'rgba(20, 29, 44, 0.9)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 6);
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = '#f2c162';
  ctx.stroke();

  ctx.fillStyle = '#ffe9b0';
  ctx.textBaseline = 'middle';
  ctx.fillText(puzzleState.lastActionToast, x + 14, y + h / 2 + 0.5);
  ctx.restore();
}

/**
 * Menggambar spanduk akhir "Senja Terjaga" lengkap dengan tombol Main Lagi tanpa menutupi sorot lampu.
 */
export function drawVictoryBanner(ctx, hoveredRestart) {
  const x = 900;
  const y = 18;
  const w = 360;
  const h = 126;

  ctx.save();
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, 'rgba(26, 22, 18, 0.94)');
  grad.addColorStop(1, 'rgba(13, 19, 31, 0.94)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill();

  ctx.lineWidth = 2.4;
  ctx.strokeStyle = '#f5c768';
  ctx.stroke();

  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(255, 232, 168, 0.35)';
  ctx.beginPath();
  ctx.roundRect(x + 5, y + 5, w - 10, h - 10, 6);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';

  ctx.font = 'bold 24px Georgia, "Times New Roman", serif';
  ctx.fillStyle = '#ffe49c';
  ctx.fillText('SENJA TERJAGA', x + w / 2, y + 16);

  ctx.font = '13.5px Georgia, "Times New Roman", serif';
  ctx.fillStyle = '#ebdfc5';
  ctx.fillText('Lampu Fresnel menyala memandu laut Nusantara.', x + w / 2, y + 50);

  ctx.font = 'italic 12px Georgia, "Times New Roman", serif';
  ctx.fillStyle = '#b9c8d8';
  ctx.fillText('Tugas magang selesai sebelum malam tiba.', x + w / 2, y + 71);

  // Tombol Main Lagi [R]
  const btn = RESTART_BUTTON_BOUNDS;
  ctx.fillStyle = hoveredRestart ? '#e0a947' : '#b8822e';
  ctx.beginPath();
  ctx.roundRect(btn.x, btn.y, btn.w, btn.h, 6);
  ctx.fill();
  ctx.strokeStyle = '#fff0c4';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  ctx.font = 'bold 13px Georgia, "Times New Roman", serif';
  ctx.fillStyle = '#14110b';
  ctx.textBaseline = 'middle';
  ctx.fillText('Main Lagi [R]', btn.x + btn.w / 2, btn.y + btn.h / 2 + 0.5);
  ctx.restore();
}

/**
 * Menggambar kursor interaktif kustom yang menampilkan ikon dan kata kerja jawaban balik.
 */
export function drawInteractiveCursor(ctx, inputState, puzzleState) {
  const { pointerX: x, pointerY: y } = inputState;
  const feedback = getCursorFeedback(inputState, puzzleState);

  ctx.save();
  ctx.translate(x, y);

  // Lingkaran target kuningan saat di atas hotspot aktif
  if (feedback.kind !== 'default') {
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.strokeStyle =
      feedback.kind === 'ignite'
        ? '#ffe58c'
        : feedback.kind === 'talk'
          ? '#a8dcff'
          : '#f5c768';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // Anak panah kursor kuningan-gading tajam dengan garis tepi gelap
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(14, 11);
  ctx.lineTo(7.5, 12.5);
  ctx.lineTo(10, 20);
  ctx.lineTo(6.2, 21.5);
  ctx.lineTo(3.5, 13.8);
  ctx.lineTo(0, 17.5);
  ctx.closePath();
  ctx.fillStyle = feedback.kind === 'ignite' ? '#ffe89a' : '#f8ecd0';
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = '#121722';
  ctx.stroke();

  // Label kata kerja kecil di samping kursor bila ada umpan balik
  if (feedback.text) {
    ctx.font = 'bold 11.5px Georgia, "Times New Roman", serif';
    const tw = ctx.measureText(feedback.text).width;
    const bx = x > 1130 ? -(tw + 26) : 16;
    const by = 14;
    ctx.fillStyle = 'rgba(12, 18, 30, 0.92)';
    ctx.beginPath();
    ctx.roundRect(bx, by, tw + 14, 21, 5);
    ctx.fill();
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = '#e5b860';
    ctx.stroke();

    ctx.fillStyle = '#fff0c7';
    ctx.textBaseline = 'middle';
    ctx.fillText(feedback.text, bx + 7, by + 11);
  }

  ctx.restore();
}

/**
 * Menggambar seluruh frame Mercusuar Tanjung Senja secara lengkap dan berurutan.
 */
export function renderGameFrame(ctx, sceneCache, puzzleState, dialogState, inputState, timeSec) {
  ctx.clearRect(0, 0, 1280, 480);

  // 1. Latar lukis interior mercusuar, jendela laut senja, tangga, lukisan, lampu, dan peti
  drawTwilightLighthouseScene(ctx, sceneCache, puzzleState, timeSec);

  // 2. Riak langkah papan lantai bila ada
  drawFootstepRipple(ctx, puzzleState.footstepRipple);

  // 3. Karakter Pak Darma di kiri dekat tangga spiral
  drawPakDarmaSilhouette(ctx, puzzleState, { x: inputState.pointerX, y: inputState.pointerY }, timeSec);

  // 4. Penanda 3 hotspot aktif & lencana sorot saat hover
  drawHotspotAffordances(ctx, puzzleState, inputState.hoveredHotspotId, timeSec);

  // 5. Plakat judul & notifikasi aksi singkat
  drawTitlePlaque(ctx, puzzleState.lampLit);
  drawActionToast(ctx, puzzleState);

  // 6. Pita konsol HUD bawah (kotak dialog + strip inventory 2 slot)
  ctx.fillStyle = '#0c121e';
  ctx.fillRect(0, 376, 1280, 104);
  drawDialogBox(ctx, dialogState, puzzleState);
  drawInventoryStrip(ctx, puzzleState, inputState.hoveredSlotIndex);

  // 7. Spanduk akhir "Senja Terjaga" saat lampu menyala
  if (puzzleState.lampLit) {
    drawVictoryBanner(ctx, inputState.hoveredRestart);
  }

  // 8. Kursor kustom kontekstual di lapisan paling atas
  drawInteractiveCursor(ctx, inputState, puzzleState);
}
