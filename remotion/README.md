# KFry Mukbang: Remotion edit (60 s)

A 1080×1920, 30 fps vertical mukbang ASMR edit built with [Remotion](https://www.remotion.dev).

- `prep/prep.py`: the 60 s timeline, graded clip proxies (`public/src`) and the mastered soundtrack (`public/audio.wav`):
  natural eating sound (EQ, light noise reduction, gentle compression), synthesised sound effects and a quiet
  instrumental bed, normalised to -14 LUFS.
- `src/KFry.tsx`: the cuts, punch-in zooms, freeze frames with shake and flash, whip transitions, kinetic captions, the
  callout arrow and the price card.
- `src/timeline.json`: written by `prep.py` and read by Remotion.

```bash
npm install
python3 prep/prep.py /path/to/raw/clips     # needs ffmpeg, numpy
npx remotion studio                         # preview and tweak
npx remotion render KFry out/kfry_mukbang_60s.mp4
```

In the Claude cloud container, set `REMOTION_BROWSER=/opt/pw-browsers/chromium_headless_shell` before rendering.
