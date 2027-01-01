# edit-video-claude

Edit dan buat video pendek dengan Claude menggunakan [ContentSkills](https://github.com/blotato/contentskills).

- [`PANDUAN.md`](PANDUAN.md): cara pasang, cara guna dan senarai gaya motion graphic
- [`setup-contentskills.sh`](setup-contentskills.sh): pasang dan hidupkan ContentSkills dengan satu arahan
- [`contentskills/user.json`](contentskills/user.json): tetapan awak (nama, handle, jenama)
- [`hook-ai/index.html`](hook-ai/index.html): pembantu AI untuk hook, skrip dan kapsyen TikTok (perlu dibuka sebagai artifact di claude.ai untuk guna AI)
- [`video/sarapan/sarapan.mp4`](video/sarapan/sarapan.mp4): video TikTok siap; ubah teks dalam `video.html`, kemudian `node render.js sarapan.mp4` (perlu Playwright, FFmpeg dan numpy)
- [`video/biskut-batik/biskut-batik.mp4`](video/biskut-batik/biskut-batik.mp4): iklan animasi Biskut Batik; `node render.js klip-asal.mp4 biskut-batik.mp4` (klip asal tidak disimpan di sini)
- [`video/detektif-biskut/detektif-biskut.mp4`](video/detektif-biskut/detektif-biskut.mp4): animasi lawak Detektif Biskut; `node render.js detektif-biskut.mp4`
- [`video/detektif-suara/detektif-suara.mp4`](video/detektif-suara/detektif-suara.mp4): Detektif Biskut versi bersuara (suara AI: Chatterbox, lesen MIT); tukar fail dalam `suara/`, kemudian `node render.js detektif-suara.mp4`

```bash
./setup-contentskills.sh
```
