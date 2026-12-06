// Sistem dialog naratif dan kotak dialog bawah dengan memori progres Pak Darma.
// Menyediakan teks atmosferik yang berubah setiap langkah dan layak dibaca ulang.

import { PUZZLE_STAGES } from './puzzle.js';

const DIALOG_LINES = Object.freeze({
  opening: {
    speaker: 'Pak Darma',
    portrait: 'darma',
    text: 'Langit Tanjung Senja mulai gelap, Nak. Bantu aku menyalakan lampu kuningan sebelum kapal nelayan kehilangan arah.',
  },
  darma_hint: {
    speaker: 'Pak Darma',
    portrait: 'darma',
    text: 'Ah, hampir lupa! Kunci kuningan peti minyak kusimpan di suatu tempat di ruangan ini. Perhatikan baik-baik dinding dan perabotnya, Nak—ada yang tidak beres sejak badai tahun lalu.',
  },
  darma_remind_painting: {
    speaker: 'Pak Darma',
    portrait: 'darma',
    text: 'Coba perhatikan dinding batu di sekitarku. Salah satu hiasan di sana tidak lagi tergantung seperti dulu.',
  },
  darma_after_key: {
    speaker: 'Pak Darma',
    portrait: 'darma',
    text: 'Nah, itu dia Kunci Kuningan peninggalan ayahku! Peti minyak itu sudah lama menunggu — kau tahu apa yang harus dilakukan dengan kunci ini.',
  },
  darma_after_oil: {
    speaker: 'Pak Darma',
    portrait: 'darma',
    text: 'Syukurlah botol minyak cadangan masih penuh. Mekanisme lampu itu sudah lama kering — kau yang memegang botolnya, Nak.',
  },
  darma_victory: {
    speaker: 'Pak Darma',
    portrait: 'darma',
    text: 'Lihat sorot emas itu membelah senja. Kerja bagus, Nak—malam ini perahu-perahu di selat pulang dengan selamat.',
  },
  painting_before_hint: {
    speaker: 'Catatan Magang',
    portrait: 'note',
    text: 'Lukisan kapal pinisi mengarungi senja dalam bingkai jati tua. Tergantung agak miring—mungkin Pak Darma tahu kisahnya.',
  },
  painting_reexamine: {
    speaker: 'Catatan Magang',
    portrait: 'note',
    text: 'Sapuan kuas ombaknya sudah retak dimakan angin laut. Rasanya ada kait kecil di balik sudut bingkainya.',
  },
  painting_found_key: {
    speaker: 'Catatan Magang',
    portrait: 'note',
    text: 'Bingkai lukisan bergeser! Di ceruk batu belakangnya tergantung Kunci Kuningan berat yang masih berkilau hangat.',
  },
  painting_after_key: {
    speaker: 'Catatan Magang',
    portrait: 'note',
    text: 'Lukisan pinisi kini miring menyingkap kait kosong di dinding batu. Kunci Kuningan sudah aman di tas magang.',
  },
  chest_locked: {
    speaker: 'Catatan Magang',
    portrait: 'note',
    text: 'Peti kayu jati berikat besi tua—bau minyak tanah samar keluar dari celahnya, tetapi gembok kuningannya terkunci rapat.',
  },
  chest_locked_again: {
    speaker: 'Catatan Magang',
    portrait: 'note',
    text: 'Gembok ini tidak bisa dipaksa dengan tangan kosong. Pak Darma pasti ingat di mana ia menyimpan kuncinya.',
  },
  chest_unlocked: {
    speaker: 'Catatan Magang',
    portrait: 'note',
    text: 'Klik! Gembok terbuka dan tutup peti terangkat. Di dalamnya tersimpan botol Minyak Lampu jernih siap dituang ke lentera.',
  },
  chest_empty: {
    speaker: 'Catatan Magang',
    portrait: 'note',
    text: 'Peti kayu tua kini terbuka dengan kain flanel merah di dalamnya. Botol minyak cadangan sudah diambil.',
  },
  lamp_dry: {
    speaker: 'Catatan Magang',
    portrait: 'note',
    text: 'Mekanisme lampu Fresnel kuningan siap berputar, tetapi kaca takaran minyaknya kering dan sumbu kapasnya belum dibasahi.',
  },
  lamp_dry_again: {
    speaker: 'Catatan Magang',
    portrait: 'note',
    text: 'Lensa prisma kaca ini menangkap sisa cahaya jingga dari jendela, menunggu minyak lampu agar bisa memancarkan sorot ke laut.',
  },
  lamp_wrong_key: {
    speaker: 'Catatan Magang',
    portrait: 'note',
    text: 'Kunci Kuningan ini pas untuk gembok peti di kanan bawah, bukan untuk mengisi tangki minyak lampu.',
  },
  lamp_ignited: {
    speaker: 'Pak Darma',
    portrait: 'darma',
    text: 'Sumbu menyala sempurna! Cahaya Fresnel kembali menyapu laut Tanjung Senja—terima kasih, Nak, senja malam ini terjaga.',
  },
  lamp_already_lit: {
    speaker: 'Catatan Magang',
    portrait: 'note',
    text: 'Api stabil berderak lembut di dalam prisma Fresnel, memancarkan berkas cahaya keemasan menembus gelapnya cakrawala.',
  },
});

/**
 * Membuat state dialog aktif yang langsung menampilkan kalimat pembuka Pak Darma.
 */
export function createDialogState() {
  return {
    speaker: DIALOG_LINES.opening.speaker,
    portrait: DIALOG_LINES.opening.portrait,
    text: DIALOG_LINES.opening.text,
    lineKey: 'opening',
  };
}

/**
 * Memperbarui kotak dialog dari kunci peristiwa hasil puzzle.
 */
export function setDialogByKey(dialogState, lineKey) {
  const entry = DIALOG_LINES[lineKey] ?? DIALOG_LINES.opening;
  dialogState.speaker = entry.speaker;
  dialogState.portrait = entry.portrait;
  dialogState.text = entry.text;
  dialogState.lineKey = lineKey;
}

/**
 * Mengembalikan dialog Pak Darma yang sesuai dengan memori progres puzzle saat ini.
 */
export function getPakDarmaDialogue(stage) {
  if (stage === PUZZLE_STAGES.INTRO) return DIALOG_LINES.opening;
  if (stage === PUZZLE_STAGES.HINT_GIVEN) return DIALOG_LINES.darma_hint;
  if (stage === PUZZLE_STAGES.KEY_FOUND) return DIALOG_LINES.darma_after_key;
  if (stage === PUZZLE_STAGES.OIL_FOUND) return DIALOG_LINES.darma_after_oil;
  return DIALOG_LINES.lamp_ignited;
}

/**
 * Memecah teks dialog menjadi baris-baris rapi agar tidak keluar kotak saat dirender di kanvas.
 */
function wrapDialogLines(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, 3);
}

/**
 * Menggambar potret mini Pak Darma atau lencana buku catatan di dalam kotak dialog.
 */
function drawSpeakerMedallion(ctx, x, y, radius, portraitType) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fillStyle = portraitType === 'darma' ? '#1c283d' : '#262018';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#d4a357';
  ctx.stroke();

  if (portraitType === 'darma') {
    // Siluet wajah & topi lebar Pak Darma skala mini
    ctx.fillStyle = '#0e1624';
    ctx.beginPath();
    ctx.ellipse(x, y - 8, 17, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x, y - 10, 9, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#cfa078';
    ctx.beginPath();
    ctx.arc(x, y + 1, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#eae4d7';
    ctx.beginPath();
    ctx.moveTo(x - 8, y + 2);
    ctx.quadraticCurveTo(x, y + 19, x + 8, y + 2);
    ctx.closePath();
    ctx.fill();
  } else {
    // Ikon kompas / catatan magang
    ctx.strokeStyle = '#e7c178';
    ctx.lineWidth = 1.8;
    ctx.strokeRect(x - 8, y - 10, 16, 20);
    ctx.beginPath();
    ctx.moveTo(x - 5, y - 4);
    ctx.lineTo(x + 5, y - 4);
    ctx.moveTo(x - 5, y + 1);
    ctx.lineTo(x + 5, y + 1);
    ctx.moveTo(x - 5, y + 6);
    ctx.lineTo(x + 2, y + 6);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Merender kotak dialog bawah lengkap dengan nama pembicara, potret, teks, dan indikator progres.
 */
export function drawDialogBox(ctx, dialogState, puzzleState) {
  const x = 18;
  const y = 386;
  const w = 836;
  const h = 84;

  ctx.save();

  // Panel latar kotak dialog bergaya maritim gelap berbingkai kuningan
  const bg = ctx.createLinearGradient(x, y, x, y + h);
  bg.addColorStop(0, '#162033');
  bg.addColorStop(1, '#0d1421');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.fill();

  ctx.lineWidth = 2;
  ctx.strokeStyle = '#b98b45';
  ctx.stroke();

  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(246, 208, 134, 0.25)';
  ctx.beginPath();
  ctx.roundRect(x + 4, y + 4, w - 8, h - 8, 5);
  ctx.stroke();

  // Medali potret pembicara
  drawSpeakerMedallion(ctx, x + 42, y + 43, 24, dialogState.portrait);

  // Label nama pembicara
  const textLeft = x + 78;
  ctx.font = 'bold 13px Georgia, "Times New Roman", serif';
  ctx.fillStyle = dialogState.portrait === 'darma' ? '#f7c96d' : '#9cc8dc';
  ctx.textBaseline = 'top';
  ctx.fillText(dialogState.speaker.toUpperCase(), textLeft, y + 11);

  // Indikator 4 tahap cerita di kanan atas kotak dialog
  const totalSteps = 4;
  for (let i = 0; i < totalSteps; i += 1) {
    const pipX = x + w - 88 + i * 18;
    const pipY = y + 16;
    const completed = puzzleState.stage > i;
    ctx.beginPath();
    ctx.arc(pipX, pipY, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = completed ? '#f3bd59' : 'rgba(185, 139, 69, 0.22)';
    ctx.fill();
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = completed ? '#ffe49e' : '#7b6645';
    ctx.stroke();
  }

  // Baris teks dialog (ukuran besar dan kontras tinggi agar mudah dibaca meski diperkecil)
  ctx.font = '16.5px Georgia, "Times New Roman", serif';
  ctx.fillStyle = '#f6eedc';
  const lines = wrapDialogLines(ctx, dialogState.text, w - 102);
  lines.forEach((line, idx) => {
    ctx.fillText(line, textLeft, y + 31 + idx * 21);
  });

  ctx.restore();
}
