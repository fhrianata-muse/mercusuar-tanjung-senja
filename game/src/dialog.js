// dialog.js — seluruh teks Bahasa Indonesia game: dialog Pak Darma (8 fase
// memori), catatan Magang per objek, dialog salah item, toast, dan kartu
// akhir. Teks di sini verbatim; jangan parafrase di modul lain.

import { darmaMemoryPhase } from './puzzle.js';

const DARMA_LINES = {
  opening:
    'Selamat datang di Tanjung Senja, Nak. Sebentar lagi gelap, dan sumbu utama kering. Ruangan tua ini menyimpan catatan lama dan warisan Bapak — amati sekeliling dengan tenang.',
  reminded:
    'Senja tak menunggu kita, Nak. Coba perhatikan benda-benda di dinding dan sudut ruang jaga ini — Bapak selalu meninggalkan jejak bagi yang teliti.',
  only_key:
    'Itu Kunci Kuningan warisan Bapak! Kau teliti sekali. Tapi gembok cadangan itu juga berkunci angka — Bapak selalu menuliskan angka pentingnya di catatan jaga.',
  only_logbook:
    'Buku jaga Bapak masih rapi di meja itu. Catatan pasang tertingginya tak pernah ia lupakan — dan ingat teka-tekinya tentang kapal yang tak pernah berlayar.',
  both_ready:
    'Kunci warisan dan angka pasang sudah di tanganmu, Nak. Kini peti cadangan seharusnya mau menjawab.',
  chest_open:
    'Peti cadangan akhirnya terbuka! Ambil botol minyak yang masih tersegel di dalamnya sebelum malam pekat.',
  oil_ready:
    'Minyak cadangannya masih jernih. Lega hatiku, Nak. Lensa di tengah sudah menunggu api pertamanya malam ini.',
  lit: 'Terang lagi. Dua sorot cahaya memandu pinisi pulang menembus malam. Terima kasih, Nak.',
};

export function darmaDialogue(phase) {
  return { speaker: 'Pak Darma', text: DARMA_LINES[phase] ?? DARMA_LINES.lit };
}

export function openingDialogue() {
  return darmaDialogue('opening');
}

export function darmaDialogueForPuzzle(puzzle) {
  return darmaDialogue(darmaMemoryPhase(puzzle));
}

function magang(text) {
  return { speaker: 'Magang', text };
}

export function logbookDialogue(firstRead) {
  if (firstRead) {
    return magang(
      'Catatan 7 Desember menyebut sandi gembok pasang tertinggi: 4-7-2. Tulisan Bapak Pak Darma masih jelas terbaca.',
    );
  }
  return magang(
    'Buku Jaga Tanjung Senja, penuh catatan angin dan kapal pinisi. Sandi gemboknya tercatat rapi: 4-7-2.',
  );
}

export function paintingDialogue(result) {
  if (result === 'key_found') {
    return magang(
      'Di balik bingkai pinisi yang miring — terselip sebuah Kunci Kuningan berat di ceruk batu! Dingin di tangan.',
    );
  }
  return magang(
    'Lukisan pinisi tua itu kini bergeser miring. Di ceruk dinding di baliknya hanya tersisa debu garam.',
  );
}

export function chestDialogue(result) {
  switch (result) {
    case 'opened':
      return magang(
        'Klik! Sandi 4-7-2 dan Kunci Kuningan membuka gembok. Tutup berengsel terangkat — botol minyak tersegel tampak di atas kain tenun.',
      );
    case 'oil_taken':
      return magang(
        'Minyak Lampu sudah di tangan! Botolnya penuh dan masih tersegel rapat — tinggal menyalakan sumbu Fresnel.',
      );
    case 'need_code':
      return magang(
        'Kunci Kuningan pas di lubangnya, tapi cincin angka kuningan di gembok masih terkunci. Aku perlu menemukan kombinasi angkanya dulu.',
      );
    case 'need_key':
      return magang(
        'Cincin angka 4-7-2 sudah kuputar hingga berdetak, tapi gembok ini tetap butuh anak kunci kuningan untuk terbuka.',
      );
    case 'already_taken':
      return magang(
        'Peti jati terbuka di atas engsel kuningannya. Kain tenun lipat dan botol cadangan lain tersimpan rapi di dalam rongga gelap.',
      );
    default:
      return magang(
        'Peti jati berikat besi dengan gembok kuningan berkode tiga angka dan lubang kunci. Terkunci rapat.',
      );
  }
}

export function lampDialogue(result, puzzle) {
  if (result === 'lit') return darmaDialogue('lit');
  if (result === 'dry') {
    return magang(
      'Lensa Fresnel kuningan berlapis prisma kaca. Sumbunya kering kerontang — lampu takkan menyala tanpa minyak.',
    );
  }
  void puzzle;
  return magang(
    'Lensa Fresnel berputar mantap, menebar dua sorot emas ke cakrawala laut malam. Senja terjaga.',
  );
}

export function wrongItemDialogue(itemId, hotspotId) {
  if (itemId === 'key' && hotspotId === 'lamp') {
    return magang('Kunci Kuningan bukan untuk rumah sumbu lampu — bentuknya cocok untuk gembok perabot tua.');
  }
  if (itemId === 'key' && hotspotId === 'logbook') {
    return magang('Buku Jaga tidak digembok — cukup dibuka dan dibaca halaman catatannya.');
  }
  if (itemId === 'oil' && hotspotId === 'painting') {
    return magang('Jangan sampai minyak lampu menetes ke kanvas pinisi tua ini.');
  }
  return magang('Benda itu tidak cocok digunakan di sini.');
}

const TOAST_LINES = {
  code_found: 'Catatan sandi gembok ditemukan (4-7-2)',
  key_found: 'Kunci Kuningan didapat',
  opened: 'Gembok peti terbuka',
  oil_taken: 'Minyak Lampu didapat',
  lit: 'Lampu menyala — Senja Terjaga',
  need_code: 'Gembok butuh kombinasi angka',
  need_key: 'Gembok butuh anak kunci',
  locked_both: 'Peti terkunci rapat',
  dry: 'Sumbu masih kering',
};

export function toastMessageFor(event) {
  return TOAST_LINES[event] ?? '';
}

export function endingCardCopy() {
  return {
    title: 'SENJA TERJAGA',
    subtitle: 'Sorot lampu memandu kapal pulang.',
    button: 'Main Lagi',
  };
}

// Membungkus teks ke baris-baris yang muat maxWidth piksel pada konteks ctx.
export function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let current = '';
  for (const word of words) {
    const candidate = current === '' ? word : current + ' ' + word;
    if (current !== '' && ctx.measureText(candidate).width > maxWidth) {
      lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
  }
  if (current !== '') lines.push(current);
  return lines;
}
