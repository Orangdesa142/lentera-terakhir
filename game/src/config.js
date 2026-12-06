// Lentera Terakhir — tuning, palet, katalog item dan geometri layar.
// Semua angka dalam koordinat logis 1280x720; canvas diskalakan ke jendela.

export const VIEW_W = 1280;
export const VIEW_H = 720;

export const COLORS = {
  gold: '#f5c542',
  goldDim: '#c9a227',
  ink: '#101623',
  panel: 'rgba(12, 18, 32, 0.96)',
  panelEdge: '#f5c542',
  dialogText: '#fdf6e3',
  labelBg: 'rgba(16, 22, 35, 0.85)',
  labelText: '#ffe9a8',
  slotBg: '#1b2436',
  slotEdge: '#5a6b8a',
  slotSelected: '#f5c542',
  hudText: '#ffe9a8',
  buttonBg: '#e8a33d',
  buttonText: '#241708',
  buttonEdge: '#7a4d12',
  titleText: '#ffe9a8',
  titleShadow: '#3a2405',
};

// Katalog benda yang bisa masuk tas. Ikonnya gambar lokal di game/assets/.
export const ITEMS = {
  oilcan: { id: 'oilcan', label: 'Kaleng Minyak', icon: 'assets/item-oilcan.jpg', blurb: 'Minyak lentera, masih setengah penuh.' },
  rope: { id: 'rope', label: 'Gulungan Tali', icon: 'assets/item-rope.jpg', blurb: 'Tali tambang yang kuat.' },
  key: { id: 'key', label: 'Kunci Cadangan', icon: 'assets/item-key.jpg', blurb: 'Kunci pintu mercusuar.' },
  flint: { id: 'flint', label: 'Korek Batu', icon: 'assets/item-flint.jpg', blurb: 'Batu api dan baja — percikan api.' },
  crank: { id: 'crank', label: 'Engkol Lensa', icon: 'assets/item-crank.jpg', blurb: 'Gagang engkol untuk poros lensa.' },
};

// Urutan kanonik tas saat dirapikan dengan tombol I.
export const ITEM_ORDER = ['oilcan', 'rope', 'key', 'flint', 'crank'];

export const TUNING = {
  walkSpeed: 1050, // px logis per detik — Kirana cepat sampai, klik terasa responsif
  typeCharsPerSecond: 46,
  bobAmp: 5,
  bobHz: 1.6,
  walkBobAmp: 9,
  glowPulseHz: 1.1,
  kiranaHeight: 300, // tinggi sprite di layar (px logis)
  groundCliff: 648,
  groundLamp: 668,
};

// Geometri strip tas (selalu terlihat di bawah layar).
export const INVENTORY = {
  x: 0,
  y: 636,
  w: 1280,
  h: 84,
  slot: 64,
  slotGap: 12,
  firstSlotX: 24,
  labelH: 18,
};

// Geometri kotak dialog (di atas strip tas).
export const DIALOG = {
  x: 90,
  y: 468,
  w: 1100,
  h: 150,
  nameH: 30,
  pad: 22,
  fontPx: 26,
  lineH: 34,
};

// Tombol layar judul.
export const TITLE_BUTTONS = {
  start: { x: 490, y: 470, w: 300, h: 64, label: 'MULAI' },
  howto: { x: 490, y: 550, w: 300, h: 56, label: 'CARA BERMAIN' },
};

export const HOWTO_PANEL = { x: 240, y: 130, w: 800, h: 470 };
export const HOWTO_CLOSE = { x: 980, y: 150, w: 40, h: 40 };

// Tombol layar menang.
export const WIN_BUTTON = { x: 490, y: 540, w: 300, h: 64, label: 'MAIN LAGI' };

// Tombol suara (pojok kanan atas) dan HUD langkah/waktu (kanan atas, sebelum tombol suara).
export const MUTE_BUTTON = { x: 1224, y: 14, w: 42, h: 42 };
export const HUD = { x: 1212, y: 32 };
