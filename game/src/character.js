// character.js — kinematika berjalan Pak Darma dan renderer siluet + wajah
// detailnya: mata berkilau, alis perak-abu, kumis melengkung di atas janggut
// putih gading, syal terakota, topi pelaut berpita kuningan, lentera goyang.

import { DARMA_MAX_X, DARMA_MIN_X, DARMA_WALK_SPEED, DUSK_PALETTE, GROUND_Y } from './layout.js';

export function createDarmaState(homeX) {
  return { x: homeX, targetX: homeX, walking: false, phase: 0, facing: 1, bob: 0 };
}

export function walkDarmaTo(darma, targetX) {
  const clamped = Math.max(DARMA_MIN_X, Math.min(DARMA_MAX_X, targetX));
  if (clamped > darma.x) darma.facing = 1;
  if (clamped < darma.x) darma.facing = -1;
  darma.targetX = clamped;
  darma.walking = clamped !== darma.x;
  return clamped;
}

// Mengembalikan true tepat pada frame Darma tiba di targetnya.
export function updateDarmaWalk(darma, dt) {
  if (!darma.walking) return false;
  const step = DARMA_WALK_SPEED * dt;
  const dist = darma.targetX - darma.x;
  darma.phase += dt * 9.5;
  darma.bob = Math.abs(Math.sin(darma.phase)) * 3.2;
  if (Math.abs(dist) <= step) {
    darma.x = darma.targetX;
    darma.walking = false;
    darma.bob = 0;
    darma.phase = Math.round(darma.phase / Math.PI) * Math.PI;
    return true;
  }
  darma.x += Math.sign(dist) * step;
  return false;
}

export function drawDarma(ctx, darma, time) {
  const P = DUSK_PALETTE;
  const cx = darma.x;
  const breathe = Math.sin(time * 1.15) * 1.4;
  const stride = darma.walking ? Math.sin(darma.phase) : 0;
  const towardWindow = cx < 640 ? 1 : -1;
  const groundY = GROUND_Y - darma.bob;

  ctx.save();
  ctx.translate(cx, groundY);

  // Bayangan kontak elips di lantai.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
  ctx.beginPath();
  ctx.ellipse(0, 3 + darma.bob, 42, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Kaki celana + sepatu bot melangkah.
  ctx.strokeStyle = '#0F1624';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -52);
  ctx.lineTo(-7 + stride * 13, -4);
  ctx.moveTo(7, -52);
  ctx.lineTo(8 - stride * 13, -4);
  ctx.stroke();
  ctx.fillStyle = '#1E1612';
  ctx.beginPath();
  ctx.ellipse(-7 + stride * 13, -2, 9, 3.6, 0, 0, Math.PI * 2);
  ctx.ellipse(8 - stride * 13, -2, 9, 3.6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Mantel hujan navy sampai betis, sisi bayangan + sisi sorot jendela.
  const coatGrad = ctx.createLinearGradient(-26, 0, 26, 0);
  coatGrad.addColorStop(0, towardWindow > 0 ? P.darmaCoatShade : P.darmaCoat);
  coatGrad.addColorStop(0.55, P.darmaCoat);
  coatGrad.addColorStop(1, towardWindow > 0 ? '#253A5B' : P.darmaCoatShade);
  ctx.fillStyle = coatGrad;
  ctx.beginPath();
  ctx.moveTo(-17, -148 + breathe);
  ctx.quadraticCurveTo(-24, -96, -21, -44);
  ctx.quadraticCurveTo(0, -38, 21, -44);
  ctx.quadraticCurveTo(24, -96, 17, -148 + breathe);
  ctx.closePath();
  ctx.fill();
  // Lipatan mantel.
  ctx.strokeStyle = 'rgba(6, 10, 20, 0.5)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-9, -140 + breathe);
  ctx.quadraticCurveTo(-12, -96, -10, -50);
  ctx.moveTo(10, -140 + breathe);
  ctx.quadraticCurveTo(13, -96, 11, -50);
  ctx.stroke();
  // Tiga kancing kuningan.
  ctx.fillStyle = P.brass;
  for (const ky of [-128, -108, -88]) {
    ctx.beginPath();
    ctx.arc(0, ky + breathe, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Lengan kiri memegang lentera bergoyang; lengan kanan rileks.
  const sway = Math.sin(time * 0.95) * 3.5;
  ctx.strokeStyle = P.darmaCoat;
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(-16, -140 + breathe);
  ctx.quadraticCurveTo(-27, -112, -25 + sway * 0.4, -88);
  ctx.moveTo(16, -140 + breathe);
  ctx.quadraticCurveTo(26, -110, 22, -84 + stride * 4);
  ctx.stroke();
  // Lentera kuningan di tangan kiri.
  const lx = -25 + sway * 0.4;
  const ly = -88;
  ctx.strokeStyle = '#3B2B14';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(lx, ly);
  ctx.lineTo(lx + sway * 0.5, ly + 8);
  ctx.stroke();
  ctx.fillStyle = '#2B2010';
  ctx.beginPath();
  ctx.roundRect(lx + sway * 0.5 - 7, ly + 8, 14, 19, 2);
  ctx.fill();
  ctx.fillStyle = '#FFCD7A';
  ctx.beginPath();
  ctx.ellipse(lx + sway * 0.5, ly + 17.5, 3.6, 5.4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Syal maritim terakota melingkar di leher + ujung menjuntai.
  ctx.fillStyle = P.darmaScarf;
  ctx.beginPath();
  ctx.roundRect(-13, -156 + breathe, 26, 9, 4);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(6, -148 + breathe);
  ctx.lineTo(15, -148 + breathe);
  ctx.lineTo(12, -118 + breathe);
  ctx.lineTo(5, -120 + breathe);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#B8543E';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-11, -151.5 + breathe);
  ctx.lineTo(11, -151.5 + breathe);
  ctx.stroke();

  // Kepala.
  const headY = -163 + breathe;
  // Janggut putih gading bervolume sampai dada atas (di belakang oval wajah).
  ctx.fillStyle = P.darmaBeard;
  ctx.beginPath();
  ctx.ellipse(0, headY + 13, 14.5, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(160, 148, 128, 0.5)';
  ctx.beginPath();
  ctx.ellipse(-towardWindow * 8, headY + 16, 5.5, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  // Oval wajah + sorot pipi menghadap jendela.
  ctx.fillStyle = P.darmaSkin;
  ctx.beginPath();
  ctx.ellipse(0, headY, 16.5, 18.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = P.darmaSkinLight;
  ctx.beginPath();
  ctx.ellipse(towardWindow * 5, headY + 2, 8.5, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  // Pangkal & ujung hidung.
  ctx.strokeStyle = P.darmaSkinShade;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(1.5, headY - 1);
  ctx.quadraticCurveTo(4.4, headY + 4, 1.2, headY + 6.4);
  ctx.stroke();

  // Sepasang mata tegas + titik kilau.
  for (const side of [-1, 1]) {
    ctx.fillStyle = '#17110D';
    ctx.beginPath();
    ctx.arc(side * 6.2, headY - 4.5, 2.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFF3D6';
    ctx.beginPath();
    ctx.arc(side * 6.2 + 0.8, headY - 5.3, 0.85, 0, Math.PI * 2);
    ctx.fill();
  }
  // Bayangan alis tipis + alis perak-abu.
  ctx.strokeStyle = 'rgba(90, 74, 58, 0.45)';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(-11, headY - 9.6);
  ctx.quadraticCurveTo(-6.2, headY - 11.4, -1.6, headY - 9.8);
  ctx.moveTo(1.6, headY - 9.8);
  ctx.quadraticCurveTo(6.2, headY - 11.4, 11, headY - 9.6);
  ctx.stroke();
  ctx.strokeStyle = P.darmaMustache;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-11, headY - 10.4);
  ctx.quadraticCurveTo(-6.2, headY - 12.2, -1.6, headY - 10.6);
  ctx.moveTo(1.6, headY - 10.6);
  ctx.quadraticCurveTo(6.2, headY - 12.2, 11, headY - 10.4);
  ctx.stroke();

  // Kumis abu-abu melengkung, garis tepi kontras di atas janggut putih.
  ctx.strokeStyle = 'rgba(84, 72, 60, 0.55)';
  ctx.lineWidth = 5.6;
  ctx.beginPath();
  ctx.moveTo(-13.5, headY + 8.6);
  ctx.quadraticCurveTo(-6, headY + 12.6, 0, headY + 9.8);
  ctx.quadraticCurveTo(6, headY + 12.6, 13.5, headY + 8.6);
  ctx.stroke();
  ctx.strokeStyle = P.darmaMustache;
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.moveTo(-13.5, headY + 8.2);
  ctx.quadraticCurveTo(-6, headY + 12.2, 0, headY + 9.4);
  ctx.quadraticCurveTo(6, headY + 12.2, 13.5, headY + 8.2);
  ctx.stroke();
  // Garis senyum hangat samar di bawah kumis.
  ctx.strokeStyle = '#7E543B';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-4.6, headY + 13.4);
  ctx.quadraticCurveTo(0, headY + 15.4, 4.6, headY + 13.4);
  ctx.stroke();

  // Topi pelaut bertepi lebar + kubah + pita kuningan + kilau.
  ctx.fillStyle = P.darmaHat;
  ctx.beginPath();
  ctx.ellipse(0, headY - 15.5, 33, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, headY - 19.5, 19, 9.5, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-19, headY - 19.5, 38, 3.4);
  ctx.fillStyle = P.darmaHatBand;
  ctx.fillRect(-19, headY - 18.6, 38, 3);
  ctx.fillStyle = P.brassBright;
  ctx.beginPath();
  ctx.ellipse(-towardWindow * 6, headY - 24.5, 6, 2.2, -0.3, 0, Math.PI * 2);
  ctx.fill();

  // Rim-light hangat di sisi menghadap jendela.
  ctx.strokeStyle = 'rgba(230, 185, 130, 0.55)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(towardWindow * 20, -138 + breathe);
  ctx.quadraticCurveTo(towardWindow * 23, -96, towardWindow * 20, -50);
  ctx.stroke();

  ctx.restore();
}
