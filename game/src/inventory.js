// inventory.js — Tas Magang 2 slot: definisi item, kepemilikan/pemakaian dari
// state puzzle, label status, toggle pilihan, dan ikon prosedural kedua item.

export const INVENTORY_ITEMS = [
  { id: 'key', slot: 1, name: 'Kunci Kuningan' },
  { id: 'oil', slot: 2, name: 'Minyak Lampu' },
];

export function createInventoryState() {
  return { selected: null };
}

export function ownsItem(puzzle, id) {
  if (id === 'key') return puzzle.keyTaken;
  if (id === 'oil') return puzzle.oilTaken;
  return false;
}

export function isItemUsed(puzzle, id) {
  if (id === 'key') return puzzle.chestOpen;
  if (id === 'oil') return puzzle.lampLit;
  return false;
}

export function itemStatusLabel(puzzle, id) {
  if (!ownsItem(puzzle, id)) return 'Belum didapat';
  if (isItemUsed(puzzle, id)) return 'Sudah dipakai';
  return 'Siap digunakan';
}

export function toggleInventorySlot(inv, puzzle, slotIndex) {
  const item = INVENTORY_ITEMS[slotIndex];
  if (!item || !ownsItem(puzzle, item.id)) {
    inv.selected = null;
    return inv.selected;
  }
  inv.selected = inv.selected === item.id ? null : item.id;
  return inv.selected;
}

// Ikon kunci kuningan digambar pada kotak lokal 44x26 lalu diskalakan ctx.
export function drawBrassKeyIcon(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = '#D9A441';
  ctx.fillStyle = '#D9A441';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(11, 13, 7, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillRect(17, 11.4, 22, 3.2);
  ctx.fillRect(31, 14.6, 3.4, 6.5);
  ctx.fillRect(37, 14.6, 3.4, 8.5);
  ctx.restore();
}

// Ikon botol minyak kaca zamrud pada kotak lokal 26x34 lalu diskalakan ctx.
export function drawOilBottleIcon(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  // Leher + gabus.
  ctx.fillStyle = '#3B7544';
  ctx.fillRect(10, 5, 6, 6);
  ctx.fillStyle = '#C9A162';
  ctx.fillRect(9.6, 0.6, 6.8, 5);
  // Badan kaca + isi.
  ctx.fillStyle = '#2F6438';
  ctx.beginPath();
  ctx.roundRect(3, 11, 20, 22, 4);
  ctx.fill();
  ctx.fillStyle = '#4B884D';
  ctx.beginPath();
  ctx.roundRect(5.4, 17, 15.2, 13.6, 3);
  ctx.fill();
  // Label kertas + garis.
  ctx.fillStyle = '#F2E7CE';
  ctx.fillRect(6.4, 19.4, 13.2, 8.4);
  ctx.strokeStyle = '#7A542B';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(8.4, 22.6);
  ctx.lineTo(17.6, 22.6);
  ctx.moveTo(8.4, 25.4);
  ctx.lineTo(15.8, 25.4);
  ctx.stroke();
  ctx.restore();
}
