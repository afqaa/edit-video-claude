import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, OffthreadVideo, random, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {BEAT, FPS, MUSIC, SAFE, SAFE_BOX, SEG_OUT, SFX, toOut, toSrc, TRACK, WIPES} from './timeline';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const EMOJI = '"Noto Color Emoji"';
const POP = `VPoppins, ${EMOJI}, system-ui, sans-serif`;
const ANTON = `VAnton, ${EMOJI}, Impact, sans-serif`;
const HAND = `VCaveat, ${EMOJI}, cursive`;
const INK = '#1F1A24';
const PINK = '#FF5C8A';
const YELLOW = '#FFD84D';
const W = 1080;
const H = 1920;
const CX = SAFE.left + SAFE_BOX.w / 2; // tengah safe zone (bukan tengah skrin)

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

/** Letak children pada masa asal `t` (saat) selama `d` saat, dipetakan ke video yang dipotong. Children dapat `frames`. */
const At: React.FC<{t: number; d: number; children: (frames: number) => React.ReactNode}> = ({t, d, children}) => {
  const s = Math.round((toOut(t, 'start') as number) * FPS);
  const e = Math.round((toOut(t + d, 'end') as number) * FPS);
  const frames = e - s;
  if (frames < 6) return null;
  return (
    <Sequence from={s} durationInFrames={frames} layout="none">
      {children(frames)}
    </Sequence>
  );
};

// =============== HyperFrames-style: Opening title ===============
const OpeningTitle: React.FC<{frames: number}> = ({frames}) => {
  const f = useCurrentFrame();
  const out = useOut(frames, 10);
  const words = ['A DAY OUT', 'WITH ME'];
  const line = interpolate(f, [8, 26], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const sub = useIn(22, 12, 200);
  return (
    <div style={{position: 'absolute', left: SAFE.left, width: SAFE_BOX.w, top: 300, textAlign: 'center', opacity: out, transform: `translateY(${(1 - out) * -40}px)`}}>
      {words.map((w, i) => (
        <div key={i} style={{overflow: 'hidden', height: 150}}>
          <div style={{fontFamily: ANTON, fontSize: 140, lineHeight: '150px', color: 'white', letterSpacing: 4, textShadow: '0 6px 24px rgba(0,0,0,.45)', transform: `translateY(${interpolate(f, [i * 5, i * 5 + 14], [160, 0], {...clamp, easing: Easing.out(Easing.back(1.4))})}px)`}}>
            {i === 1 ? <>WITH <span style={{color: PINK}}>ME</span></> : w}
          </div>
        </div>
      ))}
      <div style={{height: 8, background: YELLOW, borderRadius: 4, width: `${line * 70}%`, margin: '18px auto 0'}} />
      <div style={{fontFamily: HAND, fontWeight: 700, fontSize: 60, color: 'white', marginTop: 8, transform: `scale(${sub})`, textShadow: '0 3px 10px rgba(0,0,0,.5)'}}>mall edition ft. Noah</div>
    </div>
  );
};

// =============== Tag produk (brand) ===============
const ProductTag: React.FC<{frames: number; brand: string; item: string; x: number; y: number; dot?: [number, number]; color?: string}> = ({frames, brand, item, x, y, dot, color = INK}) => {
  const f = useCurrentFrame();
  const p = useIn(4, 12, 220);
  const out = useOut(frames);
  const draw = interpolate(f, [0, 8], [0, 1], clamp);
  const pulse = 1 + 0.25 * Math.sin(f / 4);
  return (
    <AbsoluteFill style={{opacity: out}}>
      {dot && (
        <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
          <line x1={dot[0]} y1={dot[1]} x2={dot[0] + (x - dot[0]) * draw} y2={dot[1] + (y - dot[1]) * draw} stroke="white" strokeWidth={4} />
          <circle cx={dot[0]} cy={dot[1]} r={14 * pulse} fill="rgba(255,255,255,.35)" />
          <circle cx={dot[0]} cy={dot[1]} r={8} fill="white" />
        </svg>
      )}
      <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${p})`, background: 'white', borderRadius: 18, padding: '10px 22px', boxShadow: '0 10px 26px rgba(0,0,0,.3)', whiteSpace: 'nowrap', textAlign: 'center'}}>
        <div style={{fontFamily: POP, fontWeight: 800, fontSize: 40, color, letterSpacing: 2, lineHeight: 1.1}}>{brand}</div>
        <div style={{fontFamily: POP, fontWeight: 600, fontSize: 28, color: '#7A7180', lineHeight: 1.2}}>{item}</div>
      </div>
    </AbsoluteFill>
  );
};

// =============== Stamp "ON POINT ✓" ===============
const Stamp: React.FC<{frames: number; text: string; x: number; y: number; rot?: number; color?: string; size?: number}> = ({frames, text, x, y, rot = -12, color = '#E8304F', size = 96}) => {
  const f = useCurrentFrame();
  const s = interpolate(f, [0, 5], [2.6, 1], {...clamp, easing: Easing.in(Easing.quad)});
  const op = interpolate(f, [0, 3], [0, 1], clamp);
  const shake = f < 9 ? (random(`st${f}`) - 0.5) * 14 : 0;
  const out = useOut(frames);
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s}) translate(${shake}px, ${shake / 2}px)`, opacity: op * out}}>
      <div style={{border: `9px solid ${color}`, outline: `4px solid ${color}`, outlineOffset: 8, borderRadius: 18, padding: '4px 30px', fontFamily: ANTON, fontSize: size, color, background: 'rgba(255,255,255,.88)', letterSpacing: 3, whiteSpace: 'nowrap', lineHeight: 1.15}}>{text}</div>
    </div>
  );
};

// =============== Kabus spray perfume ===============
const Mist: React.FC<{frames: number; x: number; y: number}> = ({frames, x, y}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      {new Array(26).fill(0).map((_, i) => {
        const start = (i % 9) * 2;
        const life = interpolate(f - start, [0, 26], [0, 1], clamp);
        if (life <= 0 || life >= 1) return null;
        const ang = -Math.PI / 2 + (random(`m${i}`) - 0.5) * 1.6;
        const dist = 60 + random(`d${i}`) * 260;
        const r = 8 + random(`r${i}`) * 22;
        return <div key={i} style={{position: 'absolute', left: x + Math.cos(ang) * dist * life, top: y + Math.sin(ang) * dist * life, width: r * 2, height: r * 2, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,255,255,.9), rgba(255,255,255,0) 70%)', opacity: 1 - life, transform: 'translate(-50%,-50%)'}} />;
      })}
    </AbsoluteFill>
  );
};

// =============== Caption (bawah, atas garisan safe zone) ===============
const Caption: React.FC<{frames: number; text: string; hl?: number}> = ({frames, text, hl}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const words = text.split(' ');
  const out = useOut(frames, 6);
  const hi = hl ?? words.length - 1;
  return (
    <div style={{position: 'absolute', left: SAFE.left, width: SAFE_BOX.w, bottom: SAFE.bottom + 30, textAlign: 'center', opacity: out}}>
      <div style={{display: 'inline-block', background: 'rgba(20,16,24,.66)', borderRadius: 22, padding: '14px 26px', maxWidth: SAFE_BOX.w}}>
        {words.map((w, i) => {
          const p = spring({frame: f - i * 2.5, fps, config: {damping: 10, stiffness: 260}});
          return <span key={i} style={{display: 'inline-block', margin: '0 7px', fontFamily: POP, fontWeight: 800, fontSize: 48, lineHeight: 1.3, color: i >= hi ? YELLOW : 'white', opacity: p > 0.02 ? 1 : 0, transform: `translateY(${(1 - p) * 24}px) scale(${0.6 + 0.4 * p})`}}>{w}</span>;
        })}
      </div>
    </div>
  );
};

// =============== Wipe berwarna ===============
const Wipe: React.FC<{colors: [string, string, string]}> = ({colors}) => {
  const f = useCurrentFrame(); // 0..18, tutup penuh pada frame 9
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      {[...colors].map((c, i) => {
        const inP = interpolate(f, [i * 1.5, 8 + i * 0.5], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
        const outP = interpolate(f, [9 + i * 1.5, 18], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
        const x = (1 - inP) * -1.6 * W + outP * 1.6 * W;
        return <div key={i} style={{position: 'absolute', top: -400, left: -300, width: W + 600, height: H + 800, background: c, transform: `translateX(${x}px) skewX(-14deg)`, zIndex: 3 - i}} />;
      })}
    </AbsoluteFill>
  );
};

// =============== Tag outfit yang ikut badan ===============
const trackAt = (tr: [number, number, number][], t: number): [number, number] => {
  const ts = tr.map((p) => p[0]);
  return [interpolate(t, ts, tr.map((p) => p[1]), clamp) * W, interpolate(t, ts, tr.map((p) => p[2]), clamp) * H];
};
const OUTFIT: {key: keyof typeof TRACK; label: string; brand: string; side: 'L' | 'R'; dy: number; delay: number}[] = [
  {key: 'hijab', label: 'Hijab', brand: 'Ezra Scarves', side: 'R', dy: -60, delay: 4},
  {key: 'baju', label: 'Baju & seluar', brand: 'Shopee', side: 'R', dy: 130, delay: 10},
  {key: 'jacket', label: 'Jacket', brand: 'Forever 21', side: 'L', dy: -90, delay: 16},
  {key: 'bag', label: 'Slingbag', brand: 'Tory Burch', side: 'L', dy: 120, delay: 22},
];
const OutfitTags: React.FC<{frames: number; t0: number}> = ({frames, t0}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const out = useOut(frames);
  const t = t0 + f / fps;
  return (
    <AbsoluteFill style={{opacity: out}}>
      {OUTFIT.map((o) => {
        const [ax, ay] = trackAt(TRACK[o.key], t);
        const p = spring({frame: f - o.delay, fps, config: {damping: 12, stiffness: 210}});
        const ly = Math.min(Math.max(ay + o.dy, SAFE.top + 160), H - SAFE.bottom - 60);
        const lx = o.side === 'R' ? 900 : SAFE.left + 6;
        const edge = o.side === 'R' ? lx - 330 : lx + 300;
        return (
          <React.Fragment key={o.key}>
            <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: p}}>
              <polyline points={`${ax},${ay} ${ax + (edge - ax) * 0.5},${ly} ${edge},${ly}`} fill="none" stroke="white" strokeWidth={4} />
              <circle cx={ax} cy={ay} r={10} fill="white" stroke={PINK} strokeWidth={4} />
            </svg>
            <div style={{position: 'absolute', top: ly, [o.side === 'R' ? 'right' : 'left']: o.side === 'R' ? W - lx : lx, transform: `translateY(-50%) scale(${p})`, transformOrigin: o.side === 'R' ? 'right center' : 'left center', background: 'white', borderRadius: 16, padding: '8px 18px', boxShadow: '0 8px 22px rgba(0,0,0,.3)', width: 300, boxSizing: 'border-box'}}>
              <div style={{fontFamily: POP, fontWeight: 600, fontSize: 26, color: '#7A7180', lineHeight: 1.1}}>{o.label}</div>
              <div style={{fontFamily: POP, fontWeight: 800, fontSize: 36, color: INK, lineHeight: 1.15}}>{o.brand}</div>
            </div>
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};

const Banner: React.FC<{frames: number; text: string; color: string; top?: number}> = ({frames, text, color, top = SAFE.top + 30}) => {
  const p = useIn(0, 11, 200);
  const out = useOut(frames);
  return (
    <div style={{position: 'absolute', left: SAFE.left, width: SAFE_BOX.w, top, textAlign: 'center', opacity: out}}>
      <span style={{display: 'inline-block', background: color, color: 'white', fontFamily: ANTON, fontSize: 76, letterSpacing: 3, padding: '4px 34px', borderRadius: 14, transform: `scale(${p}) rotate(-2deg)`, boxShadow: '0 10px 26px rgba(0,0,0,.3)'}}>{text}</span>
    </div>
  );
};

// =============== Kad OOTD Noah ===============
const NoahCard: React.FC<{frames: number}> = ({frames}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = useIn(0, 12, 190);
  const out = useOut(frames);
  const rows = [
    ['T-shirt & jeans', 'Lee Cooper', 'Babyshop'],
    ['Topi', 'Ted Baker', 'Next'],
    ['Kasut', 'New Balance', ''],
  ];
  return (
    <div style={{position: 'absolute', left: SAFE.left + 20, top: 470, width: 560, opacity: out, transform: `translateX(${(1 - p) * -700}px) rotate(-3deg)`}}>
      <div style={{background: '#4D7CFF', color: 'white', fontFamily: ANTON, fontSize: 64, padding: '6px 28px', borderRadius: '22px 22px 0 0', letterSpacing: 2}}>NOAH'S OOTD</div>
      <div style={{background: 'white', borderRadius: '0 0 22px 22px', padding: '12px 28px 18px', boxShadow: '0 14px 34px rgba(0,0,0,.35)'}}>
        {rows.map((r, i) => {
          const q = spring({frame: f - 8 - i * 5, fps, config: {damping: 12, stiffness: 220}});
          return (
            <div key={i} style={{borderBottom: i < 2 ? '2px dashed #E2DDE6' : 'none', padding: '10px 0', opacity: q, transform: `translateX(${(1 - q) * 40}px)`}}>
              <div style={{fontFamily: POP, fontWeight: 600, fontSize: 26, color: '#7A7180'}}>{r[0]}</div>
              <div style={{fontFamily: POP, fontWeight: 800, fontSize: 38, color: INK, lineHeight: 1.15}}>
                {r[1]} {r[2] && <span style={{fontWeight: 600, fontSize: 28, color: '#4D7CFF'}}>({r[2]})</span>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// =============== HyperFrames-style: Location "MALL DAY OUT" ===============
const Location: React.FC<{frames: number}> = ({frames}) => {
  const f = useCurrentFrame();
  const out = useOut(frames, 10);
  const drop = useIn(0, 8, 170);
  const txt = useIn(10, 13, 190);
  const rings = [0, 1, 2].map((i) => ((f + i * 12) % 36) / 36);
  return (
    <div style={{position: 'absolute', left: SAFE.left, width: SAFE_BOX.w, top: 440, textAlign: 'center', opacity: out}}>
      <div style={{position: 'relative', width: 200, height: 220, margin: '0 auto'}}>
        {rings.map((r, i) => <div key={i} style={{position: 'absolute', left: 100 - 90 * r, top: 200 - 30 * r, width: 180 * r, height: 60 * r, borderRadius: '50%', border: '4px solid white', opacity: (1 - r) * drop}} />)}
        <svg width="160" height="200" viewBox="0 0 110 140" style={{position: 'absolute', left: 20, top: 0, transform: `translateY(${(1 - drop) * -500}px)`, filter: 'drop-shadow(0 10px 12px rgba(0,0,0,.35))'}}>
          <path d="M55 135 C 20 90 5 70 5 50 A 50 50 0 0 1 105 50 C 105 70 90 90 55 135 Z" fill={PINK} />
          <circle cx="55" cy="50" r="20" fill="white" />
        </svg>
      </div>
      <div style={{fontFamily: ANTON, fontSize: 130, lineHeight: 1, color: 'white', WebkitTextStroke: `4px ${INK}`, letterSpacing: 4, transform: `scale(${txt})`, textShadow: `0 8px 0 ${PINK}`}}>MALL DAY OUT</div>
      <div style={{display: 'inline-block', marginTop: 16, background: 'white', color: INK, fontFamily: POP, fontWeight: 800, fontSize: 34, padding: '6px 24px', borderRadius: 30, letterSpacing: 4, opacity: txt}}>EDISI DEKO KRISMAS</div>
    </div>
  );
};

// =============== Belon sabun ===============
const Bubbles: React.FC<{frames: number}> = ({frames}) => {
  const f = useCurrentFrame();
  const fade = interpolate(f, [0, 10, frames - 12, frames], [0, 1, 1, 0], clamp);
  return (
    <AbsoluteFill style={{opacity: fade}}>
      {new Array(24).fill(0).map((_, i) => {
        const speed = 2.2 + random(`bs${i}`) * 2.5;
        const r = 30 + random(`br${i}`) * 70;
        const x0 = random(`bx${i}`) * W;
        const y = H + r - ((f * speed + random(`by${i}`) * H * 1.4) % (H * 1.4));
        const x = x0 + Math.sin(f / (14 + i) + i) * 40;
        const hue = (i * 47 + f * 2) % 360;
        return <div key={i} style={{position: 'absolute', left: x, top: y, width: r * 2, height: r * 2, borderRadius: '50%', transform: 'translate(-50%,-50%)', border: '3px solid rgba(255,255,255,.75)', background: `radial-gradient(circle at 32% 30%, rgba(255,255,255,.9) 0 8%, rgba(255,255,255,0) 18%), radial-gradient(circle at 50% 50%, rgba(255,255,255,0) 55%, hsla(${hue},90%,75%,.45) 80%, rgba(255,255,255,.35) 100%)`}} />;
      })}
    </AbsoluteFill>
  );
};

const Clock: React.FC<{frames: number}> = ({frames}) => {
  const f = useCurrentFrame();
  const p = useIn(0, 10, 200);
  const word = useIn(10, 7, 260);
  const out = useOut(frames);
  const min = f * 24; // jarum minit berpusing laju
  const hr = f * 2;
  return (
    <div style={{position: 'absolute', left: SAFE.left, width: SAFE_BOX.w, top: 470, textAlign: 'center', opacity: out}}>
      <svg width="300" height="300" viewBox="-110 -110 220 220" style={{transform: `scale(${p})`, filter: 'drop-shadow(0 12px 18px rgba(0,0,0,.35))'}}>
        <circle r="100" fill="white" stroke={PINK} strokeWidth="12" />
        {new Array(12).fill(0).map((_, i) => <line key={i} x1="0" y1="-80" x2="0" y2="-68" stroke={INK} strokeWidth="6" strokeLinecap="round" transform={`rotate(${i * 30})`} />)}
        <line x1="0" y1="0" x2="0" y2="-45" stroke={INK} strokeWidth="10" strokeLinecap="round" transform={`rotate(${hr})`} />
        <line x1="0" y1="0" x2="0" y2="-72" stroke={PINK} strokeWidth="7" strokeLinecap="round" transform={`rotate(${min})`} />
        <circle r="9" fill={INK} />
      </svg>
      <div style={{fontFamily: ANTON, fontSize: 150, color: YELLOW, lineHeight: 1, marginTop: -10, transform: `scale(${word}) rotate(-6deg)`, WebkitTextStroke: `4px ${INK}`, textShadow: '0 8px 22px rgba(0,0,0,.4)'}}>SEJAM!</div>
    </div>
  );
};

// =============== HyperFrames-style: price tag ===============
const PriceTag: React.FC<{frames: number; price: string; x: number; y: number; color?: string}> = ({frames, price, x, y, color = YELLOW}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const drop = useIn(0, 9, 180);
  const swing = Math.sin(f / 5) * 10 * Math.exp(-f / 30);
  const out = useOut(frames);
  void fps;
  return (
    <div style={{position: 'absolute', left: x, top: y, opacity: out, transform: `translate(-50%, ${(1 - drop) * -300}px) rotate(${swing - 6}deg)`, transformOrigin: '50% -60px'}}>
      <div style={{position: 'absolute', left: '50%', top: -60, width: 3, height: 60, background: 'white'}} />
      <div style={{position: 'relative', background: color, color: INK, fontFamily: ANTON, fontSize: 84, padding: '6px 34px 6px 56px', clipPath: 'polygon(28px 0, 100% 0, 100% 100%, 28px 100%, 0 50%)', letterSpacing: 2, whiteSpace: 'nowrap'}}>
        <div style={{position: 'absolute', left: 20, top: '50%', width: 16, height: 16, borderRadius: '50%', background: 'white', transform: 'translateY(-50%)'}} />
        {price}
      </div>
    </div>
  );
};

// =============== "Food hunting… TAK MENGECEWAKAN ✓" ===============
const Verdict: React.FC<{frames: number}> = ({frames}) => {
  const f = useCurrentFrame();
  const out = useOut(frames);
  const a = useIn(0, 12, 200);
  const typed = Math.floor(interpolate(f, [0, 14], [0, 'Food hunting…'.length], clamp));
  return (
    <div style={{position: 'absolute', left: SAFE.left, width: SAFE_BOX.w, top: 560, textAlign: 'center', opacity: out}}>
      <div style={{fontFamily: HAND, fontWeight: 700, fontSize: 90, color: 'white', textShadow: '0 4px 14px rgba(0,0,0,.6)', opacity: a}}>{'Food hunting…'.slice(0, typed)}</div>
      <Sequence from={16} layout="none">
        <Stamp frames={frames - 16} text="TAK MENGECEWAKAN ✓" x={SAFE_BOX.w / 2} y={230} rot={-6} color="#18A87F" size={70} />
      </Sequence>
    </div>
  );
};

// =============== Kad makanan dengan meter rating ===============
const FoodCard: React.FC<{frames: number; name: string; price: string; score?: number; note?: string; color: string; top?: number}> = ({frames, name, price, score, note, color, top = SAFE.top + 30}) => {
  const f = useCurrentFrame();
  const p = useIn(0, 12, 200);
  const out = useOut(frames);
  const fill = score === undefined ? 0 : interpolate(f, [10, 34], [0, score / 10], {...clamp, easing: Easing.out(Easing.cubic)});
  const shown = Math.round(fill * 10);
  const meterColor = score === undefined ? color : score >= 8 ? '#18A87F' : score >= 4 ? '#FFB020' : '#E8304F';
  return (
    <div style={{position: 'absolute', left: SAFE.left + 10, width: SAFE_BOX.w - 20, top, opacity: out, transform: `translateY(${(1 - p) * -200}px) rotate(${(1 - p) * -6}deg)`}}>
      <div style={{background: 'white', borderRadius: 26, overflow: 'hidden', boxShadow: '0 14px 34px rgba(0,0,0,.35)'}}>
        <div style={{background: color, padding: '10px 26px', display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
          <span style={{fontFamily: POP, fontWeight: 800, fontSize: 30, color: 'white', letterSpacing: 3}}>LUNA LUNA RATING</span>
          <span style={{fontFamily: ANTON, fontSize: 44, color: INK, background: YELLOW, padding: '0 16px', borderRadius: 10}}>{price}</span>
        </div>
        <div style={{padding: '14px 26px 20px'}}>
          <div style={{fontFamily: POP, fontWeight: 800, fontSize: 50, color: INK, lineHeight: 1.15}}>{name}</div>
          {score !== undefined && (
            <div style={{display: 'flex', alignItems: 'center', gap: 18, marginTop: 12}}>
              <div style={{flex: 1, height: 30, borderRadius: 15, background: '#EEE8F0', overflow: 'hidden'}}>
                <div style={{width: `${fill * 100}%`, height: '100%', borderRadius: 15, background: meterColor}} />
              </div>
              <span style={{fontFamily: ANTON, fontSize: 64, color: meterColor, minWidth: 140, textAlign: 'right'}}>{shown}/10</span>
            </div>
          )}
          {note && <div style={{fontFamily: POP, fontWeight: 600, fontSize: 34, color: '#7A7180', marginTop: 6}}>{note}</div>}
        </div>
      </div>
    </div>
  );
};

const SpeechBubble: React.FC<{frames: number; text: string; x: number; y: number}> = ({frames, text, x, y}) => {
  const p = useIn(0, 7, 260);
  const out = useOut(frames);
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-100%) scale(${p}) rotate(4deg)`, transformOrigin: '30% 100%', opacity: out}}>
      <div style={{position: 'relative', background: 'white', borderRadius: 40, padding: '10px 34px', fontFamily: HAND, fontWeight: 700, fontSize: 78, color: PINK, whiteSpace: 'nowrap', boxShadow: '0 10px 24px rgba(0,0,0,.3)'}}>
        {text}
        <div style={{position: 'absolute', left: 50, bottom: -26, width: 0, height: 0, borderLeft: '18px solid transparent', borderRight: '18px solid transparent', borderTop: '30px solid white'}} />
      </div>
    </div>
  );
};

const EmojiRain: React.FC<{frames: number; emoji: string; count?: number}> = ({frames, emoji, count = 26}) => {
  const f = useCurrentFrame();
  const fade = interpolate(f, [frames - 10, frames], [1, 0], clamp);
  return (
    <AbsoluteFill style={{opacity: fade}}>
      {new Array(count).fill(0).map((_, i) => {
        const delay = random(`ed${emoji}${i}`) * 25;
        const sp = 22 + random(`es${emoji}${i}`) * 20;
        const y = -150 + (f - delay) * sp;
        if (f < delay) return null;
        const x = random(`ex${emoji}${i}`) * W;
        const rot = (f - delay) * (random(`er${emoji}${i}`) - 0.5) * 16;
        const size = 70 + random(`ez${emoji}${i}`) * 60;
        return <div key={i} style={{position: 'absolute', left: x, top: y, fontSize: size, fontFamily: EMOJI, transform: `translate(-50%,-50%) rotate(${rot}deg)`}}>{emoji}</div>;
      })}
    </AbsoluteFill>
  );
};

// Glitch: jalur warna & potongan bergerak (video sendiri digoncang dalam Vlog)
const Glitch: React.FC<{frames: number}> = ({frames}) => {
  const f = useCurrentFrame();
  const on = f < frames;
  if (!on) return null;
  return (
    <AbsoluteFill style={{mixBlendMode: 'screen'}}>
      {new Array(7).fill(0).map((_, i) => {
        const y = random(`gy${i}${Math.floor(f / 2)}`) * H;
        const h = 20 + random(`gh${i}${Math.floor(f / 2)}`) * 120;
        const dx = (random(`gx${i}${f}`) - 0.5) * 160;
        const c = i % 3 === 0 ? 'rgba(255,0,80,.55)' : i % 3 === 1 ? 'rgba(0,255,255,.45)' : 'rgba(255,255,255,.35)';
        return <div key={i} style={{position: 'absolute', left: dx, top: y, width: W, height: h, background: c}} />;
      })}
    </AbsoluteFill>
  );
};

// =============== Starburst BUY 1 FREE 1 + barang masuk beg ===============
const Starburst: React.FC<{frames: number; bag: [number, number]}> = ({frames, bag}) => {
  const f = useCurrentFrame();
  const p = useIn(0, 8, 220);
  const out = useOut(frames);
  const pts = new Array(28).fill(0).map((_, i) => {
    const a = (i / 28) * Math.PI * 2;
    const r = i % 2 ? 150 : 210;
    return `${Math.cos(a) * r},${Math.sin(a) * r}`;
  }).join(' ');
  const cx = 690;
  const cy = 600;
  const items = ['🧴', '🧼', '🧴', '💄', '🧴', '🧽'];
  return (
    <AbsoluteFill style={{opacity: out}}>
      <div style={{position: 'absolute', left: cx, top: cy, transform: `translate(-50%,-50%) scale(${p})`}}>
        <svg width="460" height="460" viewBox="-230 -230 460 460" style={{position: 'absolute', left: -230, top: -230, transform: `rotate(${f * 2}deg)`}}>
          <polygon points={pts} fill={YELLOW} stroke="#E8304F" strokeWidth="10" strokeLinejoin="round" />
        </svg>
        <div style={{position: 'relative', width: 300, marginLeft: -150, marginTop: -110, textAlign: 'center', fontFamily: ANTON, color: '#E8304F', lineHeight: 0.95, transform: 'rotate(-8deg)'}}>
          <div style={{fontSize: 92}}>BUY 1</div>
          <div style={{fontSize: 92, color: INK}}>FREE 1</div>
        </div>
      </div>
      {items.map((e, i) => {
        const start = 18 + i * 6;
        const t = interpolate(f, [start, start + 18], [0, 1], {...clamp, easing: Easing.in(Easing.quad)});
        if (t <= 0 || t >= 1) return null;
        const sx = cx + Math.cos(i * 1.1) * 250;
        const sy = cy + Math.sin(i * 1.1) * 250;
        const x = sx + (bag[0] - sx) * t;
        const y = sy + (bag[1] - sy) * t - Math.sin(t * Math.PI) * 220;
        return <div key={i} style={{position: 'absolute', left: x, top: y, fontSize: 96 * (1 - t * 0.5), fontFamily: EMOJI, transform: `translate(-50%,-50%) rotate(${t * 540}deg)`}}>{e}</div>;
      })}
    </AbsoluteFill>
  );
};

// =============== HyperFrames-style: ending TOTAL DAMAGE ===============
const TotalDamage: React.FC<{frames: number}> = ({frames}) => {
  const f = useCurrentFrame();
  const bg = interpolate(f, [0, 10], [0, 1], clamp);
  const a = useIn(4, 11, 200);
  const n = Math.round(interpolate(f, [10, 40], [0, 100], {...clamp, easing: Easing.out(Easing.cubic)}));
  const gone = useIn(44, 7, 260);
  const shake = f >= 44 && f < 54 ? (random(`td${f}`) - 0.5) * 18 : 0;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: 'rgba(15,10,20,.55)', opacity: bg}} />
      <Sequence from={44} layout="none"><EmojiRain frames={frames - 44} emoji="💸" count={22} /></Sequence>
      <div style={{position: 'absolute', left: SAFE.left, width: SAFE_BOX.w, top: 560, textAlign: 'center', transform: `translateX(${shake}px)`}}>
        <div style={{fontFamily: POP, fontWeight: 800, fontSize: 58, color: 'white', letterSpacing: 10, transform: `scale(${a})`}}>TOTAL DAMAGE</div>
        <div style={{fontFamily: ANTON, fontSize: 230, color: YELLOW, lineHeight: 1.05, WebkitTextStroke: `5px ${INK}`, textShadow: '0 10px 0 #E8304F'}}>RM{n}</div>
        <div style={{display: 'inline-block', marginTop: 20, background: '#E8304F', color: 'white', fontFamily: ANTON, fontSize: 100, padding: '0 40px', borderRadius: 20, transform: `scale(${gone}) rotate(-5deg)`}}>GONE 💸</div>
      </div>
    </AbsoluteFill>
  );
};

const Progress: React.FC = () => {
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  return (
    <div style={{position: 'absolute', left: SAFE.left, width: SAFE_BOX.w, top: SAFE.top - 6, height: 6, borderRadius: 3, background: 'rgba(255,255,255,.25)'}}>
      <div style={{width: `${(f / durationInFrames) * 100}%`, height: '100%', borderRadius: 3, background: 'white'}} />
    </div>
  );
};

const SafeGuide: React.FC = () => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: SAFE.top, background: 'rgba(255,0,0,.3)'}} />
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: SAFE.bottom, background: 'rgba(255,0,0,.3)'}} />
    <div style={{position: 'absolute', right: 0, top: SAFE.top, bottom: SAFE.bottom, width: SAFE.right, background: 'rgba(255,0,0,.3)'}} />
    <div style={{position: 'absolute', left: 0, top: SAFE.top, bottom: SAFE.bottom, width: SAFE.left, background: 'rgba(255,0,0,.3)'}} />
    <div style={{position: 'absolute', left: SAFE_BOX.x, top: SAFE_BOX.y, width: SAFE_BOX.w, height: SAFE_BOX.h, border: '4px dashed #00FF88'}} />
  </AbsoluteFill>
);

// Zoom kamera: denyut ikut beat + zoom ke muka masa review air coklat + goncangan glitch
const GLITCH = {t: 100.35, d: 0.9};
const FACE = {t: 100.35, d: 2.75, origin: '35% 15%', scale: 1.38};
const useCamera = () => {
  const f = useCurrentFrame();
  const t = toSrc(f / FPS);
  const since = ((t - BEAT.phase) % BEAT.period + BEAT.period) % BEAT.period;
  const beat = 1 + 0.022 * Math.exp(-since / 0.11);
  const face = interpolate(t, [FACE.t, FACE.t + 0.35, FACE.t + FACE.d - 0.25, FACE.t + FACE.d], [1, FACE.scale, FACE.scale, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const g = t >= GLITCH.t && t < GLITCH.t + GLITCH.d;
  const jx = g ? (random(`cx${f}`) - 0.5) * 40 : 0;
  const jy = g ? (random(`cy${f}`) - 0.5) * 16 : 0;
  const inFace = t >= FACE.t - 0.1 && t < FACE.t + FACE.d + 0.1;
  return {transform: `translate(${jx}px, ${jy}px) scale(${beat * face})`, transformOrigin: inFace ? FACE.origin : '50% 50%', filter: g && f % 3 === 0 ? 'saturate(2.2) hue-rotate(40deg)' : undefined};
};

export const Vlog: React.FC<{showSafeZone: boolean}> = ({showSafeZone}) => {
  const cam = useCamera();
  return (
    <AbsoluteFill style={{background: 'black'}}>
      <style>{fontCss}</style>
      <AbsoluteFill style={cam}>
        {SEG_OUT.map((sg, i) => {
          const len = Math.round(sg.len * FPS);
          return (
            <Sequence key={i} from={Math.round(sg.out * FPS)} durationInFrames={len}>
              <OffthreadVideo src={staticFile('media/source.mp4')} startFrom={Math.round(sg.src * FPS)} style={{width: '100%', height: '100%', objectFit: 'cover'}} volume={(fr) => interpolate(fr, [0, 3, len - 3, len], [0, 1, 1, 0], clamp)} />
            </Sequence>
          );
        })}
        {/* tag yang melekat pada badan, ikut gerak kamera */}
        <At t={21.0} d={2.95}>{(n) => <OutfitTags frames={n} t0={21.0} />}</At>
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,.28) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 62%, rgba(0,0,0,.35) 100%)'}} />
      <Progress />

      {/* ---- Makeup ---- */}
      <At t={0.15} d={4.2}>{(n) => <OpeningTitle frames={n} />}</At>
      <At t={0.9} d={4.6}>{(n) => <ProductTag frames={n} brand="YSL" item="Palette blusher" x={CX} y={1250} />}</At>

      {/* ---- Tudung & perfume ---- */}
      <At t={9.3} d={4.0}>{(n) => <Caption frames={n} text="Tudung simple, tutup dada" hl={3} />}</At>
      <At t={11.35} d={1.95}>{(n) => <Stamp frames={n} text="ON POINT ✓" x={CX} y={700} />}</At>
      <At t={13.3} d={3.4}>{(n) => <ProductTag frames={n} brand="YSL" item="Perfume" x={680} y={760} dot={[520, 1000]} />}</At>
      <At t={13.35} d={1.4}>{(n) => <Mist frames={n} x={520} y={1000} />}</At>

      {/* ---- Outfit check ---- */}
      <At t={21.05} d={2.9}>{(n) => <Banner frames={n} text="OUTFIT CHECK" color={PINK} />}</At>
      <At t={23.95} d={2.95}>{(n) => <NoahCard frames={n} />}</At>

      {/* ---- Mall + belon sabun ---- */}
      <At t={27.25} d={4.6}>{(n) => <Location frames={n} />}</At>
      <At t={33.9} d={9.3}>{(n) => <Bubbles frames={n} />}</At>
      <At t={34.1} d={3.3}>{(n) => <Caption frames={n} text="Noah main belon sabun" hl={2} />}</At>
      <At t={37.5} d={5.4}>{(n) => <Clock frames={n} />}</At>

      {/* ---- Lunch: Hometown Hainan Coffee ---- */}
      <At t={44.6} d={3.0}>{(n) => <Caption frames={n} text="Lepas main baru pergi lunch, perut dah lapar" hl={5} />}</At>
      <At t={47.7} d={3.3}>{(n) => <Caption frames={n} text="First time makan kat Hometown Hainan Coffee" hl={4} />}</At>
      <At t={49.2} d={1.75}>{(n) => <PriceTag frames={n} price="RM7.90" x={420} y={760} />}</At>
      <At t={51.05} d={1.85}>{(n) => <PriceTag frames={n} price="RM19.90" x={CX} y={560} color="#FFFFFF" />}</At>
      <At t={56.6} d={3.9}>{(n) => <Caption frames={n} text="Nasib baik sedap" hl={2} />}</At>
      <At t={61.1} d={3.8}>{(n) => <Caption frames={n} text="Buat susu Noah dulu" hl={2} />}</At>

      {/* ---- Dessert ---- */}
      <At t={71.8} d={3.3}>{(n) => <Verdict frames={n} />}</At>

      {/* ---- Luna Luna ---- */}
      <At t={75.6} d={4.3}>{(n) => <Banner frames={n} text="LUNA LUNA RATING" color="#9B5CFF" top={640} />}</At>
      <At t={83.05} d={3.05}>{(n) => <FoodCard frames={n} name="Kid's Cheese Burger" price="RM12.90" note="One set dengan air mango" color="#4D7CFF" />}</At>
      <At t={84.0} d={2.1}>{(n) => <SpeechBubble frames={n} text="sedap wehh!" x={720} y={1000} />}</At>
      <At t={86.25} d={3.9}>{(n) => <FoodCard frames={n} name="Pasta Gochujang" price="RM14.50" score={5} note="🌶️ Mild spicy" color="#FF7A3D" />}</At>
      <At t={96.3} d={1.9}>{(n) => <EmojiRain frames={n} emoji="🧀" />}</At>
      <At t={95.75} d={2.45}>{(n) => <FoodCard frames={n} name="Cheese Fries" price="RM8.90" score={10} color="#FFB020" />}</At>
      <At t={98.25} d={4.9}>{(n) => <FoodCard frames={n} name="Chocolate Ais" price="RM9.50" score={1} color="#7A4A2E" top={1180} />}</At>
      <At t={GLITCH.t} d={GLITCH.d}>{(n) => <Glitch frames={n} />}</At>

      {/* ---- Watson ---- */}
      <At t={104.0} d={4.3}>{(n) => <Caption frames={n} text="Watson ada buy 1 free 1, jimat duit poket" hl={6} />}</At>
      <At t={108.5} d={3.4}>{(n) => <Starburst frames={n} bag={[560, 1450]} />}</At>
      <At t={112.2} d={3.9}>{(n) => <Caption frames={n} text="Lupa nak buat video grocery shopping, next time ya" hl={6} />}</At>

      {/* ---- Ending ---- */}
      <At t={118.9} d={4.9}>{(n) => <TotalDamage frames={n} />}</At>

      {/* ---- Wipes ---- */}
      {WIPES.map((w, i) => (
        <Sequence key={`w${i}`} from={Math.round((toOut(w.at, 'start') as number) * FPS) - 9} durationInFrames={19} layout="none">
          <Wipe colors={w.colors} />
        </Sequence>
      ))}

      {/* ---- Audio ---- */}
      <At t={MUSIC.from} d={MUSIC.to - MUSIC.from}>{(n) => <Audio src={staticFile(MUSIC.src)} volume={(fr) => MUSIC.volume * interpolate(fr, [0, 10, n - 24, n], [0, 1, 1, 0], clamp)} />}</At>
      {WIPES.map((w, i) => (
        <Sequence key={`ws${i}`} from={Math.round((toOut(w.at, 'start') as number) * FPS) - 8} layout="none">
          <Audio src={staticFile('sfx/whoosh.wav')} volume={0.45} />
        </Sequence>
      ))}
      {SFX.map((s, i) => {
        const o = toOut(s.at, 'point');
        if (o === null) return null;
        return (
          <Sequence key={`s${i}`} from={Math.round(o * FPS)} layout="none">
            <Audio src={staticFile(`sfx/${s.s}.wav`)} volume={s.v ?? 0.55} />
          </Sequence>
        );
      })}
      {showSafeZone && <SafeGuide />}
    </AbsoluteFill>
  );
};
