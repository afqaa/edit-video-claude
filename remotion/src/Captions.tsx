import React from "react";
import { AbsoluteFill, spring, useCurrentFrame } from "remotion";
import { VO, FPS } from "./timeline";
import voWords from "./vo_words.json";
import { C } from "./graphics";

/* Word-by-word captions of the voiceover (CapCut "auto caption" style).
   Each line is split into short chunks; the word being spoken is highlighted. */

type W = { w: string; s: number; e: number };
type Chunk = { words: { w: string; from: number; to: number }[]; from: number; to: number };

const MAX_CHARS = 20;
const MAX_WORDS = 4;

const chunks: Chunk[] = [];
for (const [id, list] of Object.entries(voWords as Record<string, W[]>)) {
  const v = VO[id];
  if (!v) continue;
  let cur: Chunk["words"] = [];
  const flush = () => {
    if (!cur.length) return;
    chunks.push({ words: cur, from: cur[0].from, to: cur[cur.length - 1].to });
    cur = [];
  };
  list.forEach((x, k) => {
    const from = v.from + Math.round(x.s * FPS);
    const next = list[k + 1];
    const to = next ? v.from + Math.round(next.s * FPS) : Math.max(v.to, from + 6);
    const len = cur.reduce((n, c) => n + c.w.length + 1, 0) + x.w.length;
    if (cur.length && (len > MAX_CHARS || cur.length >= MAX_WORDS)) flush();
    cur.push({ w: x.w, from, to });
    if (/[,.!?]$/.test(x.w)) flush(); // break after punctuation
  });
  flush();
}
// hold each chunk until the next one starts (max 0.6 s of silence) so captions don't flicker
chunks.sort((a, b) => a.from - b.from);
chunks.forEach((c, i) => {
  const n = chunks[i + 1];
  c.to = n ? Math.min(n.from, c.to + Math.round(0.6 * FPS)) : c.to + Math.round(0.4 * FPS);
});

const stroke = "-3px -3px 0 #000, 3px -3px 0 #000, -3px 3px 0 #000, 3px 3px 0 #000, 0 6px 18px rgba(0,0,0,.6)";

export const Captions: React.FC<{ top?: number }> = ({ top = 1300 }) => {
  const f = useCurrentFrame();
  const c = chunks.find((x) => f >= x.from && f < x.to);
  if (!c) return null;
  const enter = spring({ frame: f - c.from, fps: FPS, config: { damping: 14, mass: 0.5, stiffness: 220 } });
  return (
    <AbsoluteFill style={{ top, alignItems: "center", pointerEvents: "none" }}>
      <div style={{
        maxWidth: 920, textAlign: "center", fontFamily: C.font, fontWeight: 900, fontSize: 66, lineHeight: 1.18,
        transform: `translateY(${(1 - enter) * 24}px) scale(${0.9 + 0.1 * enter})`, opacity: enter,
      }}>
        {c.words.map((w, k) => {
          const active = f >= w.from && f < w.to;
          const said = f >= w.from;
          const pop = spring({ frame: f - w.from, fps: FPS, config: { damping: 10, mass: 0.4, stiffness: 260 } });
          return (
            <span key={k} style={{
              display: "inline-block", margin: "0 0.12em", padding: "0 0.12em", borderRadius: 12,
              color: active ? C.ink : "#fff", background: active ? C.sun : "transparent",
              textShadow: active ? "none" : stroke, opacity: said ? 1 : 0.55,
              transform: `scale(${active ? 1 + 0.08 * Math.min(1, pop) : 1})`,
            }}>{w.w}</span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
