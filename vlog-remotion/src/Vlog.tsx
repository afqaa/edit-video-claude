import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {FPS, ITEMS, Item, SAFE, SAFE_BOX, SFX} from './timeline';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const POP = 'VPoppins, system-ui, sans-serif';
const ANTON = 'VAnton, Impact, sans-serif';
const HAND = 'VCaveat, cursive';
const INK = '#1F1A24';

const fontCss = `
@font-face{font-family:VPoppins;font-weight:600;src:url(${staticFile('fonts/poppins-600.woff2')}) format('woff2');}
@font-face{font-family:VPoppins;font-weight:800;src:url(${staticFile('fonts/poppins-800.woff2')}) format('woff2');}
@font-face{font-family:VAnton;src:url(${staticFile('fonts/anton.woff2')}) format('woff2');}
@font-face{font-family:VCaveat;font-weight:700;src:url(${staticFile('fonts/caveat-700.woff2')}) format('woff2');}`;

const useIn = (delay = 0, damping = 12, stiffness = 200) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: f - delay, fps, config: {damping, stiffness}});
};
const useOut = (frames: number, len = 8) => interpolate(useCurrentFrame(), [frames - len, frames], [1, 0], clamp);

// ---------- Hook: judul besar di tengah ----------
const Hook: React.FC<{it: Extract<Item, {kind: 'hook'}>; frames: number}> = ({it, frames}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const out = useOut(frames);
  const sub = useIn(14, 10, 220);
  return (
    <AbsoluteFill style={{opacity: out}}>
      <div style={{position: 'absolute', left: SAFE.left, width: SAFE_BOX.w, top: 760, textAlign: 'center', transform: 'rotate(-4deg)'}}>
        {it.lines.map((l, i) => {
          const p = spring({frame: f - i * 5, fps, config: {damping: 9, stiffness: 230}});
          return (
            <div key={i} style={{fontFamily: ANTON, fontSize: 128, lineHeight: 1.02, color: 'white', letterSpacing: 2, transform: `scale(${p}) translateY(${(1 - p) * 60}px)`, textShadow: '0 8px 0 #FF5C8A, 0 14px 40px rgba(0,0,0,.45)'}}>{l}</div>
          );
        })}
        <div style={{display: 'inline-block', marginTop: 26, background: 'white', color: INK, fontFamily: HAND, fontWeight: 700, fontSize: 64, padding: '4px 34px', borderRadius: 50, transform: `scale(${sub}) rotate(3deg)`, boxShadow: '0 10px 30px rgba(0,0,0,.3)'}}>{it.sub}</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Label bab: kiri atas dalam safe zone ----------
const Chapter: React.FC<{it: Extract<Item, {kind: 'chapter'}>; frames: number}> = ({it, frames}) => {
  const f = useCurrentFrame();
  const p = useIn(0, 14, 170);
  const out = useOut(frames, 10);
  const slide = interpolate(p, [0, 1], [-520, 0]);
  const bar = interpolate(f, [6, 22], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  return (
    <div style={{position: 'absolute', left: SAFE.left, top: SAFE.top + 20, opacity: out, transform: `translateX(${slide + (1 - out) * -80}px)`}}>
      <div style={{display: 'flex', alignItems: 'stretch', borderRadius: 18, overflow: 'hidden', boxShadow: '0 10px 28px rgba(0,0,0,.3)'}}>
        <div style={{background: it.color, color: 'white', fontFamily: ANTON, fontSize: 54, padding: '6px 20px', display: 'flex', alignItems: 'center'}}>{it.num}</div>
        <div style={{background: 'white', color: INK, fontFamily: POP, fontWeight: 800, fontSize: 44, padding: '10px 26px', textTransform: 'uppercase', letterSpacing: 1}}>{it.text}</div>
      </div>
      <div style={{height: 8, marginTop: 10, borderRadius: 4, background: it.color, width: `${bar * 100}%`}} />
    </div>
  );
};

// ---------- Caption cerita: atas garisan safe zone bawah ----------
const Caption: React.FC<{it: Extract<Item, {kind: 'caption'}>; frames: number}> = ({it, frames}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const words = it.text.split(' ');
  const out = useOut(frames, 6);
  return (
    <div style={{position: 'absolute', left: SAFE.left, width: SAFE_BOX.w, bottom: SAFE.bottom + 30, textAlign: 'center', opacity: out}}>
      <div style={{display: 'inline-block', background: 'rgba(20,16,24,.62)', borderRadius: 22, padding: '14px 26px', maxWidth: SAFE_BOX.w}}>
        {words.map((w, i) => {
          const p = spring({frame: f - i * 3, fps, config: {damping: 10, stiffness: 260}});
          return (
            <span key={i} style={{display: 'inline-block', margin: '0 7px', fontFamily: POP, fontWeight: 800, fontSize: 50, lineHeight: 1.3, color: i === words.length - 1 ? '#FFD84D' : 'white', opacity: p > 0.02 ? 1 : 0, transform: `translateY(${(1 - p) * 24}px) scale(${0.6 + 0.4 * p})`}}>{w}</span>
          );
        })}
      </div>
    </div>
  );
};

// ---------- Pin lokasi ----------
const Pin: React.FC<{it: Extract<Item, {kind: 'pin'}>; frames: number}> = ({it, frames}) => {
  const f = useCurrentFrame();
  const drop = useIn(0, 8, 160);
  const card = useIn(8, 12, 200);
  const out = useOut(frames);
  const bob = Math.sin(f / 7) * 6;
  return (
    <div style={{position: 'absolute', left: SAFE.left + 40, top: 520, display: 'flex', alignItems: 'center', gap: 18, opacity: out}}>
      <svg width="110" height="140" viewBox="0 0 110 140" style={{transform: `translateY(${(1 - drop) * -400 + bob}px)`, filter: 'drop-shadow(0 10px 12px rgba(0,0,0,.35))'}}>
        <path d="M55 135 C 20 90 5 70 5 50 A 50 50 0 0 1 105 50 C 105 70 90 90 55 135 Z" fill="#FF4D6D" />
        <circle cx="55" cy="50" r="20" fill="white" />
      </svg>
      <div style={{transform: `scale(${card})`, transformOrigin: 'left center', background: 'white', borderRadius: 22, padding: '12px 28px', boxShadow: '0 10px 30px rgba(0,0,0,.3)'}}>
        <div style={{fontFamily: POP, fontWeight: 800, fontSize: 50, color: INK, lineHeight: 1.1}}>{it.text}</div>
        <div style={{fontFamily: HAND, fontWeight: 700, fontSize: 48, color: '#FF4D6D', lineHeight: 1}}>{it.sub}</div>
      </div>
    </div>
  );
};

// ---------- Callout makanan dengan anak panah ----------
const Callout: React.FC<{it: Extract<Item, {kind: 'callout'}>; frames: number}> = ({it, frames}) => {
  const f = useCurrentFrame();
  const p = useIn(0, 11, 220);
  const out = useOut(frames);
  const draw = interpolate(f, [4, 16], [1, 0], clamp);
  return (
    <div style={{position: 'absolute', left: SAFE.left, top: it.y - 210, width: SAFE_BOX.w, opacity: out}}>
      <div style={{position: 'absolute', left: 0, right: 0, textAlign: 'center'}}>
        <span style={{display: 'inline-block', background: '#FFD84D', color: INK, fontFamily: POP, fontWeight: 800, fontSize: 46, padding: '10px 26px', borderRadius: 16, transform: `scale(${p}) rotate(-3deg)`, boxShadow: '0 8px 24px rgba(0,0,0,.3)'}}>{it.text}</span>
      </div>
      <svg width="200" height="150" viewBox="0 0 200 150" style={{position: 'absolute', left: it.x - SAFE.left - 100, top: 80, transform: it.dir === 'left' ? 'scaleX(-1)' : undefined}}>
        <path d="M30 10 C 60 80, 120 90, 160 130" stroke="white" strokeWidth="9" fill="none" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={draw} style={{filter: 'drop-shadow(0 3px 4px rgba(0,0,0,.5))'}} />
        <path d="M135 132 L 162 132 L 156 104" stroke="white" strokeWidth="9" fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={draw < 0.05 ? 1 : 0} />
      </svg>
    </div>
  );
};

// ---------- Rating bintang ----------
const Rating: React.FC<{it: Extract<Item, {kind: 'rating'}>; frames: number}> = ({it, frames}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const card = useIn(0, 12, 200);
  const out = useOut(frames);
  return (
    <div style={{position: 'absolute', left: SAFE.left, width: SAFE_BOX.w, top: 560, textAlign: 'center', opacity: out}}>
      <div style={{display: 'inline-block', background: 'white', borderRadius: 28, padding: '18px 34px', transform: `scale(${card})`, boxShadow: '0 12px 34px rgba(0,0,0,.3)'}}>
        <div style={{fontFamily: POP, fontWeight: 800, fontSize: 36, color: '#8A8090', letterSpacing: 3, textTransform: 'uppercase'}}>{it.label} rating</div>
        <div style={{display: 'flex', gap: 10, justifyContent: 'center', marginTop: 4}}>
          {[0, 1, 2, 3, 4].map((i) => {
            const s = spring({frame: f - 6 - i * 4, fps, config: {damping: 8, stiffness: 240}});
            return (
              <svg key={i} width="78" height="78" viewBox="0 0 24 24" style={{transform: `scale(${s}) rotate(${(1 - s) * 90}deg)`}}>
                <path d="M12 2l3 6.9 7.5.7-5.7 5 1.7 7.4L12 18.3 5.5 22l1.7-7.4-5.7-5 7.5-.7z" fill="#FFB020" />
              </svg>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// ---------- Sticker tulisan tangan ----------
const Sticker: React.FC<{it: Extract<Item, {kind: 'sticker'}>; frames: number}> = ({it, frames}) => {
  const p = useIn(0, 7, 260);
  const out = useOut(frames);
  return (
    <div style={{position: 'absolute', left: it.x, top: it.y, transform: `translate(-50%,-50%) rotate(${it.rot}deg) scale(${p})`, opacity: out}}>
      <div style={{background: it.color, color: 'white', fontFamily: HAND, fontWeight: 700, fontSize: 78, padding: '0 30px 6px', borderRadius: 20, border: '6px solid white', boxShadow: '0 10px 26px rgba(0,0,0,.3)'}}>{it.text}</div>
    </div>
  );
};

// ---------- End card ----------
const EndCard: React.FC<{frames: number}> = ({frames}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const bg = interpolate(f, [0, 12], [0, 1], clamp);
  const a = useIn(6, 11, 200);
  const b = useIn(16, 10, 220);
  const c = useIn(26, 9, 240);
  const beat = 1 + Math.max(0, Math.sin((f / fps) * Math.PI * 2)) * 0.08;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: 'rgba(15,10,20,.5)', opacity: bg}} />
      <div style={{position: 'absolute', left: SAFE.left, width: SAFE_BOX.w, top: 640, textAlign: 'center'}}>
        <div style={{fontFamily: HAND, fontWeight: 700, fontSize: 80, color: '#FFD84D', transform: `scale(${a}) rotate(-4deg)`}}>terima kasih tengok!</div>
        <div style={{fontFamily: ANTON, fontSize: 120, color: 'white', lineHeight: 1.05, marginTop: 10, transform: `scale(${b})`, textShadow: '0 8px 0 #FF5C8A'}}>JUMPA DI<br />VLOG SETERUSNYA</div>
        <div style={{display: 'inline-flex', alignItems: 'center', gap: 16, marginTop: 50, background: '#FF5C8A', color: 'white', fontFamily: POP, fontWeight: 800, fontSize: 48, padding: '16px 40px', borderRadius: 60, transform: `scale(${c * beat})`, boxShadow: '0 12px 30px rgba(0,0,0,.35)'}}>
          <svg width="50" height="50" viewBox="0 0 24 24"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 5 6.4 5c2 0 3.6 1.1 4.6 2.6h2C14 6.1 15.6 5 17.6 5 21 5 23.1 8.4 21.6 11.8 19.5 16.4 12 21 12 21z" fill="white" /></svg>
          Like & Follow
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Progress bar di bawah header (dalam safe zone) ----------
const Progress: React.FC = () => {
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  return (
    <div style={{position: 'absolute', left: SAFE.left, width: SAFE_BOX.w, top: SAFE.top - 6, height: 6, borderRadius: 3, background: 'rgba(255,255,255,.25)'}}>
      <div style={{width: `${(f / durationInFrames) * 100}%`, height: '100%', borderRadius: 3, background: 'white'}} />
    </div>
  );
};

// ---------- Panduan safe zone (komposisi VlogSafeZone sahaja) ----------
const SafeGuide: React.FC = () => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: SAFE.top, background: 'rgba(255,0,0,.3)'}} />
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: SAFE.bottom, background: 'rgba(255,0,0,.3)'}} />
    <div style={{position: 'absolute', right: 0, top: SAFE.top, bottom: SAFE.bottom, width: SAFE.right, background: 'rgba(255,0,0,.3)'}} />
    <div style={{position: 'absolute', left: 0, top: SAFE.top, bottom: SAFE.bottom, width: SAFE.left, background: 'rgba(255,0,0,.3)'}} />
    <div style={{position: 'absolute', left: SAFE_BOX.x, top: SAFE_BOX.y, width: SAFE_BOX.w, height: SAFE_BOX.h, border: '4px dashed #00FF88'}} />
  </AbsoluteFill>
);

const render = (it: Item, frames: number) => {
  switch (it.kind) {
    case 'hook': return <Hook it={it} frames={frames} />;
    case 'chapter': return <Chapter it={it} frames={frames} />;
    case 'caption': return <Caption it={it} frames={frames} />;
    case 'pin': return <Pin it={it} frames={frames} />;
    case 'callout': return <Callout it={it} frames={frames} />;
    case 'rating': return <Rating it={it} frames={frames} />;
    case 'sticker': return <Sticker it={it} frames={frames} />;
    case 'endcard': return <EndCard frames={frames} />;
  }
};

export const Vlog: React.FC<{showSafeZone: boolean}> = ({showSafeZone}) => {
  const f = useCurrentFrame();
  // zoom perlahan supaya footage 720p terasa hidup
  const zoom = 1 + 0.03 * Math.sin(f / (FPS * 4));
  return (
    <AbsoluteFill style={{background: 'black'}}>
      <style>{fontCss}</style>
      <AbsoluteFill style={{transform: `scale(${zoom})`}}>
        <OffthreadVideo src={staticFile('media/source.mp4')} style={{width: '100%', height: '100%', objectFit: 'cover'}} volume={1} />
      </AbsoluteFill>
      {/* gradient lembut supaya teks putih sentiasa terbaca */}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,.28) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 62%, rgba(0,0,0,.35) 100%)'}} />
      <Progress />
      {ITEMS.map((it, i) => {
        const frames = Math.round(it.dur * FPS);
        return (
          <Sequence key={i} from={Math.round(it.at * FPS)} durationInFrames={frames} layout="none">
            {render(it, frames)}
          </Sequence>
        );
      })}
      {SFX.map((s, i) => (
        <Sequence key={`s${i}`} from={Math.round(s.at * FPS)} layout="none">
          <Audio src={staticFile(`sfx/${s.s}.wav`)} volume={s.v ?? 0.55} />
        </Sequence>
      ))}
      {showSafeZone && <SafeGuide />}
    </AbsoluteFill>
  );
};
