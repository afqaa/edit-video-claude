import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig, Easing } from "remotion";

export const C = {
  cream: "#FFF8EE",
  ink: "#3A2A1C",
  sun: "#FFD76A",
  coral: "#E8623A",
  font: "'Inter', 'Noto Color Emoji', sans-serif",
};

const shadow = "0 4px 24px rgba(0,0,0,.55), 0 2px 4px rgba(0,0,0,.45)";

/** 0..1 spring that starts at `from` */
export const useIn = (from: number, damping = 13, mass = 0.6) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: f - from, fps, config: { damping, mass, stiffness: 170 } });
};

/** 1 -> 0 over `d` frames ending at `to` */
export const useOut = (to: number, d = 6) => {
  const f = useCurrentFrame();
  return interpolate(f, [to - d, to], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
};

/** Only renders children between [from, to) */
export const Window: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const f = useCurrentFrame();
  return f >= from && f < to ? <>{children}</> : null;
};

/** dark gradient at the top so white text stays readable on bright scenes */
export const Scrim: React.FC<{ from: number; to: number; height?: number; strength?: number }> = ({ from, to, height = 1000, strength = 0.55 }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [from, from + 6, to - 6, to], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ opacity: o, pointerEvents: "none" }}>
      <div style={{ height, background: `linear-gradient(rgba(0,0,0,${strength}), rgba(0,0,0,${strength * 0.5}) 55%, rgba(0,0,0,0))` }} />
    </AbsoluteFill>
  );
};

/** Word-by-word kinetic headline. Words wrapped in [] get a yellow marker sweep. */
export const Kinetic: React.FC<{
  lines: string[]; from: number; to: number; top: number; size?: number; stagger?: number; markAt?: number; punchAt?: number;
}> = ({ lines, from, to, top, size = 78, stagger = 3, markAt, punchAt }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const out = useOut(to, 6);
  const punch = punchAt === undefined ? 0 : spring({ frame: f - punchAt, fps, config: { damping: 9, mass: 0.4 } });
  const punchScale = punchAt === undefined || f < punchAt ? 1 : 1 + 0.1 * Math.sin(Math.PI * punch) ;
  let wi = 0;
  return (
    <AbsoluteFill style={{ top, alignItems: "center", opacity: out }}>
      <div style={{ transform: `scale(${punchScale})`, textAlign: "center", padding: "0 60px" }}>
        {lines.map((line, li) => (
          <div key={li} style={{ whiteSpace: "nowrap", lineHeight: 1.14 }}>
            {line.split(" ").map((raw, k) => {
              const marked = raw.startsWith("[") || raw.endsWith("]");
              const w = raw.replace(/[[\]]/g, "");
              const s = spring({ frame: f - from - wi++ * stagger, fps, config: { damping: 11, mass: 0.5, stiffness: 200 } });
              const mark = markAt === undefined ? 0 : interpolate(f, [markAt, markAt + 9], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
              return (
                <span key={k} style={{
                  display: "inline-block", margin: "0 0.14em", fontFamily: C.font, fontWeight: 800, fontSize: size,
                  letterSpacing: -1, color: marked && mark > 55 ? C.ink : "#fff",
                  textShadow: marked && mark > 55 ? "none" : shadow,
                  opacity: s, transform: `translateY(${(1 - s) * 40}px) scale(${0.7 + 0.3 * s})`,
                  backgroundImage: marked ? `linear-gradient(90deg, ${C.sun} ${mark}%, transparent ${mark}%)` : undefined,
                  borderRadius: 14, padding: marked ? "0 10px" : 0,
                }}>{w}</span>
              );
            })}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/** Cream pill that springs in from the left; emoji does a little bounce */
export const Pill: React.FC<{ emoji: string; text: string; from: number; to: number; top?: number; sub?: string }> = ({ emoji, text, from, to, top = 300, sub }) => {
  const f = useCurrentFrame();
  const s = useIn(from, 12);
  const s2 = useIn(from + 6, 14);
  const out = useOut(to, 6);
  const bounce = Math.sin(Math.max(0, f - from - 4) / 4) * Math.exp(-Math.max(0, f - from - 4) / 12);
  return (
    <AbsoluteFill style={{ top, alignItems: "center", opacity: out }}>
      <div style={{
        display: "flex", alignItems: "center", gap: 16, background: "rgba(255,248,238,.95)", color: C.ink,
        fontFamily: C.font, fontWeight: 800, fontSize: 52, padding: "20px 42px", borderRadius: 999,
        boxShadow: "0 10px 30px rgba(0,0,0,.25)", opacity: s,
        transform: `translateX(${(1 - s) * -120}px) scale(${0.85 + 0.15 * s})`,
      }}>
        <span style={{ display: "inline-block", transform: `rotate(${bounce * 18}deg) scale(${1 + bounce * 0.25})` }}>{emoji}</span>
        <span>{text}</span>
      </div>
      {sub ? (
        <div style={{
          marginTop: 18, background: "rgba(255,248,238,.9)", color: C.ink, fontFamily: C.font, fontWeight: 700,
          fontSize: 36, padding: "14px 30px", borderRadius: 999, opacity: s2, transform: `translateY(${(1 - s2) * 20}px)`,
        }}>{sub}</div>
      ) : null}
    </AbsoluteFill>
  );
};

/** Emoji particles bursting from a point with gravity */
export const Burst: React.FC<{ at: number; x: number; y: number; emojis: string[]; count?: number; spread?: number; size?: number; life?: number; seed?: number }> = ({ at, x, y, emojis, count = 14, spread = 520, size = 60, life = 34, seed = 1 }) => {
  const f = useCurrentFrame() - at;
  if (f < 0 || f > life) return null;
  const rnd = (i: number) => { const v = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453; return v - Math.floor(v); };
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: count }).map((_, i) => {
        const ang = -Math.PI / 2 + (rnd(i) - 0.5) * Math.PI * 1.5;
        const sp = spread * (0.55 + 0.45 * rnd(i + 50));
        const t = f / life;
        const px = x + Math.cos(ang) * sp * t;
        const py = y + Math.sin(ang) * sp * t + 900 * t * t;
        const o = interpolate(t, [0, 0.1, 0.75, 1], [0, 1, 1, 0]);
        return (
          <div key={i} style={{
            position: "absolute", left: px, top: py, fontSize: size * (0.7 + 0.5 * rnd(i + 9)), opacity: o,
            transform: `translate(-50%,-50%) rotate(${(rnd(i + 3) - 0.5) * 720 * t}deg)`, fontFamily: C.font,
          }}>{emojis[i % emojis.length]}</div>
        );
      })}
    </AbsoluteFill>
  );
};

/** White flash */
export const Flash: React.FC<{ at: number; peak?: number; len?: number }> = ({ at, peak = 0.7, len = 6 }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [at, at + 1, at + len], [0, peak, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return o > 0 ? <AbsoluteFill style={{ background: "#fff", opacity: o }} /> : null;
};

/** Activity checklist shown along the top while we move through the day */
export const Itinerary: React.FC<{ from: number; to: number; marks: { emoji: string; at: number }[] }> = ({ from, to, marks }) => {
  const f = useCurrentFrame();
  const s = useIn(from, 14);
  const out = useOut(to, 8);
  return (
    <AbsoluteFill style={{ top: 168, alignItems: "center", opacity: s * out }}>
      <div style={{ display: "flex", gap: 14, padding: "10px 16px", background: "rgba(0,0,0,.28)", borderRadius: 999, transform: `translateY(${(1 - s) * -30}px)` }}>
        {marks.map((m, i) => {
          const next = marks[i + 1]?.at ?? to;
          const active = f >= m.at && f < next;
          const done = f >= next;
          const pop = spring({ frame: f - m.at, fps: 30, config: { damping: 8, mass: 0.4 } });
          const sc = f >= m.at ? 1 + 0.35 * Math.sin(Math.PI * Math.min(1, pop)) * (f - m.at < 12 ? 1 : 0) : 1;
          return (
            <div key={i} style={{
              width: 74, height: 74, borderRadius: 999, display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 40, fontFamily: C.font, position: "relative",
              background: active ? C.cream : done ? "rgba(255,248,238,.55)" : "rgba(255,255,255,.14)",
              opacity: active || done ? 1 : 0.55, transform: `scale(${active ? sc * 1.08 : 1})`,
              boxShadow: active ? "0 6px 18px rgba(0,0,0,.3)" : "none",
            }}>
              {m.emoji}
              {done ? (
                <div style={{ position: "absolute", right: -4, bottom: -4, width: 30, height: 30, borderRadius: 99, background: "#3BB273", color: "#fff", fontSize: 20, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: C.font }}>✓</div>
              ) : null}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/** 0 -> 1,000 counter with glow, then a coin/star burst */
export const Counter: React.FC<{ from: number; to: number; dur?: number }> = ({ from, to, dur = 36 }) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [from, from + dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const v = Math.round(1000 * t);
  const land = useIn(from + dur, 7, 0.4);
  const s = useIn(from, 12);
  const out = useOut(to, 6);
  const pulse = f >= from + dur ? 1 + 0.12 * Math.sin(Math.PI * Math.min(1, land)) : 1;
  return (
    <AbsoluteFill style={{ top: 330, alignItems: "center", opacity: s * out }}>
      <div style={{
        fontFamily: C.font, fontWeight: 900, fontSize: 200, lineHeight: 1, letterSpacing: -5, color: C.sun,
        textShadow: `0 0 ${20 + 40 * t}px rgba(255,215,106,${0.35 + 0.4 * t}), 0 6px 30px rgba(0,0,0,.5)`,
        transform: `scale(${(0.6 + 0.4 * s) * pulse})`,
      }}>{v.toLocaleString("en-US")}</div>
    </AbsoluteFill>
  );
};

/** Rotating ring that fills to 45 minutes */
export const ClockRing: React.FC<{ from: number; x: number; y: number }> = ({ from, x, y }) => {
  const f = useCurrentFrame();
  const s = useIn(from, 12);
  const p = interpolate(f, [from + 4, from + 30], [0, 0.75], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const r = 62, c = 2 * Math.PI * r;
  return (
    <div style={{ position: "absolute", left: x - 80, top: y - 80, width: 160, height: 160, transform: `scale(${s})` }}>
      <svg width={160} height={160}>
        <circle cx={80} cy={80} r={r} stroke="rgba(255,255,255,.35)" strokeWidth={14} fill="rgba(0,0,0,.25)" />
        <circle cx={80} cy={80} r={r} stroke={C.sun} strokeWidth={14} fill="none" strokeLinecap="round"
          strokeDasharray={`${c * p} ${c}`} transform="rotate(-90 80 80)" />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: "#fff", fontFamily: C.font, textShadow: shadow }}>
        <div style={{ fontSize: 50, fontWeight: 900, lineHeight: 1 }}>{Math.round(p / 0.75 * 45)}</div>
        <div style={{ fontSize: 22, fontWeight: 700 }}>minit</div>
      </div>
    </div>
  );
};

/** Rubber-stamp style badge that slams in */
export const Stamp: React.FC<{ at: number; text: string; x: number; y: number }> = ({ at, text, x, y }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const s = spring({ frame: f - at, fps: 30, config: { damping: 10, mass: 0.5, stiffness: 220 } });
  return (
    <div style={{
      position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(-8deg) scale(${2.2 - 1.2 * s})`, opacity: Math.min(1, s * 1.5),
      border: `7px solid ${C.coral}`, color: C.coral, background: "rgba(255,248,238,.92)", borderRadius: 18,
      padding: "8px 26px", fontFamily: C.font, fontWeight: 900, fontSize: 56, letterSpacing: 3,
    }}>{text}</div>
  );
};

export const Line: React.FC<{ from: number; to: number; top: number; children: React.ReactNode; size?: number; weight?: number; color?: string }> = ({ from, to, top, children, size = 52, weight = 800, color = "#fff" }) => {
  const s = useIn(from, 13);
  const out = useOut(to, 6);
  return (
    <AbsoluteFill style={{ top, alignItems: "center", opacity: s * out }}>
      <div style={{
        fontFamily: C.font, fontWeight: weight, fontSize: size, color, textAlign: "center", lineHeight: 1.18, padding: "0 70px",
        textShadow: shadow, transform: `translateY(${(1 - s) * 30}px)`,
      }}>{children}</div>
    </AbsoluteFill>
  );
};
