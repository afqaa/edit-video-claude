import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

// at/dur dalam saat video siap; from = saat dalam klip asal; o = titik zoom (%)
type Shot = {at: number; dur: number; src: string; from: number; rate: number; z?: [number, number]; o?: string};
const SHOTS: Shot[] = [
  // Intro cermin
  {at: 2, dur: 1, src: '4758', from: 1.2, rate: 1, z: [1.08, 1.0]},
  {at: 3, dur: 1, src: '4759', from: 1.0, rate: 1, z: [1.0, 1.05]},
  // 1 Cushion (fokus utama)
  {at: 4, dur: 3, src: '4777', from: 0.9, rate: 1.3, z: [1.0, 1.06]},
  {at: 7, dur: 2, src: '4780', from: 0.7, rate: 1.6},
  {at: 9, dur: 1, src: '4780', from: 5.0, rate: 1.5, z: [1.22, 1.26], o: '60% 28%'},
  {at: 10, dur: 1, src: '4780', from: 9.0, rate: 1.5},
  {at: 11, dur: 1, src: '4780', from: 11.6, rate: 1.4, z: [1.15, 1.19], o: '60% 28%'},
  {at: 12, dur: 2, src: '4780', from: 14.9, rate: 1.2, z: [1.0, 1.1], o: '60% 30%'},
  // 2 Lip liner
  {at: 14, dur: 2, src: '4784', from: 0.9, rate: 1.4},
  {at: 16, dur: 1, src: '4784', from: 5.4, rate: 1.4, z: [1.4, 1.45], o: '66% 33%'},
  {at: 17, dur: 1, src: '4784', from: 9.2, rate: 1.3, z: [1.4, 1.45], o: '66% 33%'},
  // 3 Lip gloss
  {at: 18, dur: 1.5, src: '4785', from: 0.6, rate: 1.5},
  {at: 19.5, dur: 1.5, src: '4785', from: 3.2, rate: 1.4, z: [1.4, 1.45], o: '66% 32%'},
  {at: 21, dur: 1, src: '4785', from: 13.0, rate: 1.3},
  {at: 22, dur: 1, src: '4785', from: 18.2, rate: 1, z: [1.3, 1.36], o: '60% 32%'},
  // 4 Bawah mata
  {at: 23, dur: 2, src: '4786', from: 0.4, rate: 1.5},
  {at: 25, dur: 1, src: '4786', from: 7.2, rate: 1.3, z: [1.4, 1.45], o: '80% 18%'},
  {at: 26, dur: 1, src: '4786', from: 12.4, rate: 1, z: [1.12, 1.16], o: '65% 25%'},
  // 5 Bulu mata
  {at: 27, dur: 2, src: '4787', from: 3.3, rate: 1.4},
  {at: 29, dur: 1, src: '4787', from: 9.4, rate: 1.3, z: [1.25, 1.3], o: '70% 18%'},
  {at: 30, dur: 1, src: '4787', from: 11.5, rate: 1, z: [1.3, 1.35], o: '70% 20%'},
  // 6 Mascara
  {at: 31, dur: 1, src: '4788', from: 0.1, rate: 1.4},
  {at: 32, dur: 2, src: '4788', from: 2.2, rate: 1.4, z: [1.15, 1.2], o: '70% 8%'},
  {at: 34, dur: 1, src: '4788', from: 9.0, rate: 1.5, z: [1.4, 1.45], o: '70% 8%'},
  {at: 35, dur: 1, src: '4788', from: 14.0, rate: 1, z: [1.1, 1.14], o: '50% 25%'},
  // Hasil
  {at: 36, dur: 4, src: '4790', from: 0.1, rate: 1, z: [1.12, 1.0], o: '50% 30%'},
  {at: 40, dur: 4, src: '4790', from: 4.1, rate: 1, z: [1.0, 1.05], o: '55% 30%'},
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
        style={{width: 1080, height: 1920, transformOrigin: s.o ?? '55% 35%', transform: `scale(${interpolate(f, [0, n], [a, b]) + punch})`}} />
    </AbsoluteFill>
  );
};

const Half: React.FC<{src: string; from: number; rate: number; top: number; y: number; hit: number}> = ({src, from, rate, top, y, hit}) => {
  const f = useCurrentFrame();
  return (
    <div style={{position: 'absolute', top, left: 0, width: 1080, height: 956, overflow: 'hidden'}}>
      <OffthreadVideo muted src={clip(src)} trimBefore={Math.round(from * 30)} playbackRate={rate}
        style={{position: 'absolute', left: 0, top: y, width: 1080, height: 1920, transformOrigin: '55% 25%', transform: `scale(${interpolate(f, [0, 60], [1.0, 1.04]) + (f < hit ? 0 : interpolate(f, [hit, hit + 9], [0.08, 0.03], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)}))})`}} />
    </div>
  );
};

const SFX: [number, string, number][] = [
  [0, 'shutter', 0.55], [1, 'ding', 0.4], [2, 'whoosh', 0.45], [2.1, 'pop', 0.5], [3, 'shutter', 0.35],
  ...[4, 14, 23, 36].map((c): [number, string, number] => [c - 0.3, 'whoosh', 0.55]),
  ...[4.32, 7, 9, 12, 14.32, 18, 23.32, 27, 31].map((t): [number, string, number] => [t, 'pop', 0.5]),
  [4.4, 'spray', 0.25], [12.3, 'sparkle', 0.4], [12.6, 'ding', 0.4], [22, 'sparkle', 0.35], [30.2, 'sparkle', 0.3], [35.1, 'sparkle', 0.3],
  [36.25, 'chime', 0.45], [38, 'tape', 0.3],
  ...[0, 1, 2, 3, 4, 5].map((k): [number, string, number] => [38.5 + k * 0.25, 'pop', 0.4]), [41, 'ding', 0.45], [41.5, 'pop', 0.4],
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
        <Half src="4777" from={4.0} rate={0.6} top={0} y={0} hit={0} />
        <Half src="4780" from={14.7} rate={0.7} top={964} y={0} hit={30} />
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
