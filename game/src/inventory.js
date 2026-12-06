// inventory.js — strip inventory dua slot di bawah layar.
//
// Slot 1: Kunci Kuningan. Slot 2: Minyak Lampu. Slot yang belum terisi
// tampil kosong dengan garis putus-putus dan label redup; slot terisi
// menampilkan ikon prosedural dan nama benda. Pemain bisa memilih slot
// dengan klik atau tombol keyboard 1 dan 2 — pilihan hanya penanda visual,
// rantai puzzle tidak membutuhkan item dipilih untuk dipakai.

/** Definisi dua item: id, nama, dan kunci slotnya (1 atau 2). */
export const ITEMS = [
  { id: 'key', slot: 1, name: 'Kunci Kuningan' },
  { id: 'oil', slot: 2, name: 'Minyak Lampu' },
];

/** State inventory baru: kosong, tidak ada yang dipilih. */
export function createInventory() {
  return { selected: null };
}

/** Apakah item dengan id tersebut sedang dimiliki? */
export function hasItem(puzzle, itemId) {
  if (itemId === 'key') return puzzle.keyTaken;
  if (itemId === 'oil') return puzzle.oilTaken;
  return false;
}

/** Item apa saja yang sedang dimiliki, sesuai urutan slot. */
export function ownedItems(puzzle) {
  return ITEMS.filter((item) => hasItem(puzzle, item.id));
}

/**
 * Memilih slot inventory. Mengembalikan id item yang dipilih, atau null
 * bila slot kosong (klik slot kosong membatalkan pilihan).
 */
export function selectSlot(inventory, puzzle, slotIndex) {
  const item = ITEMS[slotIndex];
  if (!item) return inventory.selected;
  if (!hasItem(puzzle, item.id)) {
    inventory.selected = null;
    return null;
  }
  inventory.selected = inventory.selected === item.id ? null : item.id;
  return inventory.selected;
}

/** Memilih lewat tombol keyboard: '1' untuk slot 1, '2' untuk slot 2. */
export function selectByKey(inventory, puzzle, key) {
  if (key === '1') return selectSlot(inventory, puzzle, 0);
  if (key === '2') return selectSlot(inventory, puzzle, 1);
  return inventory.selected;
}

/** Item yang sedang dipilih, atau null bila tidak ada. */
export function selectedItem(inventory) {
  return inventory.selected;
}

/** Nama item untuk label di bawah ikon slot. */
export function itemName(itemId) {
  const found = ITEMS.find((item) => item.id === itemId);
  return found ? found.name : '';
}
