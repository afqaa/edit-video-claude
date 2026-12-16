import React from 'react';
import {
  AbsoluteFill, Audio, Freeze, Img, OffthreadVideo, Sequence, continueRender, delayRender,
  interpolate, spring, staticFile, useCurrentFrame, useVideoConfig,
} from 'remotion';
import tl from './timeline.json';

type Seg = (typeof tl.segs)[number] & {
  zoom?: number[]; freeze?: number[]; speed?: number; whip?: boolean; fadeOut?: number; ss?: number;
  caps?: (string | number)[][];
};

// ------------------------------------------------------------ font
const fontHandle = delayRender('font');
const face = new FontFace('InterX', `url(${staticFile('fonts/Inter-ExtraBold.otf')})`);
face.load().then((f) => { (document.fonts as any).add(f); continueRender(fontHandle); });

const WHITE = '#ffffff';
const YEL = '#FFD54A';
const FAMILY = "InterX, 'Noto Color Emoji', sans-serif";
const EMOJI_RE = /(\p{Extended_Pictographic})/u;

// ------------------------------------------------------------ captions
type Run = [string, string];
type CapDef = {
  lines: Run[][]; y: number; size: number; stroke?: number; stagger?: number; rotate?: number;
  extra?: (f: number, fps: number) => React.ReactNode;
};

const Arrow: React.FC<{f: number; x0: number; y0: number; x1: number; y1: number; start: number}> = ({f, x0, y0, x1, y1, start}) => {
  const p = interpolate(f, [start, start + 8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  if (p <= 0) return null;
  const len = Math.hypot(x1 - x0, y1 - y0);
  const ang = Math.atan2(y1 - y0, x1 - x0);
  const head = (s: number) => `${x1},${y1} ${x1 + 42 * Math.cos(ang + s)},${y1 + 42 * Math.sin(ang + s)}`;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      {[{w: 16, c: 'rgba(0,0,0,.75)'}, {w: 9, c: YEL}].map(({w, c}) => (
        <g key={w} stroke={c} strokeWidth={w} strokeLinecap="round" fill="none">
          <line x1={x0} y1={y0} x2={x1} y2={y1} strokeDasharray={len} strokeDashoffset={len * (1 - p)} />
          {p >= 1 && <><polyline points={head(2.6)} /><polyline points={head(-2.6)} /></>}
        </g>
      ))}
    </svg>
  );
};

const CardBox: React.FC<{f: number}> = ({f}) => (
  <div style={{
    position: 'absolute', left: 80, top: 520, width: 920, height: 860, borderRadius: 40,
    background: 'rgba(12,10,10,0.69)', opacity: interpolate(f, [0, 6], [0, 1], {extrapolateRight: 'clamp'}),
    boxShadow: '0 20px 60px rgba(0,0,0,.35)',
  }} />
);

const CAPS: Record<string, CapDef> = {
  hook: {lines: [[['JANGAN TENGOK', WHITE]], [['KALAU TENGAH', WHITE]], [['LAPAR', YEL], [' 😭', WHITE]]], y: 300, size: 100, stagger: 0.2},
  set: {lines: [[['MINI ', WHITE], ['TTEOKBOKKI', YEL], [' SET', WHITE]]], y: 330, size: 74, stroke: 8},
  gimmari_call: {lines: [[['GIMMARI ', YEL], ['x2', WHITE]]], y: 330, size: 80, stroke: 8,
    extra: (f) => <Arrow f={f} x0={700} y0={450} x1={930} y1={600} start={6} />},
  sedap: {lines: [[['EH… ', WHITE], ['SEDAP', YEL], [' PULA!', WHITE]]], y: 1180, size: 96},
  pedas: {lines: [[['PEDAS', YEL], ['!! 🥵', WHITE]]], y: 1150, size: 150, stroke: 12, rotate: -4},
  fokus: {lines: [[['AKU DAH HILANG', WHITE]], [['FOKUS', YEL], [' 😂', WHITE]]], y: 1150, size: 96},
  layan: {lines: [[['PART NI MEMANG', WHITE]], [['KENA ', WHITE], ['LAYAN', YEL], [' 🎧', WHITE]]], y: 330, size: 72, stroke: 8},
  gimmari: {lines: [[['GIMMARI ', YEL], ['RANGUP', WHITE]]], y: 1180, size: 80, stroke: 8},
  diet: {lines: [[['DIET? ', WHITE]], [['ESOK', YEL], [' KITA FIKIR.', WHITE]]], y: 1150, size: 96},
  card: {lines: [[['K FRY URBAN KOREAN', '#e1e1e1']], [['Mini Tteokbokki Set', WHITE]], [['RM26.90', YEL]],
    [['+ Ramyeon  RM5.30', WHITE]], [['TOTAL  RM32.20', YEL]], [['termasuk SST + SVC', '#d7d7d7']]],
    y: 585, size: 70, stroke: 6, stagger: 0.08, extra: (f) => <CardBox f={f} />},
  lapar: {lines: [[['SIAPA TENGOK NI', WHITE]], [['TERUS ', WHITE], ['LAPAR', YEL], ['?', WHITE]]], y: 1150, size: 92},
};

const RunText: React.FC<{text: string; color: string; stroke: number}> = ({text, color, stroke}) => (
  <>
    {text.split(EMOJI_RE).filter(Boolean).map((part, i) =>
      EMOJI_RE.test(part) ? (
        <span key={i} style={{WebkitTextStroke: 0, textShadow: 'none', fontSize: '0.95em', marginLeft: 4}}>{part}</span>
      ) : (
        <span key={i} style={{color, WebkitTextStroke: `${stroke * 2}px #000`, paintOrder: 'stroke fill'}}>{part}</span>
      ),
    )}
  </>
);

const Caption: React.FC<{name: string; dur: number}> = ({name, dur}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const c = CAPS[name];
  const stroke = c.stroke ?? 9;
  const out = interpolate(f, [dur - 5, dur], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{opacity: out}}>
      {c.extra?.(f, fps)}
      <div style={{position: 'absolute', top: c.y, left: 0, width: 1080, display: 'flex', flexDirection: 'column',
        alignItems: 'center', gap: c.size * 0.12, transform: `rotate(${c.rotate ?? 0}deg)`}}>
        {c.lines.map((runs, i) => {
          const lf = f - i * (c.stagger ?? 0.12) * fps;
          const sp = spring({frame: lf, fps, config: {damping: 9, stiffness: 190, mass: 0.6}});
          const op = interpolate(lf, [0, 2], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
          return (
            <div key={i} style={{
              fontFamily: FAMILY, fontSize: c.size, lineHeight: 1.12, whiteSpace: 'nowrap', maxWidth: 920,
              letterSpacing: 0.5, textShadow: '0 7px 0 rgba(0,0,0,.45)',
              transform: `scale(${0.55 + 0.45 * sp})`, opacity: op,
            }}>
              {runs.map(([t, col], j) => <RunText key={j} text={t} color={col} stroke={stroke} />)}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------ clips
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

const Clip: React.FC<{s: Seg}> = ({s}) => {
  const f = useCurrentFrame();
  const startFrom = Math.round((s.ss ?? 0) * 30);
  const inFreeze = s.hold > 0 && f >= s.pre && f < s.pre + s.hold;
  const zf = f < s.pre || !s.hold ? f : f < s.pre + s.hold ? s.pre : f - s.hold;
  let {z, cy} = zoomAt(s, zf);
  let tx = 0, ty = 0, blur = 0, flash = 0;
  if (s.src === 'P') { z = 1 + 0.0015 * f; cy = 0.5; }
  if (inFreeze) {
    const ff = f - s.pre;
    if (ff < 10) { tx = 18 * Math.sin(ff * 3); ty = 14 * Math.cos(ff * 2.6); }
    flash = interpolate(ff, [0, 4], [0.35, 0], {extrapolateRight: 'clamp'});
    z *= 1.04;
  }
  if (s.whip) {
    tx += interpolate(f, [0, 6], [170, 0], {extrapolateRight: 'clamp'});
    blur = interpolate(f, [0, 6], [16, 0], {extrapolateRight: 'clamp'});
  }
  let opacity = 1;
  if (s.fadeOut) opacity = interpolate(f, [s.frames - s.fadeOut * 30, s.frames], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const rate = s.speed ?? 1;
  return (
    <AbsoluteFill style={{backgroundColor: '#000', overflow: 'hidden'}}>
      <AbsoluteFill style={{
        transform: `translate(${tx}px, ${ty}px) scale(${z})`, transformOrigin: `50% ${cy * 100}%`,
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

// ------------------------------------------------------------ main
export const KFry: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: '#000'}}>
    {(tl.segs as Seg[]).map((s) => (
      <Sequence key={s.id} from={s.start} durationInFrames={s.frames} name={s.id}>
        <Clip s={s} />
        {(s.caps ?? []).map(([name, st, end]) => {
          const from = Math.round((st as number) * 30);
          const dur = (end !== undefined ? Math.round((end as number) * 30) : s.frames) - from;
          return (
            <Sequence key={name as string} from={from} durationInFrames={dur} name={`cap:${name}`}>
              <Caption name={name as string} dur={dur} />
            </Sequence>
          );
        })}
      </Sequence>
    ))}
    <Audio src={staticFile('audio.wav')} />
  </AbsoluteFill>
);
