# KFry Mukbang: premium motion graphics (Remotion)

A 60 s, 1080×1920, 30 fps mukbang edit with a reusable motion graphics system built in Remotion and React.

## Compositions

| ID | What it is |
| --- | --- |
| `KFryPremium` | The full 60 s edit, with the original footage and audio |
| `MotionGraphics/MG-1-Hook` | Cinematic hook: words scale in out of a blur, then shake, flash and a scale bump on the impact frame |
| `MotionGraphics/MG-2-FoodCallout` | Ingredient callouts: pulsing dot that tracks the food (keyframes), a drawn leader line and a masked label |
| `MotionGraphics/MG-3-FreezeFrame` | Freeze-frame title: vignette, drawn corner brackets, pause stamp, masked title, accent rule |
| `MotionGraphics/MG-4-KineticType` | Word-by-word mask reveal with spring motion, free positioning and drift |
| `MotionGraphics/MG-5-AsmrSync` | Footage pulses with the eating sound, plus a live sound indicator with ripples on each slurp or bite |
| `MotionGraphics/MG-6-Outro` | Letterbox, masked title reveal, drawn rule, tracked brand line, fade to black |

Each `MG-*` composition has a zod schema, so every prop can be edited in Remotion Studio's props panel.

## Files

- `src/mg/`: the modules (`CinematicHook`, `FoodCallout`, `FreezeTitle`, `KineticText`, `AsmrSync`, `CinematicOutro`,
  `PriceCard`, `FilmLook`) and `theme.ts` (palette, fonts, easing)
- `src/edit.tsx`: which module sits on which shot, with all copy, positions and timing. Edit this to change the video.
- `src/Clip.tsx`: footage segments (trim, eased zoom, freeze, whip entrance, fade)
- `src/timeline.json`, `src/audio_env.json`: written by `prep/prep.py`
- `prep/prep.py`: timeline, graded proxies (`public/src`), mastered soundtrack (`public/audio.wav`) and the per-frame
  loudness envelope used for ASMR sync

## Run

```bash
npm install
python3 prep/prep.py /path/to/raw/clips     # needs ffmpeg and numpy
npx remotion studio                         # preview and edit props
npx remotion render KFryPremium out/kfry_premium_60s.mp4
```

In the Claude cloud container, set `REMOTION_BROWSER=/opt/pw-browsers/chromium_headless_shell` before rendering.
