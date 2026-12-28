import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

// at/dur dalam saat video siap; from = saat dalam klip asal; o = titik zoom (%)
type Shot = {at: number; dur: number; src: string; from: number; rate: number; z?: [number, number]; o?: string};
const SHOTS: Shot[] = [
  {at: 1.6, dur: 1.4, src: '4758', from: 0.8, rate: 1, z: [1.08, 1.0]},
  {at: 3, dur: 1, src: '4759', from: 1.0, rate: 1, z: [1.0, 1.05]},
  // 1 Cushion
  {at: 4, dur: 3, src: '4777', from: 0.7, rate: 1.2, z: [1.0, 1.04]},
  {at: 7, dur: 2, src: '4780', from: 0.7, rate: 1.5},
  {at: 9, dur: 1, src: '4780', from: 5.0, rate: 1.5, z: [1.22, 1.26], o: '40% 28%'},
  {at: 10, dur: 1, src: '4780', from: 9.0, rate: 1.5},
  {at: 11, dur: 1, src: '4780', from: 15.6, rate: 1, z: [1.1, 1.14], o: '40% 30%'},
  // 2 Lip liner
  {at: 12, dur: 2, src: '4784', from: 0.9, rate: 1.4},
  {at: 14, dur: 1, src: '4784', from: 5.6, rate: 1.3, z: [1.45, 1.5], o: '34% 33%'},
  {at: 15, dur: 1, src: '4784', from: 9.2, rate: 1.3, z: [1.45, 1.5], o: '34% 33%'},
  // 3 Lip gloss
  {at: 16, dur: 1.5, src: '4785', from: 0.6, rate: 1.5},
  {at: 17.5, dur: 1.5, src: '4785', from: 3.2, rate: 1.4, z: [1.4, 1.45], o: '34% 32%'},
  {at: 19, dur: 1, src: '4785', from: 13.0, rate: 1.3},
  {at: 20, dur: 1, src: '4785', from: 18.2, rate: 1, z: [1.3, 1.36], o: '40% 32%'},
  // 4 Bawah mata
  {at: 21, dur: 2, src: '4786', from: 0.4, rate: 1.5},
  {at: 23, dur: 1, src: '4786', from: 7.2, rate: 1.3, z: [1.5, 1.55], o: '20% 18%'},
  {at: 24, dur: 1, src: '4786', from: 12.4, rate: 1, z: [1.12, 1.16], o: '35% 25%'},
  // 5 Lentik bulu mata
  {at: 25, dur: 2, src: '4787', from: 3.3, rate: 1.4},
  {at: 27, dur: 1, src: '4787', from: 9.4, rate: 1.3, z: [1.25, 1.3], o: '30% 18%'},
  {at: 28, dur: 1, src: '4787', from: 11.6, rate: 1, z: [1.3, 1.35], o: '30% 20%'},
  // 6 Mascara
  {at: 29, dur: 1, src: '4788', from: 0.1, rate: 1.4},
  {at: 30, dur: 2, src: '4788', from: 2.2, rate: 1.4, z: [1.15, 1.2], o: '30% 8%'},
  {at: 32, dur: 1, src: '4788', from: 9.0, rate: 1.3, z: [1.5, 1.55], o: '30% 8%'},
  // Hasil
  {at: 33, dur: 2, src: '4790', from: 0.2, rate: 1, z: [1.12, 1.0], o: '50% 30%'},
  {at: 35, dur: 4, src: '4790', from: 3.6, rate: 1, z: [1.0, 1.04], o: '45% 30%'},
];

const clip = (n: string) => staticFile(`clips/${n}.mp4`);

const ShotView: React.FC<{s: Shot}> = ({s}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const [a, b] = s.z ?? [1.0, 1.03];
  const n = Math.round(s.dur * fps);
  // "punch" kecil pada setiap cut, kemudian push perlahan
  const punch = interpolate(f, [0, 7], [0.045, 0], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <OffthreadVideo muted src={clip(s.src)} trimBefore={Math.round(s.from * fps)} playbackRate={s.rate}
        style={{width: 1080, height: 1920, transformOrigin: s.o ?? '45% 35%', transform: `scale(${interpolate(f, [0, n], [a, b]) + punch})`}} />
    </AbsoluteFill>
  );
};

const Half: React.FC<{src: string; from: number; rate: number; top: number; y: number; dir: number}> = ({src, from, rate, top, y, dir}) => {
  const f = useCurrentFrame();
  const x = interpolate(f, [51, 60], [0, dir * 1080], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.cubic)});
  return (
    <div style={{position: 'absolute', top, left: 0, width: 1080, height: 956, overflow: 'hidden', transform: `translateX(${x}px)`}}>
      <OffthreadVideo muted src={clip(src)} trimBefore={Math.round(from * 30)} playbackRate={rate}
        style={{position: 'absolute', left: 0, top: y, width: 1080, height: 1920, transformOrigin: '45% 25%', transform: `scale(${interpolate(f, [0, 60], [1.0, 1.05])})`}} />
    </div>
  );
};

const SFX: [number, string, number][] = [
  [0, 'shutter', 0.5], [1.75, 'whoosh', 0.45], [2.05, 'pop', 0.5], [2.95, 'shutter', 0.3],
  ...[4, 12, 16, 21, 25, 29, 33].flatMap((c): [number, string, number][] => [[c - 0.3, 'whoosh', 0.5], ...(c < 33 ? [[c + 0.32, 'pop', 0.5] as [number, string, number]] : [])]),
  [11, 'sparkle', 0.3], [20, 'sparkle', 0.4], [28, 'sparkle', 0.35], [33.25, 'chime', 0.45],
  [34.5, 'tape', 0.3], ...[0, 1, 2, 3, 4, 5].map((k): [number, string, number] => [35 + k * 0.25, 'pop', 0.4]), [36.75, 'ding', 0.45],
];

const Guides = () => (
  <AbsoluteFill>
    <div style={{position: 'absolute', left: 64, top: 250, width: 876, height: 1190, border: '4px dashed #0f0'}} />
  </AbsoluteFill>
);

export const Grwm: React.FC<{guides: boolean}> = ({guides}) => {
  const {fps, durationInFrames} = useVideoConfig();
  return (
    <AbsoluteFill style={{background: '#fff6f1'}}>
      {SHOTS.map((s) => (
        <Sequence key={s.at} from={Math.round(s.at * fps)} durationInFrames={Math.round(s.dur * fps)}><ShotView s={s} /></Sequence>
      ))}
      <Sequence durationInFrames={60}>
        <Half src="4777" from={4.0} rate={0.6} top={0} y={0} dir={-1} />
        <Half src="4790" from={4.6} rate={1} top={964} y={0} dir={1} />
      </Sequence>
      <OffthreadVideo muted transparent src={staticFile('overlay.webm')} style={{position: 'absolute', width: 1080, height: 1920}} />
      {guides ? <Guides /> : null}
      <Audio src={staticFile('upbeat-pop.m4a')} trimBefore={18 * fps}
        volume={(f) => 0.75 * interpolate(f, [0, 4, durationInFrames - 45, durationInFrames - 2], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />
      {SFX.map(([t, n, v], i) => (
        <Sequence key={i} from={Math.round(t * fps)}><Audio src={staticFile(`sfx/${n}.wav`)} volume={v} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};
