/* 5 Instagram Stories (1080x1920, 30 fps). No voice: footage, music bed, subtle SFX, text. */
import React from "react";
import { AbsoluteFill, Audio, Easing, OffthreadVideo, Sequence, getInputProps, interpolate, staticFile, useCurrentFrame, continueRender, delayRender } from "remotion";

/* --props='{"noMusic":true}' renders without the music bed (to add your own track later) */
const NO_MUSIC = Boolean((getInputProps() as { noMusic?: boolean }).noMusic);
import m1 from "./stories/manifest1.json";
import m2 from "./stories/manifest2.json";
import m3 from "./stories/manifest3.json";
import m4 from "./stories/manifest4.json";
import m5 from "./stories/manifest5.json";

/* ---------- safe zone shared by Instagram Stories and TikTok ----------
   top 250 (profile bar / TikTok tabs), bottom 480 (reply bar / TikTok caption),
   right 120 (TikTok action buttons), left 60.  All text lives inside this box. */
export const SAFE = { top: 250, bottom: 1920 - 480, left: 60, right: 1080 - 120 };
const SAFE_W = SAFE.right - SAFE.left;

const SERIF = "'Playfair', 'Noto Color Emoji', serif";
const SANS = "'Inter', 'Noto Color Emoji', sans-serif";
const GOLD = "#F3C969";
const CREAM = "#FFF8EE";
const INK = "#3A2A1C";
const CORAL = "#E8623A";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/* load the Playfair Display font (OFL) once */
const fontHandle = typeof document !== "undefined" ? delayRender("font") : 0;
if (typeof document !== "undefined") {
  Promise.all([
    new FontFace("Playfair", `url(${staticFile("fonts/PlayfairDisplay.ttf")})`, { weight: "400 900" }).load(),
    new FontFace("Playfair", `url(${staticFile("fonts/PlayfairDisplay-Italic.ttf")})`, { weight: "400 900", style: "italic" }).load(),
  ]).then((fs) => { fs.forEach((f) => document.fonts.add(f)); continueRender(fontHandle); });
}

/* ---------- timeline: shots joined with cross-dissolves or cuts, edits snapped to the 120 BPM grid ---------- */
type Shot = { src: string; frames: number };
type Tr = "fade" | "cut";
const GRID = 7.5; // an 8th note at 120 BPM, in frames
const FADE = 8;

const layout = (shots: Shot[], trans: Tr[]) => {
  const starts: number[] = [0];
  const lens: number[] = [];
  for (let i = 0; i < shots.length; i++) {
    const ov = i < shots.length - 1 && trans[i] === "fade" ? FADE : 0;
    if (i === shots.length - 1) { lens.push(shots[i].frames); break; }
    const natural = starts[i] + shots[i].frames - ov;
    const next = Math.round(Math.floor(natural / GRID) * GRID);
    starts.push(next);
    lens.push(next - starts[i] + ov);
  }
  return { starts, lens, total: starts[starts.length - 1] + lens[lens.length - 1] };
};

const Footage: React.FC<{ shots: Shot[]; trans: Tr[]; vol: number; push?: number[] }> = ({ shots, trans, vol, push = [] }) => {
  const f = useCurrentFrame();
  const { starts, lens } = layout(shots, trans);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {shots.map((s, i) => {
        const st = starts[i], len = lens[i];
        const fadeIn = i > 0 && trans[i - 1] === "fade" ? FADE : 0;
        const o = fadeIn ? interpolate(f, [st, st + fadeIn], [0, 1], clamp) : 1;
        const kb = push.includes(i) ? 1 : interpolate(f, [st, st + len], [1.0, 1.045], clamp); // gentle Ken Burns
        return (
          <Sequence key={i} from={st} durationInFrames={len}>
            <AbsoluteFill style={{ opacity: o, transform: `scale(${kb})` }}>
              <OffthreadVideo src={staticFile(s.src)} volume={vol} style={{ width: 1080, height: 1920 }} />
            </AbsoluteFill>
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

/* ---------- typography ---------- */
const ease = Easing.out(Easing.cubic);
const rise = (f: number, at: number, d = 14) => {
  const p = interpolate(f, [at, at + d], [0, 1], { ...clamp, easing: ease });
  return { opacity: p, transform: `translateY(${(1 - p) * 26}px)`, filter: p < 1 ? `blur(${(1 - p) * 8}px)` : undefined };
};
const softShadow = "0 2px 18px rgba(0,0,0,.45), 0 1px 3px rgba(0,0,0,.35)";

/** small brand kicker, same on every Story */
const Kicker: React.FC<{ at?: number; end: number }> = ({ at = 4, end }) => {
  const f = useCurrentFrame();
  const out = interpolate(f, [end - 8, end], [1, 0], clamp);
  const line = interpolate(f, [at + 4, at + 22], [0, 56], { ...clamp, easing: ease });
  return (
    <div style={{ position: "absolute", top: SAFE.top + 18, left: SAFE.left, width: SAFE_W, display: "flex", justifyContent: "center", alignItems: "center", gap: 18, opacity: out, ...rise(f, at) }}>
      <div style={{ width: line, height: 2, background: GOLD }} />
      <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 24, letterSpacing: 7, color: "#fff", textShadow: softShadow }}>MYTODAY · FAMILY HUB</div>
      <div style={{ width: line, height: 2, background: GOLD }} />
    </div>
  );
};

const Headline: React.FC<{ text: string; at: number; size?: number; stagger?: number }> = ({ text, at, size = 76, stagger = 3 }) => {
  const f = useCurrentFrame();
  let wi = 0;
  return (
    <div style={{ fontFamily: SERIF, fontWeight: 600, fontSize: size, lineHeight: 1.12, color: "#fff", textAlign: "center", textShadow: softShadow, letterSpacing: -0.5 }}>
      {text.split("|").map((line, li) => (
        <div key={li} style={{ whiteSpace: "nowrap" }}>
          {line.trim().split(" ").map((w, i) => {
            const gold = w.startsWith("*");
            const t = w.replace(/\*/g, "");
            return (
              <span key={i} style={{ display: "inline-block", margin: "0 0.12em", ...rise(f, at + wi++ * stagger, 16),
                ...(gold ? { color: GOLD, fontStyle: "italic" } : {}) }}>{t}</span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

/** headline split into lines with "|"; words in *stars* are set in gold italic */
const Sub: React.FC<{ children: React.ReactNode; at: number; size?: number }> = ({ children, at, size = 40 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: size, lineHeight: 1.35, color: "rgba(255,255,255,.95)", textAlign: "center", textShadow: softShadow, marginTop: 22, ...rise(f, at, 16) }}>
      {children}
    </div>
  );
};

const GoldRule: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const w = interpolate(f, [at, at + 18], [0, 120], { ...clamp, easing: ease });
  return <div style={{ width: w, height: 3, background: GOLD, borderRadius: 2, margin: "24px auto 0" }} />;
};

/** text block anchored to the bottom (or top) of the safe zone, centred in it */
const Block: React.FC<{ children: React.ReactNode; anchor: "bottom" | "top"; offset?: number; end: number }> = ({ children, anchor, offset = 0, end }) => {
  const f = useCurrentFrame();
  const out = interpolate(f, [end - 8, end], [1, 0], clamp);
  const pos = anchor === "bottom" ? { bottom: 1920 - SAFE.bottom + offset } : { top: SAFE.top + offset };
  return <div style={{ position: "absolute", left: SAFE.left + 20, width: SAFE_W - 40, ...pos, opacity: out }}>{children}</div>;
};

/** soft gradient so white text reads on bright footage */
const Scrim: React.FC<{ side: "top" | "bottom"; strength?: number; height?: number }> = ({ side, strength = 0.5, height = 900 }) => (
  <div style={{
    position: "absolute", left: 0, width: 1080, height, [side]: 0,
    background: `linear-gradient(${side === "top" ? "180deg" : "0deg"}, rgba(20,12,6,${strength}), rgba(20,12,6,${strength * 0.45}) 50%, rgba(20,12,6,0))`,
  }} />
);

/** small glass label for an activity */
const Label: React.FC<{ text: string; from: number; to: number }> = ({ text, from, to }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  const p = interpolate(f, [from, from + 10], [0, 1], { ...clamp, easing: ease });
  const o = Math.min(p, interpolate(f, [to - 6, to], [1, 0], clamp));
  return (
    <div style={{ position: "absolute", top: SAFE.top + 90, left: SAFE.left + 30, opacity: o, transform: `translateX(${(1 - p) * -24}px)` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 24px", borderRadius: 999, background: "rgba(255,248,238,.22)",
        backdropFilter: "blur(14px)", border: "1.5px solid rgba(255,255,255,.45)", fontFamily: SANS, fontWeight: 600, fontSize: 30, color: "#fff", textShadow: softShadow }}>
        <div style={{ width: 10, height: 10, borderRadius: 99, background: GOLD }} />{text}
      </div>
    </div>
  );
};

/* ---------- audio ---------- */
const Music: React.FC<{ track: "upbeat" | "soft"; total: number; vol?: number }> = ({ track, total, vol = 0.55 }) => NO_MUSIC ? null : (
  <Audio src={staticFile(`music/${track}.wav`)} volume={(fr) => vol * interpolate(fr, [0, 4, total - 18, total], [0, 1, 1, 0], clamp)} />
);
const Sfx: React.FC<{ at: number; name: string; vol: number }> = ({ at, name, vol }) => (
  <Sequence from={Math.max(0, at)} durationInFrames={60}><Audio src={staticFile(`sfx/${name}.wav`)} volume={vol} /></Sequence>
);
const transSfx = (shots: Shot[], trans: Tr[], vol = 0.12) => {
  const { starts } = layout(shots, trans);
  return trans.map((t, i) => (t === "fade" ? <Sfx key={`w${i}`} at={starts[i + 1] - 6} name="whoosh" vol={vol} /> : null));
};

/* ---------- the five Stories ---------- */
type Def = { shots: Shot[]; trans: Tr[]; push?: number[] };
const D: Record<number, Def> = {
  1: { shots: m1 as Shot[], trans: ["fade", "cut", "cut", "cut", "cut", "cut", "fade"], push: [7] },
  2: { shots: m2 as Shot[], trans: ["fade", "cut", "fade", "fade", "fade", "fade"] },
  3: { shots: m3 as Shot[], trans: ["cut", "fade", "cut", "fade", "cut", "fade", "fade"] },
  4: { shots: m4 as Shot[], trans: ["fade", "fade", "fade", "fade", "fade", "fade"] },
  5: { shots: m5 as Shot[], trans: ["fade", "fade", "fade", "fade", "fade"], push: [0] },
};
export const storyFrames = (n: number) => layout(D[n].shots, D[n].trans).total;
const starts = (n: number) => layout(D[n].shots, D[n].trans).starts;

export const Story1: React.FC = () => {
  const T = storyFrames(1);
  return (
    <AbsoluteFill>
      <Footage {...D[1]} vol={0.35} />
      <Scrim side="bottom" strength={0.55} height={1000} />
      <Scrim side="top" strength={0.3} height={500} />
      <Kicker end={T} />
      <Block anchor="bottom" offset={20} end={T}>
        <Headline text="Looking for a *fun* *place*|to bring your|little ones? 🥰" at={12} size={78} />
        <GoldRule at={40} />
      </Block>
      <Music track="upbeat" total={T} />
      {transSfx(D[1].shots, D[1].trans)}
      <Sfx at={10} name="sparkle" vol={0.12} />
    </AbsoluteFill>
  );
};

export const Story2: React.FC = () => {
  const T = storyFrames(2);
  return (
    <AbsoluteFill>
      <Footage {...D[2]} vol={0.45} />
      <Scrim side="bottom" strength={0.55} height={1000} />
      <Scrim side="top" strength={0.3} height={500} />
      <Kicker end={T} />
      <Block anchor="bottom" offset={20} end={T}>
        <Headline text="Little smiles,|*big* *fun!* ❤️" at={10} size={84} />
        <Sub at={34}>So many things to explore and enjoy!</Sub>
        <GoldRule at={44} />
      </Block>
      <Music track="upbeat" total={T} />
      {transSfx(D[2].shots, D[2].trans)}
      <Sfx at={8} name="sparkle" vol={0.12} />
    </AbsoluteFill>
  );
};

export const Story3: React.FC = () => {
  const T = storyFrames(3);
  const s = starts(3);
  return (
    <AbsoluteFill>
      <Footage {...D[3]} vol={0.3} />
      <Scrim side="bottom" strength={0.55} height={1000} />
      <Scrim side="top" strength={0.35} height={560} />
      <Kicker end={T} />
      <Label text="LEGO Room" from={s[0] + 4} to={s[2]} />
      <Label text="Arts & Crafts" from={s[2] + 2} to={s[4]} />
      <Label text="Baking Studio" from={s[4] + 2} to={s[6]} />
      <Label text="Library" from={s[6] + 2} to={s[7]} />
      <Label text="Café Lounge" from={s[7] + 2} to={T - 4} />
      <Block anchor="bottom" offset={20} end={T}>
        <Headline text="More than just|*playtime!*" at={10} size={80} />
        <Sub at={32}>LEGO, arts & crafts<br />and baking activities. 🎨🧁</Sub>
        <GoldRule at={42} />
      </Block>
      <Music track="upbeat" total={T} />
      {transSfx(D[3].shots, D[3].trans)}
      {[s[0] + 4, s[2] + 2, s[4] + 2, s[6] + 2, s[7] + 2].map((a, i) => <Sfx key={i} at={a} name="pop" vol={0.12} />)}
    </AbsoluteFill>
  );
};

export const Story4: React.FC = () => {
  const T = storyFrames(4);
  return (
    <AbsoluteFill>
      <Footage {...D[4]} vol={0.3} />
      <Scrim side="bottom" strength={0.55} height={1000} />
      <Scrim side="top" strength={0.3} height={500} />
      <Kicker end={T} />
      <Block anchor="bottom" offset={20} end={T}>
        <Headline text="Making little|*memories* together. 🥹" at={12} size={76} />
        <Sub at={40}>A lovely family day<br />filled with fun and laughter!</Sub>
        <GoldRule at={50} />
      </Block>
      <Music track="soft" total={T} vol={0.6} />
      {transSfx(D[4].shots, D[4].trans, 0.08)}
      <Sfx at={10} name="sparkle" vol={0.1} />
    </AbsoluteFill>
  );
};

/* Story 5: lower-middle (y 1120-1420) is left clear for the Instagram link sticker */
export const STICKER_ZONE = { top: 1120, bottom: 1420 };
export const Story5: React.FC = () => {
  const T = storyFrames(5);
  const f = useCurrentFrame();
  const dim = interpolate(f, [40, 60], [0, 0.28], clamp);
  const card = interpolate(f, [60, 76], [0, 1], { ...clamp, easing: ease });
  return (
    <AbsoluteFill>
      <Footage {...D[5]} vol={0.25} />
      <AbsoluteFill style={{ background: `rgba(20,12,6,${dim})` }} />
      <Scrim side="top" strength={0.5} height={1100} />
      <Kicker end={T + 10} />
      <Block anchor="top" offset={70} end={T + 10}>
        <Headline text="Your next family day out|starts *here!* ❤️" at={10} size={70} />
        <div style={{
          marginTop: 40, background: "rgba(255,248,238,.95)", borderRadius: 34, padding: "34px 40px", textAlign: "center",
          boxShadow: "0 14px 40px rgba(0,0,0,.3)", opacity: card, transform: `translateY(${(1 - card) * 30}px)`,
        }}>
          <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 38, lineHeight: 1.4, color: INK }}>
            First-time families can enjoy{" "}
            <span style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 46, color: CORAL, whiteSpace: "nowrap" }}>1,000 Welcome Points</span>{" "}
            after completing a <b style={{ fontWeight: 800, whiteSpace: "nowrap" }}>FREE 45-minute</b> Family Financial Planning &amp; Protection Consultation.
          </div>
        </div>
        <div style={{ marginTop: 34 }}>
          <Headline text="Discover more with *MyToday!*" at={150} size={58} stagger={3} />
        </div>
        <div style={{ display: "flex", justifyContent: "center", marginTop: 22, ...rise(f, 176, 14) }}>
          <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 32, color: "#fff", padding: "10px 26px", borderRadius: 999,
            border: "1.5px solid rgba(255,255,255,.6)", background: "rgba(255,255,255,.14)", textShadow: softShadow }}>@mytodayofficial</div>
        </div>
      </Block>
      <Music track="upbeat" total={T} />
      {transSfx(D[5].shots, D[5].trans)}
      <Sfx at={10} name="sparkle" vol={0.12} />
      <Sfx at={60} name="pop" vol={0.12} />
      <Sfx at={150} name="sparkle" vol={0.12} />
    </AbsoluteFill>
  );
};

/* debug overlay: draws the safe zone and the sticker zone (only in preview stills) */
export const SafeGuide: React.FC<{ sticker?: boolean }> = ({ sticker }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <div style={{ position: "absolute", left: SAFE.left, top: SAFE.top, width: SAFE_W, height: SAFE.bottom - SAFE.top, border: "4px dashed #00E5FF" }} />
    {sticker ? <div style={{ position: "absolute", left: 240, top: STICKER_ZONE.top, width: 600, height: STICKER_ZONE.bottom - STICKER_ZONE.top, border: "4px dashed #FF3D7F" }} /> : null}
  </AbsoluteFill>
);
