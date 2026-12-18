# vlog-remotion

Edit vlog "A Day Out With Me" dengan Remotion: tag produk & outfit yang ikut badan, kad rating Luna Luna dengan meter, wipe berwarna, zoom ikut beat, starburst BUY 1 FREE 1, glitch, ending TOTAL DAMAGE dan SFX ikut babak. Semua teks dalam safe zone TikTok + Instagram Reels.

## Guna
```bash
cd vlog-remotion
npm install
cp /path/ke/video.mp4 public/media/source.mp4   # video asal tidak disimpan dalam git
npm run studio    # pratonton & edit
npm run render    # hasil: out/vlog-final.mp4 (1080x1920, 30fps, 1:20)
```
Komposisi `VlogSafeZone` sama seperti `Vlog` tetapi tunjuk kawasan tak selamat (merah) untuk semakan.

## Fail
- `src/timeline.ts`: `SEGMENTS` (bahagian video asal yang dikekalkan, jumlah 1:20), SFX, wipe, beat dan safe zone. Masa grafik ditulis ikut video asal dan dipetakan automatik ke video yang dipotong.
- `src/Vlog.tsx`: komponen grafik (hook, label bab, caption, pin lokasi, callout, rating, sticker, end card, progress bar).
- `public/sfx`, `public/music`: bunyi & muzik dari `ai-vlog-editor` (dijana khas, bebas royalti).
- `scripts/stills.mjs`: render still dengan garis safe zone untuk semakan, contoh `node scripts/stills.mjs /tmp 12 50.5`.

## Safe zone (1080x1920)
Atas 250px, bawah 480px, kanan 170px, kiri 64px: elak header "Following | For You"/Reels, butang like/komen/share, dan caption + nama muzik di bawah.

## Transkripsi
Whisper (medium) dijalankan pada audio. Video ini tiada percakapan yang jelas (hanya muzik/bunyi latar; setiap run beri teks rekaan berlainan), jadi caption ditulis sebagai cerita mengikut visual, bukan subtitle ucapan.
