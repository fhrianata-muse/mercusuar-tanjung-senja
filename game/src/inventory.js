// Strip inventory di bawah layar untuk 2 objek: Kunci Kuningan dan Minyak Lampu.
// Sebelum didapat tampil sebagai slot kosong bergaris putus-putus; sesudah didapat tampil ikon lukisan & label.

import { ITEM_IDS } from './puzzle.js';

export const INVENTORY_SLOTS = Object.freeze([
  {
    index: 0,
    itemId: ITEM_IDS.KEY,
    label: 'Kunci Kuningan',
    shortHint: 'Buka peti kayu',
    x: 882,
    y: 404,
    w: 180,
    h: 58,
  },
  {
    index: 1,
    itemId: ITEM_IDS.OIL,
    label: 'Minyak Lampu',
    shortHint: 'Isi sumbu lampu',
    x: 1072,
    y: 404,
    w: 180,
    h: 58,
  },
]);

/**
 * Mengembalikan slot inventory pada koordinat mouse (x, y), atau null jika di luar strip.
 */
export function hitTestInventorySlot(x, y) {
  for (const slot of INVENTORY_SLOTS) {
    if (x >= slot.x && x <= slot.x + slot.w && y >= slot.y && y <= slot.y + slot.h) {
      return slot;
    }
  }
  return null;
}

/**
 * Menggambar ikon lukisan Kunci Kuningan pada slot 1.
 */
function drawBrassKeyIcon(ctx, cx, cy, dimmed) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.28);
  ctx.globalAlpha = dimmed ? 0.65 : 1;

  // Bayangan lembut
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(-11, 2, 8.5, 0, Math.PI * 2);
  ctx.stroke();

  // Gradien kuningan berkilau
  const brass = ctx.createLinearGradient(-18, -10, 20, 10);
  brass.addColorStop(0, '#ffe494');
  brass.addColorStop(0.5, '#d79e3b');
  brass.addColorStop(1, '#8c5d19');

  // Kepala cincin kunci
  ctx.strokeStyle = brass;
  ctx.lineWidth = 3.6;
  ctx.beginPath();
  ctx.arc(-11, 0, 8.5, 0, Math.PI * 2);
  ctx.stroke();

  // Detail lengkung dalam kepala kunci
  ctx.lineWidth = 1.3;
  ctx.strokeStyle = '#fff0bb';
  ctx.beginPath();
  ctx.arc(-11, 0, 4.2, 0, Math.PI * 2);
  ctx.stroke();

  // Batang & gigi kunci
  ctx.strokeStyle = brass;
  ctx.lineWidth = 3.8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-2, 0);
  ctx.lineTo(18, 0);
  ctx.moveTo(10, 0);
  ctx.lineTo(10, 7.5);
  ctx.moveTo(15.5, 0);
  ctx.lineTo(15.5, 9.5);
  ctx.stroke();

  // Kilau spekular
  ctx.strokeStyle = 'rgba(255, 248, 214, 0.8)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-1, -1.3);
  ctx.lineTo(15, -1.3);
  ctx.stroke();

  ctx.restore();
}

/**
 * Menggambar ikon lukisan Botol Minyak Lampu pada slot 2.
 */
function drawLampOilIcon(ctx, cx, cy, dimmed) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.globalAlpha = dimmed ? 0.65 : 1;

  // Badan botol kaca gelap-amber
  const bottleGrad = ctx.createLinearGradient(-12, -12, 12, 16);
  bottleGrad.addColorStop(0, '#ffda78');
  bottleGrad.addColorStop(0.45, '#d68224');
  bottleGrad.addColorStop(1, '#6f340e');

  ctx.beginPath();
  ctx.moveTo(-4.5, -13);
  ctx.lineTo(4.5, -13);
  ctx.lineTo(5.5, -7);
  ctx.quadraticCurveTo(13, -3, 12, 11);
  ctx.quadraticCurveTo(12, 17, 0, 17);
  ctx.quadraticCurveTo(-12, 17, -12, 11);
  ctx.quadraticCurveTo(-13, -3, -5.5, -7);
  ctx.closePath();
  ctx.fillStyle = bottleGrad;
  ctx.fill();
  ctx.lineWidth = 1.8;
  ctx.strokeStyle = '#f8d283';
  ctx.stroke();

  // Permukaan minyak keemasan di dalam botol
  ctx.fillStyle = 'rgba(255, 224, 120, 0.55)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 9.5, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  // Tutup gabus kayu
  ctx.fillStyle = '#a87143';
  ctx.fillRect(-4, -18, 8, 5.5);
  ctx.strokeStyle = '#5c381c';
  ctx.lineWidth = 1;
  ctx.strokeRect(-4, -18, 8, 5.5);

  // Label pita kertas di tengah botol
  ctx.fillStyle = '#f2e2bc';
  ctx.fillRect(-7.5, 4, 15, 7);
  ctx.fillStyle = '#6c421e';
  ctx.fillRect(-5, 6.5, 10, 1.8);

  // Pantulan kaca
  ctx.strokeStyle = 'rgba(255, 250, 230, 0.78)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-7.5, -1);
  ctx.quadraticCurveTo(-9, 6, -7, 12);
  ctx.stroke();

  ctx.restore();
}

/**
 * Merender panel strip inventory di kanan bawah layar.
 */
export function drawInventoryStrip(ctx, puzzleState, hoveredSlotIndex) {
  const panelX = 870;
  const panelY = 386;
  const panelW = 392;
  const panelH = 84;

  ctx.save();

  // Panel pembungkus inventory
  const bg = ctx.createLinearGradient(panelX, panelY, panelX, panelY + panelH);
  bg.addColorStop(0, '#162033');
  bg.addColorStop(1, '#0d1421');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(panelX, panelY, panelW, panelH, 8);
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#b98b45';
  ctx.stroke();

  // Judul strip inventory
  ctx.font = 'bold 11px Georgia, "Times New Roman", serif';
  ctx.fillStyle = '#d9b574';
  ctx.textBaseline = 'top';
  ctx.fillText('TAS MAGANG (2 SLOT)', panelX + 14, panelY + 6);

  // Jumlah objek dimiliki
  ctx.textAlign = 'right';
  ctx.fillStyle = '#9db2c9';
  ctx.fillText(`${puzzleState.inventory.length}/2 Objek`, panelX + panelW - 14, panelY + 6);
  ctx.textAlign = 'left';

  for (const slot of INVENTORY_SLOTS) {
    const owned = puzzleState.inventory.includes(slot.itemId);
    const selected = owned && puzzleState.selectedItem === slot.itemId;
    const hovered = hoveredSlotIndex === slot.index;
    const used =
      (slot.itemId === ITEM_IDS.KEY && puzzleState.keyUsed) ||
      (slot.itemId === ITEM_IDS.OIL && puzzleState.oilUsed);

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(slot.x, slot.y, slot.w, slot.h, 6);

    if (!owned) {
      // Slot kosong bergaris putus-putus sebelum objek diperoleh
      ctx.fillStyle = 'rgba(11, 17, 29, 0.72)';
      ctx.fill();
      ctx.setLineDash([6, 4]);
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = hovered ? 'rgba(218, 177, 106, 0.65)' : 'rgba(154, 134, 96, 0.48)';
      ctx.stroke();
      ctx.setLineDash([]);

      // Nomor slot & teks kosong
      ctx.font = 'bold 11px Georgia, "Times New Roman", serif';
      ctx.fillStyle = 'rgba(182, 165, 132, 0.55)';
      ctx.fillText(`[${slot.index + 1}]`, slot.x + 8, slot.y + 7);

      ctx.font = 'italic 13px Georgia, "Times New Roman", serif';
      ctx.fillStyle = 'rgba(166, 176, 194, 0.5)';
      ctx.textAlign = 'center';
      ctx.fillText('Slot Kosong', slot.x + slot.w / 2, slot.y + 23);
      ctx.textAlign = 'left';
    } else {
      // Slot terisi setelah objek diperoleh
      const slotGrad = ctx.createLinearGradient(slot.x, slot.y, slot.x, slot.y + slot.h);
      if (selected) {
        slotGrad.addColorStop(0, '#3a2d1b');
        slotGrad.addColorStop(1, '#21190f');
      } else {
        slotGrad.addColorStop(0, '#1f2b40');
        slotGrad.addColorStop(1, '#131c2b');
      }
      ctx.fillStyle = slotGrad;
      ctx.fill();

      ctx.lineWidth = selected ? 2.4 : hovered ? 2 : 1.5;
      ctx.strokeStyle = selected ? '#ffd778' : hovered ? '#e0b365' : '#9c7840';
      ctx.stroke();

      // Nomor pintasan keyboard
      ctx.font = 'bold 11px Georgia, "Times New Roman", serif';
      ctx.fillStyle = selected ? '#ffe18f' : '#b7975f';
      ctx.fillText(`[${slot.index + 1}]`, slot.x + 7, slot.y + 6);

      // Ikon objek lukisan prosedural
      if (slot.itemId === ITEM_IDS.KEY) {
        drawBrassKeyIcon(ctx, slot.x + 36, slot.y + 32, used && !selected);
      } else {
        drawLampOilIcon(ctx, slot.x + 36, slot.y + 30, used && !selected);
      }

      // Nama objek + status singkat
      ctx.font = 'bold 13px Georgia, "Times New Roman", serif';
      ctx.fillStyle = selected ? '#fff1c9' : '#f1e5cd';
      ctx.fillText(slot.label, slot.x + 62, slot.y + 15);

      ctx.font = '11px Georgia, "Times New Roman", serif';
      ctx.fillStyle = used ? '#98c49c' : selected ? '#f8cf73' : '#9eb3c8';
      const subText = used ? 'Sudah dipakai' : selected ? 'Siap digunakan' : slot.shortHint;
      ctx.fillText(subText, slot.x + 62, slot.y + 34);
    }

    ctx.restore();
  }

  ctx.restore();
}
