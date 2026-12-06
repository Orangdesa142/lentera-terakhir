// Lentera Terakhir — boot, loop utama, mesin layar, dan Kirana yang berjalan.
// Semua modul lain diimpor di sini; file ini yang di-load index.html.
import { ITEMS, TUNING, VIEW_H, VIEW_W } from './config.js';
import { createAudio } from './audio.js';
import { advanceDialog, createState, doHotspot, resetGame, tickDialog, tidyInventory } from './state.js';
import { applyShot, parseShot } from './shots.js';
import { attachInput, buttonAt, focusables, playHit } from './input.js';
import { draw } from './render.js';
import { SCENES } from './scenes.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const audio = createAudio();

const { shot, seed } = parseShot(window.location.search);
let state = createState(seed);
let staged = false;
if (shot) {
  staged = applyShot(state, shot);
  if (staged) state.frozen = true;
}

// ---- muat gambar ----
function loadImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

const images = { items: {} };
const loadAll = Promise.all([
  loadImage('assets/scene-cliff.jpg').then((i) => { images.cliff = i; }),
  loadImage('assets/scene-lamproom.jpg').then((i) => { images.lamproom = i; }),
  loadImage('assets/scene-night.jpg').then((i) => { images.night = i; }),
  loadImage('assets/title-hero.jpg').then((i) => { images.hero = i; }),
  loadImage('assets/kirana.png').then((i) => { images.kirana = i; }),
  ...Object.values(ITEMS).map((item) =>
    loadImage(item.icon).then((i) => { images.items[item.id] = i; })),
]);

// ---- suara per aksi ----
function playSound(name) {
  if (!name) return;
  if (name === 'win') { audio.fanfare(); return; }
  if (name === 'talk' && state.scene === 'cliff' && state.flags.camarMet) audio.gull();
  const fn = audio[name];
  if (typeof fn === 'function') fn.call(audio);
}

function announce(text) {
  if (statusEl) statusEl.textContent = text;
}

// ---- klik ----

function startPlay() {
  state.screen = 'play';
  state.startedAt = performance.now();
  audio.unlock();
  audio.startWind();
  announce('Tebing Senja. Kirana berdiri di depan mercusuar.');
}

function activateHotspot(h) {
  const k = state.kirana;
  k.targetX = h.groundX;
  k.face = h.groundX >= k.x ? 1 : -1;
  const dist = Math.abs(h.groundX - k.x);
  state.pendingHotspot = h.id;
  if (dist < 4) {
    // Sudah di tempat: aksi langsung jalan.
    finishWalk();
  } else {
    k.walking = true;
  }
}

function finishWalk() {
  const k = state.kirana;
  k.walking = false;
  k.x = k.targetX;
  const id = state.pendingHotspot;
  state.pendingHotspot = null;
  if (!id) return;
  const sound = doHotspot(state, id);
  playSound(sound);
  if (state.screen === 'win') announce('Lentera menyala! Kirana berhasil.');
  else if (state.dialog) announce(`${state.dialog.speaker}: ${state.dialog.text}`);
}

function onPointerDown(p) {
  audio.unlock();
  audio.click();
  if (state.screen === 'title') {
    const b = buttonAt(state, p.x, p.y);
    if (b === 'start') startPlay();
    else if (b === 'howto') state.screen = 'howto';
    return;
  }
  if (state.screen === 'howto') {
    if (buttonAt(state, p.x, p.y) === 'howto-close') state.screen = 'title';
    return;
  }
  if (state.screen === 'win') {
    if (buttonAt(state, p.x, p.y) === 'win-again') {
      state = resetGame(state);
      announce('Lentera Terakhir. Tekan MULAI untuk bermain lagi.');
    }
    return;
  }
  // Layar play.
  if (state.dialog) {
    advanceDialog(state);
    return;
  }
  const hit = playHit(state, p.x, p.y);
  if (hit.kind === 'mute') {
    state.muted = !state.muted;
    audio.setMuted(state.muted);
    return;
  }
  if (hit.kind === 'slot') {
    const id = state.inventory[hit.index];
    state.selected = state.selected === id ? null : id;
    if (state.selected) audio.click();
    return;
  }
  if (hit.kind === 'hotspot') {
    activateHotspot(hit.hotspot);
    return;
  }
  // Klik ruang kosong: batalkan pilihan tas.
  state.selected = null;
}

function onPointerMove(p) {
  state.hover = null;
  state.hoverSlot = null;
  state.hoverButton = null;
  if (!p) return;
  if (state.screen === 'title' || state.screen === 'howto' || state.screen === 'win') {
    state.hoverButton = buttonAt(state, p.x, p.y);
    return;
  }
  if (state.screen !== 'play') return;
  const hit = playHit(state, p.x, p.y);
  if (hit.kind === 'hotspot') state.hover = hit.hotspot.id;
  else if (hit.kind === 'slot') state.hoverSlot = hit.index;
}

function cycleFocus(dir) {
  const list = focusables(state);
  if (!list.length) return;
  let idx = list.findIndex((f) => (f.kind === 'hotspot' ? state.focus === f.id : state.focusSlot === f.index));
  idx = (idx + dir + list.length) % list.length;
  const f = list[idx];
  if (f.kind === 'hotspot') {
    state.focus = f.id;
    state.focusSlot = null;
  } else {
    state.focus = null;
    state.focusSlot = f.index;
  }
}

function activateFocused() {
  const list = focusables(state);
  if (!list.length) return;
  let f = list.find((x) => (x.kind === 'hotspot' ? state.focus === x.id : state.focusSlot === x.index));
  if (!f) {
    cycleFocus(1);
    f = list.find((x) => (x.kind === 'hotspot' ? state.focus === x.id : state.focusSlot === x.index));
  }
  if (!f) return;
  if (f.kind === 'hotspot') {
    const h = SCENES[state.scene].hotspots.find((x) => x.id === f.id);
    if (h) activateHotspot(h);
  } else {
    const id = state.inventory[f.index];
    state.selected = state.selected === id ? null : id;
  }
}

function onKey(key) {
  audio.unlock();
  if (key === 'm' || key === 'M') {
    state.muted = !state.muted;
    audio.setMuted(state.muted);
    return;
  }
  if (key === 'Escape') {
    if (state.screen === 'howto') { state.screen = 'title'; return; }
    if (state.dialog) {
      state.dialog = null;
      state.dialogQueue = [];
    }
    return;
  }
  if (state.screen === 'title') {
    if (key === 'Enter' || key === ' ') startPlay();
    return;
  }
  if (state.screen === 'howto') {
    if (key === 'Enter' || key === ' ') state.screen = 'title';
    return;
  }
  if (state.screen === 'win') {
    if (key === 'Enter' || key === ' ') state = resetGame(state);
    return;
  }
  // Layar play.
  if (state.dialog) {
    if (key === 'Enter' || key === ' ') advanceDialog(state);
    return;
  }
  if (key === 'Tab' || key === 'ArrowRight' || key === 'ArrowDown') cycleFocus(1);
  else if (key === 'ArrowLeft' || key === 'ArrowUp') cycleFocus(-1);
  else if (key === 'Enter' || key === ' ') activateFocused();
  else if (key >= '1' && key <= '5') {
    const i = Number(key) - 1;
    if (state.inventory[i]) {
      const id = state.inventory[i];
      state.selected = state.selected === id ? null : id;
    }
  } else if (key === 'i' || key === 'I') {
    tidyInventory(state);
  }
}

attachInput(canvas, { onPointerDown, onPointerMove, onKey });

// ---- loop utama ----

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(canvas.clientWidth * dpr);
  canvas.height = Math.round(canvas.clientHeight * dpr);
}
window.addEventListener('resize', resize);
resize();

let lastT = performance.now();
let fpsEma = 60;
let frames = 0;
let animTime = staged ? seed * 1.7 + 2.5 : 0; // staged: jam animasi beku (deterministik)

function frame(now) {
  const dt = Math.min(0.05, Math.max(0, (now - lastT) / 1000));
  lastT = now;
  fpsEma = fpsEma * 0.95 + (dt > 0 ? 1 / dt : 60) * 0.05;
  frames += 1;

  if (!staged) animTime += dt;

  if (state.screen === 'play' && !state.frozen) {
    state.elapsed += dt;
    tickDialog(state, dt);
    // Kirana berjalan.
    const k = state.kirana;
    if (k.walking) {
      const step = TUNING.walkSpeed * dt;
      const dx = k.targetX - k.x;
      if (Math.abs(dx) <= step) {
        finishWalk();
      } else {
        k.x += Math.sign(dx) * step;
      }
    }
    // Camar bersuara sesekali di tebing (interval dari RNG seeded).
    if (state.scene === 'cliff') {
      state.ambient.gullAt -= dt;
      if (state.ambient.gullAt <= 0) {
        state.ambient.gullAt = 6 + state.rng() * 7;
        audio.gull();
      }
    }
  }

  // Gambar dengan letterbox ke koordinat logis.
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const cw = canvas.width / dpr;
  const ch = canvas.height / dpr;
  const scale = Math.min(cw / VIEW_W, ch / VIEW_H);
  const ox = (cw - VIEW_W * scale) / 2;
  const oy = (ch - VIEW_H * scale) / 2;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = '#0d1526';
  ctx.fillRect(0, 0, cw, ch);
  ctx.setTransform(dpr * scale, 0, 0, dpr * scale, dpr * ox, dpr * oy);
  draw(ctx, state, images, animTime);

  requestAnimationFrame(frame);
}

loadAll.then(() => {
  // Paparkan state untuk QA otomatis (Playwright) — bukan bagian gameplay.
  window.__lentera = {
    get state() { return state; },
    get fps() { return fpsEma; },
    get frames() { return frames; },
    version: '1.0.0',
  };
  requestAnimationFrame(frame);
});
