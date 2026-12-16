import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {CLAMP, COLORS, SANS, SERIF, TEXT_SHADOW, easeInOut, easeOut} from './theme';

export type FreezeTitleProps = {
  kicker: string;
  title: string;
  sub?: string;
  /** frame (relative) where the footage freezes */
  startFrame: number;
  holdFrames: number;
  y?: number;
  accent?: string;
  /** small timecode-style label in the corner */
  stamp?: string;
};

const Bracket: React.FC<{x: number; y: number; sx: number; sy: number; p: number}> = ({x, y, sx, sy, p}) => {
  const L = 90;
  const d = `M ${x} ${y + sy * L} L ${x} ${y} L ${x + sx * L} ${y}`;
  return <path d={d} fill="none" stroke={COLORS.cream} strokeWidth={4} strokeDasharray={2 * L} strokeDashoffset={2 * L * (1 - p)} />;
};

/** Overlay for a freeze frame: darkened vignette, drawn corner brackets, masked title and accent line. */
export const FreezeTitle: React.FC<FreezeTitleProps> = ({
  kicker, title, sub, startFrame, holdFrames, y = 1060, accent = COLORS.red, stamp = '❚❚  PAUSE',
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const f = frame - startFrame;
  if (f < 0) return null;
  const end = holdFrames + 6;
  const out = interpolate(f, [end, end + 8], [0, 1], {...CLAMP, easing: easeInOut});
  const shade = interpolate(f, [0, 6], [0, 1], CLAMP) * (1 - out);
  const br = interpolate(f, [0, 10], [0, 1], {...CLAMP, easing: easeOut}) * (1 - out);
  const t = spring({frame: f - 3, fps, config: {damping: 16, stiffness: 150, mass: 0.7}});
  const k = interpolate(f, [1, 10], [0, 1], {...CLAMP, easing: easeOut});
  const line = interpolate(f, [6, 18], [0, 1], {...CLAMP, easing: easeOut}) * (1 - out);
  const s = interpolate(f, [10, 20], [0, 1], {...CLAMP, easing: easeOut});

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{
        background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 35%, rgba(10,6,5,.72) 100%)', opacity: shade,
      }} />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, filter: 'drop-shadow(0 2px 6px rgba(0,0,0,.5))'}}>
        <Bracket x={70} y={250} sx={1} sy={1} p={br} />
        <Bracket x={1010} y={250} sx={-1} sy={1} p={br} />
        <Bracket x={70} y={1560} sx={1} sy={-1} p={br} />
        <Bracket x={1010} y={1560} sx={-1} sy={-1} p={br} />
      </svg>
      <div style={{
        position: 'absolute', top: 280, right: 110, fontFamily: SANS, fontWeight: 600, fontSize: 26,
        letterSpacing: '0.3em', color: COLORS.cream, opacity: br * (Math.floor(f / 8) % 2 ? 0.55 : 1), textShadow: TEXT_SHADOW,
      }}>{stamp}</div>
      <div style={{position: 'absolute', top: y, left: 0, width: 1080, textAlign: 'center', opacity: 1 - out}}>
        <div style={{
          fontFamily: SANS, fontWeight: 600, fontSize: 30, letterSpacing: '0.45em', color: COLORS.gold,
          clipPath: `inset(0 ${(1 - k) * 50}% 0 ${(1 - k) * 50}%)`, textShadow: TEXT_SHADOW,
        }}>{kicker}</div>
        <div style={{overflow: 'hidden', padding: '10px 0 30px'}}>
          <div style={{
            fontFamily: SERIF, fontStyle: 'italic', fontWeight: 800, fontSize: 210, lineHeight: 1, color: COLORS.cream,
            transform: `translateY(${(1 - t) * 105}%)`, textShadow: TEXT_SHADOW,
          }}>{title}</div>
        </div>
        <div style={{margin: '0 auto', height: 6, width: 360 * line, background: accent, borderRadius: 3}} />
        {sub && (
          <div style={{
            fontFamily: SANS, fontWeight: 500, fontSize: 36, letterSpacing: '0.06em', color: COLORS.cream,
            marginTop: 26, opacity: s, transform: `translateY(${(1 - s) * 20}px)`, textShadow: TEXT_SHADOW,
          }}>{sub}</div>
        )}
      </div>
    </AbsoluteFill>
  );
};
