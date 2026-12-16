import React from 'react';
import {interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {CLAMP, COLORS, SANS, SERIF, TEXT_SHADOW, easeInOut, easeOut} from './theme';

export type TrackPoint = [frame: number, x: number, y: number];

export type FoodCalloutProps = {
  label: string;
  sub?: string;
  /** keyframes of the ingredient's position; the target dot follows them */
  track: TrackPoint[];
  /** where the leader line meets the label underline */
  anchor: {x: number; y: number};
  /** which way the underline and text extend from the anchor */
  side?: 'left' | 'right';
  underline?: number;
  delay?: number;
  drawFrames?: number;
  exitFrame?: number;
  color?: string;
  accent?: string;
};

/** Ingredient callout: pulsing target that tracks the food, a drawn leader line and a masked label. */
export const FoodCallout: React.FC<FoodCalloutProps> = ({
  label, sub, track, anchor, side = 'right', underline = 260, delay = 0, drawFrames = 14, exitFrame,
  color = COLORS.cream, accent = COLORS.gold,
}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const f = frame - delay;
  if (f < 0) return null;
  const exitAt = exitFrame ?? durationInFrames - 10;
  const out = interpolate(frame, [exitAt, exitAt + 9], [0, 1], {...CLAMP, easing: easeInOut});

  const tx = interpolate(frame, track.map((t) => t[0]), track.map((t) => t[1]), CLAMP);
  const ty = interpolate(frame, track.map((t) => t[0]), track.map((t) => t[2]), CLAMP);
  const dir = side === 'right' ? 1 : -1;
  const ux = anchor.x + dir * underline;

  const dot = interpolate(f, [0, 6], [0, 1], {...CLAMP, easing: easeOut});
  const lineP = interpolate(f, [3, 3 + drawFrames * 0.6], [0, 1], {...CLAMP, easing: easeOut}) * (1 - out);
  const underP = interpolate(f, [3 + drawFrames * 0.5, 3 + drawFrames], [0, 1], {...CLAMP, easing: easeOut}) * (1 - out);
  const textP = interpolate(f, [3 + drawFrames * 0.7, 3 + drawFrames + 8], [0, 1], {...CLAMP, easing: easeOut});
  const ring = (f % 30) / 30;

  const BOX = Math.max(underline, 620);
  const len = Math.hypot(anchor.x - tx, anchor.y - ty);
  const clip = side === 'right' ? `inset(-20% ${(1 - textP) * 100}% -20% 0)` : `inset(-20% 0 -20% ${(1 - textP) * 100}%)`;

  return (
    <div style={{position: 'absolute', inset: 0, opacity: 1 - out}}>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
        <g style={{filter: 'drop-shadow(0 2px 6px rgba(0,0,0,.55))'}}>
          <circle cx={tx} cy={ty} r={30 * ring + 10} fill="none" stroke={accent} strokeWidth={3} opacity={(1 - ring) * 0.9 * dot} />
          <circle cx={tx} cy={ty} r={11 * dot} fill={accent} />
          <circle cx={tx} cy={ty} r={4.5 * dot} fill={COLORS.ink} />
          <line x1={tx} y1={ty} x2={tx + (anchor.x - tx) * lineP} y2={ty + (anchor.y - ty) * lineP}
            stroke={color} strokeWidth={3} strokeLinecap="round" opacity={len ? 1 : 0} />
          <line x1={anchor.x} y1={anchor.y} x2={anchor.x + (ux - anchor.x) * underP} y2={anchor.y}
            stroke={color} strokeWidth={3} strokeLinecap="round" />
        </g>
      </svg>
      <div style={{
        position: 'absolute', top: anchor.y - 112, width: BOX,
        left: side === 'right' ? anchor.x : anchor.x - BOX, textAlign: side === 'right' ? 'left' : 'right',
        clipPath: clip, textShadow: TEXT_SHADOW,
      }}>
        <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 46, letterSpacing: '0.16em', color, lineHeight: 1.1}}>
          {label.toUpperCase()}
        </div>
        {sub && (
          <div style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: 34, color: accent, marginTop: 6, whiteSpace: 'nowrap'}}>
            {sub}
          </div>
        )}
      </div>
    </div>
  );
};
