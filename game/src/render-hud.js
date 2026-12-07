// render-hud.js — kompositor frame penuh: dunia, plakat judul, Pak Darma,
// bracket hotspot + pill kata kerja, riak langkah, overlay Buku Jaga, kotak
// dialog + pip progres, strip Tas Magang, toast, kartu akhir, kursor khusus.

import {
  CANVAS_W,
  DIALOG_BOX,
  DUSK_PALETTE,
  ENDING_CARD,
  ENDING_RESTART_BTN,
  GROUND_Y,
  INVENTORY_SLOTS,
  INVENTORY_STRIP,
  TOAST_ANCHOR,
} from './layout.js';
import { drawDarma } from './character.js';
import { countMilestones } from './puzzle.js';
import { endingCardCopy, wrapText } from './dialog.js';
import { cursorVerb, hotspotAt, hotspotBox, hotspotName } from './hotspots.js';
import {
  INVENTORY_ITEMS,
  drawBrassKeyIcon,
  drawOilBottleIcon,
  isItemUsed,
  itemStatusLabel,
  ownsItem,
} from './inventory.js';
import { drawLogbookOverlay, isCloseLogbookHit } from './logbook.js';
import { drawLighthouseWorld } from './render-world.js';

function drawTitlePlaque(ctx) {
  const P = DUSK_PALETTE;
  ctx.fillStyle = P.speakerGold;
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('Mercusuar Tanjung Senja', 18, 24);
  ctx.fillStyle = 'rgba(246, 238, 220, 0.8)';
  ctx.font = '13px Georgia, serif';
  ctx.fillText('magang penjaga mercusuar', 18, 42);
}

function drawHotspotBrackets(ctx, game) {
  const P = DUSK_PALETTE;
  const activeId = game.hover ?? game.focusId;
  for (const id of ['painting', 'lamp', 'logbook', 'chest', 'darma']) {
    const box = hotspotBox(id, game.darma.x);
    if (!box) continue;
    const active = id === activeId;
    ctx.strokeStyle = active ? P.brassBright : P.brass;
    ctx.globalAlpha = active ? 0.95 : 0.8;
    ctx.lineWidth = active ? 3 : 2.6;
    const len = 12;
    const corners = [
      [box.x, box.y, 1, 1],
      [box.x + box.w, box.y, -1, 1],
      [box.x, box.y + box.h, 1, -1],
      [box.x + box.w, box.y + box.h, -1, -1],
    ];
    ctx.beginPath();
    for (const [cx, cy, sx, sy] of corners) {
      ctx.moveTo(cx + sx * len, cy);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx, cy + sy * len);
    }
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.fillStyle = P.brass;
    for (const [cx, cy] of corners) {
      ctx.beginPath();
      ctx.arc(cx, cy, 4.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Pill kata kerja: Nama di atas hotspot aktif.
  if (activeId) {
    const box = hotspotBox(activeId, game.darma.x);
    if (box) {
      const label = cursorVerb(activeId, game.puzzle, game.inventory.selected) + ': ' + hotspotName(activeId);
      ctx.font = 'bold 13px Georgia, serif';
      const tw = ctx.measureText(label).width;
      const px = Math.max(8, Math.min(CANVAS_W - tw - 20, box.x + box.w / 2 - tw / 2 - 10));
      const py = Math.max(8, box.y - 26);
      ctx.fillStyle = 'rgba(10, 15, 28, 0.88)';
      ctx.beginPath();
      ctx.roundRect(px, py, tw + 20, 20, 9);
      ctx.fill();
      ctx.strokeStyle = P.brass;
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = P.brassBright;
      ctx.textAlign = 'left';
      ctx.fillText(label, px + 10, py + 14.5);
    }
  }
}

function drawWalkRipples(ctx, game, time) {
  for (const ripple of game.ripples) {
    const age = time - ripple.at;
    if (age < 0 || age > 1) continue;
    ctx.strokeStyle = 'rgba(230, 185, 110, ' + (0.55 * (1 - age)).toFixed(3) + ')';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(ripple.x, ripple.y, 8 + age * 30, 2.6 + age * 6, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  void GROUND_Y;
}

function drawDialogBox(ctx, game) {
  const P = DUSK_PALETTE;
  const box = DIALOG_BOX;
  const grad = ctx.createLinearGradient(0, box.y, 0, box.y + box.h);
  grad.addColorStop(0, P.dialogTop);
  grad.addColorStop(1, P.dialogBottom);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(box.x, box.y, box.w, box.h, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(217, 164, 65, 0.55)';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  const dialog = game.dialog;
  ctx.fillStyle = P.speakerGold;
  ctx.font = 'bold 14.5px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(dialog.speaker, box.x + 18, box.y + 24);
  ctx.strokeStyle = P.brass;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(box.x + 18, box.y + 31);
  ctx.lineTo(box.x + 18 + ctx.measureText(dialog.speaker).width, box.y + 31);
  ctx.stroke();

  ctx.fillStyle = P.dialogText;
  ctx.font = '16px Georgia, serif';
  const lines = wrapText(ctx, dialog.text, box.w - 178).slice(0, 2);
  lines.forEach((line, i) => {
    ctx.fillText(line, box.x + 168, box.y + 27 + i * 21);
  });

  // Lima pip progres tonggak cerita.
  const done = countMilestones(game.puzzle);
  for (let i = 0; i < 5; i += 1) {
    const px = 1146 + i * 22;
    const py = 404;
    ctx.beginPath();
    ctx.arc(px, py, 6.5, 0, Math.PI * 2);
    if (i < done) {
      ctx.fillStyle = P.brass;
      ctx.fill();
    } else {
      ctx.strokeStyle = 'rgba(217, 164, 65, 0.6)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
  }
}

function drawInventoryStrip(ctx, game) {
  const P = DUSK_PALETTE;
  const strip = INVENTORY_STRIP;
  ctx.fillStyle = 'rgba(10, 16, 30, 0.92)';
  ctx.beginPath();
  ctx.roundRect(strip.x, strip.y, strip.w, strip.h, 6);
  ctx.fill();
  ctx.strokeStyle = 'rgba(217, 164, 65, 0.5)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.fillStyle = P.speakerGold;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('TAS MAGANG (2 SLOT)', 26, 465);
  ctx.fillStyle = 'rgba(246, 238, 220, 0.55)';
  ctx.font = '11.5px Georgia, serif';
  ctx.fillText('[1] [2] pilih benda  •  [Tab] fokus  •  [Esc] tutup  •  [R] ulang', 194, 465);

  INVENTORY_ITEMS.forEach((item, i) => {
    const slot = INVENTORY_SLOTS[i];
    const owned = ownsItem(game.puzzle, item.id);
    const used = isItemUsed(game.puzzle, item.id);
    const selected = game.inventory.selected === item.id;
    ctx.beginPath();
    ctx.roundRect(slot.x, slot.y, slot.w, slot.h, 4);
    if (owned) {
      ctx.fillStyle = selected ? 'rgba(217, 164, 65, 0.22)' : 'rgba(217, 164, 65, 0.10)';
      ctx.fill();
      ctx.strokeStyle = selected ? P.brassBright : P.brass;
      ctx.lineWidth = selected ? 2 : 1.4;
      ctx.stroke();
      if (item.id === 'key') drawBrassKeyIcon(ctx, slot.x + 8, slot.y + 3.4, 0.52);
      else drawOilBottleIcon(ctx, slot.x + 12, slot.y + 2.6, 0.62);
      ctx.fillStyle = used ? 'rgba(246, 238, 220, 0.55)' : P.dialogText;
      ctx.font = 'bold 12px Georgia, serif';
      ctx.fillText(item.name, slot.x + 40, slot.y + 12);
      ctx.font = '10.5px Georgia, serif';
      ctx.fillStyle = 'rgba(246, 238, 220, 0.62)';
      ctx.fillText(itemStatusLabel(game.puzzle, item.id), slot.x + 40, slot.y + 23.5);
    } else {
      ctx.strokeStyle = 'rgba(246, 238, 220, 0.4)';
      ctx.lineWidth = 1.1;
      ctx.setLineDash([4, 3]);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(246, 238, 220, 0.45)';
      ctx.font = 'bold 12px Georgia, serif';
      ctx.fillText(item.name, slot.x + 40, slot.y + 12);
      ctx.font = '10.5px Georgia, serif';
      ctx.fillText(itemStatusLabel(game.puzzle, item.id), slot.x + 40, slot.y + 23.5);
    }
  });
}

function drawToast(ctx, game, time) {
  if (!game.toast) return;
  const age = time - game.toast.at;
  if (age < 0 || age > TOAST_ANCHOR.duration) return;
  const fadeStart = TOAST_ANCHOR.duration - TOAST_ANCHOR.fadeTail;
  const alpha = age > fadeStart ? Math.max(0, 1 - (age - fadeStart) / TOAST_ANCHOR.fadeTail) : 1;
  const P = DUSK_PALETTE;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = 'bold 13.5px Georgia, serif';
  const tw = ctx.measureText(game.toast.text).width;
  const w = tw + 24;
  const x = TOAST_ANCHOR.centerX - w / 2;
  ctx.fillStyle = 'rgba(10, 15, 28, 0.9)';
  ctx.beginPath();
  ctx.roundRect(x, TOAST_ANCHOR.y, w, TOAST_ANCHOR.h, 12);
  ctx.fill();
  ctx.strokeStyle = P.brass;
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = P.speakerGold;
  ctx.textAlign = 'center';
  ctx.fillText(game.toast.text, TOAST_ANCHOR.centerX, TOAST_ANCHOR.y + 17.5);
  ctx.restore();
  ctx.textAlign = 'left';
}

function drawEndingCard(ctx, game) {
  const P = DUSK_PALETTE;
  const card = ENDING_CARD;
  const copy = endingCardCopy();
  const hoverBtn =
    game.mouse.inside &&
    game.mouse.x >= ENDING_RESTART_BTN.x &&
    game.mouse.x <= ENDING_RESTART_BTN.x + ENDING_RESTART_BTN.w &&
    game.mouse.y >= ENDING_RESTART_BTN.y &&
    game.mouse.y <= ENDING_RESTART_BTN.y + ENDING_RESTART_BTN.h;
  ctx.fillStyle = 'rgba(9, 13, 26, 0.88)';
  ctx.beginPath();
  ctx.roundRect(card.x, card.y, card.w, card.h, 8);
  ctx.fill();
  ctx.strokeStyle = P.brass;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = P.brassBright;
  ctx.font = 'bold 24px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(copy.title, card.x + card.w / 2, card.y + 36);
  ctx.fillStyle = P.dialogText;
  ctx.font = '13.5px Georgia, serif';
  ctx.fillText(copy.subtitle, card.x + card.w / 2, card.y + 58);
  ctx.strokeStyle = 'rgba(217, 164, 65, 0.6)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(card.x + 22, card.y + 70);
  ctx.lineTo(card.x + card.w - 22, card.y + 70);
  ctx.stroke();
  ctx.fillStyle = hoverBtn ? '#E8B95A' : P.brass;
  ctx.beginPath();
  ctx.roundRect(ENDING_RESTART_BTN.x, ENDING_RESTART_BTN.y, ENDING_RESTART_BTN.w, ENDING_RESTART_BTN.h, 5);
  ctx.fill();
  ctx.fillStyle = '#18110B';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText(copy.button, ENDING_RESTART_BTN.x + ENDING_RESTART_BTN.w / 2, ENDING_RESTART_BTN.y + 16);
  ctx.textAlign = 'left';
}

// Menentukan kata kerja + cincin emas kursor dari konteks saat ini.
function resolveCursor(game) {
  if (game.cursorOverride) {
    return { x: game.cursorOverride.x, y: game.cursorOverride.y, verb: game.cursorOverride.verb, ring: Boolean(game.hover) };
  }
  if (!game.mouse.inside) return null;
  const { x, y } = game.mouse;
  if (game.logbookOpen) {
    return { x, y, verb: isCloseLogbookHit(x, y) ? 'Tutup' : 'Baca', ring: isCloseLogbookHit(x, y) };
  }
  for (let i = 0; i < INVENTORY_SLOTS.length; i += 1) {
    const slot = INVENTORY_SLOTS[i];
    if (x >= slot.x && x <= slot.x + slot.w && y >= slot.y && y <= slot.y + slot.h) {
      const item = INVENTORY_ITEMS[i];
      if (!ownsItem(game.puzzle, item.id)) return { x, y, verb: 'Kosong', ring: false };
      return { x, y, verb: game.inventory.selected === item.id ? 'Batal' : 'Pilih', ring: true };
    }
  }
  const id = game.hover ?? hotspotAt(x, y, game.darma.x);
  if (id === null) {
    const verb =
      game.inventory.selected === 'key'
        ? 'Pakai Kunci'
        : game.inventory.selected === 'oil'
          ? 'Tuang Minyak'
          : 'Jalan';
    return { x, y, verb, ring: false };
  }
  return { x, y, verb: cursorVerb(id, game.puzzle, game.inventory.selected), ring: true };
}

function drawCustomCursor(ctx, game) {
  const cursor = resolveCursor(game);
  if (!cursor) return;
  const { x, y, verb, ring } = cursor;
  if (ring) {
    ctx.strokeStyle = DUSK_PALETTE.brass;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x + 7, y + 9, 13, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Panah tujuh titik kontras tinggi.
  ctx.fillStyle = '#F6EEDC';
  ctx.strokeStyle = '#14100C';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + 15, y + 12);
  ctx.lineTo(x + 8.6, y + 13.4);
  ctx.lineTo(x + 11.4, y + 21);
  ctx.lineTo(x + 8.2, y + 22.6);
  ctx.lineTo(x + 5.4, y + 15);
  ctx.lineTo(x, y + 19.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Lencana kata kerja: dijepit ke kanvas, flip ke atas bila mepet bawah.
  ctx.font = 'bold 11.5px Georgia, serif';
  const bw = ctx.measureText(verb).width + 14;
  const bh = 20;
  const bx = Math.max(6, Math.min(CANVAS_W - bw - 6, x + 16));
  let by = y + 24;
  if (by + bh > 474) by = y - 28;
  ctx.fillStyle = 'rgba(10, 15, 28, 0.9)';
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, 6);
  ctx.fill();
  ctx.fillStyle = DUSK_PALETTE.speakerGold;
  ctx.textAlign = 'left';
  ctx.fillText(verb, bx + 7, by + 14);
}

// Komposisi sebelas lapisan frame, berurutan persis.
export function drawGameFrame(ctx, game, time) {
  drawLighthouseWorld(ctx, game, time);
  drawTitlePlaque(ctx);
  drawDarma(ctx, game.darma, time);
  if (!game.logbookOpen) drawHotspotBrackets(ctx, game);
  drawWalkRipples(ctx, game, time);
  if (game.logbookOpen) drawLogbookOverlay(ctx, game, time);
  drawDialogBox(ctx, game);
  drawInventoryStrip(ctx, game);
  drawToast(ctx, game, time);
  if (game.puzzle.lampLit && !game.logbookOpen) drawEndingCard(ctx, game);
  if (game.mouse.inside || game.cursorOverride) drawCustomCursor(ctx, game);
}
