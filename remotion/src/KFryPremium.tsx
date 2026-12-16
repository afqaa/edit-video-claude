import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import tl from './timeline.json';
import audioEnv from './audio_env.json';
import {Clip, Seg} from './Clip';
import {OVERLAYS, PULSE} from './edit';
import {asmrScale, findPeaks} from './mg/AsmrSync';
import {FilmLook} from './mg/FilmLook';
import {loadFonts} from './mg/theme';

loadFonts();
const ENV = audioEnv.env as number[];

const PulsedClip: React.FC<{s: Seg}> = ({s}) => {
  const f = useCurrentFrame();
  const strength = PULSE[s.id];
  if (!strength) return <Clip s={s} />;
  const peaks = findPeaks(ENV, s.start, s.start + s.frames);
  return <Clip s={s} pulse={asmrScale(ENV, s.start + f, peaks, strength)} />;
};

/** Full 60 s KFry mukbang edit with the premium motion graphics system. */
export const KFryPremium: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: '#000'}}>
    {(tl.segs as Seg[]).map((s) => (
      <Sequence key={s.id} from={s.start} durationInFrames={s.frames} name={s.id}>
        <PulsedClip s={s} />
      </Sequence>
    ))}
    <FilmLook />
    {(tl.segs as Seg[]).map((s) =>
      OVERLAYS[s.id] ? (
        <Sequence key={`mg-${s.id}`} from={s.start} durationInFrames={s.frames} name={`mg:${s.id}`}>
          {OVERLAYS[s.id]({env: ENV, globalStart: s.start})}
        </Sequence>
      ) : null,
    )}
    <Audio src={staticFile('audio.wav')} />
  </AbsoluteFill>
);
