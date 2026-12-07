// layout.js — satu sumber kebenaran untuk seluruh koordinat kanvas 1280x480
// dan palet warna Mercusuar Tanjung Senja. Modul lain tidak menaruh angka
// geometri ruangan di tempat lain.

export const CANVAS_W = 1280;
export const CANVAS_H = 480;

export const FLOOR_TOP = 350;
export const FLOOR_BOTTOM = 368;
export const GROUND_Y = 362;

export const WINDOW_BOUNDS = { x: 434, y: 24, w: 412, h: 306, archDrop: 66 };
export const LAMP_BOUNDS = { x: 562, y: 46, w: 156, h: 168 };
export const LAMP_CENTER_X = 640;
export const LAMP_LENS_Y = 120;

export const STAIRS_BOUNDS = {
  poleX: 94,
  topY: 58,
  bottomY: 356,
  outerRadius: 72,
  innerRadius: 11,
  stepCount: 13,
};

export const PAINTING_BOUNDS = { x: 320, y: 108, w: 78, h: 104 };
export const BAROMETER_BOUNDS = { x: 904, y: 82, r: 30 };
export const LOGBOOK_BOUNDS = { x: 862, y: 204, w: 84, h: 150 };
export const CHEST_BOUNDS = { x: 1082, y: 266, w: 176, h: 90 };

export const DARMA_HOME_X = 236;
export const DARMA_WALK_SPEED = 220;
export const DARMA_MIN_X = 186;
export const DARMA_MAX_X = 1190;

export const DIALOG_BOX = { x: 16, y: 368, w: 1248, h: 72 };
export const INVENTORY_STRIP = { x: 16, y: 444, w: 1248, h: 32 };
export const INVENTORY_SLOTS = [
  { x: 904, y: 447, w: 172, h: 26 },
  { x: 1084, y: 447, w: 172, h: 26 },
];

export const TOAST_ANCHOR = { centerX: 640, y: 336, h: 26, duration: 2.0, fadeTail: 0.4 };

export const ENDING_CARD = { x: 968, y: 16, w: 296, h: 108 };
export const ENDING_RESTART_BTN = { x: 1050, y: 90, w: 132, h: 24 };

export const LOGBOOK_PANEL = {
  x: 240,
  y: 26,
  w: 800,
  h: 326,
  spineX: 640,
  closeBtn: { x: 900, y: 38, w: 124, h: 26 },
};

export const DUSK_PALETTE = {
  wallTop: '#2E344A',
  wallBottom: '#1F2638',
  wallWarmHighlight: '#E6B982',
  floorTop: '#3B2A22',
  floorBottom: '#1B1413',
  brass: '#D9A441',
  brassDark: '#8D641F',
  brassBright: '#FFE9A8',
  lensWarm: '#FFF4C8',
  ironDark: '#1A1E29',
  ironHighlight: '#4E566B',
  woodLight: '#7D5434',
  woodMid: '#5E3C24',
  woodDark: '#362115',
  chestInteriorTop: '#160E09',
  chestInteriorBottom: '#090604',
  dialogTop: '#152035',
  dialogBottom: '#0C1322',
  dialogText: '#F6EEDC',
  speakerGold: '#F7C96D',
  parchmentLight: '#F4E8CF',
  parchmentEdge: '#DFCCA4',
  inkDark: '#261A10',
  inkMuted: '#634A32',
  waxRed: '#9A2E26',
  darmaCoat: '#1A2B45',
  darmaCoatShade: '#0E1A2D',
  darmaScarf: '#933C2C',
  darmaHat: '#0D1523',
  darmaHatBand: '#CC963E',
  darmaSkin: '#CFA078',
  darmaSkinLight: '#E3B993',
  darmaSkinShade: '#AD7B55',
  darmaMustache: '#C5C0B4',
  darmaBeard: '#F4EEE2',
};

export const DUSK_SKY_STOPS = ['#121B3A', '#3D274E', '#A84235', '#E57F3B', '#FFD67D'];
export const NIGHT_SKY_STOPS = ['#060A18', '#111332', '#2E1F3E', '#6B3426', '#BE652D'];
