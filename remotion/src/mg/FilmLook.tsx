import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';

/** Subtle vignette and animated film grain to unify footage into one commercial look. */
export const FilmLook: React.FC<{vignette?: number; grain?: number}> = ({vignette = 0.38, grain = 0.06}) => {
  const frame = useCurrentFrame();
  const seed = frame % 6;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 55%, rgba(0,0,0,${vignette}) 100%)`}} />
      {grain > 0 && (
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: grain, mixBlendMode: 'overlay'}}>
          <filter id={`g${seed}`}>
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={seed} />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <rect width="100%" height="100%" filter={`url(#g${seed})`} />
        </svg>
      )}
    </AbsoluteFill>
  );
};
