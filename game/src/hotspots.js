// Definisi hotspot interaktif, deteksi hover/klik, dan penanda aksi visual.
// 3 hotspot utama jelas (Pak Darma, Lampu Kuningan, Peti Kayu) + Lukisan Pinisi sebagai objek cerita.

import { hasInventoryItem, ITEM_IDS, PUZZLE_STAGES } from './puzzle.js';

export const HOTSPOTS = Object.freeze([
  {
    id: 'pak_darma',
    name: 'Pak Darma',
    primary: true,
    bounds: { x: 186, y: 108, w: 152, h: 242 },
    anchor: { x: 264, y: 122 },
  },
  {
    id: 'lukisan',
    name: 'Lukisan Pinisi',
    primary: false,
    bounds: { x: 348, y: 146, w: 80, h: 98 },
    anchor: { x: 388, y: 142 },
  },
  {
    id: 'lampu',
    name: 'Lampu Kuningan',
    primary: true,
    bounds: { x: 552, y: 20, w: 176, h: 184 },
    anchor: { x: 640, y: 206 },
  },
  {
    id: 'peti',
    name: 'Peti Kayu Tua',
    primary: true,
    bounds: { x: 936, y: 230, w: 224, h: 124 },
    anchor: { x: 1048, y: 228 },
  },
]);

/**
 * Mengembalikan batas hotspot; batas Pak Darma mengikuti posisi berjalannya (darmaX),
 * agar klik tetap mengenai Darma di mana pun ia berdiri.
 */
export function getHotspotBounds(spot, puzzleState) {
  if (spot.id === 'pak_darma' && puzzleState && typeof puzzleState.darmaX === 'number') {
    return { x: puzzleState.darmaX - 72, y: 108, w: 152, h: 242 };
  }
  return spot.bounds;
}

/**
 * Target langkah Darma saat sebuah hotspot diklik: berdiri di sisi objek
 * TANPA menutupi hotspot lain. Lukisan & peti: 200 px di kiri jangkar.
 * Lampu: 200 px di KANAN jangkar (840) — target kiri (440) menutupi lukisan
 * (bounds Darma 368–520 vs lukisan 348–428) hingga tak bisa diklik.
 */
export function getWalkTargetForHotspot(hotspotId) {
  const targets = { lukisan: 188, lampu: 840, peti: 848 };
  const target = targets[hotspotId];
  if (target === undefined) return null;
  return target;
}

/**
 * Mengembalikan hotspot di bawah koordinat pointer (x, y), atau null.
 */
export function hitTestHotspot(x, y, puzzleState) {
  for (const spot of HOTSPOTS) {
    const b = getHotspotBounds(spot, puzzleState);
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
      return spot;
    }
  }
  return null;
}

/**
 * Mengembalikan kata kerja & jenis kursor kontekstual berdasarkan hotspot dan state puzzle.
 */
export function getHotspotActionPrompt(hotspot, puzzleState) {
  if (!hotspot) {
    return { verb: '', cursorKind: 'default', label: '' };
  }

  if (hotspot.id === 'pak_darma') {
    return {
      verb: 'Bicara',
      cursorKind: 'talk',
      label: 'Bicara: Pak Darma',
    };
  }

  if (hotspot.id === 'lukisan') {
    if (puzzleState.stage === PUZZLE_STAGES.HINT_GIVEN && !puzzleState.paintingShifted) {
      return {
        verb: 'Geser',
        cursorKind: 'use',
        label: 'Geser: Lukisan Pinisi',
      };
    }
    return {
      verb: 'Periksa',
      cursorKind: 'look',
      label: 'Periksa: Lukisan Pinisi',
    };
  }

  if (hotspot.id === 'peti') {
    if (!puzzleState.chestOpen && hasInventoryItem(puzzleState, ITEM_IDS.KEY)) {
      return {
        verb: 'Buka',
        cursorKind: 'use',
        label: 'Buka dengan Kunci: Peti Kayu',
      };
    }
    if (puzzleState.chestOpen) {
      return {
        verb: 'Periksa',
        cursorKind: 'look',
        label: 'Periksa: Peti Terbuka',
      };
    }
    return {
      verb: 'Periksa',
      cursorKind: 'look',
      label: 'Periksa: Peti Terkunci',
    };
  }

  if (hotspot.id === 'lampu') {
    if (!puzzleState.lampLit && hasInventoryItem(puzzleState, ITEM_IDS.OIL)) {
      return {
        verb: 'Nyalakan',
        cursorKind: 'ignite',
        label: 'Tuang Minyak & Nyalakan Lampu',
      };
    }
    if (puzzleState.lampLit) {
      return {
        verb: 'Amati',
        cursorKind: 'look',
        label: 'Amati: Lampu Fresnel Menyala',
      };
    }
    return {
      verb: 'Periksa',
      cursorKind: 'look',
      label: 'Periksa: Lampu Kuningan',
    };
  }

  return { verb: 'Periksa', cursorKind: 'look', label: hotspot.name };
}

/**
 * Menggambar indikator visual halus pada 3 hotspot utama agar langsung tampak bisa dipakai,
 * serta bingkai sorot kuningan dan label aksi saat hotspot disorot/aktif.
 */
export function drawHotspotAffordances(ctx, puzzleState, hoveredHotspotId, timeSec) {
  const pulse = 0.5 + 0.5 * Math.sin(timeSec * 3.2);

  for (const spot of HOTSPOTS) {
    const isHovered = hoveredHotspotId === spot.id;
    const isPulsing = puzzleState.pulseHotspotId === spot.id && puzzleState.pulseTimer > 0;
    const showHintGlow =
      spot.primary ||
      isHovered ||
      (spot.id === 'lukisan' && puzzleState.stage === PUZZLE_STAGES.HINT_GIVEN && !puzzleState.paintingShifted);

    if (!showHintGlow) continue;

    const b = getHotspotBounds(spot, puzzleState);
    ctx.save();

    // Penanda sudut kuningan bergaya piringan instrumen maritim — tebal dan terang
    // agar langsung terbaca sebagai "bisa dipakai" bahkan di cover 768 px.
    const cornerLen = isHovered ? 18 : 15;
    const alpha = isHovered ? 0.97 : isPulsing ? 0.95 : 0.8 + pulse * 0.15;
    ctx.strokeStyle = isHovered ? '#ffe08b' : `rgba(240, 194, 108, ${alpha.toFixed(2)})`;
    ctx.lineWidth = isHovered ? 3.0 : 2.6;

    // Sudut kiri-atas
    ctx.beginPath();
    ctx.moveTo(b.x, b.y + cornerLen);
    ctx.lineTo(b.x, b.y);
    ctx.lineTo(b.x + cornerLen, b.y);
    // Sudut kanan-atas
    ctx.moveTo(b.x + b.w - cornerLen, b.y);
    ctx.lineTo(b.x + b.w, b.y);
    ctx.lineTo(b.x + b.w, b.y + cornerLen);
    // Sudut kiri-bawah
    ctx.moveTo(b.x, b.y + b.h - cornerLen);
    ctx.lineTo(b.x, b.y + b.h);
    ctx.lineTo(b.x + cornerLen, b.y + b.h);
    // Sudut kanan-bawah
    ctx.moveTo(b.x + b.w - cornerLen, b.y + b.h);
    ctx.lineTo(b.x + b.w, b.y + b.h);
    ctx.lineTo(b.x + b.w, b.y + b.h - cornerLen);
    ctx.stroke();

    // Titik penanda kecil berkilau pada 3 hotspot utama agar terbaca jelas di contact sheet
    if (spot.primary && !puzzleState.lampLit) {
      const pipX = b.x + b.w - 10;
      const pipY = b.y + 10;
      ctx.beginPath();
      ctx.arc(pipX, pipY, isHovered ? 6.0 : 5.0, 0, Math.PI * 2);
      ctx.fillStyle = isHovered ? '#ffe8a3' : `rgba(246, 200, 105, ${(0.8 + pulse * 0.18).toFixed(2)})`;
      ctx.fill();
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = '#1b1409';
      ctx.stroke();
    }

    // Gelombang denyut klik saat interaksi terjadi
    if (isPulsing) {
      const progress = 1 - puzzleState.pulseTimer / 0.85;
      const cx = b.x + b.w / 2;
      const cy = b.y + b.h / 2;
      ctx.beginPath();
      ctx.arc(cx, cy, 18 + progress * 44, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255, 224, 138, ${(1 - progress).toFixed(2)})`;
      ctx.lineWidth = 2.4;
      ctx.stroke();
    }

    // Lencana nama hotspot saat disorot (jangkar mengikuti Darma bila ia sudah berjalan)
    if (isHovered) {
      const action = getHotspotActionPrompt(spot, puzzleState);
      const anchorX =
        spot.id === 'pak_darma' && typeof puzzleState.darmaX === 'number'
          ? puzzleState.darmaX + 6
          : spot.anchor.x;
      ctx.font = 'bold 13px Georgia, "Times New Roman", serif';
      const textW = ctx.measureText(action.label).width;
      const pillW = textW + 24;
      const pillH = 26;
      const pillX = Math.max(16, Math.min(1264 - pillW, anchorX - pillW / 2));
      const pillY = Math.max(10, spot.anchor.y - pillH - 4);

      ctx.fillStyle = 'rgba(13, 20, 33, 0.92)';
      ctx.beginPath();
      ctx.roundRect(pillX, pillY, pillW, pillH, 13);
      ctx.fill();
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = '#f2c46c';
      ctx.stroke();

      ctx.fillStyle = '#fff2ce';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(action.label, pillX + pillW / 2, pillY + pillH / 2 + 0.5);
    }

    ctx.restore();
  }
}
