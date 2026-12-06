// dialog.js — semua kata di game ini.
//
// Dua jenis teks tinggal di sini:
//   1. Dialog Pak Darma, yang berubah di tiap tahap karena ia mengingat
//      apa yang sudah pemain lakukan (memori NPC).
//   2. Catatan magang — observasi pemain saat memeriksa lukisan, peti, dan
//      lampu, berbeda sebelum dan sesudah tiap langkah rantai.
//
// Aturan penulisan yang dijaga di file ini: petunjuk Pak Darma SAMAR. Ia
// tidak pernah menyebut kata "lukisan". Pemain harus menjelajah sendiri.
//
// Setiap fungsi mengembalikan { speaker, text }. Speaker "Pak Darma" untuk
// dialog NPC, "Magang" untuk catatan observasi pemain.

/** Dialog Pak Darma sesuai tahap puzzle berjalan (0 sampai 4). */
export function darmaDialogue(stage) {
  if (stage === 0) {
    return {
      speaker: 'Pak Darma',
      text: 'Selamat datang, Nak. Aku Pak Darma, penjaga mercusuar ini. Lampu harus menyala sebelum gelap, tapi minyak cadangannya tersimpan entah di mana. Ada yang tersembunyi di ruangan ini — perhatikan dinding dan perabot.',
    };
  }
  if (stage === 1) {
    return {
      speaker: 'Pak Darma',
      text: 'Cari baik-baik, Nak. Dinding dan perabot tua di sini menyimpan banyak rahasia. Senja tak menunggu.',
    };
  }
  if (stage === 2) {
    return {
      speaker: 'Pak Darma',
      text: 'Kunci itu... kunci peti ayahku. Kau menemukannya, Nak. Bagus sekali.',
    };
  }
  if (stage === 3) {
    return {
      speaker: 'Pak Darma',
      text: 'Minyak cadangannya masih utuh. Lega rasanya. Sekarang sumbu lampu menunggu, Nak.',
    };
  }
  return {
    speaker: 'Pak Darma',
    text: 'Terang lagi. Kapal-kapal bisa pulang menembus malam. Terima kasih, Nak.',
  };
}

/** Dialog pembuka saat game pertama dibuka (sama dengan tahap 0). */
export function openingDialogue() {
  return darmaDialogue(0);
}

/**
 * Catatan magang saat memeriksa lukisan pinisi.
 * `shifted` benar bila lukisan sudah bergeser dan kunci sudah diambil.
 */
export function paintingNote(shifted) {
  if (shifted) {
    return {
      speaker: 'Magang',
      text: 'Bingkai lukisan itu kini miring. Di baliknya hanya dinding batu dan debu — kunci itu memang disimpan di sini.',
    };
  }
  return {
    speaker: 'Magang',
    text: 'Lukisan pinisi tua milik Pak Darma. Bingkainya miring, seolah pernah digeser. Catnya retak dimakan garam.',
  };
}

/**
 * Catatan magang saat memeriksa peti kayu.
 * `open` benar bila peti sudah dibuka dengan kunci.
 */
export function chestNote(open) {
  if (open) {
    return {
      speaker: 'Magang',
      text: 'Peti terbuka. Botol minyak lampu terbaring di atas kain tua, masih tersegel rapi.',
    };
  }
  return {
    speaker: 'Magang',
    text: 'Peti kayu jati berikat besi. Gembok kuningannya terkunci rapat — kayu di bawahnya sudah licin karena sering dibuka.',
  };
}

/**
 * Catatan magang saat memeriksa lampu Fresnel.
 * `lit` benar bila lampu sudah menyala.
 */
export function lampNote(lit) {
  if (lit) {
    return {
      speaker: 'Magang',
      text: 'Lensa Fresnel itu berputar pelan, menyapu laut dengan cahaya emas. Senja terjaga.',
    };
  }
  return {
    speaker: 'Magang',
    text: 'Lensa Fresnel kuningan, berlapis kaca prismatik. Sumbunya kering — lampu ini takkan menyala tanpa minyak.',
  };
}

/** Dialog saat peti diklik selagi terkunci (tanpa kunci). */
export function chestLockedDialogue() {
  return {
    speaker: 'Magang',
    text: 'Terkunci. Gembok kuningan ini butuh kunci yang pas — bukan sembarang kunci.',
  };
}

/** Dialog saat lampu diklik selagi sumbu kering (tanpa minyak). */
export function lampDryDialogue() {
  return {
    speaker: 'Magang',
    text: 'Sumbu kering. Lampu ini butuh minyak dulu sebelum bisa menyala.',
  };
}

/** Dialog saat kunci ditemukan di balik lukisan. */
export function keyFoundDialogue() {
  return {
    speaker: 'Magang',
    text: 'Di balik lukisan — sebuah Kunci Kuningan, terselip di ceruk dinding. Berat dan dingin di tangan.',
  };
}

/** Dialog saat minyak diambil dari peti yang terbuka. */
export function oilFoundDialogue() {
  return {
    speaker: 'Magang',
    text: 'Minyak Lampu! Botolnya penuh, masih tersegel. Ini yang dicari Pak Darma.',
  };
}

/** Dialog saat lampu akhirnya menyala. */
export function lampLitDialogue() {
  return {
    speaker: 'Pak Darma',
    text: 'Terang lagi. Kapal-kapal bisa pulang menembus malam. Terima kasih, Nak.',
  };
}

/**
 * Toast singkat di kanan-atas layar. Sengaja tanpa bocoran lokasi: toast
 * hanya menamai apa yang didapat, bukan di mana mencarinya.
 */
export function toastFor(event) {
  if (event === 'key') return 'Kunci Kuningan didapat';
  if (event === 'oil') return 'Peti terbuka — Minyak Lampu didapat';
  if (event === 'lit') return 'Lampu menyala — Senja Terjaga';
  if (event === 'locked') return 'Peti terkunci';
  if (event === 'dry') return 'Sumbu masih kering';
  return '';
}

/** Teks spanduk akhir saat lampu menyala. */
export function endingBanner() {
  return {
    title: 'SENJA TERJAGA',
    line: 'Sorot mercusuar kembali memandu kapal pulang.',
    button: 'Main Lagi',
  };
}

/**
 * Membagi teks dialog panjang menjadi paling banyak tiga baris yang muat di
 * kotak dialog (lebar ukur dihitung pemanggil dari ctx). Fungsi murni:
 * menerima daftar kata dan lebar maksimum per baris dalam piksel, serta
 * fungsi ukur, mengembalikan array baris.
 */
export function wrapText(text, maxWidth, measure) {
  const words = text.split(' ');
  const lines = [];
  let current = '';
  for (const word of words) {
    const trial = current === '' ? word : current + ' ' + word;
    if (measure(trial) <= maxWidth || current === '') {
      current = trial;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current !== '') lines.push(current);
  return lines.slice(0, 3);
}
