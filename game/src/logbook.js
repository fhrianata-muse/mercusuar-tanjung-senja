// logbook.js — data tiga entri Buku Jaga bertanggal dan renderer panel baca
// perkamen dua halaman (overlay). Panel tidak menutupi HUD bawah: tinggi
// panel berhenti tepat di atas kotak dialog.

import { DUSK_PALETTE, LOGBOOK_PANEL } from './layout.js';

export const LOGBOOK_ENTRIES = {
  heading: 'BUKU JAGA — TANJUNG SENJA',
  left: [
    {
      date: '14 Oktober 1978',
      body: 'Angin barat mulai kencang di selat. Tiga pinisi dari Makassar melintas saat magrib; sorot Fresnel memandu mereka melewati karang selatan.',
    },
    {
      date: '29 November 1978',
      body: 'Bapak mewariskan kunci kuningan peti cadangan sebelum pensiun. "Simpan di balik layar yang tak pernah berlayar," pesannya sambil tersenyum.',
    },
  ],
  right: {
    date: '7 Desember 1978 — Senja',
    body: 'Sumbu utama mulai kering sore ini. Peti minyak cadangan memakai gembok putar warisan Bapak dengan sandi pasang tertinggi selat:',
    codeLabel: 'SANDI GEMBOK',
    codeValue: '4 – 7 – 2',
    codeNote: 'Empat depa pasang, tujuh mil karang, dua pelita senja.',
    signature: '— Pak Darma, Penjaga Menara',
  },
  closeLabel: 'Tutup Buku  ×',
};

export function isCloseLogbookHit(x, y) {
  const b = LOGBOOK_PANEL.closeBtn;
  return x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;
}

export function isInsideLogbookPanel(x, y) {
  const p = LOGBOOK_PANEL;
  return x >= p.x && x <= p.x + p.w && y >= p.y && y <= p.y + p.h;
}

function wrapLines(ctx, text, maxWidth) {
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

function drawEntry(ctx, entry, x, y, width, withCode) {
  const P = DUSK_PALETTE;
  ctx.fillStyle = P.waxRed;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(entry.date, x, y);
  ctx.fillStyle = P.inkDark;
  ctx.font = '14.5px Georgia, serif';
  const lines = wrapLines(ctx, entry.body, width);
  lines.forEach((line, i) => {
    ctx.fillText(line, x, y + 24 + i * 21);
  });
  let cursorY = y + 24 + lines.length * 21 + 8;
  if (withCode) {
    const boxH = 82;
    ctx.fillStyle = 'rgba(154, 46, 38, 0.10)';
    ctx.beginPath();
    ctx.roundRect(x, cursorY, width, boxH, 5);
    ctx.fill();
    ctx.strokeStyle = P.waxRed;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(x, cursorY, width, boxH, 5);
    ctx.stroke();
    ctx.fillStyle = P.inkMuted;
    ctx.font = 'bold 11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(entry.codeLabel, x + width / 2, cursorY + 20);
    ctx.fillStyle = P.inkDark;
    ctx.font = 'bold 28px Georgia, serif';
    ctx.fillText(entry.codeValue, x + width / 2, cursorY + 52);
    ctx.font = 'italic 12px Georgia, serif';
    ctx.fillStyle = P.inkMuted;
    ctx.fillText(entry.codeNote, x + width / 2, cursorY + 72);
    ctx.textAlign = 'left';
    cursorY += boxH + 26;
    ctx.fillStyle = P.inkMuted;
    ctx.font = 'italic 13.5px Georgia, serif';
    ctx.fillText(entry.signature, x, cursorY);
  }
  return cursorY;
}

export function drawLogbookOverlay(ctx, game, time) {
  void game;
  void time;
  const P = DUSK_PALETTE;
  const panel = LOGBOOK_PANEL;

  // Selubung gelap hanya di area ruangan; HUD bawah tetap terang.
  ctx.fillStyle = 'rgba(7, 11, 22, 0.62)';
  ctx.fillRect(0, 0, 1280, 368);

  // Bayangan + sampul kulit.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.beginPath();
  ctx.roundRect(panel.x + 6, panel.y + 10, panel.w, panel.h, 10);
  ctx.fill();
  ctx.fillStyle = '#382013';
  ctx.beginPath();
  ctx.roundRect(panel.x, panel.y, panel.w, panel.h, 10);
  ctx.fill();

  // Dua halaman perkamen.
  const pageY = panel.y + 14;
  const pageH = panel.h - 28;
  const leftGrad = ctx.createLinearGradient(panel.x + 16, 0, panel.spineX, 0);
  leftGrad.addColorStop(0, P.parchmentLight);
  leftGrad.addColorStop(1, P.parchmentEdge);
  ctx.fillStyle = leftGrad;
  ctx.beginPath();
  ctx.roundRect(panel.x + 16, pageY, panel.spineX - panel.x - 16, pageH, 5);
  ctx.fill();
  const rightGrad = ctx.createLinearGradient(panel.spineX, 0, panel.x + panel.w - 16, 0);
  rightGrad.addColorStop(0, P.parchmentEdge);
  rightGrad.addColorStop(1, P.parchmentLight);
  ctx.fillStyle = rightGrad;
  ctx.beginPath();
  ctx.roundRect(panel.spineX, pageY, panel.x + panel.w - 16 - panel.spineX, pageH, 5);
  ctx.fill();

  // Lipatan tengah + pita merah memanjang.
  ctx.fillStyle = '#CEB78C';
  ctx.fillRect(panel.spineX - 5, pageY, 10, pageH);
  ctx.fillStyle = P.waxRed;
  ctx.fillRect(panel.spineX - 1.5, pageY, 3, pageH);

  // Sudut segitiga kuningan sampul.
  ctx.fillStyle = P.brass;
  const corners = [
    [panel.x, panel.y],
    [panel.x + panel.w, panel.y],
    [panel.x, panel.y + panel.h],
    [panel.x + panel.w, panel.y + panel.h],
  ];
  for (const [cx, cy] of corners) {
    ctx.beginPath();
    const sx = cx === panel.x ? 1 : -1;
    const sy = cy === panel.y ? 1 : -1;
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + sx * 14, cy);
    ctx.lineTo(cx, cy + sy * 14);
    ctx.closePath();
    ctx.fill();
  }

  // Kompas kecil di halaman kiri atas.
  const compX = panel.x + 52;
  const compY = pageY + 34;
  ctx.strokeStyle = P.inkMuted;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(compX, compY, 13, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(compX, compY - 11);
  ctx.lineTo(compX + 3.4, compY + 4);
  ctx.lineTo(compX, compY + 1.4);
  ctx.lineTo(compX - 3.4, compY + 4);
  ctx.closePath();
  ctx.fillStyle = P.waxRed;
  ctx.fill();

  // Judul + entri kiri.
  ctx.fillStyle = P.inkDark;
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(LOGBOOK_ENTRIES.heading, panel.x + 84, pageY + 40);
  ctx.strokeStyle = P.inkMuted;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(panel.x + 40, pageY + 54);
  ctx.lineTo(panel.spineX - 28, pageY + 54);
  ctx.stroke();
  let ly = pageY + 86;
  for (const entry of LOGBOOK_ENTRIES.left) {
    ly = drawEntry(ctx, entry, panel.x + 42, ly, panel.spineX - panel.x - 76, false) + 34;
  }

  // Entri kanan + kotak sandi + tanda tangan.
  drawEntry(ctx, LOGBOOK_ENTRIES.right, panel.spineX + 38, pageY + 40, panel.x + panel.w - panel.spineX - 76, true);

  // Tombol tutup.
  const btn = panel.closeBtn;
  const hoverClose = game && game.mouse && isCloseLogbookHit(game.mouse.x, game.mouse.y);
  ctx.fillStyle = hoverClose ? '#B83C32' : P.waxRed;
  ctx.beginPath();
  ctx.roundRect(btn.x, btn.y, btn.w, btn.h, 5);
  ctx.fill();
  ctx.fillStyle = '#FDF6E3';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(LOGBOOK_ENTRIES.closeLabel, btn.x + btn.w / 2, btn.y + 17.5);
  ctx.textAlign = 'left';
}
