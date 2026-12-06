// Lentera Terakhir — definisi dua scene dan 14 hotspot.
// Koordinat dalam ruang logis 1280x720, diposisikan mengikuti gambar latar:
// tebing senja (scene-cliff.jpg) dan ruang lampu (scene-lamproom.jpg).

// Satu hotspot: id, label yang tampil, kotak klik, titik tanah tempat
// Kirana berhenti (groundX), dan apakah ia masih "tersedia" di state ini.
export const SCENES = {
  cliff: {
    id: 'cliff',
    name: 'Tebing Senja',
    bg: 'assets/scene-cliff.jpg',
    groundY: 648,
    hotspots: [
      { id: 'papan', label: 'Papan Pengumuman', rect: { x: 150, y: 365, w: 185, h: 165 }, groundX: 260 },
      { id: 'sarang', label: 'Sarang Camar', rect: { x: 370, y: 440, w: 140, h: 100 }, groundX: 440 },
      { id: 'kaleng', label: 'Kaleng Minyak', rect: { x: 430, y: 555, w: 95, h: 70 }, groundX: 480 },
      { id: 'tangga', label: 'Tangga Batu', rect: { x: 620, y: 470, w: 180, h: 110 }, groundX: 710 },
      { id: 'mantel', label: 'Mantel Penjaga', rect: { x: 655, y: 370, w: 90, h: 120 }, groundX: 700 },
      { id: 'keset', label: 'Keset Pintu', rect: { x: 795, y: 470, w: 130, h: 45 }, groundX: 860 },
      { id: 'pintu', label: 'Pintu Mercusuar', rect: { x: 820, y: 380, w: 85, h: 95 }, groundX: 860 },
      { id: 'tali', label: 'Gulungan Tali', rect: { x: 940, y: 500, w: 130, h: 130 }, groundX: 1005 },
      { id: 'camar', label: 'Camar', rect: { x: 985, y: 95, w: 110, h: 105 }, groundX: 1000 },
    ],
  },
  lamproom: {
    id: 'lamproom',
    name: 'Ruang Lampu',
    bg: 'assets/scene-lamproom.jpg',
    groundY: 668,
    hotspots: [
      { id: 'tangga-bawah', label: 'Tangga Turun', rect: { x: 16, y: 14, w: 170, h: 44 }, groundX: 200, ui: true },
      { id: 'engkol', label: 'Engkol Lensa', rect: { x: 0, y: 450, w: 280, h: 180 }, groundX: 180 },
      { id: 'lentera', label: 'Lentera Besar', rect: { x: 480, y: 40, w: 320, h: 580 }, groundX: 640 },
      { id: 'jendela', label: 'Jendela Badai', rect: { x: 850, y: 140, w: 280, h: 350 }, groundX: 990 },
      { id: 'jurnal', label: 'Jurnal Pak Darma', rect: { x: 980, y: 540, w: 250, h: 90 }, groundX: 1080 },
    ],
  },
};

/** Hotspot yang masih bisa diklik di state sekarang (yang sudah habis diambil hilang). */
export function visibleHotspots(state) {
  const scene = SCENES[state.scene];
  const f = state.flags;
  return scene.hotspots.filter((h) => {
    if (h.id === 'kaleng' && f.oilcanTaken) return false;
    if (h.id === 'tali' && f.ropeTaken) return false;
    if (h.id === 'keset' && f.keyTaken) return false;
    if (h.id === 'mantel' && f.flintTaken) return false;
    if (h.id === 'sarang' && f.crankTaken) return false;
    return true;
  });
}

export function hotspotById(state, id) {
  return SCENES[state.scene].hotspots.find((h) => h.id === id) || null;
}

export function hotspotAt(state, x, y) {
  const list = visibleHotspots(state);
  for (let i = list.length - 1; i >= 0; i--) {
    const r = list[i].rect;
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return list[i];
  }
  return null;
}
