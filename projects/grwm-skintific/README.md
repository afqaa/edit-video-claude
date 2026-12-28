# GRWM makeup natural (39s, 1080x1920, 30fps)

- `prep.sh <folder klip asal>`: flip, cerahkan, tukar ke 1080x1920 (hasil di `remotion/public/clips`)
- `hyperframes/index.html`: motion graphics (teks, panel nombor, progress, kilauan, senarai) dengan latar lutsinar
- `remotion/src/Grwm.tsx`: susunan klip, speed, zoom, muzik dan SFX

```bash
(cd hyperframes && npm ci) && (cd remotion && npm ci)
./prep.sh /laluan/ke/klip
(cd hyperframes && npx hyperframes render --format webm --crf 12 -f 30 -o ../remotion/public/overlay.webm)
(cd remotion && npx remotion render src/index.ts Grwm ../output/video.mp4 --offthreadvideo-cache-size-in-bytes=1200000000)
```

Tukar teks langkah dalam `STEPS` (`hyperframes/index.html`). Garis safe zone: `--props='{"guides":true}'`.
Safe zone yang digunakan: x 64-940, y 250-1440.
Muzik dan SFX daripada repo `ai-vlog-editor` (dijana untuk projek itu). Klip dan video siap tidak disimpan dalam git.
