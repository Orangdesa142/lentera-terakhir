// Lentera Terakhir — state staged deterministik untuk ?shot=cover|interior|puzzle|win.
// Dipakai untuk screenshot bounty; me-render dari kode game yang sama,
// dengan seed dari &seed= supaya tiap seed stabil dan terulang.
import { TUNING } from './config.js';
import { addItem, queueDialog, queueDialogs } from './state.js';

export const SHOT_NAMES = ['cover', 'interior', 'puzzle', 'win'];

export function parseShot(search) {
  const params = new URLSearchParams(search);
  const shot = params.get('shot');
  const seedRaw = Number.parseInt(params.get('seed') || '1', 10);
  const seed = Number.isFinite(seedRaw) && seedRaw > 0 ? seedRaw : 1;
  return { shot: SHOT_NAMES.includes(shot) ? shot : null, seed };
}

/**
 * Terapkan state staged. Mengembalikan true kalau shot dikenal.
 * Dialog di-staging dalam keadaan sudah lengkap (shown penuh) supaya
 * teksnya utuh di screenshot.
 */
export function applyShot(state, shot) {
  state.labelsAlways = true;
  state.screen = 'play';
  state.kirana.y = TUNING.groundCliff;
  state.kirana.targetX = state.kirana.x;
  state.kirana.walking = false;

  if (shot === 'cover') {
    state.scene = 'cliff';
    state.kirana.x = 520;
    state.kirana.targetX = 520;
    addItem(state, 'oilcan');
    addItem(state, 'rope');
    state.flags.oilcanTaken = true;
    state.flags.ropeTaken = true;
    state.moves = 2;
    queueDialogs(state, [
      ['Camar', '“Kaa! Kaa!”'],
      ['Kirana', 'Sarangnya di tebing sana… ada yang berkilau di dalamnya.'],
    ]);
  } else if (shot === 'interior') {
    state.scene = 'lamproom';
    state.kirana.x = 600;
    state.kirana.targetX = 600;
    state.kirana.y = TUNING.groundLamp;
    state.flags.doorOpen = true;
    addItem(state, 'oilcan');
    addItem(state, 'rope');
    addItem(state, 'key');
    state.flags.oilcanTaken = true;
    state.flags.ropeTaken = true;
    state.flags.keyTaken = true;
    state.moves = 6;
    queueDialogs(state, [
      ['Jurnal Pak Darma', '“Urutan menyalakan lentera: minyak dulu, lalu naikkan lensa dengan engkol, baru api.”'],
      ['Kirana', 'Minyak → engkol → api. Baik, Pak Darma.'],
    ]);
  } else if (shot === 'puzzle') {
    state.scene = 'lamproom';
    state.kirana.x = 600;
    state.kirana.targetX = 600;
    state.kirana.y = TUNING.groundLamp;
    state.flags.doorOpen = true;
    state.flags.lanternOil = true;
    state.flags.crankInstalled = true;
    state.flags.lensUp = true;
    addItem(state, 'flint');
    state.flags.flintTaken = true;
    state.moves = 9;
    queueDialogs(state, [
      ['Kirana', 'Minyak terisi, lensa terangkat. Tinggal percikan api dari korek batu…'],
    ]);
  } else if (shot === 'win') {
    state.screen = 'win';
    state.scene = 'lamproom';
    state.winMoves = 11;
    state.winTime = 95;
    state.moves = 11;
    state.elapsed = 95;
    state.labelsAlways = false;
  } else {
    return false;
  }
  // Tampilkan dialog pertama sampai selesai supaya screenshot menangkap teks utuh.
  if (state.dialog) state.dialog.shown = state.dialog.text.length;
  return true;
}
