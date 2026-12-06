# lentera-terakhir

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Orangdesa142/lentera-terakhir/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Orangdesa142/lentera-terakhir/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

Lentera Terakhir — a complete original point and click adventure. Kirana, murid penjaga Mercusuar Cahaya di Pulau Cahaya, must relight the Great Lantern before the night storm arrives.

## Run it

```sh
node serve.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=1eqdtd88&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>

## Cerita

Kirana (17), murid penjaga Mercusuar Cahaya di Pulau Cahaya. Lentera Besar
padam dan badai datang malam ini. Mengikuti jurnal mentornya, Pak Darma,
Kirana harus menyalakan kembali Lentera Besar sebelum gelap.

## Cara bermain

Klik benda di layar untuk memeriksa atau mengambilnya. Klik sebuah benda di
tas, lalu klik benda di layar untuk memakainya. Kirana berjalan sendiri ke
benda yang kamu klik. Urutan menyalakan lentera: **minyak → engkol lensa →
api**.

- **Mouse / sentuh:** klik hotspot, klik slot tas untuk memilih benda.
- **Tab / panah:** pindah antar benda · **Enter:** pakai benda yang dipilih.
- **1–5:** pilih isi tas · **I:** rapikan tas · **Esc:** tutup dialog · **M:** suara.

Tidak ada layar kalah — setiap percobaan yang salah menjawab dengan petunjuk.

## Rantai puzzle (9 langkah menuju menang)

1. Ambil Kaleng Minyak · 2. Ambil Gulungan Tali · 3. Ambil Kunci dari bawah
   keset (clue dari Papan Pengumuman) · 4. Ambil Korek Batu dari mantel ·
2. Pakai tali pada Sarang Camar → dapat Engkol Lensa · 6. Buka pintu dengan
   kunci → Ruang Lampu · 7. Tuang minyak ke Lentera Besar · 8. Pasang engkol,
   lalu putar sampai lensa naik · 9. Percikkan korek batu ke lentera → **MENANG**.

## Struktur

```
main.ts            # Node 22, stdlib saja; salin game/ + screenshots/ ke /output, tulis dossier.json
serve.ts           # server statis dev: node serve.ts -> http://localhost:8080
vendor/makefun-game.ts   # salinan kit, tanpa diubah
LICENSE            # MIT
shots.json         # 4 shot: cover, interior, puzzle, win
game/index.html
game/src/main.js   # boot, loop, mesin layar, Kirana berjalan, staging ?shot=
game/src/config.js # tuning, palet, katalog item, layout dialog & tas
game/src/state.js  # aturan puzzle, inventaris, antrean dialog, RNG mulberry32
game/src/scenes.js # dua scene + 14 hotspot
game/src/render.js # menggambar scene, Kirana, hotspot, dialog, tas, title/win
game/src/audio.js  # suara synth WebAudio (klik, chime, camar, fanfare, angin)
game/src/input.js  # keyboard + pointer (mouse & sentuh)
game/src/shots.js  # state staged deterministik untuk ?shot=cover|interior|puzzle|win
game/assets/       # 4 latar 1280x720, sprite Kirana (PNG transparan), 5 ikon tas
screenshots/       # 1-cover.jpg, 2-interior.jpg, 3-puzzle.jpg, 4-win.jpg (1280x720, JPEG q~82)
```

## Menjalankan

```sh
node serve.ts            # main di http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # tulis dossier ke out/
```

Semua file lokal, tanpa jaringan, tanpa CDN, tanpa font eksternal. RNG
deterministik (mulberry32, seed tetap); `?shot=…&seed=1` me-render state
permainan yang sama persis setiap kali.
