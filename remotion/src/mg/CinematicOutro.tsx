import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {CLAMP, COLORS, SANS, SERIF, TEXT_SHADOW, Word, easeInOut, easeOut, toLines} from './theme';

export type CinematicOutroProps = {
  words: Word[];
  brand: string;
  tagline?: string;
  startFrame?: number;
  fadeOutFrames?: number;
  y?: number;
  size?: number;
};

/** Ending composition: letterbox, masked title reveal, drawn rule, tracked brand line, fade to black. */
export const CinematicOutro: React.FC<CinematicOutroProps> = ({
  words, brand, tagline, startFrame = 0, fadeOutFrames = 16, y = 1020, size = 104,
}) => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const f = frame - startFrame;
  if (f < 0) return null;
  const lines = toLines(words);
  const bar = interpolate(f, [0, 14], [0, 170], {...CLAMP, easing: easeInOut});
  const shade = interpolate(f, [0, 12], [0, 1], CLAMP);
  const rule = interpolate(f, [14, 30], [0, 1], {...CLAMP, easing: easeOut});
  const brandP = interpolate(f, [18, 36], [0, 1], {...CLAMP, easing: easeOut});
  const black = interpolate(frame, [durationInFrames - fadeOutFrames, durationInFrames], [0, 1], {...CLAMP, easing: easeInOut});
  let index = 0;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(10,6,5,0) 35%, rgba(10,6,5,.78) 100%)', opacity: shade}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: bar, background: COLORS.ink}} />
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: bar, background: COLORS.ink}} />
      <div style={{position: 'absolute', top: y, left: 0, width: 1080, textAlign: 'center'}}>
        {lines.map((line, li) => (
          <div key={li} style={{whiteSpace: 'nowrap', lineHeight: 1}}>
            {line.map((w, wi) => {
              const i = index++;
              const sp = spring({frame: f - 2 - i * 3, fps, config: {damping: 18, stiffness: 120, mass: 0.8}});
              return (
                <span key={wi} style={{display: 'inline-block', overflow: 'hidden', padding: `8px ${size * 0.12}px ${size * 0.2}px`}}>
                  <span style={{
                    display: 'inline-block', transform: `translateY(${(1 - sp) * 110}%)`,
                    fontFamily: w.italic ? SERIF : SANS, fontStyle: w.italic ? 'italic' : 'normal', fontWeight: 800,
                    fontSize: w.italic ? size * 1.25 : size, color: w.accent ? COLORS.red : COLORS.cream, textShadow: TEXT_SHADOW,
                  }}>{w.text}</span>
                </span>
              );
            })}
          </div>
        ))}
        <div style={{margin: '18px auto 30px', height: 3, width: 520 * rule, background: COLORS.gold}} />
        <div style={{
          fontFamily: SANS, fontWeight: 800, fontSize: 34, color: COLORS.cream, opacity: brandP,
          letterSpacing: `${0.2 + 0.25 * brandP}em`, textShadow: TEXT_SHADOW,
        }}>{brand}</div>
        {tagline && (
          <div style={{
            fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: 36, color: COLORS.gold, marginTop: 14,
            opacity: interpolate(f, [26, 40], [0, 1], CLAMP), textShadow: TEXT_SHADOW,
          }}>{tagline}</div>
        )}
      </div>
      <AbsoluteFill style={{background: '#000', opacity: black}} />
    </AbsoluteFill>
  );
};
