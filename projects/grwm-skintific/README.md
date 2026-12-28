# Promo cushion SKINTIFIC (34s, 1080x1920, 30fps)

- `prep.sh <folder klip asal>`: flip, cerahkan, tukar ke 1080x1920 (hasil di `remotion/public/clips`)
- `hyperframes/index.html`: motion graphics (teks, panel transisi, progress, kilauan) dengan latar lutsinar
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

`hyperframes/assets/compact.png` (gambar compact untuk kad akhir) tidak disimpan dalam git. Hasilkan semula dari klip 4759:
`ffmpeg -ss 0.8 -i remotion/public/clips/4759.mp4 -frames:v 1 -vf crop=440:440:524:944 hyperframes/assets/compact.png`

Lapisan tambahan (sebelum render Remotion):
- `hyperframes-behind/`: latar freeze-frame dan teks di belakang kepala, render ke `remotion/public/behind.webm`
- `matte.py`: cutout orang guna Robust Video Matting (`pip install onnxruntime scipy pillow numpy`, model `rvm_mobilenetv3_fp32.onnx`)
