import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {CLAMP, COLORS, SANS, SERIF, TEXT_SHADOW, Word, easeInOut, toLines} from './theme';

export type CinematicHookProps = {
  words: Word[];
  kicker?: string;
  y?: number;
  size?: number;
  wordStagger?: number;
  /** frame of the opening impact sound: shake, flash and scale bump land here */
  impactFrame?: number;
  letterbox?: boolean;
  exitFrame?: number;
};

/** Opening title: each word scales down out of a blur, then everything hits on the impact frame. */
export const CinematicHook: React.FC<CinematicHookProps> = ({
  words, kicker, y = 300, size = 100, wordStagger = 4, impactFrame = 18, letterbox = true, exitFrame,
}) => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const exitAt = exitFrame ?? durationInFrames - 10;
  const lines = toLines(words);

  const sinceImpact = frame - impactFrame;
  const shake = sinceImpact >= 0 && sinceImpact < 10 ? Math.exp(-sinceImpact / 3) : 0;
  const shakeX = shake * 14 * Math.sin(sinceImpact * 2.7);
  const shakeY = shake * 10 * Math.cos(sinceImpact * 3.3);
  const bump = sinceImpact >= 0 ? 1 + 0.07 * Math.exp(-sinceImpact / 4) : 1;
  const flash = interpolate(sinceImpact, [0, 1, 7], [0, 0.45, 0], CLAMP);
  const exit = interpolate(frame, [exitAt, exitAt + 10], [0, 1], {...CLAMP, easing: easeInOut});
  const bar = interpolate(frame, [0, 12], [0, 150], {...CLAMP, easing: easeInOut}) * (1 - exit);

  let index = 0;
  return (
    <AbsoluteFill>
      {letterbox && (
        <>
          <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: bar, background: COLORS.ink}} />
          <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: bar, background: COLORS.ink}} />
        </>
      )}
      <div style={{
        position: 'absolute', top: y, width: 1080, textAlign: 'center',
        transform: `translate(${shakeX}px, ${shakeY}px) scale(${bump})`, opacity: 1 - exit,
        filter: exit ? `blur(${exit * 12}px)` : undefined,
      }}>
        {kicker && (
          <div style={{
            fontFamily: SANS, fontWeight: 600, fontSize: 30, letterSpacing: '0.42em', color: COLORS.gold,
            marginBottom: 26, textShadow: TEXT_SHADOW,
            opacity: interpolate(frame, [2, 12], [0, 1], CLAMP),
          }}>{kicker}</div>
        )}
        {lines.map((line, li) => (
          <div key={li} style={{whiteSpace: 'nowrap', lineHeight: 0.98}}>
            {line.map((w, wi) => {
              const i = index++;
              const sp = spring({frame: frame - i * wordStagger, fps, config: {damping: 18, stiffness: 160, mass: 0.8}});
              const serif = w.italic;
              return (
                <span key={wi} style={{
                  display: 'inline-block', margin: `0 ${size * 0.1}px`,
                  transform: `scale(${interpolate(sp, [0, 1], [1.7, 1])})`,
                  filter: `blur(${(1 - sp) * 26}px)`, opacity: Math.min(1, sp * 1.6),
                  fontFamily: serif ? SERIF : SANS, fontStyle: serif ? 'italic' : 'normal',
                  fontWeight: 800, fontSize: serif ? size * 1.45 : size, letterSpacing: serif ? 0 : '-0.01em',
                  color: w.accent ? COLORS.red : COLORS.cream, textShadow: TEXT_SHADOW,
                }}>{w.text}</span>
              );
            })}
          </div>
        ))}
      </div>
      {flash > 0 && <AbsoluteFill style={{background: `rgba(255,244,230,${flash})`}} />}
    </AbsoluteFill>
  );
};
