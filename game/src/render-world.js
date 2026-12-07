// render-world.js — renderer arsitektur ruangan lentera: dinding batu
// silinder, jendela lengkung ke laut pinisi, lantai jati, tangga spiral besi
// tempa 3D, lukisan, barometer, meja Buku Jaga, peti berengsel, lampu Fresnel.

import {
  BAROMETER_BOUNDS,
  CANVAS_H,
  CANVAS_W,
  CHEST_BOUNDS,
  DUSK_PALETTE,
  DUSK_SKY_STOPS,
  FLOOR_BOTTOM,
  FLOOR_TOP,
  GROUND_Y,
  LAMP_BOUNDS,
  LAMP_CENTER_X,
  LAMP_LENS_Y,
  LOGBOOK_BOUNDS,
  NIGHT_SKY_STOPS,
  PAINTING_BOUNDS,
  STAIRS_BOUNDS,
  WINDOW_BOUNDS,
} from './layout.js';
import { drawOilBottleIcon } from './inventory.js';

// Menggeser hex #RRGGBB sebesar delta (terang/gelap) + warmth (dorongan merah).
export function adjustHexColor(hex, delta, warmth = 0) {
  const num = parseInt(hex.slice(1), 16);
  const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
  const r = clamp((num >> 16) + delta + warmth);
  const g = clamp(((num >> 8) & 0xff) + delta + warmth * 0.45);
  const b = clamp((num & 0xff) + delta);
  return 'rgb(' + r + ',' + g + ',' + b + ')';
}

function traceWindowArch(ctx) {
  const { x, y, w, h, archDrop } = WINDOW_BOUNDS;
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + archDrop);
  ctx.quadraticCurveTo(x + w / 2, y - archDrop * 0.55, x + w, y + archDrop);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
}

function drawCurvedStoneWall(ctx, game) {
  const P = DUSK_PALETTE;
  const grad = ctx.createLinearGradient(0, 0, 0, FLOOR_TOP);
  grad.addColorStop(0, P.wallTop);
  grad.addColorStop(1, P.wallBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CANVAS_W, FLOOR_TOP + 2);

  for (const stone of game.texture.stones) {
    ctx.fillStyle = adjustHexColor('#30364C', stone.shade, stone.warmth);
    ctx.fillRect(stone.x, stone.y, stone.w, stone.h);
    ctx.fillStyle = 'rgba(230, 185, 130, 0.13)';
    ctx.fillRect(stone.x, stone.y, stone.w, 2);
    ctx.fillStyle = 'rgba(4, 6, 12, 0.35)';
    ctx.fillRect(stone.x, stone.y + stone.h - 3, stone.w, 3);
  }
  for (const speck of game.texture.wallSpecks) {
    ctx.fillStyle = speck.light ? 'rgba(230, 220, 195, 0.10)' : 'rgba(0, 0, 0, 0.16)';
    ctx.beginPath();
    ctx.arc(speck.x, speck.y, speck.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Lengkung silinder: gelap di kedua tepi ruangan.
  const leftShade = ctx.createLinearGradient(0, 0, 190, 0);
  leftShade.addColorStop(0, 'rgba(6, 9, 18, 0.44)');
  leftShade.addColorStop(1, 'rgba(6, 9, 18, 0)');
  ctx.fillStyle = leftShade;
  ctx.fillRect(0, 0, 190, FLOOR_TOP + 2);
  const rightShade = ctx.createLinearGradient(CANVAS_W, 0, CANVAS_W - 190, 0);
  rightShade.addColorStop(0, 'rgba(6, 9, 18, 0.44)');
  rightShade.addColorStop(1, 'rgba(6, 9, 18, 0)');
  ctx.fillStyle = rightShade;
  ctx.fillRect(CANVAS_W - 190, 0, 190, FLOOR_TOP + 2);

  // Pantulan radial emas memenuhi dinding saat lampu menyala.
  if (game.puzzle.lampLit) {
    const glow = ctx.createRadialGradient(LAMP_CENTER_X, LAMP_LENS_Y, 30, LAMP_CENTER_X, LAMP_LENS_Y, 560);
    glow.addColorStop(0, 'rgba(255, 214, 121, 0.20)');
    glow.addColorStop(1, 'rgba(255, 214, 121, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, CANVAS_W, FLOOR_TOP + 2);
  }

  // Lis bawah dinding + garis kuningan.
  ctx.fillStyle = '#201815';
  ctx.fillRect(0, FLOOR_TOP - 2, CANVAS_W, 6);
  ctx.fillStyle = DUSK_PALETTE.brassDark;
  ctx.fillRect(0, FLOOR_TOP - 4, CANVAS_W, 2);
}

function drawPinisi(ctx, x, y, scale, lit) {
  const hull = lit ? '#16100E' : '#291911';
  const mast = lit ? '#241B14' : '#3C2A19';
  const sail = lit ? '#B38E62' : '#ECD0A6';
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = mast;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-4, -16);
  ctx.lineTo(-4, -52);
  ctx.moveTo(16, -14);
  ctx.lineTo(22, -44);
  ctx.stroke();
  // Layar segitiga besar + layar kecil.
  ctx.fillStyle = sail;
  ctx.beginPath();
  ctx.moveTo(-4, -52);
  ctx.lineTo(-4, -18);
  ctx.lineTo(24, -18);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(22, -44);
  ctx.lineTo(22, -16);
  ctx.lineTo(38, -16);
  ctx.closePath();
  ctx.fill();
  // Lambung melengkung + cadik.
  ctx.fillStyle = hull;
  ctx.beginPath();
  ctx.moveTo(-30, -14);
  ctx.quadraticCurveTo(0, -4, 34, -14);
  ctx.quadraticCurveTo(28, -2, 8, 0);
  ctx.lineTo(-18, 0);
  ctx.quadraticCurveTo(-28, -4, -30, -14);
  ctx.fill();
  ctx.strokeStyle = hull;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-24, 4);
  ctx.lineTo(28, 4);
  ctx.stroke();
  ctx.restore();
}

function drawFresnelBeams(ctx, time) {
  const sweep = Math.sin(time * 0.6) * 14;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const dir of [-1, 1]) {
    const grad = ctx.createLinearGradient(LAMP_CENTER_X, LAMP_LENS_Y, LAMP_CENTER_X + dir * 210, LAMP_LENS_Y + 66);
    grad.addColorStop(0, 'rgba(255, 224, 140, 0.50)');
    grad.addColorStop(1, 'rgba(255, 224, 140, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(LAMP_CENTER_X, LAMP_LENS_Y - 13);
    ctx.lineTo(LAMP_CENTER_X + dir * 212, LAMP_LENS_Y + 44 + sweep * dir);
    ctx.lineTo(LAMP_CENTER_X + dir * 212, LAMP_LENS_Y + 92 + sweep * dir);
    ctx.lineTo(LAMP_CENTER_X, LAMP_LENS_Y + 13);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawArchedSeaWindow(ctx, game, time) {
  const lit = game.puzzle.lampLit;
  const { x, y, w, h } = WINDOW_BOUNDS;
  const horizonY = 226;

  ctx.save();
  traceWindowArch(ctx);
  ctx.clip();

  const stops = lit ? NIGHT_SKY_STOPS : DUSK_SKY_STOPS;
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  stops.forEach((color, i) => {
    sky.addColorStop(i / (stops.length - 1), color);
  });
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);

  for (const cloud of game.texture.clouds) {
    ctx.fillStyle = lit ? 'rgba(30, 30, 58, 0.55)' : 'rgba(64, 38, 62, 0.5)';
    ctx.beginPath();
    ctx.ellipse(cloud.x, cloud.y, cloud.rx, cloud.ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Matahari rendah di cakrawala + piringannya.
  ctx.fillStyle = lit ? '#DC9252' : '#FFD982';
  ctx.beginPath();
  ctx.arc(LAMP_CENTER_X, 198, lit ? 24 : 31, 0, Math.PI * 2);
  ctx.fill();
  const sunHalo = ctx.createRadialGradient(LAMP_CENTER_X, 198, 8, LAMP_CENTER_X, 198, 90);
  sunHalo.addColorStop(0, lit ? 'rgba(220, 146, 82, 0.35)' : 'rgba(255, 217, 130, 0.4)');
  sunHalo.addColorStop(1, 'rgba(255, 217, 130, 0)');
  ctx.fillStyle = sunHalo;
  ctx.fillRect(x, y, w, h);

  // Bintang berkedip (lebih jelas saat malam).
  for (const star of game.texture.stars) {
    const twinkle = 0.72 + 0.28 * Math.sin(time * 1.7 + star.phase);
    ctx.globalAlpha = (lit ? 0.95 : 0.36) * twinkle;
    ctx.fillStyle = '#FFF6DC';
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Dua tanjung karang mengapit cakrawala.
  ctx.fillStyle = lit ? '#131729' : '#2E263B';
  ctx.beginPath();
  ctx.moveTo(x, horizonY + 26);
  ctx.quadraticCurveTo(x + 74, horizonY - 16, x + 168, horizonY + 8);
  ctx.lineTo(x + 168, horizonY + 34);
  ctx.lineTo(x, horizonY + 40);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + w, horizonY + 22);
  ctx.quadraticCurveTo(x + w - 82, horizonY - 12, x + w - 176, horizonY + 10);
  ctx.lineTo(x + w - 176, horizonY + 36);
  ctx.lineTo(x + w, horizonY + 40);
  ctx.closePath();
  ctx.fill();

  // Laut.
  const sea = ctx.createLinearGradient(0, horizonY, 0, y + h);
  if (lit) {
    sea.addColorStop(0, '#0C1E34');
    sea.addColorStop(1, '#071120');
  } else {
    sea.addColorStop(0, '#1B3A4D');
    sea.addColorStop(1, '#102534');
  }
  ctx.fillStyle = sea;
  ctx.fillRect(x, horizonY, w, y + h - horizonY);

  for (const glint of game.texture.sunGlints) {
    ctx.strokeStyle = lit ? 'rgba(255, 205, 110, 0.28)' : 'rgba(255, 205, 110, 0.5)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(glint.x - glint.len / 2, glint.y);
    ctx.lineTo(glint.x + glint.len / 2, glint.y);
    ctx.stroke();
  }
  for (const ripple of game.texture.ripples) {
    const drift = Math.sin(time * 0.4 + ripple.phase) * ripple.speed * 0.22;
    ctx.strokeStyle = 'rgba(190, 220, 235, 0.30)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(ripple.x - ripple.len / 2 + drift, ripple.y);
    ctx.lineTo(ripple.x + ripple.len / 2 + drift, ripple.y);
    ctx.stroke();
  }

  drawPinisi(ctx, 594, 256, 1.0, lit);
  drawPinisi(ctx, 766, 236, 0.44, lit);

  if (lit) drawFresnelBeams(ctx, time);
  ctx.restore();

  // Bingkai batu lengkung + garis kuningan + ambang.
  traceWindowArch(ctx);
  ctx.strokeStyle = '#181E2E';
  ctx.lineWidth = 11;
  ctx.stroke();
  traceWindowArch(ctx);
  ctx.strokeStyle = 'rgba(217, 164, 65, 0.65)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#23293A';
  ctx.fillRect(x - 8, 328, w + 16, 10);
}

function drawTeakFloor(ctx, game) {
  const P = DUSK_PALETTE;
  const grad = ctx.createLinearGradient(0, FLOOR_TOP, 0, FLOOR_BOTTOM);
  grad.addColorStop(0, P.floorTop);
  grad.addColorStop(1, P.floorBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, FLOOR_TOP, CANVAS_W, FLOOR_BOTTOM - FLOOR_TOP);

  for (const plank of game.texture.planks) {
    ctx.fillStyle = adjustHexColor('#32231B', plank.shade, 0);
    ctx.fillRect(plank.x, FLOOR_TOP + 1, plank.w, FLOOR_BOTTOM - FLOOR_TOP - 2);
    ctx.strokeStyle = 'rgba(12, 7, 4, 0.55)';
    ctx.lineWidth = 1;
    for (const g of plank.grain) {
      ctx.beginPath();
      ctx.moveTo(plank.x + 6, FLOOR_TOP + g);
      ctx.lineTo(plank.x + plank.w - 8, FLOOR_TOP + g);
      ctx.stroke();
    }
  }
  // Limpahan cahaya radial di tengah lantai.
  const spill = ctx.createRadialGradient(640, FLOOR_TOP, 6, 640, FLOOR_TOP + 4, 300);
  spill.addColorStop(0, 'rgba(255, 205, 110, 0.16)');
  spill.addColorStop(1, 'rgba(255, 205, 110, 0)');
  ctx.fillStyle = spill;
  ctx.fillRect(340, FLOOR_TOP, 600, FLOOR_BOTTOM - FLOOR_TOP);
  // Bayangan kontak dinding.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
  ctx.fillRect(0, FLOOR_TOP, CANVAS_W, 5);
  void GROUND_Y;
}

function drawSpiralTread(ctx, step, front) {
  const [p0, p1, p2, p3] = step.quad;
  // Riser (sisi tegak) lalu permukaan jati anak tangga.
  ctx.fillStyle = front ? '#2C1D15' : '#1E1410';
  ctx.beginPath();
  ctx.moveTo(p3.x, p3.y);
  ctx.lineTo(p2.x, p2.y);
  ctx.lineTo(p2.x, p2.y + step.thickness);
  ctx.lineTo(p3.x, p3.y + step.thickness);
  ctx.closePath();
  ctx.fill();
  const light = Math.round(step.facingLight * 9);
  ctx.fillStyle = adjustHexColor('#583A28', light, step.facingLight > 0.4 ? 5 : 0);
  ctx.beginPath();
  ctx.moveTo(p0.x, p0.y);
  ctx.lineTo(p1.x, p1.y);
  ctx.lineTo(p2.x, p2.y);
  ctx.lineTo(p3.x, p3.y);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(10, 8, 6, 0.5)';
  ctx.lineWidth = 1;
  ctx.stroke();
  // Baluster dari tapak ke susuran.
  ctx.strokeStyle = front ? '#2B3242' : '#1A1F2B';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(step.railBase.x, step.railBase.y);
  ctx.lineTo(step.railTop.x, step.railTop.y);
  ctx.stroke();
}

function drawSpiralStairs(ctx, game) {
  const { poleX, topY, bottomY } = STAIRS_BOUNDS;
  const steps = game.texture.stairs;
  const backSteps = steps.filter((s) => !s.inFront);
  const frontSteps = steps.filter((s) => s.inFront);

  // Relung gelap melengkung di belakang tangga.
  ctx.fillStyle = 'rgba(9, 12, 22, 0.34)';
  ctx.beginPath();
  ctx.roundRect(16, 50, 156, 312, [76, 76, 4, 4]);
  ctx.fill();

  // Susuran belakang: kurva heliks sisi jauh.
  ctx.strokeStyle = '#141824';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  backSteps.forEach((s, i) => {
    if (i === 0) ctx.moveTo(s.railTop.x, s.railTop.y);
    else ctx.lineTo(s.railTop.x, s.railTop.y);
  });
  ctx.stroke();
  for (const step of backSteps) drawSpiralTread(ctx, step, false);

  // Tiang pusat besi beralur + cincin kuningan + tapak flensa.
  const poleGrad = ctx.createLinearGradient(0, topY, 0, bottomY);
  poleGrad.addColorStop(0, '#0E1119');
  poleGrad.addColorStop(0.45, '#2A3040');
  poleGrad.addColorStop(0.72, '#4A5268');
  poleGrad.addColorStop(1, '#12151F');
  ctx.fillStyle = poleGrad;
  ctx.fillRect(poleX - 10, topY - 4, 20, bottomY - topY + 4);
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.lineWidth = 1;
  for (let gy = topY + 16; gy < bottomY - 8; gy += 22) {
    ctx.beginPath();
    ctx.moveTo(poleX - 10, gy);
    ctx.lineTo(poleX + 10, gy);
    ctx.stroke();
  }
  ctx.fillStyle = DUSK_PALETTE.brassDark;
  ctx.fillRect(poleX - 12, 70, 24, 5);
  ctx.fillRect(poleX - 12, 344, 24, 5);
  ctx.fillStyle = '#181C26';
  ctx.beginPath();
  ctx.ellipse(poleX, 357, 22, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  for (const step of frontSteps) drawSpiralTread(ctx, step, true);

  // Susuran heliks depan + sorot kuningan tipis.
  if (frontSteps.length > 1) {
    ctx.strokeStyle = '#1C2230';
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    frontSteps.forEach((s, i) => {
      if (i === 0) ctx.moveTo(s.railTop.x, s.railTop.y);
      else {
        const prev = frontSteps[i - 1].railTop;
        ctx.quadraticCurveTo(prev.x, prev.y, s.railTop.x, s.railTop.y);
      }
    });
    ctx.stroke();
    ctx.strokeStyle = 'rgba(217, 164, 65, 0.72)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    frontSteps.forEach((s, i) => {
      if (i === 0) ctx.moveTo(s.railTop.x, s.railTop.y - 1.6);
      else ctx.lineTo(s.railTop.x, s.railTop.y - 1.6);
    });
    ctx.stroke();
  }
}

function drawPinisiPainting(ctx, game) {
  const b = PAINTING_BOUNDS;
  const shifted = game.puzzle.paintingShifted;
  // Ceruk batu gelap di balik bingkai (terlihat setelah lukisan digeser).
  if (shifted) {
    ctx.fillStyle = '#090B14';
    ctx.beginPath();
    ctx.roundRect(b.x + 8, b.y + 6, 30, 24, 3);
    ctx.fill();
    ctx.strokeStyle = 'rgba(217, 164, 65, 0.5)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }
  ctx.save();
  ctx.translate(b.x + b.w / 2, b.y + 6);
  ctx.rotate(shifted ? 0.11 : -0.04);
  ctx.translate(-b.w / 2, -6 + (shifted ? 8 : 0));
  // Bingkai mahoni + pasak.
  ctx.fillStyle = '#3C2316';
  ctx.fillRect(0, 0, b.w, b.h);
  ctx.fillStyle = DUSK_PALETTE.brassDark;
  ctx.beginPath();
  ctx.arc(b.w / 2, 5, 2.6, 0, Math.PI * 2);
  ctx.fill();
  // Kanvas: langit jingga, matahari, laut, pinisi kecil.
  const sky = ctx.createLinearGradient(0, 8, 0, 62);
  sky.addColorStop(0, '#E37E3C');
  sky.addColorStop(1, '#9E3E33');
  ctx.fillStyle = sky;
  ctx.fillRect(6, 8, b.w - 12, 54);
  ctx.fillStyle = '#FFD479';
  ctx.beginPath();
  ctx.arc(b.w / 2, 44, 8.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1B384A';
  ctx.fillRect(6, 62, b.w - 12, b.h - 70);
  drawPinisi(ctx, b.w / 2, 84, 0.52, false);
  ctx.restore();
}

function drawBarometer(ctx, time) {
  const { x, y, r } = BAROMETER_BOUNDS;
  ctx.fillStyle = '#3B2316';
  ctx.beginPath();
  ctx.arc(x, y, r + 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#F2E7CE';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2B1F11';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * (r - 6), y + Math.sin(a) * (r - 6));
    ctx.lineTo(x + Math.cos(a) * (r - 2.4), y + Math.sin(a) * (r - 2.4));
    ctx.stroke();
  }
  const needle = 0.72 * Math.PI + Math.sin(time * 0.22) * 0.02;
  ctx.strokeStyle = DUSK_PALETTE.waxRed;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + Math.cos(needle) * (r - 7), y + Math.sin(needle) * (r - 7));
  ctx.stroke();
  ctx.fillStyle = '#2B1F11';
  ctx.beginPath();
  ctx.arc(x, y, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.20)';
  ctx.beginPath();
  ctx.ellipse(x - 9, y - 11, 9, 5.4, -0.6, 0, Math.PI * 2);
  ctx.fill();
}

function drawLogbookLectern(ctx, game) {
  const b = LOGBOOK_BOUNDS;
  const P = DUSK_PALETTE;
  // Bayangan lantai + alas & tiang jati.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(b.x + b.w / 2, 356, 56, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = P.woodDark;
  ctx.fillRect(b.x + 8, 340, b.w - 16, 12);
  ctx.fillStyle = P.woodMid;
  ctx.fillRect(b.x + b.w / 2 - 8, 268, 16, 74);
  // Papan miring lectern.
  ctx.save();
  ctx.translate(b.x + b.w / 2, 258);
  ctx.rotate(-0.1);
  ctx.fillStyle = P.woodLight;
  ctx.fillRect(-b.w / 2 - 6, -8, b.w + 12, 14);
  // Buku terbuka dua halaman di atas papan.
  ctx.fillStyle = '#3B2113';
  ctx.fillRect(-b.w / 2, -34, b.w, 28);
  const pageGrad = ctx.createLinearGradient(-b.w / 2, 0, b.w / 2, 0);
  pageGrad.addColorStop(0, P.parchmentLight);
  pageGrad.addColorStop(0.5, P.parchmentEdge);
  pageGrad.addColorStop(1, P.parchmentLight);
  ctx.fillStyle = pageGrad;
  ctx.fillRect(-b.w / 2 + 3, -31, b.w - 6, 22);
  ctx.strokeStyle = 'rgba(99, 74, 50, 0.7)';
  ctx.lineWidth = 1;
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i += 1) {
      const lx = side < 0 ? -b.w / 2 + 8 : 6;
      ctx.beginPath();
      ctx.moveTo(lx, -25 + i * 5.4);
      ctx.lineTo(lx + b.w / 2 - 14, -25 + i * 5.4);
      ctx.stroke();
    }
  }
  ctx.fillStyle = P.waxRed;
  ctx.fillRect(-1.2, -31, 2.4, 22);
  ctx.restore();
  // Botol tinta + pena bulu di sisi kanan lectern.
  ctx.fillStyle = '#181E2C';
  ctx.beginPath();
  ctx.roundRect(b.x + b.w - 4, 244, 11, 13, 2);
  ctx.fill();
  ctx.strokeStyle = '#E8DEC6';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(b.x + b.w + 2, 246);
  ctx.quadraticCurveTo(b.x + b.w + 13, 232, b.x + b.w + 16, 220);
  ctx.stroke();
  // Bingkai kilau emas selama buku belum dibaca.
  if (!game.puzzle.logbookRead) {
    ctx.strokeStyle = 'rgba(255, 233, 168, 0.5)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(b.x - 4, 210, b.w + 8, 52, 4);
    ctx.stroke();
  }
  void LOGBOOK_BOUNDS;
}

function drawSlantedBand(ctx, x0, y0, x1, y1, width) {
  ctx.fillStyle = DUSK_PALETTE.ironDark;
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.hypot(dx, dy) || 1;
  const nx = (-dy / len) * (width / 2);
  const ny = (dx / len) * (width / 2);
  ctx.beginPath();
  ctx.moveTo(x0 - nx, y0 - ny);
  ctx.lineTo(x1 - nx, y1 - ny);
  ctx.lineTo(x1 + nx, y1 + ny);
  ctx.lineTo(x0 + nx, y0 + ny);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = DUSK_PALETTE.ironHighlight;
  ctx.fillRect(Math.min(x0, x1) + Math.abs(dx) / 2 - 1.4, Math.min(y0, y1) + Math.abs(dy) / 2 - 1.4, 2.8, 2.8);
}

function drawSeaChest(ctx, game) {
  const { x, y, w, h } = CHEST_BOUNDS;
  const P = DUSK_PALETTE;
  const open = game.puzzle.chestOpen;
  const rimY = y + 18;
  const mid = x + w / 2;

  if (open) {
    const lidTopY = y - 48;
    const inset = 14;
    // Bayangan tutup di dinding.
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.beginPath();
    ctx.moveTo(x + inset, lidTopY - 5);
    ctx.lineTo(x + w - inset, lidTopY - 5);
    ctx.lineTo(x + w, rimY);
    ctx.lineTo(x, rimY);
    ctx.closePath();
    ctx.fill();
    // Tutup trapesium bersandar ke belakang + rongga dalamnya.
    const lidGrad = ctx.createLinearGradient(0, lidTopY, 0, rimY);
    lidGrad.addColorStop(0, '#4A2F1C');
    lidGrad.addColorStop(1, '#26170E');
    ctx.fillStyle = lidGrad;
    ctx.beginPath();
    ctx.moveTo(x + inset, lidTopY);
    ctx.lineTo(x + w - inset, lidTopY);
    ctx.lineTo(x + w, rimY);
    ctx.lineTo(x, rimY);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = P.ironDark;
    drawSlantedBand(ctx, x + 30, lidTopY + 4, x + 26, rimY, 11);
    drawSlantedBand(ctx, x + w - 30, lidTopY + 4, x + w - 26, rimY, 11);
    // Rongga interior gelap + dinding kayu dalam.
    const intGrad = ctx.createLinearGradient(0, rimY, 0, rimY + 24);
    intGrad.addColorStop(0, P.chestInteriorTop);
    intGrad.addColorStop(1, P.chestInteriorBottom);
    ctx.fillStyle = intGrad;
    ctx.fillRect(x + 4, rimY, w - 8, 24);
    ctx.fillStyle = '#382214';
    ctx.fillRect(x + 4, rimY + 2, 7, 20);
    ctx.fillRect(x + w - 11, rimY + 2, 7, 20);
    // Isi: kain tenun lurik + sekat + botol/corong.
    ctx.fillStyle = '#B89566';
    ctx.beginPath();
    ctx.ellipse(mid, rimY + 19, 66, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#7E4229';
    ctx.lineWidth = 1.4;
    for (const off of [-30, -10, 12, 34]) {
      ctx.beginPath();
      ctx.moveTo(mid + off, rimY + 13.4);
      ctx.lineTo(mid + off + 4, rimY + 24);
      ctx.stroke();
    }
    ctx.fillStyle = '#4B2F1D';
    ctx.fillRect(mid - 3, rimY + 3, 6, 18);
    if (!game.puzzle.oilTaken) {
      drawOilBottleIcon(ctx, mid - 24 - 13, rimY + 4 - 34, 1.14);
      drawOilBottleIcon(ctx, mid + 24 - 13, rimY + 6 - 34, 1.02);
    } else {
      // Corong kuningan kiri + satu botol cadangan kanan.
      ctx.fillStyle = P.brassDark;
      ctx.beginPath();
      ctx.moveTo(mid - 40, rimY + 2);
      ctx.lineTo(mid - 18, rimY + 2);
      ctx.lineTo(mid - 26, rimY + 13);
      ctx.lineTo(mid - 26, rimY + 19);
      ctx.lineTo(mid - 32, rimY + 19);
      ctx.lineTo(mid - 32, rimY + 13);
      ctx.closePath();
      ctx.fill();
      drawOilBottleIcon(ctx, mid + 22 - 13, rimY + 5 - 34, 1.12);
    }
    // Dua engsel kuningan berpaku keling menyambung tutup ke bibir belakang.
    for (const hx of [x + 28, x + w - 44]) {
      ctx.fillStyle = P.brass;
      ctx.fillRect(hx, rimY - 7, 16, 10);
      ctx.fillStyle = P.brassBright;
      ctx.beginPath();
      ctx.arc(hx + 4, rimY - 2, 1.7, 0, Math.PI * 2);
      ctx.arc(hx + 12, rimY - 2, 1.7, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Badan depan peti (digambar sesudah rongga agar botol tertanam).
  const frontY = open ? rimY + 16 : rimY;
  const bodyGrad = ctx.createLinearGradient(0, frontY, 0, y + h);
  bodyGrad.addColorStop(0, '#6E4A2D');
  bodyGrad.addColorStop(1, '#462C19');
  ctx.fillStyle = bodyGrad;
  ctx.fillRect(x, frontY, w, y + h - frontY);
  if (open) {
    ctx.fillStyle = '#855A37';
    ctx.fillRect(x, frontY, w, 4);
  }
  // Serat papan badan.
  ctx.strokeStyle = 'rgba(20, 11, 5, 0.4)';
  ctx.lineWidth = 1;
  for (let i = 1; i <= 2; i += 1) {
    const gy = frontY + ((y + h - frontY) / 3) * i;
    ctx.beginPath();
    ctx.moveTo(x + 4, gy);
    ctx.lineTo(x + w - 4, gy);
    ctx.stroke();
  }
  // Sabuk besi badan: selalu mulai menempel di badan, tidak melayang.
  const strapTop = open ? frontY - 2 : y;
  ctx.fillStyle = P.ironDark;
  for (const sx of [x + 22, x + w - 33]) {
    ctx.fillRect(sx, strapTop, 11, y + h - strapTop);
    ctx.fillStyle = P.ironHighlight;
    ctx.fillRect(sx + 3.4, (strapTop + y + h) / 2 - 1.4, 2.8, 2.8);
    ctx.fillStyle = P.ironDark;
  }

  if (!open) {
    // Tutup melengkung + sabuk penuh + gembok kombinasi.
    const lidGrad = ctx.createLinearGradient(0, y, 0, rimY + 4);
    lidGrad.addColorStop(0, '#855A38');
    lidGrad.addColorStop(1, '#5D3C23');
    ctx.fillStyle = lidGrad;
    ctx.beginPath();
    ctx.roundRect(x - 3, y, w + 6, 22, [8, 8, 3, 3]);
    ctx.fill();
    ctx.fillStyle = P.ironDark;
    for (const sx of [x + 22, x + w - 33]) {
      ctx.fillRect(sx, y, 11, 22);
    }
    // Gembok: badan kuningan, 3 roda angka, lubang kunci.
    ctx.fillStyle = P.brassDark;
    ctx.beginPath();
    ctx.roundRect(mid - 21, rimY + 8, 42, 34, 5);
    ctx.fill();
    ctx.strokeStyle = P.brass;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(mid, rimY + 9, 9, Math.PI, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#2B2011';
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.roundRect(mid - 16 + i * 11.4, rimY + 14, 9, 12, 2);
      ctx.fill();
    }
    ctx.fillStyle = P.brassBright;
    ctx.font = 'bold 8.5px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('4', mid - 11.5, rimY + 23.4);
    ctx.fillText('7', mid, rimY + 23.4);
    ctx.fillText('2', mid + 11.5, rimY + 23.4);
    ctx.fillStyle = '#2B2011';
    ctx.beginPath();
    ctx.arc(mid, rimY + 33, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.textAlign = 'left';
  } else {
    // Lubang kait terbuka di bibir depan.
    ctx.fillStyle = '#18120B';
    ctx.beginPath();
    ctx.roundRect(mid - 8, frontY + 5, 16, 9, 3);
    ctx.fill();
  }
}

function drawFresnelLamp(ctx, game, time) {
  const P = DUSK_PALETTE;
  const b = LAMP_BOUNDS;
  const lit = game.puzzle.lampLit;
  const cx = LAMP_CENTER_X;
  // Rantai gantung dari langit-langit.
  ctx.strokeStyle = '#735622';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(cx, 0);
  ctx.lineTo(cx, b.y + 4);
  ctx.stroke();
  // Halo cahaya.
  const halo = ctx.createRadialGradient(cx, LAMP_LENS_Y, 8, cx, LAMP_LENS_Y, lit ? 120 : 74);
  halo.addColorStop(0, lit ? 'rgba(255, 240, 190, 0.55)' : 'rgba(255, 233, 168, 0.20)');
  halo.addColorStop(1, 'rgba(255, 233, 168, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(cx - 130, LAMP_LENS_Y - 130, 260, 260);
  // Tudung kuningan.
  ctx.fillStyle = P.brassDark;
  ctx.beginPath();
  ctx.moveTo(cx - 66, b.y + 22);
  ctx.quadraticCurveTo(cx, b.y - 12, cx + 66, b.y + 22);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = P.brass;
  ctx.beginPath();
  ctx.arc(cx, b.y + 2, 5, 0, Math.PI * 2);
  ctx.fill();
  // Rangka kaca 124x96 + kaca prisma.
  const frameX = cx - 62;
  const frameY = LAMP_LENS_Y - 48;
  ctx.fillStyle = P.brassDark;
  ctx.beginPath();
  ctx.roundRect(frameX - 4, frameY - 4, 132, 104, 7);
  ctx.fill();
  const glass = ctx.createLinearGradient(0, frameY, 0, frameY + 96);
  if (lit) {
    glass.addColorStop(0, '#FFF6CF');
    glass.addColorStop(0.5, '#FFEBA8');
    glass.addColorStop(1, '#FFD479');
  } else {
    glass.addColorStop(0, '#7F7050');
    glass.addColorStop(0.5, '#B39B6B');
    glass.addColorStop(1, '#756647');
  }
  ctx.fillStyle = glass;
  ctx.beginPath();
  ctx.roundRect(frameX, frameY, 124, 96, 5);
  ctx.fill();
  // Garis prisma horizontal + cincin bullseye.
  ctx.strokeStyle = lit ? 'rgba(141, 100, 31, 0.5)' : 'rgba(40, 32, 18, 0.45)';
  ctx.lineWidth = 1.4;
  for (let i = 1; i < 7; i += 1) {
    const gy = frameY + (96 / 7) * i;
    ctx.beginPath();
    ctx.moveTo(frameX + 3, gy);
    ctx.lineTo(frameX + 121, gy);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(cx, LAMP_LENS_Y, 27, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, LAMP_LENS_Y, 15, 0, Math.PI * 2);
  ctx.stroke();
  // Kilau kaca miring.
  ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.beginPath();
  ctx.moveTo(frameX + 18, frameY + 92);
  ctx.lineTo(frameX + 52, frameY + 4);
  ctx.lineTo(frameX + 68, frameY + 4);
  ctx.lineTo(frameX + 34, frameY + 92);
  ctx.closePath();
  ctx.fill();
  // Inti api saat menyala.
  if (lit) {
    const flicker = 1 + Math.sin(time * 7.3) * 0.05;
    ctx.fillStyle = '#FFF9DC';
    ctx.beginPath();
    ctx.ellipse(cx, LAMP_LENS_Y + 4, 8.5 * flicker, 13 * flicker, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Rumah sumbu + roda pemutar + alas.
  ctx.fillStyle = P.brassDark;
  ctx.fillRect(cx - 20, frameY + 100, 40, 12);
  ctx.beginPath();
  ctx.arc(cx + 32, frameY + 106, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = P.brass;
  ctx.fillRect(cx - 52, frameY + 116, 104, 6);
  void b;
}

// Komposisi dunia: sembilan lapisan berurutan dari dinding sampai lampu.
export function drawLighthouseWorld(ctx, game, time) {
  drawCurvedStoneWall(ctx, game);
  drawArchedSeaWindow(ctx, game, time);
  drawTeakFloor(ctx, game);
  drawSpiralStairs(ctx, game);
  drawPinisiPainting(ctx, game);
  drawBarometer(ctx, time);
  drawLogbookLectern(ctx, game);
  drawSeaChest(ctx, game);
  drawFresnelLamp(ctx, game, time);
  void CANVAS_H;
}
