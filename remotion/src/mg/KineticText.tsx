import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {CLAMP, COLORS, SANS, SERIF, TEXT_SHADOW, Word, toLines} from './theme';

export type KineticTextProps = {
  words: Word[];
  /** anchor point: x is the left / centre / right edge depending on align */
  x: number;
  y: number;
  align?: 'left' | 'center' | 'right';
  size?: number;
  font?: 'serif' | 'sans';
  weight?: number;
  uppercase?: boolean;
  tracking?: number; // em
  color?: string;
  accentColor?: string;
  startFrame?: number;
  stagger?: number; // frames between words
  exitFrame?: number;
  /** slow drift of the whole block over its lifetime, px */
  drift?: {x: number; y: number};
  maxWidth?: number;
};

/** Word-by-word mask reveal with spring motion. Each word rises out of its own mask. */
export const KineticText: React.FC<KineticTextProps> = ({
  words, x, y, align = 'center', size = 96, font = 'serif', weight, uppercase = false, tracking = 0,
  color = COLORS.cream, accentColor = COLORS.red, startFrame = 0, stagger = 4, exitFrame, drift = {x: 0, y: 0},
  maxWidth = 940,
}) => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const lines = toLines(words);
  const life = interpolate(frame, [startFrame, durationInFrames], [0, 1], CLAMP);
  const left = align === 'left' ? x : align === 'right' ? x - maxWidth : x - maxWidth / 2;
  let index = 0;
  return (
    <div style={{
      position: 'absolute', left, top: y, width: maxWidth, textAlign: align,
      transform: `translate(${drift.x * life}px, ${drift.y * life}px)`,
    }}>
      {lines.map((line, li) => (
        <div key={li} style={{whiteSpace: 'nowrap', lineHeight: 1.02}}>
          {line.map((w, wi) => {
            const i = index++;
            const local = frame - startFrame - i * stagger;
            const enter = spring({frame: local, fps, config: {damping: 15, stiffness: 140, mass: 0.7}});
            const exit = exitFrame === undefined ? 0
              : interpolate(frame, [exitFrame + i * 1.5, exitFrame + i * 1.5 + 9], [0, 1], CLAMP);
            const y0 = (1 - enter) * 115 - exit * 115;
            const isSerif = font === 'serif' || w.italic;
            return (
              <span key={wi} style={{
                display: 'inline-block', overflow: 'hidden', verticalAlign: 'bottom',
                padding: `${size * 0.08}px ${size * 0.04}px ${size * 0.16}px`, margin: `0 ${size * 0.06}px`,
              }}>
                <span style={{
                  display: 'inline-block', transform: `translateY(${y0}%) rotate(${(1 - enter) * 5}deg)`,
                  opacity: local < 0 ? 0 : 1,
                  fontFamily: isSerif ? SERIF : SANS, fontStyle: w.italic || font === 'serif' ? 'italic' : 'normal',
                  fontWeight: weight ?? (isSerif ? 800 : 800), fontSize: w.italic && font === 'sans' ? size * 1.12 : size,
                  letterSpacing: `${tracking}em`, textTransform: uppercase && !w.italic ? 'uppercase' : 'none',
                  color: w.accent ? accentColor : color, textShadow: TEXT_SHADOW,
                }}>{w.text}</span>
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};
