#!/usr/bin/env bash
# Pasang dan hidupkan ContentSkills (blotato/contentskills).
# Guna:   ./setup-contentskills.sh            pemasangan penuh (~2.5 GB)
#         ./setup-contentskills.sh --lite     pemasangan ringan (~1 GB)
#         ./setup-contentskills.sh --no-start pasang sahaja, jangan hidupkan
# Folder pemasangan: $CONTENTSKILLS_DIR, atau ~/contentskills jika tidak ditetapkan.
set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
DIR="${CONTENTSKILLS_DIR:-$HOME/contentskills}"
LITE=""
START=1
for arg in "$@"; do
  case "$arg" in
    --lite) LITE="--lite" ;;
    --no-start) START=0 ;;
    *) echo "Pilihan tidak dikenali: $arg" >&2; exit 1 ;;
  esac
done

echo "— Memeriksa alat yang diperlukan"
missing=0
if command -v node >/dev/null; then
  major="$(node -p 'process.versions.node.split(".")[0]')"
  if [ "$major" -lt 22 ]; then echo "  ✗ Node.js $major terlalu lama: perlu 22 atau lebih baru"; missing=1; else echo "  ✓ Node.js $(node --version)"; fi
else echo "  ✗ Node.js tiada"; missing=1; fi
if command -v ffmpeg >/dev/null; then echo "  ✓ FFmpeg"; else echo "  ✗ FFmpeg tiada"; missing=1; fi
if command -v uv >/dev/null; then echo "  ✓ uv"; else echo "  ✗ uv tiada"; missing=1; fi
if [ "$missing" -ne 0 ]; then
  cat >&2 <<'MSG'

Pasang alat yang tiada dahulu, kemudian jalankan skrip ini semula:
  Windows : winget install OpenJS.NodeJS.LTS Gyan.FFmpeg astral-sh.uv
  macOS   : brew install node ffmpeg uv
  Linux   : https://nodejs.org , sudo apt install ffmpeg , curl -LsSf https://astral.sh/uv/install.sh | sh
MSG
  exit 1
fi

if [ -d "$DIR/.git" ]; then
  echo "— ContentSkills sudah ada di $DIR: mengemas kini"
  git -C "$DIR" pull --ff-only || echo "  (kemas kini dilangkau: ada perubahan setempat)"
else
  echo "— Memuat turun ContentSkills ke $DIR"
  GIT_LFS_SKIP_SMUDGE=1 git clone --depth 1 https://github.com/blotato/contentskills "$DIR"
fi

if [ -f "$HERE/contentskills/user.json" ]; then
  echo "— Menyalin tetapan awak (contentskills/user.json → settings/user.json)"
  cp "$HERE/contentskills/user.json" "$DIR/settings/user.json"
fi

echo "— Memasang alat suara dan video (boleh dijalankan semula dengan selamat)"
(cd "$DIR" && npm run setup -- $LITE)

if [ "$START" -eq 1 ]; then
  echo "— Menghidupkan ContentSkills. Buka http://localhost:3000 . Tekan Ctrl+C untuk berhenti."
  cd "$DIR" && exec npm start
else
  echo "Siap. Untuk hidupkan:  cd \"$DIR\" && npm start"
fi
