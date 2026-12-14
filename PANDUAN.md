# Panduan ContentSkills

[ContentSkills](https://github.com/blotato/contentskills) membuat video menegak pendek (1080×1920) dengan bantuan AI.
Ia boleh membuat video tanpa wajah daripada topik atau skrip, dan mengedit klip awak sendiri. Awak tengok pratonton,
tinggal nota dan luluskan storyboard dalam web app, kemudian videonya dirender. Semuanya berjalan di komputer awak
sendiri: tiada akaun dan tiada bayaran.

## Pasang

1. Pasang tiga alat ini (sekali sahaja):

   | Sistem | Arahan |
   | --- | --- |
   | Windows | `winget install OpenJS.NodeJS.LTS Gyan.FFmpeg astral-sh.uv` |
   | macOS | `brew install node ffmpeg uv` |

2. Dalam folder repo ini, jalankan:

   ```bash
   ./setup-contentskills.sh          # penuh, ~2.5 GB
   ./setup-contentskills.sh --lite   # ringan, ~1 GB: video daripada topik atau skrip sahaja
   ```

   Skrip ini memeriksa alat, memuat turun ContentSkills ke `~/contentskills`, menyalin tetapan awak, memasang alat
   suara dan video, kemudian menghidupkannya. Di Windows, jalankan dalam **Git Bash**.

   Cara lain: buka Claude Code dan taip `setup https://github.com/blotato/contentskills`.

3. Buka **http://localhost:3000** dalam pelayar. Biarkan tetingkap terminal terbuka semasa bekerja.

Kali seterusnya, cukup `cd ~/contentskills && npm start`.

## Sambungkan Claude

Buka Claude Code dalam folder `~/contentskills` (sambungannya sudah sedia), atau di mana-mana folder jalankan:

```bash
claude mcp add --transport http contentskills http://localhost:4100/mcp
```

Kemudian cakap sahaja, contohnya:

- "Buat video 30 saat tentang kafe saya di Kuala Lumpur, guna location tag dan kinetic typography."
- "Edit video ni, tambah kapsyen dan photo collage."
- "Buat infografik animasi tentang jualan bulan ini."

## Tetapan awak

Fail [`contentskills/user.json`](contentskills/user.json) menyimpan nama, handle, peranan dan jenama awak. Tukar nilai
`Your Name` dan `yourhandle` kepada nama dan handle awak sendiri. Skrip pemasangan menyalinnya ke
`~/contentskills/settings/user.json` setiap kali dijalankan. Tetapan juga boleh ditukar di halaman
**Connect and settings** dalam web app.

## Gaya motion graphic yang ada

Sebut nama gaya atau nama kesan bila meminta video. Semuanya terdapat dalam pustaka ContentSkills (`library/themes/`).

| Gaya | Kesan dalam pustaka |
| --- | --- |
| Location tag | `location-tag`, `location-pin`, `pin-drop`, `map-route`, `map-search`, `dot-map`, `coast-map` |
| Photo collage | tema `collage` (`collage_cutout`, `collage_stopmotion`), `collage-card`, `paper-stack` |
| Freeze frame | `fx-pause-point` (tema tech), `pause-bars`. Pilihannya terhad |
| 3D motion graphics | kepingan 3D dalam setiap tema, contohnya `halftone-globe`, `vinyl-spin`, `paper-stack` |
| Kinetic typography | `kinetic-stack`, `count-slam`, `face-word`, `hit-lines`, serta teks dan kapsyen beranimasi |
| Doodle animation | `scribble`, `scribble-circle`, `scribble-underline`, `check-scrawl`, `burst-star` |
| Infografik animasi | carta animasi dalam setiap tema, contohnya `growth-stack`, `paper-heatmap`, `geo-arcs` |
| 2D motion graphics | animasi 2D (Lottie), peralihan dan overlay dalam setiap tema |

**Tema (20):** blank, chalkboard, collage, comic, editorial, fashion, futuristic, glass, grunge, gta6, historical,
horror, lifestyle, lines-of-light, minimal, modern, newsprint, phosphor, psychedelic, tech.

## Nota

- Fail yang dipasang (~2.5 GB) tidak disimpan dalam GitHub: terlalu besar. Skrip ini memuat turunnya semula.
- Video dan tetapan dalam web app disimpan dalam `~/contentskills/.data/` di komputer awak. Simpan video yang siap di
  tempat lain sebagai sandaran.
- Dalam sesi Claude Code di cloud, ContentSkills boleh dipasang dengan skrip yang sama, tetapi web appnya tidak boleh
  dibuka dari pelayar awak dan semuanya hilang bila sesi tamat. Gunakan komputer sendiri untuk kerja sebenar.
