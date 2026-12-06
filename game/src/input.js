// Lentera Terakhir — input: pointer (mouse + sentuh) dan keyboard.
// Mengubah posisi klien menjadi koordinat logis 1280x720 (letterbox),
// lalu menyerahkan klik/hover/tombol ke main.js lewat callback.
import { HOWTO_CLOSE, INVENTORY, MUTE_BUTTON, TITLE_BUTTONS, VIEW_H, VIEW_W, WIN_BUTTON } from './config.js';
import { hotspotAt, visibleHotspots } from './scenes.js';

function inRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

function slotRect(i) {
  return { x: 210 + i * (INVENTORY.slot + INVENTORY.slotGap), y: INVENTORY.y + 10, w: INVENTORY.slot, h: INVENTORY.slot };
}

/** Semua zona klik layar judul / menang / cara-bermain. */
export function buttonAt(state, x, y) {
  if (state.screen === 'title') {
    if (inRect(x, y, TITLE_BUTTONS.start)) return 'start';
    if (inRect(x, y, TITLE_BUTTONS.howto)) return 'howto';
  }
  if (state.screen === 'howto') {
    if (inRect(x, y, HOWTO_CLOSE)) return 'howto-close';
  }
  if (state.screen === 'win') {
    if (inRect(x, y, WIN_BUTTON)) return 'win-again';
  }
  return null;
}

/** Zona klik di layar play: tombol suara, slot tas, lalu hotspot. */
export function playHit(state, x, y) {
  if (inRect(x, y, MUTE_BUTTON)) return { kind: 'mute' };
  if (y >= INVENTORY.y) {
    for (let i = 0; i < state.inventory.length; i++) {
      if (inRect(x, y, slotRect(i))) return { kind: 'slot', index: i };
    }
    return { kind: 'inventory-empty' };
  }
  const h = hotspotAt(state, x, y);
  if (h) return { kind: 'hotspot', hotspot: h };
  return { kind: 'none' };
}

/** Urutan fokus keyboard: hotspot terlihat + slot tas. */
export function focusables(state) {
  if (state.screen !== 'play') return [];
  const list = visibleHotspots(state).map((h) => ({ kind: 'hotspot', id: h.id }));
  state.inventory.forEach((id, i) => list.push({ kind: 'slot', index: i, id }));
  return list;
}

export function attachInput(canvas, hooks) {
  function toLogical(e) {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / VIEW_W, rect.height / VIEW_H);
    const ox = (rect.width - VIEW_W * scale) / 2;
    const oy = (rect.height - VIEW_H * scale) / 2;
    return {
      x: (e.clientX - rect.left - ox) / scale,
      y: (e.clientY - rect.top - oy) / scale,
    };
  }

  canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    hooks.onPointerDown(toLogical(e));
  });
  canvas.addEventListener('pointermove', (e) => {
    hooks.onPointerMove(toLogical(e));
  });
  canvas.addEventListener('pointerleave', () => hooks.onPointerMove(null));

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') e.preventDefault();
    hooks.onKey(e.key);
  });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
}
