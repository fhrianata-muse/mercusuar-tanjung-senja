// Lukisan latar interior Mercusuar Tanjung Senja saat senja di Canvas 2D.
// Semua bentuk, tekstur batu karang, ombak laut, kayu peti, dan lensa Fresnel digambar prosedural deterministik.

import { createMulberry32, DEFAULT_SEED, generateSeededPoints, randomRange } from './random.js';
import { PUZZLE_STAGES } from './puzzle.js';

const SCENE_HEIGHT = 376;

/**
 * Membangun cache geometri tekstur batu, bintang, awan, dan serat kayu satu kali dari seed tetap.
 */
export function createSceneGeometryCache(seed = DEFAULT_SEED) {
  const rng = createMulberry32(seed);

  // Blok batu karang melengkung untuk dinding kiri dan kanan mercusuar
  const stoneBlocks = [];
  const wallBands = [
    { xMin: 0, xMax: 432 },
    { xMin: 848, xMax: 1280 },
  ];
  for (const band of wallBands) {
    for (let row = 0; row < 12; row += 1) {
      const y = row * 28;
      let cursorX = band.xMin - (row % 2 === 0 ? 0 : 28);
      while (cursorX < band.xMax) {
        const bw = randomRange(rng, 48, 86);
        const bh = 27;
        const shade = randomRange(rng, -10, 14);
        const warmTint = randomRange(rng, 0, 1);
        stoneBlocks.push({ x: cursorX, y, w: bw, h: bh, shade, warmTint });
        cursorX += bw + 2;
      }
    }
  }

  // Titik bintang senja di bagian atas jendela lengkung
  const stars = generateSeededPoints(seed + 17, 36, {
    x: 425,
    y: 28,
    w: 430,
    h: 118,
    minR: 0.7,
    maxR: 1.9,
  });

  // Lapisan awan senja tipis
  const clouds = [];
  for (let i = 0; i < 8; i += 1) {
    clouds.push({
      x: randomRange(rng, 435, 835),
      y: randomRange(rng, 68, 175),
      w: randomRange(rng, 70, 145),
      h: randomRange(rng, 10, 22),
      speed: randomRange(rng, 1.8, 4.5),
    });
  }

  // Papan kayu lantai melengkung dengan variasi warna jati
  const planks = [];
  for (let i = 0; i < 16; i += 1) {
    planks.push({
      x: i * 84 - 16,
      w: 82,
      tone: randomRange(rng, -8, 10),
    });
  }

  // Partikel debu emas melayang saat lampu menyala
  const motes = generateSeededPoints(seed + 91, 28, {
    x: 160,
    y: 36,
    w: 960,
    h: 310,
    minR: 1.0,
    maxR: 2.6,
  });

  return { stoneBlocks, stars, clouds, planks, motes };
}

/**
 * Menggambar pemandangan laut senja Nusantara di balik jendela lengkung mercusuar (focal point).
 */
function drawSunsetSeaWindow(ctx, cache, lampLit, timeSec) {
  const winX = 426;
  const winY = 26;
  const winW = 428;
  const winH = 304;
  const horizonY = 236;

  ctx.save();
  // Bentuk lengkung jendela sebagai clipping mask
  ctx.beginPath();
  ctx.moveTo(winX, winY + winH);
  ctx.lineTo(winX, winY + 115);
  ctx.quadraticCurveTo(winX, winY, winX + winW / 2, winY);
  ctx.quadraticCurveTo(winX + winW, winY, winX + winW, winY + 115);
  ctx.lineTo(winX + winW, winY + winH);
  ctx.closePath();
  ctx.clip();

  // Gradasi langit senja tropis: nila tua → ungu lembayung → jingga bakar → emas cakrawala.
  // Saat lampu menyala langit sengaja DIGELAPKAN (malam tiba) agar berkas lampu terbaca kontras.
  const skyGrad = ctx.createLinearGradient(0, winY, 0, horizonY);
  if (lampLit) {
    skyGrad.addColorStop(0, '#070b1a');
    skyGrad.addColorStop(0.38, '#171a38');
    skyGrad.addColorStop(0.72, '#4a2438');
    skyGrad.addColorStop(0.92, '#8a3a2a');
    skyGrad.addColorStop(1, '#c96a2e');
  } else {
    skyGrad.addColorStop(0, '#131d3b');
    skyGrad.addColorStop(0.35, '#3b284d');
    skyGrad.addColorStop(0.66, '#a44337');
    skyGrad.addColorStop(0.88, '#e37e3c');
    skyGrad.addColorStop(1, '#ffd479');
  }
  ctx.fillStyle = skyGrad;
  ctx.fillRect(winX, winY, winW, horizonY - winY + 4);

  // Bintang awal malam di langit atas
  for (const star of cache.stars) {
    const twinkle = 0.55 + 0.45 * Math.sin(timeSec * 1.9 + star.phase);
    const boost = lampLit ? 1.15 : 0.72;
    ctx.fillStyle = `rgba(255, 244, 214, ${(star.alpha * twinkle * boost).toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Piringan matahari terbenam tepat di cakrawala laut
  const sunX = 640;
  const sunY = lampLit ? horizonY + 5 : horizonY - 6;
  const sunHalo = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 128);
  sunHalo.addColorStop(0, 'rgba(255, 244, 198, 0.95)');
  sunHalo.addColorStop(0.28, 'rgba(255, 179, 86, 0.58)');
  sunHalo.addColorStop(0.65, 'rgba(218, 92, 54, 0.2)');
  sunHalo.addColorStop(1, 'rgba(218, 92, 54, 0)');
  ctx.fillStyle = sunHalo;
  ctx.fillRect(winX, winY, winW, winH);

  ctx.beginPath();
  ctx.arc(sunX, sunY, 29, 0, Math.PI * 2);
  ctx.fillStyle = '#ffebb3';
  ctx.fill();

  // Awan senja melintas pelan dengan tepi bawah keemasan
  for (const cloud of cache.clouds) {
    const driftX = winX + ((cloud.x - winX + timeSec * cloud.speed) % (winW + 140)) - 70;
    ctx.fillStyle = lampLit ? 'rgba(42, 31, 61, 0.65)' : 'rgba(98, 43, 62, 0.52)';
    ctx.beginPath();
    ctx.ellipse(driftX, cloud.y, cloud.w * 0.5, cloud.h * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(250, 168, 96, 0.35)';
    ctx.beginPath();
    ctx.ellipse(driftX, cloud.y + cloud.h * 0.24, cloud.w * 0.44, cloud.h * 0.22, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Siluet tanjung vulkanik di kejauhan kiri dan kanan selat
  ctx.fillStyle = '#1b1e36';
  ctx.beginPath();
  ctx.moveTo(winX, horizonY);
  ctx.lineTo(winX + 46, horizonY - 22);
  ctx.lineTo(winX + 102, horizonY - 12);
  ctx.lineTo(winX + 148, horizonY);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(winX + winW, horizonY);
  ctx.lineTo(winX + winW - 54, horizonY - 19);
  ctx.lineTo(winX + winW - 118, horizonY - 8);
  ctx.lineTo(winX + winW - 160, horizonY);
  ctx.closePath();
  ctx.fill();

  // Perairan selat Tanjung Senja
  const seaGrad = ctx.createLinearGradient(0, horizonY, 0, winY + winH);
  seaGrad.addColorStop(0, lampLit ? '#1c2b48' : '#353457');
  seaGrad.addColorStop(0.45, '#172840');
  seaGrad.addColorStop(1, '#0b1626');
  ctx.fillStyle = seaGrad;
  ctx.fillRect(winX, horizonY, winW, winY + winH - horizonY);

  // Pantulan jalur cahaya matahari pada ombak laut
  for (let i = 0; i < 19; i += 1) {
    const ratio = i / 18;
    const ry = horizonY + 4 + ratio * 84;
    const spread = 24 + ratio * 68;
    const sway = Math.sin(timeSec * 1.6 + i * 0.9) * (3 + ratio * 5);
    ctx.fillStyle = `rgba(255, 206, 118, ${(0.55 - ratio * 0.36).toFixed(2)})`;
    ctx.fillRect(sunX - spread / 2 + sway, ry, spread, 2.2 + ratio * 1.4);
  }

  // Siluet perahu pinisi kecil berlayar di selat
  const boatX = 738 + Math.sin(timeSec * 0.45) * 4;
  const boatY = horizonY + 18;
  ctx.fillStyle = '#0e1624';
  ctx.beginPath();
  ctx.moveTo(boatX - 16, boatY);
  ctx.lineTo(boatX + 17, boatY);
  ctx.lineTo(boatX + 11, boatY + 5);
  ctx.lineTo(boatX - 12, boatY + 5);
  ctx.closePath();
  ctx.fill();
  // Layar ganda pinisi
  ctx.beginPath();
  ctx.moveTo(boatX - 3, boatY);
  ctx.lineTo(boatX - 3, boatY - 21);
  ctx.lineTo(boatX + 9, boatY - 4);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(boatX - 9, boatY);
  ctx.lineTo(boatX - 9, boatY - 15);
  ctx.lineTo(boatX - 15, boatY - 3);
  ctx.closePath();
  ctx.fill();

  // Sorot cahaya mercusuar menembus laut bila lampu sudah menyala
  if (lampLit) {
    const sweep = Math.sin(timeSec * 0.9) * 0.14;
    ctx.save();
    ctx.translate(640, 122);
    ctx.rotate(sweep);

    // Berkas kanan menyapu cakrawala — lebar + terang agar terbaca di atas laut
    const beamRight = ctx.createLinearGradient(0, 0, 260, 75);
    beamRight.addColorStop(0, 'rgba(255, 246, 200, 0.97)');
    beamRight.addColorStop(0.5, 'rgba(255, 210, 110, 0.62)');
    beamRight.addColorStop(1, 'rgba(255, 190, 72, 0)');
    ctx.fillStyle = beamRight;
    ctx.beginPath();
    ctx.moveTo(0, -16);
    ctx.lineTo(270, 12);
    ctx.lineTo(255, 150);
    ctx.lineTo(0, 20);
    ctx.closePath();
    ctx.fill();

    // Inti berkas kanan (sumsum cahaya sempit, hampir putih)
    const coreRight = ctx.createLinearGradient(0, 0, 260, 40);
    coreRight.addColorStop(0, 'rgba(255, 250, 220, 0.9)');
    coreRight.addColorStop(0.6, 'rgba(255, 220, 130, 0.45)');
    coreRight.addColorStop(1, 'rgba(255, 200, 90, 0)');
    ctx.fillStyle = coreRight;
    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.lineTo(268, 44);
    ctx.lineTo(262, 96);
    ctx.lineTo(0, 10);
    ctx.closePath();
    ctx.fill();

    // Berkas kiri menyapu laut seberang
    const beamLeft = ctx.createLinearGradient(0, 0, -260, 75);
    beamLeft.addColorStop(0, 'rgba(255, 246, 200, 0.97)');
    beamLeft.addColorStop(0.5, 'rgba(255, 210, 110, 0.6)');
    beamLeft.addColorStop(1, 'rgba(255, 190, 72, 0)');
    ctx.fillStyle = beamLeft;
    ctx.beginPath();
    ctx.moveTo(0, -16);
    ctx.lineTo(-270, 8);
    ctx.lineTo(-255, 148);
    ctx.lineTo(0, 20);
    ctx.closePath();
    ctx.fill();

    // Inti berkas kiri
    const coreLeft = ctx.createLinearGradient(0, 0, -260, 40);
    coreLeft.addColorStop(0, 'rgba(255, 250, 220, 0.9)');
    coreLeft.addColorStop(0.6, 'rgba(255, 220, 130, 0.45)');
    coreLeft.addColorStop(1, 'rgba(255, 200, 90, 0)');
    ctx.fillStyle = coreLeft;
    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.lineTo(-268, 40);
    ctx.lineTo(-262, 94);
    ctx.lineTo(0, 10);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Pantulan berkas di permukaan laut (garis emas memanjang dari cakrawala)
    ctx.save();
    const streak = ctx.createLinearGradient(480, 0, 800, 0);
    streak.addColorStop(0, 'rgba(255, 214, 120, 0)');
    streak.addColorStop(0.5, 'rgba(255, 222, 130, 0.75)');
    streak.addColorStop(1, 'rgba(255, 214, 120, 0)');
    ctx.fillStyle = streak;
    ctx.beginPath();
    ctx.moveTo(500, 252);
    ctx.lineTo(780, 252);
    ctx.lineTo(800, 262);
    ctx.lineTo(480, 262);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Kisi besi lengkung jendela ruang lentera
  ctx.strokeStyle = '#182030';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(winX + winW * 0.33, winY + 12);
  ctx.lineTo(winX + winW * 0.33, winY + winH);
  ctx.moveTo(winX + winW * 0.67, winY + 12);
  ctx.lineTo(winX + winW * 0.67, winY + winH);
  ctx.moveTo(winX, winY + 126);
  ctx.lineTo(winX + winW, winY + 126);
  ctx.moveTo(winX, winY + 234);
  ctx.lineTo(winX + winW, winY + 234);
  ctx.stroke();

  ctx.restore();

  // Bingkai batu tebal melingkari lengkung jendela
  ctx.save();
  ctx.lineWidth = 10;
  ctx.strokeStyle = lampLit ? '#4e423d' : '#2c3345';
  ctx.beginPath();
  ctx.moveTo(winX, winY + winH);
  ctx.lineTo(winX, winY + 115);
  ctx.quadraticCurveTo(winX, winY, winX + winW / 2, winY);
  ctx.quadraticCurveTo(winX + winW, winY, winX + winW, winY + 115);
  ctx.lineTo(winX + winW, winY + winH);
  ctx.stroke();

  // Highlight cahaya senja di tepi dalam ambang jendela
  ctx.lineWidth = 2.4;
  ctx.strokeStyle = lampLit ? 'rgba(255, 224, 138, 0.72)' : 'rgba(247, 174, 96, 0.55)';
  ctx.beginPath();
  ctx.moveTo(winX + 4, winY + winH - 2);
  ctx.lineTo(winX + 4, winY + 116);
  ctx.quadraticCurveTo(winX + 4, winY + 4, winX + winW / 2, winY + 4);
  ctx.quadraticCurveTo(winX + winW - 4, winY + 4, winX + winW - 4, winY + 116);
  ctx.lineTo(winX + winW - 4, winY + winH - 2);
  ctx.stroke();

  // Ambang jendela batu di bawah
  const sillGrad = ctx.createLinearGradient(0, 326, 0, 342);
  sillGrad.addColorStop(0, lampLit ? '#7d6245' : '#584b49');
  sillGrad.addColorStop(1, '#222634');
  ctx.fillStyle = sillGrad;
  ctx.fillRect(winX - 14, 326, winW + 28, 14);
  ctx.restore();
}

/**
 * Menggambar dinding batu karang melengkung interior mercusuar.
 */
function drawCurvedStoneWalls(ctx, cache, lampLit) {
  // Dasar dinding ruangan (lengkung gelap di tepi luar, hangat dekat jendela)
  const wallBg = ctx.createLinearGradient(0, 0, 1280, 0);
  wallBg.addColorStop(0, '#131926');
  wallBg.addColorStop(0.28, lampLit ? '#3a3437' : '#252c3e');
  wallBg.addColorStop(0.5, lampLit ? '#4e3e37' : '#313447');
  wallBg.addColorStop(0.72, lampLit ? '#3a3437' : '#252c3e');
  wallBg.addColorStop(1, '#121825');
  ctx.fillStyle = wallBg;
  ctx.fillRect(0, 0, 1280, 336);

  // Batu karang prosedural seeded dengan gradasi pencahayaan terhadap jarak ke jendela
  for (const block of cache.stoneBlocks) {
    const centerDist = Math.abs(block.x + block.w / 2 - 640);
    const proximity = Math.max(0, 1 - centerDist / 600);
    const baseR = (lampLit ? 54 : 36) + proximity * (lampLit ? 46 : 26) + block.shade;
    const baseG = (lampLit ? 47 : 40) + proximity * (lampLit ? 32 : 18) + block.shade * 0.8;
    const baseB = (lampLit ? 44 : 56) + proximity * (lampLit ? 12 : 10) + block.shade * 0.5;

    ctx.fillStyle = `rgb(${Math.round(baseR)}, ${Math.round(baseG)}, ${Math.round(baseB)})`;
    ctx.fillRect(block.x, block.y, block.w, block.h);

    // Garis tepi atas tipis menangkap cahaya hangat + bayangan bawah tiap bata (tekstur terbaca)
    ctx.fillStyle = `rgba(255, 206, 138, ${(0.1 + proximity * (lampLit ? 0.24 : 0.14)).toFixed(2)})`;
    ctx.fillRect(block.x, block.y, block.w, 2);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.fillRect(block.x, block.y + block.h - 2, block.w, 2);
  }

  // Pilar struktur besi tempa vertikal di kiri dan kanan jendela
  for (const px of [414, 858]) {
    const colGrad = ctx.createLinearGradient(px, 0, px + 14, 0);
    colGrad.addColorStop(0, '#141a26');
    colGrad.addColorStop(0.5, '#333d4f');
    colGrad.addColorStop(1, '#101520');
    ctx.fillStyle = colGrad;
    ctx.fillRect(px, 0, 12, 336);
  }

  // Langit-langit kubah besi di bagian paling atas
  const domeGrad = ctx.createLinearGradient(0, 0, 0, 34);
  domeGrad.addColorStop(0, '#0c111c');
  domeGrad.addColorStop(1, 'rgba(18, 24, 38, 0)');
  ctx.fillStyle = domeGrad;
  ctx.fillRect(0, 0, 1280, 34);
}

/**
 * Menggambar tangga spiral besi tempa di sisi kiri ruangan.
 */
function drawSpiralStaircase(ctx, lampLit) {
  ctx.save();
  // Lubang sumur tangga gelap di pojok kiri bawah
  ctx.fillStyle = '#0a0f19';
  ctx.beginPath();
  ctx.ellipse(98, 342, 82, 22, 0, 0, Math.PI * 2);
  ctx.fill();

  // Tiang tengah spiral besi tempa — ditebalkan agar terbaca sebagai tangga, bukan rak
  const postGrad = ctx.createLinearGradient(86, 0, 108, 0);
  postGrad.addColorStop(0, '#131924');
  postGrad.addColorStop(0.55, '#3b4557');
  postGrad.addColorStop(1, '#10151f');
  ctx.fillStyle = postGrad;
  ctx.fillRect(86, 86, 22, 268);

  // Kepala kuningan ujung tiang tangga
  ctx.fillStyle = '#c89542';
  ctx.beginPath();
  ctx.arc(97, 84, 12, 0, Math.PI * 2);
  ctx.fill();

  // Anak tangga spiral melingkar turun — lebih lebar dan tebal
  for (let i = 0; i < 8; i += 1) {
    const ty = 136 + i * 26;
    const width = 74 + Math.sin(i * 0.55) * 20;
    const dir = i % 2 === 0 ? 1 : -0.75;

    ctx.fillStyle = i % 2 === 0 ? '#2b3547' : '#1d2636';
    ctx.beginPath();
    ctx.moveTo(97, ty);
    ctx.lineTo(97 + width * dir, ty + 5);
    ctx.lineTo(97 + width * dir, ty + 16);
    ctx.lineTo(97, ty + 11);
    ctx.closePath();
    ctx.fill();

    // Tepi anak tangga menangkap pantulan cahaya senja
    ctx.strokeStyle = lampLit ? 'rgba(255, 212, 130, 0.5)' : 'rgba(235, 165, 96, 0.34)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(97, ty);
    ctx.lineTo(97 + width * dir, ty + 5);
    ctx.stroke();
  }

  // Susuran pegangan tangga besi melengkung
  ctx.strokeStyle = '#3d4a60';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(32, 152);
  ctx.bezierCurveTo(164, 174, 178, 250, 146, 336);
  ctx.stroke();

  ctx.strokeStyle = lampLit ? 'rgba(255, 218, 138, 0.45)' : 'rgba(229, 154, 88, 0.25)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(32, 150);
  ctx.bezierCurveTo(164, 172, 178, 248, 146, 334);
  ctx.stroke();

  // Jeruji vertikal pegangan
  ctx.strokeStyle = '#2b3547';
  ctx.lineWidth = 3.2;
  for (let i = 0; i < 6; i += 1) {
    const bx = 132 + i * 7;
    const byTop = 186 + i * 20;
    ctx.beginPath();
    ctx.moveTo(bx, byTop);
    ctx.lineTo(bx - 12, byTop + 42);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Menggambar lantai papan kayu jati mercusuar beserta pantulan cahaya jendela/lampu.
 */
function drawTimberFloor(ctx, cache, lampLit) {
  const floorTop = 330;
  const floorH = SCENE_HEIGHT - floorTop;

  const baseGrad = ctx.createLinearGradient(0, floorTop, 0, SCENE_HEIGHT);
  baseGrad.addColorStop(0, lampLit ? '#493524' : '#322624');
  baseGrad.addColorStop(1, '#1a1518');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, floorTop, 1280, floorH);

  // Sambungan papan kayu perspektif
  for (const plank of cache.planks) {
    const alpha = 0.08 + (plank.tone + 10) * 0.005;
    ctx.fillStyle = `rgba(214, 150, 86, ${alpha.toFixed(3)})`;
    ctx.fillRect(plank.x, floorTop, plank.w, floorH);

    ctx.strokeStyle = 'rgba(12, 10, 14, 0.65)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(plank.x, floorTop);
    ctx.lineTo(plank.x - 16, SCENE_HEIGHT);
    ctx.stroke();
  }

  // Genangan pantulan cahaya senja / sorot lampu di tengah lantai
  const puddle = ctx.createRadialGradient(640, 344, 18, 640, 354, 290);
  if (lampLit) {
    puddle.addColorStop(0, 'rgba(255, 224, 132, 0.44)');
    puddle.addColorStop(0.55, 'rgba(242, 168, 74, 0.16)');
    puddle.addColorStop(1, 'rgba(242, 168, 74, 0)');
  } else {
    puddle.addColorStop(0, 'rgba(245, 158, 84, 0.25)');
    puddle.addColorStop(0.55, 'rgba(186, 86, 58, 0.08)');
    puddle.addColorStop(1, 'rgba(186, 86, 58, 0)');
  }
  ctx.fillStyle = puddle;
  ctx.fillRect(320, floorTop, 640, floorH);

  // Garis pemisah elegan antara lantai dan konsol HUD bawah
  ctx.fillStyle = '#b98b45';
  ctx.fillRect(0, SCENE_HEIGHT - 2, 1280, 2);
}

/**
 * Menggambar Lukisan Pinisi Tua di dinding batu kiri-tengah (menyembunyikan Kunci Kuningan).
 */
function drawPinisiPainting(ctx, puzzleState, timeSec) {
  const x = 354;
  const y = 152;
  const w = 68;
  const h = 86;

  ctx.save();

  // Jika lukisan sudah digeser, tampilkan ceruk batu gelap & paku kait kuningan di belakangnya
  if (puzzleState.paintingShifted) {
    ctx.fillStyle = '#0c101b';
    ctx.beginPath();
    ctx.roundRect(x + 8, y + 14, 38, 46, 4);
    ctx.fill();
    ctx.strokeStyle = '#384152';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Paku kait kosong
    ctx.strokeStyle = '#d4a34f';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(x + 27, y + 32, 4, 0, Math.PI);
    ctx.stroke();

    // Lukisan bergeser miring ke kanan bawah
    ctx.translate(x + w / 2 + 12, y + h / 2 + 6);
    ctx.rotate(0.18);
  } else {
    ctx.translate(x + w / 2, y + h / 2);
    ctx.rotate(-0.045);
  }

  // Bayangan bingkai pada dinding batu
  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.fillRect(-w / 2 + 4, -h / 2 + 5, w, h);

  // Bingkai kayu jati ukir
  const frameGrad = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
  frameGrad.addColorStop(0, '#7c5128');
  frameGrad.addColorStop(0.5, '#573619');
  frameGrad.addColorStop(1, '#3b220e');
  ctx.fillStyle = frameGrad;
  ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.strokeStyle = '#b98845';
  ctx.lineWidth = 1.8;
  ctx.strokeRect(-w / 2 + 2, -h / 2 + 2, w - 4, h - 4);

  // Kanvas lukisan kapal pinisi di dalam bingkai
  const ix = -w / 2 + 8;
  const iy = -h / 2 + 8;
  const iw = w - 16;
  const ih = h - 16;
  const paintSky = ctx.createLinearGradient(0, iy, 0, iy + ih);
  paintSky.addColorStop(0, '#2a3558');
  paintSky.addColorStop(0.55, '#c96b3d');
  paintSky.addColorStop(0.7, '#f2b866');
  paintSky.addColorStop(0.72, '#1b354d');
  paintSky.addColorStop(1, '#0f1f30');
  ctx.fillStyle = paintSky;
  ctx.fillRect(ix, iy, iw, ih);

  // Siluet pinisi kecil di lukisan
  ctx.fillStyle = '#1b1414';
  ctx.beginPath();
  ctx.moveTo(ix + 10, iy + 47);
  ctx.lineTo(ix + 42, iy + 47);
  ctx.lineTo(ix + 37, iy + 52);
  ctx.lineTo(ix + 14, iy + 52);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#f2dec0';
  ctx.beginPath();
  ctx.moveTo(ix + 24, iy + 45);
  ctx.lineTo(ix + 24, iy + 18);
  ctx.lineTo(ix + 39, iy + 40);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(ix + 21, iy + 45);
  ctx.lineTo(ix + 21, iy + 24);
  ctx.lineTo(ix + 11, iy + 42);
  ctx.closePath();
  ctx.fill();

  // Kilau kecil kunci kuningan mengintip di tepi bawah bingkai sesudah Pak Darma memberi petunjuk
  if (puzzleState.stage === PUZZLE_STAGES.HINT_GIVEN && !puzzleState.paintingShifted) {
    const glint = 0.6 + 0.4 * Math.sin(timeSec * 5.0);
    ctx.fillStyle = `rgba(255, 224, 118, ${glint.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(-w / 2 + 4, h / 2 - 8, 4.2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/**
 * Menggambar mekanisme Lampu Fresnel Kuningan (Hotspot 2) di tengah-atas ruang lentera.
 */
function drawBrassFresnelLamp(ctx, puzzleState, timeSec) {
  const cx = 640;
  const cy = 114;
  const lit = puzzleState.lampLit;

  ctx.save();

  // Rantai dan tiang gantung besi tempa dari kubah langit-langit
  ctx.strokeStyle = '#202836';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(cx - 32, 0);
  ctx.lineTo(cx - 24, 42);
  ctx.moveTo(cx + 32, 0);
  ctx.lineTo(cx + 24, 42);
  ctx.stroke();

  // Kerangka dudukan bawah menuju lantai/ambang
  ctx.strokeStyle = '#252e3e';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx - 26, cy + 72);
  ctx.lineTo(cx - 44, cy + 126);
  ctx.moveTo(cx + 26, cy + 72);
  ctx.lineTo(cx + 44, cy + 126);
  ctx.stroke();

  // Pendaran cahaya Fresnel besar saat lampu menyala
  if (lit) {
    const pulse = 1 + Math.sin(timeSec * 6.0) * 0.05;
    const glow = ctx.createRadialGradient(cx, cy, 10, cx, cy, 165 * pulse);
    glow.addColorStop(0, 'rgba(255, 252, 224, 0.96)');
    glow.addColorStop(0.22, 'rgba(255, 222, 118, 0.72)');
    glow.addColorStop(0.55, 'rgba(244, 162, 54, 0.25)');
    glow.addColorStop(1, 'rgba(244, 162, 54, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, 165 * pulse, 0, Math.PI * 2);
    ctx.fill();
  }

  // Tudung tembaga-kuningan atas
  const capGrad = ctx.createLinearGradient(cx - 56, cy - 72, cx + 56, cy - 42);
  capGrad.addColorStop(0, '#6e491c');
  capGrad.addColorStop(0.45, '#e2b257');
  capGrad.addColorStop(1, '#5d3b14');
  ctx.fillStyle = capGrad;
  ctx.beginPath();
  ctx.moveTo(cx - 58, cy - 42);
  ctx.quadraticCurveTo(cx, cy - 82, cx + 58, cy - 42);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#f2cc7c';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Rumah kaca lensa Fresnel bertingkat (cincin prisma konsentris)
  const lensGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, 56);
  if (lit) {
    lensGrad.addColorStop(0, '#fffef2');
    lensGrad.addColorStop(0.35, '#ffe07a');
    lensGrad.addColorStop(0.75, '#f0a63b');
    lensGrad.addColorStop(1, '#9c5a18');
  } else {
    lensGrad.addColorStop(0, '#c2d4df');
    lensGrad.addColorStop(0.45, '#7e99ad');
    lensGrad.addColorStop(0.85, '#3b5064');
    lensGrad.addColorStop(1, '#1f2d3c');
  }
  ctx.fillStyle = lensGrad;
  ctx.beginPath();
  ctx.roundRect(cx - 52, cy - 42, 104, 84, 18);
  ctx.fill();

  // Cincin prisma Fresnel & bullseye tengah
  ctx.strokeStyle = lit ? 'rgba(255, 250, 224, 0.85)' : 'rgba(218, 236, 248, 0.55)';
  for (const r of [14, 24, 34]) {
    ctx.lineWidth = r === 14 ? 2.4 : 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Garis refraksi horizontal lensa Fresnel
  ctx.strokeStyle = lit ? 'rgba(255, 232, 152, 0.7)' : 'rgba(182, 206, 224, 0.42)';
  ctx.lineWidth = 1.4;
  for (const dy of [-28, -14, 14, 28]) {
    ctx.beginPath();
    ctx.moveTo(cx - 48, cy + dy);
    ctx.lineTo(cx + 48, cy + dy);
    ctx.stroke();
  }

  // Sumbu dan api di inti lentera
  if (lit) {
    const flicker = Math.sin(timeSec * 14) * 2.2;
    ctx.fillStyle = '#fffdf0';
    ctx.beginPath();
    ctx.ellipse(cx, cy - 2, 10, 15 + flicker * 0.4, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Sumbu kering gelap
    ctx.fillStyle = '#1b1d24';
    ctx.fillRect(cx - 4, cy + 4, 8, 18);
    ctx.fillStyle = '#4c4036';
    ctx.fillRect(cx - 6, cy + 18, 12, 6);
  }

  // Kerangka kuningan vertikal pengikat lensa
  ctx.strokeStyle = '#c8943c';
  ctx.lineWidth = 3.2;
  ctx.strokeRect(cx - 52, cy - 42, 104, 84);
  ctx.beginPath();
  ctx.moveTo(cx - 28, cy - 42);
  ctx.lineTo(cx - 28, cy + 42);
  ctx.moveTo(cx + 28, cy - 42);
  ctx.lineTo(cx + 28, cy + 42);
  ctx.stroke();

  // Dasar kuningan + tangki minyak kaca takar + roda gigi pemutar
  const baseGrad = ctx.createLinearGradient(cx - 58, cy + 42, cx + 58, cy + 76);
  baseGrad.addColorStop(0, '#6a4618');
  baseGrad.addColorStop(0.5, '#dfa84a');
  baseGrad.addColorStop(1, '#583812');
  ctx.fillStyle = baseGrad;
  ctx.beginPath();
  ctx.roundRect(cx - 58, cy + 42, 116, 30, 6);
  ctx.fill();
  ctx.strokeStyle = '#f2cc7c';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Kaca takar tangki minyak (kering gelap vs penuh minyak emas)
  ctx.fillStyle = lit ? '#f6b843' : '#18212e';
  ctx.fillRect(cx - 24, cy + 50, 48, 13);
  ctx.strokeStyle = '#fce09e';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(cx - 24, cy + 50, 48, 13);

  ctx.restore();
}

/**
 * Menggambar Peti Kayu Tua (Hotspot 3) di sudut kanan bawah ruangan beserta dekorasi maritim di sekitarnya.
 */
function drawOldWoodenChest(ctx, puzzleState) {
  const x = 946;
  const y = 266;
  const w = 198;
  const h = 82;

  ctx.save();

  // Gulungan tali tambang kapal di kanan peti (properti suasana)
  ctx.strokeStyle = '#6c5338';
  ctx.lineWidth = 5;
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.ellipse(1198, 336 - i * 6, 34 - i * 3, 9, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Barometer kuningan kecil di dinding kanan atas peti
  ctx.beginPath();
  ctx.arc(1054, 152, 24, 0, Math.PI * 2);
  ctx.fillStyle = '#1b2231';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#b9883e';
  ctx.stroke();
  ctx.fillStyle = '#e7d9ba';
  ctx.beginPath();
  ctx.arc(1054, 152, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#241e19';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(1054, 152);
  ctx.lineTo(1065, 143);
  ctx.stroke();

  // Bayangan peti pada lantai kayu
  ctx.fillStyle = 'rgba(0, 0, 0, 0.52)';
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + h + 5, w * 0.56, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  if (puzzleState.chestOpen) {
    // Tutup peti terangkat terbuka ke belakang memperlihatkan kain beludru merah tua
    const openLid = ctx.createLinearGradient(x, y - 48, x, y);
    openLid.addColorStop(0, '#5a3619');
    openLid.addColorStop(1, '#2b160a');
    ctx.fillStyle = openLid;
    ctx.beginPath();
    ctx.moveTo(x + 8, y + 4);
    ctx.lineTo(x + 22, y - 46);
    ctx.lineTo(x + w - 22, y - 46);
    ctx.lineTo(x + w - 8, y + 4);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#201511';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Lapisan beludru merah gelap di dalam peti terbuka
    ctx.fillStyle = '#5c1d24';
    ctx.fillRect(x + 16, y - 34, w - 32, 34);
    ctx.fillStyle = '#331115';
    ctx.fillRect(x + 12, y - 4, w - 24, 10);

    // Pita penguat besi pada tutup
    ctx.fillStyle = '#283140';
    ctx.fillRect(x + 42, y - 45, 12, 46);
    ctx.fillRect(x + w - 54, y - 45, 12, 46);
  } else {
    // Tutup peti melengkung tertutup rapat
    const lidGrad = ctx.createLinearGradient(x, y - 24, x, y + 4);
    lidGrad.addColorStop(0, '#784c26');
    lidGrad.addColorStop(0.55, '#593619');
    lidGrad.addColorStop(1, '#3b220f');
    ctx.fillStyle = lidGrad;
    ctx.beginPath();
    ctx.moveTo(x - 2, y + 4);
    ctx.quadraticCurveTo(x + w / 2, y - 30, x + w + 2, y + 4);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#23160d';
    ctx.lineWidth = 2.4;
    ctx.stroke();
  }

  // Badan utama peti kayu jati
  const bodyGrad = ctx.createLinearGradient(x, y, x, y + h);
  bodyGrad.addColorStop(0, '#6a411f');
  bodyGrad.addColorStop(0.5, '#4d2e15');
  bodyGrad.addColorStop(1, '#301c0c');
  ctx.fillStyle = bodyGrad;
  ctx.fillRect(x, y, w, h);

  // Serat papan horizontal pada badan peti
  ctx.strokeStyle = 'rgba(20, 11, 5, 0.55)';
  ctx.lineWidth = 1.6;
  for (const dy of [22, 46, 66]) {
    ctx.beginPath();
    ctx.moveTo(x + 2, y + dy);
    ctx.lineTo(x + w - 2, y + dy);
    ctx.stroke();
  }

  // Sabuk pengikat besi tempa + paku keling kuningan
  ctx.fillStyle = '#232b38';
  ctx.fillRect(x + 34, y, 16, h);
  ctx.fillRect(x + w - 50, y, 16, h);
  ctx.strokeStyle = '#3d4a60';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(x, y, w, h);

  // Siku penguat kuningan di sudut peti
  ctx.fillStyle = '#c8943c';
  for (const [rx, ry] of [
    [x + 42, y + 12],
    [x + 42, y + 66],
    [x + w - 42, y + 12],
    [x + w - 42, y + 66],
  ]) {
    ctx.beginPath();
    ctx.arc(rx, ry, 2.8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Gembok kuningan (terkunci vs terbuka miring)
  const lockX = x + w / 2;
  const lockY = y + 20;
  ctx.fillStyle = '#232b38';
  ctx.fillRect(lockX - 16, y - 2, 32, 16);

  if (!puzzleState.chestOpen) {
    // Busur gembok tertutup rapat
    ctx.strokeStyle = '#d7c49e';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(lockX, lockY, 8, Math.PI, 0);
    ctx.stroke();

    // Badan gembok kuningan berkilau
    const padGrad = ctx.createLinearGradient(lockX - 11, lockY, lockX + 11, lockY + 22);
    padGrad.addColorStop(0, '#ffdf87');
    padGrad.addColorStop(0.55, '#c98f32');
    padGrad.addColorStop(1, '#7c5115');
    ctx.fillStyle = padGrad;
    ctx.beginPath();
    ctx.roundRect(lockX - 11, lockY, 22, 21, 4);
    ctx.fill();
    ctx.strokeStyle = '#50320d';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Lubang kunci
    ctx.fillStyle = '#1b140c';
    ctx.beginPath();
    ctx.arc(lockX, lockY + 8.5, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(lockX - 1.4, lockY + 9.5, 2.8, 6.5);
  } else {
    // Gembok sudah dilepas tergeletak terbuka di samping engsel
    ctx.strokeStyle = '#c8943c';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(lockX + 18, y + 10, 6, Math.PI, -0.2);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Menggambar seluruh latar interior Mercusuar Tanjung Senja secara berlapis.
 */
export function drawTwilightLighthouseScene(ctx, cache, puzzleState, timeSec) {
  const lampLit = puzzleState.lampLit;

  drawCurvedStoneWalls(ctx, cache, lampLit);
  drawSunsetSeaWindow(ctx, cache, lampLit, timeSec);
  drawTimberFloor(ctx, cache, lampLit);
  drawSpiralStaircase(ctx, lampLit);
  drawPinisiPainting(ctx, puzzleState, timeSec);
  drawBrassFresnelLamp(ctx, puzzleState, timeSec);
  drawOldWoodenChest(ctx, puzzleState);

  // Partikel debu hangat berkilau di udara ruangan saat lampu mercusuar menyala
  if (lampLit) {
    ctx.save();
    for (const mote of cache.motes) {
      const floatY = mote.y - Math.sin(timeSec * 0.8 + mote.phase) * 9;
      const floatX = mote.x + Math.cos(timeSec * 0.6 + mote.phase) * 7;
      const alpha = (0.28 + 0.35 * Math.sin(timeSec * 2.1 + mote.phase)) * mote.alpha;
      ctx.fillStyle = `rgba(255, 232, 152, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(floatX, floatY, mote.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
