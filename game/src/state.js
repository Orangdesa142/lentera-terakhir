// Lentera Terakhir — state permainan, RNG deterministik, antrean dialog,
// inventaris, dan seluruh aturan rantai puzzle (9 langkah menuju menang).
import { ITEMS, ITEM_ORDER, TUNING } from './config.js';

/** mulberry32: RNG kecil yang deterministik dari satu seed. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** State awal permainan. `seed` hanya menggerakkan animasi ambient. */
export function createState(seed = 1) {
  return {
    seed,
    rng: mulberry32(seed),
    screen: 'title', // title | howto | play | win
    scene: 'cliff', // cliff | lamproom
    inventory: [],
    selected: null, // id item yang sedang dipilih, atau null
    flags: {
      doorOpen: false,
      lanternOil: false,
      crankInstalled: false,
      lensUp: false,
      oilcanTaken: false,
      ropeTaken: false,
      keyTaken: false,
      flintTaken: false,
      crankTaken: false,
      papanRead: false,
      camarMet: false,
      jurnalRead: false,
    },
    moves: 0,
    elapsed: 0, // detik sejak layar play pertama kali
    startedAt: 0,
    winMoves: 0,
    winTime: 0,
    kirana: { x: 520, y: TUNING.groundCliff, targetX: 520, walking: false, face: 1 },
    dialog: null, // { speaker, text, shown } atau null
    dialogQueue: [],
    hover: null, // id hotspot yang sedang di-hover
    focus: null, // id hotspot yang sedang difokus keyboard
    labelsAlways: false, // true saat ?shot= — semua label hotspot terlihat
    muted: false,
    ambient: { gullAt: 4, wavePhase: 0 },
    focusables: [],
  };
}

/** Satu baris dialog masuk antrean; kalau tidak ada dialog aktif, langsung tampil. */
export function queueDialog(state, speaker, text) {
  state.dialogQueue.push({ speaker, text });
  if (!state.dialog) showNextDialog(state);
}

export function queueDialogs(state, lines) {
  for (const [speaker, text] of lines) queueDialog(state, speaker, text);
}

function showNextDialog(state) {
  const next = state.dialogQueue.shift();
  state.dialog = next ? { speaker: next.speaker, text: next.text, shown: 0 } : null;
}

/**
 * Klik saat dialog tampil: kalau teks masih mengetik, selesaikan seketika;
 * kalau sudah lengkap, tutup dan tampilkan antrean berikutnya.
 * Mengembalikan 'completed' | 'closed' | 'none'.
 */
export function advanceDialog(state) {
  if (!state.dialog) return 'none';
  if (state.dialog.shown < state.dialog.text.length) {
    state.dialog.shown = state.dialog.text.length;
    return 'completed';
  }
  showNextDialog(state);
  return 'closed';
}

/** Kemajuan typewriter per frame (dt detik). */
export function tickDialog(state, dt) {
  if (!state.dialog) return;
  const target = state.dialog.text.length;
  if (state.dialog.shown < target) {
    state.dialog.shown = Math.min(target, state.dialog.shown + dt * 46);
  }
}

// ---- inventaris ----

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function addItem(state, id) {
  if (!hasItem(state, id)) state.inventory.push(id);
}

export function removeItem(state, id) {
  const i = state.inventory.indexOf(id);
  if (i !== -1) state.inventory.splice(i, 1);
  if (state.selected === id) state.selected = null;
}

/** Rapikan tas ke urutan kanonik (tombol I). */
export function tidyInventory(state) {
  state.inventory.sort((a, b) => ITEM_ORDER.indexOf(a) - ITEM_ORDER.indexOf(b));
}

export function itemLabel(id) {
  return ITEMS[id] ? ITEMS[id].label : id;
}

// ---- aturan puzzle ----
// doHotspot dipanggil SETELAH Kirana sampai di hotspot. Ia mengubah state,
// mengantre dialog, dan mengembalikan nama suara yang harus dimainkan
// ('pickup' | 'use' | 'error' | 'talk' | 'win' | 'step' | null).

export function doHotspot(state, id) {
  const f = state.flags;
  const sel = state.selected;
  state.moves += 1;

  const wrongItem = () => {
    if (sel) {
      queueDialog(state, 'Kirana', `${itemLabel(sel)} tidak cocok untuk itu.`);
      return 'error';
    }
    return null;
  };

  switch (id) {
    case 'kaleng': {
      if (f.oilcanTaken) return null;
      f.oilcanTaken = true;
      addItem(state, 'oilcan');
      queueDialog(state, 'Kirana', 'Kaleng minyak — masih setengah penuh. Cukup untuk Lentera Besar.');
      return 'pickup';
    }
    case 'tali': {
      if (f.ropeTaken) return null;
      f.ropeTaken = true;
      addItem(state, 'rope');
      queueDialog(state, 'Kirana', 'Gulungan tali tambang. Kuat — bisa untuk meraih tempat tinggi.');
      return 'pickup';
    }
    case 'papan': {
      f.papanRead = true;
      queueDialog(state, 'Papan Pengumuman', '“LENTERA PADAM — BADAI MALAM INI. KUNCI CADANGAN DI BAWAH KESET PINTU. — DARMA”');
      return 'talk';
    }
    case 'keset': {
      if (f.keyTaken) {
        queueDialog(state, 'Kirana', 'Hanya keset tua. Kuncinya sudah kuambil.');
        return 'talk';
      }
      f.keyTaken = true;
      addItem(state, 'key');
      queueDialog(state, 'Kirana', 'Di bawah keset — kunci cadangan! Pak Darma memang selalu menyembunyikannya di sini.');
      return 'pickup';
    }
    case 'mantel': {
      if (f.flintTaken) {
        queueDialog(state, 'Kirana', 'Mantel Penjaga. Sakunya sudah kosong.');
        return 'talk';
      }
      f.flintTaken = true;
      addItem(state, 'flint');
      queueDialog(state, 'Kirana', 'Korek batu di saku mantel. Sekali percik, apinya menyala.');
      return 'pickup';
    }
    case 'camar': {
      f.camarMet = true;
      queueDialogs(state, [
        ['Camar', '“Kaa! Kaa!”'],
        ['Kirana', 'Sarangnya di tebing sana… ada yang berkilau di dalamnya. Sayang, terlalu tinggi untuk diraih.'],
      ]);
      return 'talk';
    }
    case 'sarang': {
      if (f.crankTaken) {
        queueDialog(state, 'Kirana', 'Sarangnya kosong sekarang. Camar itu menatapku dengan bangga.');
        return 'talk';
      }
      if (sel === 'rope') {
        removeItem(state, 'rope');
        f.crankTaken = true;
        addItem(state, 'crank');
        queueDialogs(state, [
          ['Kirana', 'Tali terikat kuat… dapat! Engkol lensa dari dalam sarang.'],
          ['Camar', '“Kaa!”'],
        ]);
        return 'pickup';
      }
      if (sel) return wrongItem();
      queueDialog(state, 'Kirana', 'Ada engkol di dalam sarang, tapi terlalu tinggi. Kalau saja ada tali…');
      return 'talk';
    }
    case 'pintu': {
      if (f.doorOpen) {
        enterLamproom(state);
        return 'step';
      }
      if (sel === 'key') {
        removeItem(state, 'key');
        f.doorOpen = true;
        queueDialog(state, 'Kirana', 'Klik! Pintu mercusuar terbuka. Ruang Lampu menungguku di atas.');
        return 'use';
      }
      if (sel) return wrongItem();
      queueDialog(state, 'Kirana', 'Terkunci. Kunci cadangan pasti ada di sekitar sini — Pak Darma selalu menyimpannya dekat pintu.');
      return 'error';
    }
    case 'tangga': {
      if (f.doorOpen) {
        enterLamproom(state);
        return 'step';
      }
      queueDialog(state, 'Kirana', 'Tangga batu menuju pintu mercusuar. Pintunya masih terkunci rapat.');
      return 'error';
    }
    case 'lentera': {
      if (sel === 'oilcan' && !f.lanternOil) {
        removeItem(state, 'oilcan');
        f.lanternOil = true;
        queueDialog(state, 'Kirana', 'Minyak dituang ke tangki lentera. Sekarang tinggal lensa dan api.');
        return 'use';
      }
      if (sel === 'flint') {
        if (!f.lanternOil) {
          queueDialog(state, 'Kirana', 'Tangkinya kosong. Isi dulu dengan minyak sebelum menyalakan api.');
          return 'error';
        }
        if (!f.lensUp) {
          queueDialog(state, 'Kirana', 'Cahaya terhalang — lensa masih tertutup! Naikkan dulu lensanya dengan engkol.');
          return 'error';
        }
        winGame(state);
        return 'win';
      }
      if (sel) return wrongItem();
      if (!f.lanternOil) queueDialog(state, 'Kirana', 'Lentera Besar. Tangkinya kosong dan sumbunya kering.');
      else if (!f.lensUp) queueDialog(state, 'Kirana', 'Lentera sudah terisi minyak. Tapi lensanya masih tertutup — cahayanya takkan keluar.');
      else queueDialog(state, 'Kirana', 'Minyak terisi, lensa terangkat. Tinggal percikan api dari korek batu.');
      return 'talk';
    }
    case 'engkol': {
      if (sel === 'crank' && !f.crankInstalled) {
        removeItem(state, 'crank');
        f.crankInstalled = true;
        queueDialog(state, 'Kirana', 'Engkol terpasang pada poros lensa. Sekarang putar!');
        return 'use';
      }
      if (f.crankInstalled && !f.lensUp) {
        f.lensUp = true;
        queueDialog(state, 'Kirana', 'Krek… krek… Lensa naik! Cahaya kini bebas keluar menembus kaca.');
        return 'use';
      }
      if (f.lensUp) {
        queueDialog(state, 'Kirana', 'Lensa sudah naik sepenuhnya.');
        return 'talk';
      }
      if (sel) return wrongItem();
      queueDialog(state, 'Kirana', 'Poros engkol tanpa gagang. Butuh engkol lensa untuk memutarnya.');
      return 'talk';
    }
    case 'jurnal': {
      f.jurnalRead = true;
      queueDialogs(state, [
        ['Jurnal Pak Darma', '“Urutan menyalakan lentera: minyak dulu, lalu naikkan lensa dengan engkol, baru api. Jangan dibalik.”'],
        ['Kirana', 'Minyak → engkol → api. Baik, Pak Darma. Aku hafal.'],
      ]);
      return 'talk';
    }
    case 'jendela': {
      queueDialog(state, 'Kirana', 'Badai menggulung di cakrawala. Malam ini ia tiba — lentera harus menyala sebelum gelap.');
      return 'talk';
    }
    case 'tangga-bawah': {
      state.scene = 'cliff';
      state.kirana.x = 700;
      state.kirana.y = TUNING.groundCliff;
      state.kirana.targetX = 700;
      state.kirana.walking = false;
      state.hover = null;
      state.focus = null;
      queueDialog(state, 'Kirana', 'Kembali ke tebing. Udara senja terasa hangat di wajah.');
      return 'step';
    }
    default:
      return null;
  }
}

function enterLamproom(state) {
  state.scene = 'lamproom';
  state.kirana.x = 640;
  state.kirana.y = TUNING.groundLamp;
  state.kirana.targetX = 640;
  state.kirana.walking = false;
  state.hover = null;
  state.focus = null;
  queueDialog(state, 'Kirana', 'Ruang Lampu. Lentera Besar menjulang di tengah — dingin dan gelap.');
}

function winGame(state) {
  state.winMoves = state.moves;
  state.winTime = state.elapsed;
  state.screen = 'win';
  state.dialog = null;
  state.dialogQueue = [];
  state.selected = null;
}

/** Mulai ulang dari judul (tombol Main Lagi). */
export function resetGame(state) {
  const fresh = createState(state.seed + 1);
  fresh.muted = state.muted;
  return fresh;
}
