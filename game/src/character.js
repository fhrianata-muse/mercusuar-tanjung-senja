// Karakter Pak Darma — penjaga tua Mercusuar Tanjung Senja.
// Dirancang dengan siluet ikonik mudah terbaca (topi pelaut lebar, janggut putih, mantel panjang) + rim-light senja.

/**
 * Menggambar Pak Darma berdiri di sisi kiri dekat tangga spiral dengan animasi idle deterministik.
 */
export function drawPakDarmaSilhouette(ctx, puzzleState, pointerPos, timeSec) {
  // Posisi kaki mengikuti langkah berjalan; bila diam, kembali ke titik awal 258.
  const baseX = typeof puzzleState.darmaX === 'number' ? puzzleState.darmaX : 258;
  const baseY = 344;
  const lampLit = puzzleState.lampLit;

  // Gerak napas halus dan ayunan mantel deterministik berbasis waktu
  const breath = Math.sin(timeSec * 1.8) * 1.8;
  const coatSway = Math.sin(timeSec * 1.15) * 2.2;
  // Saat berjalan: langkah bergantian + badan naik-turun kecil tiap langkah
  const walking = !!puzzleState.walking;
  const stride = walking ? Math.sin(puzzleState.walkPhase * Math.PI * 2) * 9 : 0;
  const stepBob = walking ? -Math.abs(Math.sin(puzzleState.walkPhase * Math.PI * 2)) * 3 : 0;
  const gestureLift =
    puzzleState.stage >= 4
      ? -14 + Math.sin(timeSec * 2.2) * 3
      : Math.sin(timeSec * 2.4) * 3.5;

  // Arah pandangan lembut mengikuti posisi kursor
  const gazeDx = Math.max(-2.2, Math.min(2.8, (pointerPos.x - baseX) / 180));
  const gazeDy = Math.max(-1.6, Math.min(1.6, (pointerPos.y - (baseY - 178)) / 180));

  ctx.save();

  // Bayangan pijakan di lantai kayu
  ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
  ctx.beginPath();
  ctx.ellipse(baseX, baseY + 3, 44, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // Sepatu bot pelaut tua — melangkah bergantian saat berjalan
  ctx.fillStyle = '#12151f';
  ctx.beginPath();
  ctx.ellipse(baseX - 15 + stride, baseY - 2, 16, 7, -0.08, 0, Math.PI * 2);
  ctx.ellipse(baseX + 18 - stride, baseY - 1, 17, 7, 0.08, 0, Math.PI * 2);
  ctx.fill();

  // Badan naik-turun kecil mengikuti langkah (sepatu tetap menapak lantai)
  ctx.translate(0, stepBob);

  // Mantel hujan panjang (oilskin greatcoat) — siluet lonceng tegas
  const coatGrad = ctx.createLinearGradient(baseX - 46, baseY - 160, baseX + 54, baseY - 20);
  coatGrad.addColorStop(0, '#0e1624');
  coatGrad.addColorStop(0.55, '#1b2b42');
  coatGrad.addColorStop(0.88, lampLit ? '#494743' : '#2d3b4d');
  coatGrad.addColorStop(1, lampLit ? '#b78946' : '#85593c');

  ctx.fillStyle = coatGrad;
  ctx.beginPath();
  ctx.moveTo(baseX - 30, baseY - 154 + breath);
  ctx.quadraticCurveTo(baseX - 48, baseY - 82, baseX - 44 + coatSway, baseY - 10);
  ctx.lineTo(baseX + 46 + coatSway, baseY - 10);
  ctx.quadraticCurveTo(baseX + 48, baseY - 84, baseX + 34, baseY - 154 + breath);
  ctx.closePath();
  ctx.fill();

  // Kerah mantel & lipatan bahu
  ctx.fillStyle = '#142033';
  ctx.beginPath();
  ctx.moveTo(baseX - 36, baseY - 148 + breath);
  ctx.quadraticCurveTo(baseX, baseY - 124 + breath, baseX + 38, baseY - 148 + breath);
  ctx.lineTo(baseX + 26, baseY - 166 + breath);
  ctx.lineTo(baseX - 24, baseY - 166 + breath);
  ctx.closePath();
  ctx.fill();

  // Sabuk kulit & kancing kuningan di dada mantel
  ctx.fillStyle = '#2d1c12';
  ctx.fillRect(baseX - 34, baseY - 94 + breath * 0.6, 68, 9);
  ctx.fillStyle = '#d9a448';
  ctx.fillRect(baseX + 2, baseY - 95 + breath * 0.6, 11, 11);

  for (const by of [-132, -112, -74, -54]) {
    ctx.beginPath();
    ctx.arc(baseX + 8, baseY + by + breath * 0.6, 2.8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Lengan kanan menunjuk / memberi isyarat ke arah ruangan
  ctx.strokeStyle = '#1a283d';
  ctx.lineWidth = 17;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(baseX + 24, baseY - 144 + breath);
  ctx.quadraticCurveTo(baseX + 52, baseY - 118 + breath, baseX + 62, baseY - 114 + gestureLift);
  ctx.stroke();

  // Tangan hangat Pak Darma
  ctx.fillStyle = '#c9976f';
  ctx.beginPath();
  ctx.arc(baseX + 66, baseY - 114 + gestureLift, 7.5, 0, Math.PI * 2);
  ctx.fill();

  // Lengan kiri memegang lentera minyak kecil / tongkat kayu dekat tangga
  ctx.strokeStyle = '#121c2d';
  ctx.lineWidth = 16;
  ctx.beginPath();
  ctx.moveTo(baseX - 24, baseY - 144 + breath);
  ctx.quadraticCurveTo(baseX - 42, baseY - 114, baseX - 38, baseY - 88);
  ctx.stroke();

  ctx.fillStyle = '#b6835c';
  ctx.beginPath();
  ctx.arc(baseX - 38, baseY - 84, 7, 0, Math.PI * 2);
  ctx.fill();

  // Kepala & wajah Pak Darma
  const headY = baseY - 182 + breath;
  ctx.fillStyle = '#cfa078';
  ctx.beginPath();
  ctx.ellipse(baseX + 2, headY, 19, 21, 0, 0, Math.PI * 2);
  ctx.fill();

  // Alis tebal putih & mata ekspresif mengikuti interaksi
  ctx.strokeStyle = '#ece5d7';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(baseX - 5, headY - 5);
  ctx.lineTo(baseX + 3, headY - 6);
  ctx.moveTo(baseX + 7, headY - 6);
  ctx.lineTo(baseX + 15, headY - 4);
  ctx.stroke();

  ctx.fillStyle = '#151923';
  ctx.beginPath();
  ctx.arc(baseX + 0 + gazeDx * 0.6, headY + 0 + gazeDy * 0.5, 2.2, 0, Math.PI * 2);
  ctx.arc(baseX + 11 + gazeDx * 0.6, headY + 0 + gazeDy * 0.5, 2.2, 0, Math.PI * 2);
  ctx.fill();

  // Janggut putih lebat khas penjaga mercusuar (kontras tinggi, langsung terbaca di siluet)
  const beardGrad = ctx.createLinearGradient(baseX - 16, headY + 2, baseX + 22, headY + 46);
  beardGrad.addColorStop(0, '#f5efe2');
  beardGrad.addColorStop(0.6, '#d9d3c5');
  beardGrad.addColorStop(1, '#a9a69f');
  ctx.fillStyle = beardGrad;
  ctx.beginPath();
  ctx.moveTo(baseX - 16, headY + 2);
  ctx.quadraticCurveTo(baseX - 18, headY + 34, baseX + 4, headY + 44);
  ctx.quadraticCurveTo(baseX + 24, headY + 32, baseX + 21, headY + 4);
  ctx.quadraticCurveTo(baseX + 6, headY + 12, baseX - 16, headY + 2);
  ctx.closePath();
  ctx.fill();

  // Kumis melengkung putih
  ctx.strokeStyle = '#fff9ee';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(baseX - 5, headY + 9);
  ctx.quadraticCurveTo(baseX + 6, headY + 5, baseX + 16, headY + 10);
  ctx.stroke();

  // Topi lebar pelaut khas Pak Darma (siluet paling kuat di puncak kepala)
  ctx.fillStyle = '#0e1624';
  // Tepi topi lebar sedikit miring
  ctx.beginPath();
  ctx.ellipse(baseX + 1, headY - 16, 44, 10.5, -0.07, 0, Math.PI * 2);
  ctx.fill();

  // Mahkota topi
  ctx.beginPath();
  ctx.moveTo(baseX - 24, headY - 17);
  ctx.quadraticCurveTo(baseX - 20, headY - 42, baseX + 2, headY - 40);
  ctx.quadraticCurveTo(baseX + 22, headY - 38, baseX + 25, headY - 16);
  ctx.closePath();
  ctx.fill();

  // Pita kuningan melingkari mahkota topi
  ctx.strokeStyle = '#c8923e';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(baseX - 23, headY - 21);
  ctx.quadraticCurveTo(baseX + 1, headY - 16, baseX + 24, headY - 20);
  ctx.stroke();

  // Rim-light cahaya senja/lampu di sisi kanan siluet Pak Darma agar terpisah tajam dari dinding batu
  ctx.strokeStyle = lampLit ? 'rgba(255, 224, 134, 0.85)' : 'rgba(248, 174, 96, 0.72)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(baseX + 18, headY - 34);
  ctx.quadraticCurveTo(baseX + 44, headY - 18, baseX + 41, headY - 12);
  ctx.moveTo(baseX + 34, baseY - 152 + breath);
  ctx.quadraticCurveTo(baseX + 48, baseY - 84, baseX + 46 + coatSway, baseY - 12);
  ctx.stroke();

  ctx.restore();
}
