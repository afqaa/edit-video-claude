import React from 'react';
import {AbsoluteFill, Freeze, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import tl from './timeline.json';

export type Seg = (typeof tl.segs)[number] & {
  zoom?: number[]; freeze?: number[]; speed?: number; whip?: boolean; fadeOut?: number; ss?: number;
};

const zoomAt = (s: Seg, zf: number) => {
  if (!s.zoom) return {z: 1, cy: 0.5};
  const [z0, z1, k, cy] = s.zoom;
  const p = Math.min(1, zf / k);
  return {z: z0 + (z1 - z0) * (1 - Math.pow(1 - p, 3)), cy};
};

const Video: React.FC<{s: Seg; from: number}> = ({s, from}) => (
  <OffthreadVideo src={staticFile(`src/${s.src}.mp4`)} startFrom={from} muted playbackRate={s.speed ?? 1}
    style={{width: 1080, height: 1920, objectFit: 'cover'}} />
);

/** One timeline segment: trimmed footage with eased zoom, optional freeze (shake + flash), whip entrance and fade. */
export const Clip: React.FC<{s: Seg; pulse?: number}> = ({s, pulse = 1}) => {
  const f = useCurrentFrame();
  const startFrom = Math.round((s.ss ?? 0) * 30);
  const inFreeze = s.hold > 0 && f >= s.pre && f < s.pre + s.hold;
  const zf = f < s.pre || !s.hold ? f : f < s.pre + s.hold ? s.pre : f - s.hold;
  let {z, cy} = zoomAt(s, zf);
  let tx = 0, ty = 0, blur = 0, flash = 0;
  if (s.src === 'P') { z = 1 + 0.0015 * f; cy = 0.5; }
  if (inFreeze) {
    const ff = f - s.pre;
    if (ff < 10) { const d = Math.exp(-ff / 3); tx = 16 * d * Math.sin(ff * 3); ty = 12 * d * Math.cos(ff * 2.6); }
    flash = interpolate(ff, [0, 4], [0.3, 0], {extrapolateRight: 'clamp'});
    z *= interpolate(ff, [0, 6], [1, 1.04], {extrapolateRight: 'clamp'});
  }
  if (s.whip) {
    tx += interpolate(f, [0, 6], [170, 0], {extrapolateRight: 'clamp'});
    blur = interpolate(f, [0, 6], [16, 0], {extrapolateRight: 'clamp'});
  }
  const opacity = s.fadeOut
    ? interpolate(f, [s.frames - s.fadeOut * 30, s.frames], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})
    : 1;
  const rate = s.speed ?? 1;
  return (
    <AbsoluteFill style={{backgroundColor: '#000', overflow: 'hidden'}}>
      <AbsoluteFill style={{
        transform: `translate(${tx}px, ${ty}px) scale(${z * pulse})`, transformOrigin: `50% ${cy * 100}%`,
        filter: blur ? `blur(${blur}px)` : undefined, opacity,
      }}>
        {s.src === 'P' ? (
          <Img src={staticFile('photo.jpg')} style={{width: 1080, height: 1920, objectFit: 'cover'}} />
        ) : s.hold > 0 ? (
          <>
            <Sequence durationInFrames={s.pre}><Video s={s} from={startFrom} /></Sequence>
            <Sequence from={s.pre} durationInFrames={s.hold}>
              <Freeze frame={Math.max(0, s.pre - 1)}><Video s={s} from={startFrom} /></Freeze>
            </Sequence>
            {s.post > 0 && <Sequence from={s.pre + s.hold}><Video s={s} from={startFrom + Math.round(s.pre * rate)} /></Sequence>}
          </>
        ) : (
          <Video s={s} from={startFrom} />
        )}
      </AbsoluteFill>
      {flash > 0 && <AbsoluteFill style={{backgroundColor: `rgba(255,255,255,${flash})`}} />}
    </AbsoluteFill>
  );
};
