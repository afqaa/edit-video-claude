import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

// at/dur dalam saat video siap; from = saat dalam klip asal; o = titik zoom (%)
type Shot = {at: number; dur: number; src: string; from: number; rate: number; z?: [number, number]; o?: string; still?: boolean};
const SHOTS: Shot[] = [
  {at: 3.7, dur: 1.3, src: '4758', from: 0.9, rate: 1, z: [1.08, 1.0]},
  {at: 5, dur: 1, src: '4759', from: 1.0, rate: 1, z: [1.0, 1.05]},
  // Produk: tunjuk, buka perlahan (callout cermin & puff), tekan puff
  {at: 6, dur: 1.5, src: '4777', from: 0.9, rate: 1.17, z: [1.0, 1.0]},
  {at: 7.5, dur: 2, src: '4777', from: 2.65, rate: 0.3, z: [1.0, 1.0], still: true},
  {at: 9.5, dur: 1.5, src: '4777', from: 3.5, rate: 1.0, z: [1.05, 1.1], o: '70% 55%'},
  // Guna
  {at: 11, dur: 2, src: '4780', from: 0.7, rate: 1.6},
  {at: 13, dur: 1, src: '4780', from: 5.0, rate: 1.5, z: [1.22, 1.26], o: '60% 28%'},
  {at: 14, dur: 1, src: '4780', from: 7.0, rate: 1.5, z: [1.1, 1.14], o: '60% 28%'},
  {at: 15, dur: 1, src: '4780', from: 9.0, rate: 1.5},
  {at: 16, dur: 1, src: '4780', from: 11.6, rate: 1.4, z: [1.15, 1.19], o: '60% 28%'},
  {at: 17, dur: 2, src: '4780', from: 14.9, rate: 1.2, z: [1.0, 1.1], o: '60% 30%'},
  // (19-22: Compare)
  // Look penuh, 1 saat setiap satu
  {at: 22, dur: 1, src: '4784', from: 5.4, rate: 1.5, z: [1.35, 1.4], o: '66% 33%'},
  {at: 23, dur: 0.5, src: '4785', from: 3.4, rate: 1.5, z: [1.4, 1.45], o: '66% 32%'},
  {at: 23.5, dur: 0.5, src: '4785', from: 18.2, rate: 1, z: [1.3, 1.36], o: '60% 32%'},
  {at: 24, dur: 1, src: '4786', from: 7.2, rate: 1.5, z: [1.4, 1.45], o: '80% 18%'},
  {at: 25, dur: 0.5, src: '4787', from: 4.0, rate: 1.4, z: [1.15, 1.2], o: '70% 18%'},
  {at: 25.5, dur: 0.5, src: '4787', from: 11.5, rate: 1, z: [1.3, 1.35], o: '70% 20%'},
  {at: 26, dur: 1, src: '4788', from: 9.0, rate: 1.5, z: [1.4, 1.45], o: '70% 8%'},
  {at: 27, dur: 3, src: '4790', from: 0.1, rate: 1, z: [1.12, 1.0], o: '50% 30%'},
  {at: 30, dur: 4, src: '4790', from: 4.1, rate: 1, z: [1.0, 1.05], o: '55% 30%'},
];

const clip = (n: string) => staticFile(`clips/${n}.mp4`);

const ShotView: React.FC<{s: Shot}> = ({s}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const [a, b] = s.z ?? [1.0, 1.03];
  const n = Math.round(s.dur * fps);
  // "punch" kecil pada setiap cut, kemudian push perlahan
  const punch = s.still ? 0 : interpolate(f, [0, 7], [0.045, 0], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const vid = {width: 1080, height: 1920, transformOrigin: s.o ?? '55% 35%', transform: `scale(${interpolate(f, [0, n], [a, b]) + punch})`};
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <OffthreadVideo muted src={clip(s.src)} trimBefore={Math.round(s.from * fps)} playbackRate={s.rate} style={vid} />
      {s.src === '4790' ? (
        <>
          <OffthreadVideo muted transparent src={staticFile('behind.webm')} trimBefore={Math.round((2 + s.at - 27) * fps)} style={{position: 'absolute', width: 1080, height: 1920}} />
          <OffthreadVideo muted transparent src={staticFile('cut4790.webm')} trimBefore={Math.round(s.from * fps)} style={{...vid, position: 'absolute'}} />
        </>
      ) : null}
    </AbsoluteFill>
  );
};

const Half: React.FC<{src: string; from: number; rate: number; top: number; y: number; hit: number}> = ({src, from, rate, top, y, hit}) => {
  const f = useCurrentFrame();
  return (
    <div style={{position: 'absolute', top, left: 0, width: 1080, height: 956, overflow: 'hidden'}}>
      <OffthreadVideo muted src={clip(src)} trimBefore={Math.round(from * 30)} playbackRate={rate}
        style={{position: 'absolute', left: 0, top: y, width: 1080, height: 1920, transformOrigin: '55% 0%', transform: `scale(${interpolate(f, [0, 60], [1.16, 1.2]) + (f < hit ? 0 : interpolate(f, [hit, hit + 9], [0.08, 0.03], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)}))})`}} />
    </div>
  );
};

// Slider sebelum/selepas: selepas di kiri garis, sebelum di kanan
const Compare: React.FC = () => {
  const f = useCurrentFrame();
  const e = interpolate(f, [6, 36, 45, 63], [0, 88, 88, 50], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
  const vid = {position: 'absolute', width: 1080, height: 1920, transformOrigin: '60% 28%', transform: `scale(${interpolate(f, [0, 90], [1.08, 1.13])})`} as const;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <OffthreadVideo muted src={clip('4777')} trimBefore={143} playbackRate={0.12} style={vid} />
      <AbsoluteFill style={{clipPath: `inset(0 ${100 - e}% 0 0)`}}>
        <OffthreadVideo muted src={clip('4780')} trimBefore={468} playbackRate={0.3} style={vid} />
      </AbsoluteFill>
      <div style={{position: 'absolute', top: 0, height: 1920, width: 5, left: `${e}%`, marginLeft: -2, background: '#fff6f1', opacity: e > 0.5 ? 1 : 0}}>
        <svg viewBox="0 0 100 100" width={96} height={96} style={{position: 'absolute', left: -46, top: 860}}>
          <circle cx={50} cy={50} r={46} fill="#fff6f1" />
          <path d="M38 34 L22 50 L38 66 M62 34 L78 50 L62 66" fill="none" stroke="#a90f63" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </AbsoluteFill>
  );
};

const SFX: [number, string, number][] = [
  [0, 'shutter', 0.55], [1, 'ding', 0.4],
  ...[2, 4, 22, 27].map((c): [number, string, number] => [c - 0.3, 'whoosh', 0.55]),
  [2.5, 'drop', 0.3], [2.75, 'sparkle', 0.35], [5, 'shutter', 0.35],
  ...[4.32, 6.32, 7.8, 8.3, 9.5, 11.7, 17, 22.32, 23, 24, 25, 26].map((t): [number, string, number] => [t, 'pop', 0.5]),
  [13.15, 'pop', 0.3], [13.45, 'pop', 0.3], [13.75, 'pop', 0.3], [6.4, 'spray', 0.25], [17.08, 'ding', 0.3], [17.3, 'sparkle', 0.35], [18, 'shutter', 0.6], [18.02, 'ding', 0.35], [19.2, 'whoosh', 0.45], [20.5, 'whoosh', 0.35], [23.5, 'sparkle', 0.3],
  [27.25, 'chime', 0.45], [29, 'tape', 0.3], ...[29.6, 29.9, 30.2].map((t): [number, string, number] => [t, 'pop', 0.45]), [31, 'ding', 0.45], [31.5, 'pop', 0.4],
];

// Freeze-frame: orang jadi sticker atas latar HyperFrames
const Freeze: React.FC = () => {
  const f = useCurrentFrame();
  const k = interpolate(f, [0, 8], [1.1, 1.0], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  return (
    <AbsoluteFill>
      <OffthreadVideo muted src={staticFile('behind.webm')} style={{width: 1080, height: 1920}} />
      <Img src={staticFile('freeze.png')} style={{position: 'absolute', width: 1080, height: 1920, transformOrigin: '55% 100%', transform: `scale(${k + f * 0.0008})`, filter: 'drop-shadow(0 20px 44px rgba(50,4,30,.6))'}} />
      <AbsoluteFill style={{background: '#fff6f1', opacity: interpolate(f, [0, 5], [0.7, 0], {extrapolateRight: 'clamp'})}} />
    </AbsoluteFill>
  );
};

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
      <Sequence from={570} durationInFrames={90}><Compare /></Sequence>
      <Sequence from={540} durationInFrames={30}><Freeze /></Sequence>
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
