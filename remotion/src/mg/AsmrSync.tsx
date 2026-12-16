import React, {useMemo} from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {CLAMP, COLORS, SANS, SERIF, TEXT_SHADOW, easeOut} from './theme';

/** Smoothed loudness (0..1) of the natural eating audio at a global frame. */
export const envAt = (env: number[], f: number, win = 2) => {
  let s = 0, n = 0;
  for (let i = f - win; i <= f; i++) if (i >= 0 && i < env.length) { s += env[i]; n++; }
  return n ? s / n : 0;
};

/** Frames where the eating sound spikes above its recent average (slurps, bites). */
export const findPeaks = (env: number[], from: number, to: number, threshold = 0.3, ratio = 1.35, gap = 8) => {
  const peaks: number[] = [];
  for (let i = Math.max(from, 6); i < Math.min(to, env.length - 1); i++) {
    let m = 0;
    for (let j = i - 6; j < i; j++) m += env[j];
    m /= 6;
    if (env[i] > threshold && env[i] > ratio * m && env[i] >= env[i + 1] && env[i] >= env[i - 1]) {
      if (!peaks.length || i - peaks[peaks.length - 1] >= gap) peaks.push(i);
    }
  }
  return peaks;
};

/** Scale for an "ASMR pulse": tiny breathing zoom driven by the audio, plus a kick on each peak. */
export const asmrScale = (env: number[], globalFrame: number, peaks: number[], strength = 0.025) => {
  const base = envAt(env, globalFrame, 3) * strength;
  const last = [...peaks].reverse().find((p) => p <= globalFrame);
  const kick = last === undefined ? 0 : strength * 0.8 * Math.exp(-(globalFrame - last) / 4);
  return 1 + base + kick;
};

export type SoundIndicatorProps = {
  env: number[];
  /** global frame of this sequence's first frame, to read the audio envelope */
  globalStart: number;
  label?: string;
  sub?: string;
  x?: number;
  y?: number;
  bars?: number;
  threshold?: number;
};

/** Minimal live sound indicator: equaliser bars + label, with ripple accents on each audio peak. */
export const SoundIndicator: React.FC<SoundIndicatorProps> = ({
  env, globalStart, label = 'ASMR', sub, x = 70, y = 250, bars = 5, threshold = 0.3,
}) => {
  const frame = useCurrentFrame();
  const g = globalStart + frame;
  const peaks = useMemo(() => findPeaks(env, globalStart, globalStart + 600, threshold), [env, globalStart, threshold]);
  const inP = interpolate(frame, [0, 10], [0, 1], {...CLAMP, easing: easeOut});
  const recent = peaks.filter((p) => g - p >= 0 && g - p < 16);

  return (
    <div style={{position: 'absolute', left: x, top: y, opacity: inP, transform: `translateX(${(1 - inP) * -30}px)`}}>
      <div style={{
        display: 'flex', alignItems: 'center', gap: 22, padding: '18px 30px 18px 24px', borderRadius: 60,
        background: 'rgba(14,11,10,0.42)', border: '1.5px solid rgba(246,239,228,0.35)', position: 'relative',
      }}>
        {recent.map((p) => {
          const r = (g - p) / 16;
          return (
            <div key={p} style={{
              position: 'absolute', left: 24 + 40, top: '50%', width: 0, height: 0,
            }}>
              <div style={{
                position: 'absolute', left: -60 - r * 70, top: -60 - r * 70, width: 120 + r * 140, height: 120 + r * 140,
                borderRadius: '50%', border: `3px solid ${COLORS.gold}`, opacity: (1 - r) * 0.8,
              }} />
            </div>
          );
        })}
        <div style={{display: 'flex', alignItems: 'center', gap: 7, height: 60, width: 80}}>
          {Array.from({length: bars}).map((_, i) => {
            const v = envAt(env, g - i * 2, 1);
            const wobble = 0.55 + 0.45 * Math.sin(g * 0.45 + i * 1.7);
            const h = interpolate(v * (0.6 + 0.4 * wobble), [0, 1], [8, 60], CLAMP);
            return <div key={i} style={{width: 9, height: h, borderRadius: 5, background: i % 2 ? COLORS.gold : COLORS.cream}} />;
          })}
        </div>
        <div style={{textShadow: TEXT_SHADOW}}>
          <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 36, letterSpacing: '0.32em', color: COLORS.cream, lineHeight: 1}}>{label}</div>
          {sub && <div style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: 30, color: COLORS.gold, marginTop: 6}}>{sub}</div>}
        </div>
      </div>
    </div>
  );
};
