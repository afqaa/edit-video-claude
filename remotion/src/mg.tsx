/* Motion-graphics kit v2: cards, doodles, stickers, wipes, confetti. */
import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, useIn, useOut } from "./graphics";

export const P = {
  pink: "#FF7FA8",
  teal: "#22B8B0",
  purple: "#6C5CE7",
  green: "#2FB36E",
  sun: C.sun,
  coral: C.coral,
};

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.out(Easing.cubic);
const pad = (n: number) => String(n).padStart(2, "0");
const rnd = (i: number, seed: number) => { const v = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453; return v - Math.floor(v); };

/* ---------- 4-point sparkle stars that pop and twinkle ---------- */
const STAR = "M0,-1 C0.1,-0.1 0.1,-0.1 1,0 C0.1,0.1 0.1,0.1 0,1 C-0.1,0.1 -0.1,0.1 -1,0 C-0.1,-0.1 -0.1,-0.1 0,-1Z";
export const Sparkles: React.FC<{ at: number; x: number; y: number; color?: string; size?: number; spots?: [number, number, number][] }> = ({
  at, x, y, color = "#fff", size = 46, spots = [[0, 0, 1], [52, -34, 0.6], [-34, 44, 0.5]],
}) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f < at) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0, pointerEvents: "none" }}>
      {spots.map(([dx, dy, k], i) => {
        const s = spring({ frame: f - at - i * 3, fps, config: { damping: 7, mass: 0.4, stiffness: 200 } });
        const tw = 0.85 + 0.15 * Math.sin((f - at) / 3 + i * 2);
        const sz = size * k * s * tw;
        return (
          <svg key={i} width={sz * 2 + 2} height={sz * 2 + 2} viewBox="-1.05 -1.05 2.1 2.1"
            style={{ position: "absolute", left: dx - sz, top: dy - sz, transform: `rotate(${(f - at) * 1.5 + i * 20}deg)`, filter: "drop-shadow(0 2px 6px rgba(0,0,0,.35))" }}>
            <path d={STAR} fill={color} />
          </svg>
        );
      })}
    </div>
  );
};

/* ---------- hand-drawn squiggle underline that draws itself ---------- */
const Squiggle: React.FC<{ at: number; color: string; width?: string }> = ({ at, color, width = "100%" }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [at, at + 12], [0, 1], { ...clamp, easing: ease });
  return (
    <svg viewBox="0 0 300 20" preserveAspectRatio="none" style={{ position: "absolute", left: 0, bottom: -18, width, height: 20, overflow: "visible" }}>
      <path d="M4 12 Q 40 2 75 11 T 150 11 T 225 11 T 296 9" stroke={color} strokeWidth={7} fill="none" strokeLinecap="round"
        vectorEffect="non-scaling-stroke" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />
    </svg>
  );
};

/* ---------- animated check-box tick ---------- */
export const Tick: React.FC<{ at: number; size?: number; color?: string }> = ({ at, size = 56, color = P.green }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = interpolate(f, [at, at + 8], [0, 1], { ...clamp, easing: ease });
  const pop = spring({ frame: f - at, fps, config: { damping: 8, mass: 0.4 } });
  const sc = f < at ? 1 : 1 + 0.2 * Math.sin(Math.PI * Math.min(1, pop));
  return (
    <svg width={size} height={size} viewBox="0 0 56 56" style={{ flex: "none", transform: `scale(${sc})` }}>
      <rect x={3} y={3} width={50} height={50} rx={14} fill={p > 0 ? color : "rgba(58,42,28,.08)"} stroke={p > 0 ? color : "rgba(58,42,28,.35)"} strokeWidth={4} />
      <path d="M14 29 L24 39 L43 17" stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round"
        pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />
    </svg>
  );
};

/* ---------- activity card: number chip, emoji badge, title with drawn underline, optional sticky sub ---------- */
export const Card: React.FC<{
  n: number; total: number; emoji: string; title: string; color: string; from: number; to: number;
  sub?: string; subAt?: number; top?: number; tilt?: number;
}> = ({ n, total, emoji, title, color, from, to, sub, subAt, top = 300, tilt = -3 }) => {
  const f = useCurrentFrame();
  const s = useIn(from, 12, 0.6);
  const s2 = useIn(subAt ?? from + 8, 11, 0.5);
  const outT = interpolate(f, [to - 7, to], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  if (f < from - 1 || f >= to) return null;
  const t = Math.max(0, f - from - 4);
  const bounce = Math.sin(t / 3.5) * Math.exp(-t / 10);
  const wob = Math.sin((f - from) / 18) * 0.8;
  const subColor = color === P.sun ? C.ink : "#fff";
  return (
    <AbsoluteFill style={{ top, alignItems: "center", opacity: 1 - outT }}>
      <div style={{
        position: "relative", display: "flex", alignItems: "center", gap: 24, background: C.cream, borderRadius: 36,
        padding: "22px 44px 30px 22px", boxShadow: "0 16px 44px rgba(0,0,0,.32)", fontFamily: C.font,
        transform: `translateX(${(1 - s) * -620 + outT * 500}px) rotate(${tilt * s + (1 - s) * -14 + wob + outT * 8}deg) scale(${0.9 + 0.1 * s})`,
        borderBottom: `8px solid ${color}`,
      }}>
        <div style={{
          width: 116, height: 116, borderRadius: 999, background: color, display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 66, boxShadow: `0 0 0 8px ${color}33`, transform: `rotate(${bounce * 22}deg) scale(${1 + bounce * 0.25})`,
        }}>{emoji}</div>
        <div>
          <div style={{ fontSize: 26, fontWeight: 900, letterSpacing: 4, color, marginBottom: 2 }}>{pad(n)} / {pad(total)}</div>
          <div style={{ position: "relative", fontSize: 60, fontWeight: 900, color: C.ink, lineHeight: 1.05, letterSpacing: -1, whiteSpace: "nowrap" }}>
            {title}
            <Squiggle at={from + 7} color={color} />
          </div>
        </div>
        <Sparkles at={from + 9} x={-6} y={-4} color={C.sun} size={40} />
      </div>
      {sub && f >= (subAt ?? from + 8) ? (
        <div style={{
          marginTop: 34, background: color, color: subColor, fontFamily: C.font, fontWeight: 800, fontSize: 42,
          padding: "14px 32px", borderRadius: 22, boxShadow: "0 10px 26px rgba(0,0,0,.28)", whiteSpace: "nowrap",
          opacity: Math.min(1, s2 * 1.4), transform: `rotate(${2.5 - (1 - s2) * 10}deg) scale(${0.5 + 0.5 * s2}) translateX(${outT * 400}px)`,
        }}>{sub}</div>
      ) : null}
    </AbsoluteFill>
  );
};

/* ---------- ring wipe in a brand colour, centred on a cut ---------- */
export const Wipe: React.FC<{ at: number; color: string; x?: number; y?: number }> = ({ at, color, x = 540, y = 960 }) => {
  const f = useCurrentFrame();
  if (f < at - 7 || f > at + 9) return null;
  const R = 2300;
  const e = Easing.inOut(Easing.cubic);
  const o = interpolate(f, [at - 7, at], [0, R], { ...clamp, easing: e });
  const i = interpolate(f, [at - 2, at + 9], [0, R], { ...clamp, easing: e });
  const w = i + 22;
  return (
    <AbsoluteFill style={{
      pointerEvents: "none",
      background: `radial-gradient(circle at ${x}px ${y}px, transparent ${i}px, #fff ${i}px, #fff ${w}px, ${color} ${w}px, ${color} ${o}px, transparent ${o}px)`,
    }} />
  );
};

/* ---------- starburst sticker ("HIDDEN GEM") ---------- */
export const GemSticker: React.FC<{ at: number; to: number; x: number; y: number; size?: number }> = ({ at, to, x, y, size = 270 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const out = useOut(to, 6);
  if (f < at || f >= to) return null;
  const s = spring({ frame: f - at, fps, config: { damping: 8, mass: 0.5, stiffness: 180 } });
  const pts = Array.from({ length: 36 }, (_, k) => {
    const r = k % 2 ? 0.86 : 1;
    const a = (k / 36) * Math.PI * 2;
    return `${(Math.cos(a) * r).toFixed(3)},${(Math.sin(a) * r).toFixed(3)}`;
  }).join(" ");
  return (
    <div style={{
      position: "absolute", left: x - size / 2, top: y - size / 2, width: size, height: size, opacity: out,
      transform: `scale(${s}) rotate(${-40 * (1 - s) - 10}deg)`,
    }}>
      <svg width={size} height={size} viewBox="-1.1 -1.1 2.2 2.2" style={{ position: "absolute", transform: `rotate(${(f - at) * 0.8}deg)`, filter: "drop-shadow(0 8px 18px rgba(0,0,0,.35))" }}>
        <polygon points={pts} fill={C.sun} stroke="#fff" strokeWidth={0.05} strokeLinejoin="round" />
        <circle r={0.72} fill="none" stroke={C.ink} strokeWidth={0.025} strokeDasharray="0.06 0.05" />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: C.font, color: C.ink, textAlign: "center", lineHeight: 0.95 }}>
        <div style={{ fontSize: size * 0.2 }}>💎</div>
        <div style={{ fontSize: size * 0.15, fontWeight: 900, letterSpacing: 1 }}>HIDDEN</div>
        <div style={{ fontSize: size * 0.19, fontWeight: 900, color: C.coral }}>GEM</div>
      </div>
      <Sparkles at={at + 6} x={size * 0.92} y={size * 0.1} size={38} />
    </div>
  );
};

/* ---------- location pin that drops in with ripples, then a label card ---------- */
export const PinDrop: React.FC<{ at: number; to: number; top: number; title: string; sub: string }> = ({ at, to, top, title, sub }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const out = useOut(to, 6);
  const card = useIn(at + 8, 12);
  if (f < at || f >= to) return null;
  const drop = spring({ frame: f - at, fps, config: { damping: 7, mass: 0.6, stiffness: 160 } });
  const squash = f - at > 5 && f - at < 12 ? 1 - 0.12 * Math.sin(((f - at - 5) / 7) * Math.PI) : 1;
  return (
    <AbsoluteFill style={{ top, alignItems: "center", opacity: out }}>
      <div style={{ position: "relative", width: 140, height: 170 }}>
        {[0, 7, 14].map((d, k) => {
          const t = interpolate(f, [at + 6 + d, at + 30 + d], [0, 1], clamp);
          return t > 0 && t < 1 ? (
            <div key={k} style={{
              position: "absolute", left: 70 - 90, top: 150, width: 180, height: 50, borderRadius: "50%",
              border: `5px solid ${C.cream}`, transform: `scale(${0.3 + 2.4 * t})`, opacity: 1 - t,
            }} />
          ) : null;
        })}
        <svg width={140} height={170} viewBox="-70 -75 140 170"
          style={{ position: "absolute", transform: `translateY(${(1 - drop) * -420}px) scale(${1 / squash}, ${squash})`, transformOrigin: "50% 100%", filter: "drop-shadow(0 10px 14px rgba(0,0,0,.4))" }}>
          <path d="M0,90 C0,90 -58,22 -58,-14 C-58,-48 -32,-72 0,-72 C32,-72 58,-48 58,-14 C58,22 0,90 0,90Z" fill={C.coral} stroke="#fff" strokeWidth={6} />
          <circle cx={0} cy={-14} r={24} fill="#fff" />
        </svg>
      </div>
      <div style={{
        marginTop: 26, background: C.cream, borderRadius: 34, padding: "20px 46px", textAlign: "center", fontFamily: C.font, color: C.ink,
        boxShadow: "0 14px 40px rgba(0,0,0,.3)", opacity: card, transform: `translateY(${(1 - card) * 40}px) scale(${0.7 + 0.3 * card})`,
      }}>
        <div style={{ fontSize: 74, fontWeight: 900, letterSpacing: -2, lineHeight: 1 }}>{title}</div>
        <div style={{ fontSize: 36, fontWeight: 700, marginTop: 8, color: C.coral }}>{sub}</div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- emoji rain (coins) ---------- */
export const Rain: React.FC<{ at: number; to: number; emojis: string[]; count?: number; size?: number; seed?: number }> = ({ at, to, emojis, count = 18, size = 64, seed = 2 }) => {
  const f = useCurrentFrame();
  if (f < at || f >= to) return null;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: count }).map((_, i) => {
        const t = f - at - rnd(i, seed) * 14;
        if (t < 0) return null;
        const yy = -120 + t * (26 + 14 * rnd(i + 7, seed)) + 0.5 * t * t;
        const xx = 60 + rnd(i + 3, seed) * 960 + Math.sin(t / 6 + i) * 20;
        return (
          <div key={i} style={{
            position: "absolute", left: xx, top: yy, fontSize: size * (0.7 + 0.5 * rnd(i + 11, seed)), fontFamily: C.font,
            transform: `translate(-50%,-50%) rotateY(${t * 18}deg) rotate(${(rnd(i + 5, seed) - 0.5) * 60}deg)`,
          }}>{emojis[i % emojis.length]}</div>
        );
      })}
    </AbsoluteFill>
  );
};

/* ---------- paper confetti ---------- */
export const Confetti: React.FC<{ at: number; count?: number; life?: number; seed?: number }> = ({ at, count = 60, life = 90, seed = 9 }) => {
  const f = useCurrentFrame() - at;
  if (f < 0 || f > life) return null;
  const cols = [C.sun, C.coral, P.pink, P.teal, P.purple, "#fff"];
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: count }).map((_, i) => {
        const side = i % 2 ? 1 : -1;
        const vx = side * -(8 + 18 * rnd(i, seed));
        const vy = -(26 + 22 * rnd(i + 1, seed));
        const t = f;
        const xx = (side > 0 ? 1080 : 0) + vx * t * 0.9 + Math.sin(t / 5 + i) * 18;
        const yy = 1350 + vy * t + 0.6 * t * t;
        const o = interpolate(t, [0, 4, life - 15, life], [0, 1, 1, 0], clamp);
        return (
          <div key={i} style={{
            position: "absolute", left: xx, top: yy, width: 18, height: 30, borderRadius: 4, background: cols[i % cols.length], opacity: o,
            transform: `rotate(${t * (6 + 10 * rnd(i + 4, seed))}deg) rotateX(${t * 14}deg)`,
          }} />
        );
      })}
    </AbsoluteFill>
  );
};

/* ---------- floating hearts ---------- */
export const Hearts: React.FC<{ at: number; to: number; x: number; y: number; count?: number; seed?: number }> = ({ at, to, x, y, count = 7, seed = 4 }) => {
  const f = useCurrentFrame();
  if (f < at || f >= to) return null;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: count }).map((_, i) => {
        const t = f - at - i * 4;
        if (t < 0) return null;
        const life = 40;
        const p = (t % life) / life;
        const xx = x + (rnd(i, seed) - 0.5) * 360 + Math.sin(t / 6 + i) * 24;
        const yy = y - p * 420;
        const o = interpolate(p, [0, 0.15, 0.7, 1], [0, 1, 1, 0]);
        return <div key={i} style={{ position: "absolute", left: xx, top: yy, fontSize: 44 + 26 * rnd(i + 2, seed), opacity: o, fontFamily: C.font, transform: `translate(-50%,-50%) scale(${0.6 + 0.6 * Math.min(1, p * 4)})` }}>{["🩷", "💛", "🤍"][i % 3]}</div>;
      })}
    </AbsoluteFill>
  );
};

/* ---------- soft warm light leak ---------- */
export const LightLeak: React.FC<{ from: number; to: number; peak?: number }> = ({ from, to, peak = 0.45 }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [from, from + 10, to - 12, to], [0, peak, peak, 0], clamp);
  if (o <= 0) return null;
  const t = (f - from) / 30;
  const x1 = 200 + Math.sin(t * 1.3) * 220, y1 = 300 + Math.cos(t) * 160;
  const x2 = 900 + Math.cos(t * 0.9) * 180, y2 = 1500 + Math.sin(t * 1.1) * 200;
  return (
    <AbsoluteFill style={{
      opacity: o, mixBlendMode: "screen", pointerEvents: "none",
      background: `radial-gradient(circle at ${x1}px ${y1}px, rgba(255,170,90,.65), rgba(255,120,60,0) 520px), radial-gradient(circle at ${x2}px ${y2}px, rgba(255,210,140,.5), rgba(255,160,80,0) 560px)`,
    }} />
  );
};

/* ---------- pop-in chip ---------- */
export const Chip: React.FC<{ at: number; children: React.ReactNode; color: string; rot?: number }> = ({ at, children, color, rot = 0 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - at, fps, config: { damping: 9, mass: 0.5, stiffness: 200 } });
  if (f < at) return <div style={{ visibility: "hidden", fontSize: 52, padding: "16px 34px" }}>{children}</div>;
  return (
    <div style={{
      background: color, color: color === C.sun || color === C.cream ? C.ink : "#fff", fontFamily: C.font, fontWeight: 900, fontSize: 52,
      padding: "16px 34px", borderRadius: 26, boxShadow: "0 10px 28px rgba(0,0,0,.3)", whiteSpace: "nowrap",
      transform: `scale(${s}) rotate(${rot * s + (1 - s) * -20}deg)`,
    }}>{children}</div>
  );
};
