// Lentera Terakhir — semua gambar ke canvas: scene, Kirana, hotspot
// (glow + label), kotak dialog typewriter, strip tas, judul, dan layar menang.
import {
  COLORS, DIALOG, HOWTO_CLOSE, HOWTO_PANEL, HUD, INVENTORY, ITEMS,
  MUTE_BUTTON, TITLE_BUTTONS, TUNING, VIEW_H, VIEW_W, WIN_BUTTON,
} from './config.js';
import { SCENES, visibleHotspots } from './scenes.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxW) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export function fmtTime(sec) {
  const s = Math.max(0, Math.floor(sec));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

function drawImageCover(ctx, img, x, y, w, h) {
  if (!img || !img.naturalWidth) return false;
  const s = Math.max(w / img.naturalWidth, h / img.naturalHeight);
  const dw = img.naturalWidth * s;
  const dh = img.naturalHeight * s;
  ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
  return true;
}

function drawGlow(ctx, cx, cy, r, time, strong) {
  const pulse = 0.5 + 0.5 * Math.sin(time * TUNING.glowPulseHz * Math.PI * 2);
  const alpha = (strong ? 0.34 : 0.12) + pulse * (strong ? 0.18 : 0.08);
  const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, r);
  g.addColorStop(0, `rgba(245, 197, 66, ${alpha})`);
  g.addColorStop(1, 'rgba(245, 197, 66, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
}

function drawLabel(ctx, text, cx, topY) {
  ctx.font = '600 17px system-ui, sans-serif';
  const w = ctx.measureText(text).width + 22;
  const x = Math.max(6, Math.min(VIEW_W - w - 6, cx - w / 2));
  const y = Math.max(6, topY - 30);
  ctx.fillStyle = COLORS.labelBg;
  rr(ctx, x, y, w, 26, 13);
  ctx.fill();
  ctx.strokeStyle = 'rgba(245,197,66,0.65)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = COLORS.labelText;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + w / 2, y + 14);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}

function drawKirana(ctx, state, images, time) {
  const img = images.kirana;
  const k = state.kirana;
  const h = TUNING.kiranaHeight;
  const w = img && img.naturalWidth ? (h * img.naturalWidth) / img.naturalHeight : 120;
  const bob = k.walking
    ? -Math.abs(Math.sin(time * 9)) * TUNING.walkBobAmp
    : -Math.abs(Math.sin(time * TUNING.bobHz * Math.PI * 2)) * TUNING.bobAmp;
  const groundY = SCENES[state.scene].groundY;
  const x = k.x - w / 2;
  const y = groundY - h + bob;
  // Bayangan lembut di bawah kaki.
  ctx.fillStyle = 'rgba(10, 14, 24, 0.35)';
  ctx.beginPath();
  ctx.ellipse(k.x, groundY + 4, w * 0.36, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  if (img && img.naturalWidth) {
    ctx.save();
    if (k.face < 0) {
      ctx.translate(k.x * 2, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(img, x, y, w, h);
    ctx.restore();
  } else {
    // Fallback kalau sprite belum termuat: siluet sederhana.
    ctx.fillStyle = '#e8a33d';
    rr(ctx, x + w * 0.3, y + h * 0.1, w * 0.4, h * 0.9, 12);
    ctx.fill();
  }
}

function drawHotspots(ctx, state, time) {
  for (const h of visibleHotspots(state)) {
    const r = h.rect;
    const cx = r.x + r.w / 2;
    const cy = r.y + r.h / 2;
    const active = state.hover === h.id || state.focus === h.id;
    if (h.ui) {
      // Hotspot bergaya tombol (Tangga Turun): selalu tampil sebagai chip.
      ctx.fillStyle = active ? '#f5c542' : 'rgba(16, 22, 35, 0.88)';
      rr(ctx, r.x, r.y, r.w, r.h, 12);
      ctx.fill();
      ctx.strokeStyle = COLORS.gold;
      ctx.lineWidth = active ? 3 : 1.5;
      ctx.stroke();
      ctx.fillStyle = active ? COLORS.ink : COLORS.labelText;
      ctx.font = '700 19px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('↓ Tangga Turun', cx, cy + 1);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      continue;
    }
    const radius = Math.max(r.w, r.h) * 0.75;
    drawGlow(ctx, cx, cy, radius, time, active);
    if (active) drawLabel(ctx, h.label, cx, r.y);
    if (active) {
      ctx.strokeStyle = 'rgba(245, 197, 66, 0.9)';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([8, 6]);
      rr(ctx, r.x, r.y, r.w, r.h, 10);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
}

/** Label semua hotspot (dipakai sesudah dialog, supaya tidak ada label yang ketutup).
 * Label yang jatuhnya di dalam kotak dialog digeser ke atas kotak dialog. */
function drawHotspotLabels(ctx, state) {
  for (const h of visibleHotspots(state)) {
    if (h.ui) continue;
    const cx = h.rect.x + h.rect.w / 2;
    let topY = h.rect.y;
    const pillY = topY - 30;
    if (pillY >= DIALOG.y - 4 && pillY <= DIALOG.y + DIALOG.h) topY = DIALOG.y;
    drawLabel(ctx, h.label, cx, topY);
  }
}

function drawDialog(ctx, state) {
  const d = state.dialog;
  if (!d) return;
  const { x, y, w, h, pad } = DIALOG;
  ctx.fillStyle = COLORS.panel;
  rr(ctx, x, y, w, h, 16);
  ctx.fill();
  ctx.strokeStyle = COLORS.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  // Nama pembicara.
  ctx.fillStyle = COLORS.gold;
  ctx.font = '700 19px system-ui, sans-serif';
  ctx.fillText(d.speaker, x + pad, y + 30);
  // Teks typewriter.
  ctx.fillStyle = COLORS.dialogText;
  ctx.font = `${DIALOG.fontPx}px system-ui, sans-serif`;
  const shown = d.text.slice(0, Math.floor(d.shown));
  const lines = wrapText(ctx, shown, w - pad * 2);
  lines.slice(0, 3).forEach((line, i) => {
    ctx.fillText(line, x + pad, y + 30 + DIALOG.nameH + i * DIALOG.lineH);
  });
  // Petunjuk lanjut, hanya kalau teks sudah lengkap.
  if (d.shown >= d.text.length) {
    ctx.fillStyle = 'rgba(253, 246, 227, 0.65)';
    ctx.font = '15px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('klik untuk lanjut ▸', x + w - pad, y + h - 12);
    ctx.textAlign = 'left';
  }
}

function drawInventory(ctx, state, images) {
  const inv = INVENTORY;
  ctx.fillStyle = 'rgba(10, 14, 24, 0.92)';
  ctx.fillRect(inv.x, inv.y, inv.w, inv.h);
  ctx.fillStyle = COLORS.goldDim;
  ctx.fillRect(inv.x, inv.y, inv.w, 2);
  ctx.fillStyle = COLORS.hudText;
  ctx.font = '700 15px system-ui, sans-serif';
  ctx.fillText('TAS', 24, inv.y + 26);
  state.inventory.forEach((id, i) => {
    const sx = 210 + i * (inv.slot + inv.slotGap);
    const sy = inv.y + 10;
    const selected = state.selected === id;
    const hovered = state.hoverSlot === i;
    const img = images.items[id];
    ctx.fillStyle = selected ? '#3a2f10' : COLORS.slotBg;
    rr(ctx, sx, sy, inv.slot, inv.slot, 10);
    ctx.fill();
    ctx.strokeStyle = selected ? COLORS.slotSelected : hovered ? '#aab8d0' : COLORS.slotEdge;
    ctx.lineWidth = selected ? 3.5 : 1.5;
    ctx.stroke();
    if (img && img.naturalWidth) {
      const padIn = 5;
      ctx.save();
      rr(ctx, sx + padIn, sy + padIn, inv.slot - padIn * 2, inv.slot - padIn * 2, 7);
      ctx.clip();
      drawImageCover(ctx, img, sx + padIn, sy + padIn, inv.slot - padIn * 2, inv.slot - padIn * 2);
      ctx.restore();
    }
    ctx.fillStyle = selected ? COLORS.gold : COLORS.labelText;
    ctx.font = '600 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(ITEMS[id].label, sx + inv.slot / 2, sy + inv.slot + 1);
    ctx.textAlign = 'left';
  });
  // Slot kosong: bingkai redup supaya strip selalu terbaca sebagai tas.
  for (let i = state.inventory.length; i < 5; i++) {
    const sx = 210 + i * (inv.slot + inv.slotGap);
    ctx.strokeStyle = 'rgba(90, 107, 138, 0.4)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    rr(ctx, sx, inv.y + 10, inv.slot, inv.slot, 10);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

function drawHud(ctx, state) {
  ctx.fillStyle = 'rgba(16, 22, 35, 0.72)';
  rr(ctx, HUD.x - 200, 10, 200, 36, 10);
  ctx.fill();
  ctx.fillStyle = COLORS.hudText;
  ctx.font = '700 17px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillText(`Langkah ${state.moves}  ·  ${fmtTime(state.elapsed)}`, HUD.x - 8, HUD.y + 8);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  // Tombol suara.
  const m = MUTE_BUTTON;
  ctx.fillStyle = 'rgba(16, 22, 35, 0.85)';
  rr(ctx, m.x, m.y, m.w, m.h, 10);
  ctx.fill();
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = state.muted ? '#8a94a8' : COLORS.gold;
  ctx.font = '700 20px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(state.muted ? '✕' : '♪', m.x + m.w / 2, m.y + m.h / 2 + 1);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}

function drawButton(ctx, b, hovered) {
  ctx.fillStyle = hovered ? '#f7b95c' : COLORS.buttonBg;
  rr(ctx, b.x, b.y, b.w, b.h, 14);
  ctx.fill();
  ctx.strokeStyle = COLORS.buttonEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = COLORS.buttonText;
  ctx.font = '800 24px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 + 1);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}

function drawTitle(ctx, state, images, time) {
  drawImageCover(ctx, images.hero, 0, 0, VIEW_W, VIEW_H);
  const grad = ctx.createLinearGradient(0, 300, 0, VIEW_H);
  grad.addColorStop(0, 'rgba(13, 21, 38, 0)');
  grad.addColorStop(1, 'rgba(13, 21, 38, 0.82)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 300, VIEW_W, VIEW_H - 300);
  ctx.textAlign = 'center';
  ctx.font = '900 84px system-ui, sans-serif';
  ctx.fillStyle = COLORS.titleShadow;
  ctx.fillText('LENTERA TERAKHIR', VIEW_W / 2 + 3, 153);
  ctx.fillStyle = COLORS.titleText;
  ctx.fillText('LENTERA TERAKHIR', VIEW_W / 2, 150);
  ctx.font = '600 24px system-ui, sans-serif';
  ctx.fillStyle = '#fdf6e3';
  ctx.fillText('Kirana harus menyalakan kembali Lentera Besar sebelum badai tiba.', VIEW_W / 2, 205);
  ctx.font = '500 18px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(253, 246, 227, 0.8)';
  ctx.fillText('Petualangan point-and-click · Bahasa Indonesia · Bibi Studio', VIEW_W / 2, 240);
  ctx.textAlign = 'left';
  drawButton(ctx, TITLE_BUTTONS.start, state.hoverButton === 'start');
  drawButton(ctx, TITLE_BUTTONS.howto, state.hoverButton === 'howto');
  // Kilau lentera berdenyut di atas judul.
  drawGlow(ctx, VIEW_W / 2, 120, 130 + 20 * Math.sin(time * 1.4), time, false);
}

function drawHowto(ctx, state) {
  drawTitle(ctx, state, { hero: null }, 0);
  ctx.fillStyle = 'rgba(8, 12, 22, 0.72)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const p = HOWTO_PANEL;
  ctx.fillStyle = COLORS.panel;
  rr(ctx, p.x, p.y, p.w, p.h, 18);
  ctx.fill();
  ctx.strokeStyle = COLORS.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = COLORS.gold;
  ctx.font = '800 28px system-ui, sans-serif';
  ctx.fillText('Cara Bermain', p.x + 32, p.y + 48);
  const lines = [
    'Klik benda di layar untuk memeriksa atau mengambilnya.',
    'Klik benda di tas, lalu klik benda di layar untuk memakainya.',
    'Kirana berjalan sendiri ke benda yang kamu klik.',
    '',
    'Urutan menyalakan lentera: minyak → engkol lensa → api.',
    '',
    'Mouse / sentuh: klik hotspot dan slot tas.',
    'Tab / panah: pindah antar benda · Enter: pakai benda.',
    '1–5: pilih isi tas · I: rapikan tas · Esc: tutup · M: suara.',
    '',
    'Tidak ada layar kalah — percobaan yang salah menjawab',
    'dengan petunjuk.',
  ];
  ctx.fillStyle = COLORS.dialogText;
  ctx.font = '20px system-ui, sans-serif';
  lines.forEach((line, i) => ctx.fillText(line, p.x + 32, p.y + 92 + i * 30));
  const c = HOWTO_CLOSE;
  ctx.fillStyle = state.hoverButton === 'howto-close' ? '#f5c542' : '#2a3648';
  rr(ctx, c.x, c.y, c.w, c.h, 10);
  ctx.fill();
  ctx.fillStyle = state.hoverButton === 'howto-close' ? COLORS.ink : '#fdf6e3';
  ctx.font = '800 22px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('✕', c.x + c.w / 2, c.y + c.h / 2 + 1);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}

function drawWin(ctx, state, images) {
  drawImageCover(ctx, images.night, 0, 0, VIEW_W, VIEW_H);
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  grad.addColorStop(0, 'rgba(13, 21, 38, 0.25)');
  grad.addColorStop(1, 'rgba(13, 21, 38, 0.78)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.font = '900 64px system-ui, sans-serif';
  ctx.fillStyle = COLORS.titleShadow;
  ctx.fillText('LENTERA MENYALA!', VIEW_W / 2 + 3, 163);
  ctx.fillStyle = COLORS.titleText;
  ctx.fillText('LENTERA MENYALA!', VIEW_W / 2, 160);
  ctx.font = '600 24px system-ui, sans-serif';
  ctx.fillStyle = '#fdf6e3';
  ctx.fillText('Cahaya Lentera Besar kembali menyapu laut — Pulau Cahaya selamat dari badai.', VIEW_W / 2, 215);
  ctx.font = '700 30px system-ui, sans-serif';
  ctx.fillStyle = COLORS.gold;
  ctx.fillText(`Langkah: ${state.winMoves}    ·    Waktu: ${fmtTime(state.winTime)}`, VIEW_W / 2, 300);
  ctx.font = '500 19px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(253, 246, 227, 0.85)';
  ctx.fillText('Terima kasih sudah menemani Kirana. — Bibi Studio', VIEW_W / 2, 350);
  ctx.textAlign = 'left';
  drawButton(ctx, WIN_BUTTON, state.hoverButton === 'win-again');
  drawHud(ctx, state);
}

/** Gambar satu frame penuh sesuai state.screen. */
export function draw(ctx, state, images, time) {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#0d1526';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  if (state.screen === 'title') {
    drawTitle(ctx, state, images, time);
    return;
  }
  if (state.screen === 'howto') {
    drawHowto(ctx, state);
    return;
  }
  if (state.screen === 'win') {
    drawWin(ctx, state, images);
    return;
  }
  // Layar play.
  const scene = SCENES[state.scene];
  drawImageCover(ctx, images[state.scene], 0, 0, VIEW_W, VIEW_H);
  // Nama scene di kiri atas (di Ruang Lampu digeser ke kanan chip Tangga Turun).
  const pillX = state.scene === 'lamproom' ? 200 : 14;
  ctx.fillStyle = 'rgba(16, 22, 35, 0.72)';
  rr(ctx, pillX, 10, 210, 36, 10);
  ctx.fill();
  ctx.fillStyle = COLORS.hudText;
  ctx.font = '700 17px system-ui, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText(state.scene === 'cliff' ? 'Tebing Senja' : 'Ruang Lampu', pillX + 14, 29);
  ctx.textBaseline = 'alphabetic';
  drawHotspots(ctx, state, time);
  drawKirana(ctx, state, images, time);
  drawDialog(ctx, state);
  if (state.labelsAlways) drawHotspotLabels(ctx, state);
  drawInventory(ctx, state, images);
  drawHud(ctx, state);
}
