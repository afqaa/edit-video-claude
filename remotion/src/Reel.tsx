import React from "react";
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, Series, interpolate, staticFile, useCurrentFrame, spring } from "remotion";
import { SHOTS, TOTAL, at, end, S, HOOK_IMPACT } from "./timeline";
import { Burst, C, ClockRing, Counter, Flash, Itinerary, Kinetic, Line, Pill, Scrim, Stamp, Window, useIn, useOut } from "./graphics";
import { Captions } from "./Captions";

export const TOTAL_FRAMES = TOTAL;

/* ---------- camera: hook punch-in + zoom-blur at a few section changes ---------- */
const ZOOM_CUTS = [at(S.jumpA), at(S.legoIn), at(S.theatre), at(S.consult), at(S.dance)];

const camera = (f: number) => {
  let scale = 1, blur = 0, x = 0, y = 0;
  // hook: slow push while sliding, punch + shake on impact
  if (f < end(S.hookSlide)) {
    scale = interpolate(f, [0, HOOK_IMPACT], [1.0, 1.06], { extrapolateRight: "clamp" });
    if (f >= HOOK_IMPACT) {
      const k = spring({ frame: f - HOOK_IMPACT, fps: 30, config: { damping: 7, mass: 0.35 } });
      scale = 1.06 + 0.1 * Math.sin(Math.PI * Math.min(1, k));
      const d = Math.exp(-(f - HOOK_IMPACT) / 4);
      x = Math.sin(f * 2.7) * 14 * d;
      y = Math.cos(f * 3.1) * 14 * d;
    }
  }
  for (const c of ZOOM_CUTS) {
    const d = f - c;
    if (d >= -4 && d < 4) {
      const k = 1 - Math.abs(d + 0.5) / 4.5;
      scale *= 1 + 0.22 * k;
      blur = Math.max(blur, 10 * k);
    }
  }
  return { transform: `translate(${x}px, ${y}px) scale(${scale})`, filter: blur > 0.3 ? `blur(${blur}px)` : undefined };
};

/* camera audio level per shot: louder where the natural sound is the moment */
const vol = (i: number) => {
  if (i === S.hookSlide || i === S.hookRun) return 1.0;
  if (i === S.consult || i === S.points) return 0.25; // talk under the offer text
  if (i === S.freeze) return 0;
  return 0.6;
};

const Footage: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ ...camera(f), backgroundColor: "#000" }}>
      <Series>
        {SHOTS.map((s, i) => (
          <Series.Sequence key={i} durationInFrames={s.frames}>
            <OffthreadVideo src={staticFile(s.src)} volume={vol(i)} style={{ width: 1080, height: 1920 }} />
          </Series.Sequence>
        ))}
      </Series>
    </AbsoluteFill>
  );
};

/* ---------- sound effects ---------- */
type Sfx = { at: number; name: string; vol: number };
const counterFrom = at(S.points) + 8;
const COUNTER_DUR = 36;
const SFX: Sfx[] = [
  { at: 2, name: "whoosh", vol: 0.35 },
  { at: HOOK_IMPACT - 1, name: "impact", vol: 0.9 },
  { at: at(S.hookRun) + 30, name: "pop", vol: 0.35 },
  { at: at(S.sign) + 2, name: "pop", vol: 0.55 },
  { at: at(S.band) + 2, name: "sparkle", vol: 0.3 },
  ...ZOOM_CUTS.filter((c) => c !== at(S.consult)).map((c) => ({ at: c - 7, name: "whoosh", vol: 0.55 })),
  { at: at(S.jumpSlow) + 22, name: "impact", vol: 0.35 },
  { at: at(S.jumpA) + 4, name: "pop", vol: 0.45 },
  { at: at(S.tramp) + 2, name: "pop", vol: 0.45 },
  { at: at(S.legoIn) + 3, name: "pop", vol: 0.45 },
  { at: at(S.artSit) + 2, name: "pop", vol: 0.45 },
  { at: at(S.artProud) + 4, name: "sparkle", vol: 0.45 },
  { at: at(S.bakeStudio) + 2, name: "pop", vol: 0.45 },
  { at: at(S.theatre) + 3, name: "pop", vol: 0.45 },
  { at: at(S.popcorn) + 2, name: "pop", vol: 0.5 },
  { at: at(S.popcorn) + 6, name: "pop", vol: 0.35 },
  { at: at(S.drinks) + 2, name: "pop", vol: 0.45 },
  { at: at(S.consult) - 27, name: "riser", vol: 0.5 },
  { at: at(S.consult) + 22, name: "tick", vol: 0.4 },
  { at: at(S.consult) + 30, name: "tick", vol: 0.4 },
  { at: at(S.consult) + 38, name: "tick", vol: 0.4 },
  { at: at(S.consult) + 58, name: "impact", vol: 0.55 },
  ...Array.from({ length: 12 }, (_, k) => ({ at: counterFrom + k * 3, name: "tick", vol: 0.28 })),
  { at: counterFrom + COUNTER_DUR, name: "ding", vol: 0.6 },
  { at: counterFrom + COUNTER_DUR + 1, name: "sparkle", vol: 0.45 },
  { at: at(S.library) + 1, name: "pop", vol: 0.35 },
  { at: at(S.cafe) + 1, name: "pop", vol: 0.35 },
  { at: at(S.lounge) + 1, name: "pop", vol: 0.35 },
  { at: at(S.dance) + 10, name: "pop", vol: 0.45 },
  { at: at(S.freeze), name: "shutter", vol: 0.6 },
  { at: at(S.freeze) + 14, name: "pop", vol: 0.45 },
  { at: at(S.freeze) + 30, name: "sparkle", vol: 0.3 },
];

/* ---------- end card ---------- */
const EndCard: React.FC<{ from: number }> = ({ from }) => {
  const f = useCurrentFrame();
  const card = useIn(from + 10, 12);
  const dim = interpolate(f, [from, from + 8], [0, 0.32], { extrapolateRight: "clamp" });
  const row = (k: number) => {
    const s = useIn(from + 16 + k * 4, 14);
    return { opacity: s, transform: `translateY(${(1 - s) * 18}px)` };
  };
  const cta = useIn(from + 34, 12);
  const arrow = Math.sin((f - from) / 4) * 10;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: `rgba(0,0,0,${dim})` }} />
      <AbsoluteFill style={{ top: 420, alignItems: "center" }}>
        <div style={{
          width: 900, background: "rgba(255,248,238,.96)", borderRadius: 44, padding: "52px 56px", color: C.ink, textAlign: "center",
          fontFamily: C.font, boxShadow: "0 14px 44px rgba(0,0,0,.35)", opacity: card, transform: `translateY(${(1 - card) * 160}px) scale(${0.9 + 0.1 * card})`,
        }}>
          <div style={{ fontSize: 66, fontWeight: 900, letterSpacing: -1, ...row(0) }}>📍 MyToday</div>
          <div style={{ fontSize: 38, fontWeight: 600, lineHeight: 1.4, marginTop: 14, ...row(1) }}>Level 3, Atria Shopping Gallery<br />Damansara Jaya, PJ</div>
          <div style={{ fontSize: 38, fontWeight: 600, lineHeight: 1.4, marginTop: 14, ...row(2) }}>🕙 Buka setiap hari, 10 pagi<br />📲 Download MyToday Family app</div>
          <div style={{ fontSize: 44, fontWeight: 900, color: C.coral, marginTop: 28, ...row(3) }}>@mytodayofficial · #MyToday</div>
        </div>
        <div style={{
          marginTop: 46, fontFamily: C.font, fontWeight: 800, fontSize: 52, color: "#fff", textShadow: "0 3px 18px rgba(0,0,0,.6)",
          opacity: cta, transform: `scale(${0.8 + 0.2 * cta})`,
        }}>
          Bawa family korang! Save & share <span style={{ display: "inline-block", transform: `translateY(${arrow}px)` }}>👇</span>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ---------- offer section ---------- */
const Consult: React.FC = () => {
  const a = at(S.consult), b = end(S.consult);
  const chip = (k: number) => {
    const s = useIn(a + 20 + k * 8, 11);
    return { opacity: s, transform: `scale(${0.6 + 0.4 * s})` };
  };
  return (
    <>
      <Scrim from={a} to={b} height={1150} strength={0.6} />
      <Line from={a + 2} to={b} top={250} size={54}>
        Sesi <span style={{ color: C.sun }}>Family Financial Planning<br />& Protection Consultation</span>
      </Line>
      <AbsoluteFill style={{ top: 420, alignItems: "center", opacity: useOut(b, 6) }}>
        <div style={{ display: "flex", gap: 14 }}>
          {["👥 1-to-1", "⏱️ 45 minit"].map((t, k) => (
            <div key={k} style={{ background: "rgba(255,248,238,.94)", color: C.ink, fontFamily: C.font, fontWeight: 800, fontSize: 40, padding: "14px 30px", borderRadius: 999, ...chip(k) }}>{t}</div>
          ))}
        </div>
      </AbsoluteFill>
      <Window from={a + 34} to={b}>
        <ClockRing from={a + 34} x={540} y={640} />
      </Window>
      <Window from={a + 58} to={b}>
        <Stamp at={a + 58} text="PERCUMA" x={540} y={800} />
      </Window>
    </>
  );
};

const Points: React.FC = () => {
  const a = at(S.points), b = end(S.points);
  return (
    <>
      <Scrim from={a} to={b} height={1150} strength={0.6} />
      <Counter from={counterFrom} to={b} dur={COUNTER_DUR} />
      <Line from={counterFrom + 10} to={b} top={560} size={56}>Welcome Points 🎁</Line>
      <Line from={counterFrom + COUNTER_DUR + 4} to={b} top={650} size={36} weight={600}>
        Untuk keluarga yang pertama kali datang,<br />selepas selesai konsultasi 45 minit
      </Line>
      <Burst at={counterFrom + COUNTER_DUR} x={110} y={520} emojis={["⭐", "✨", "🪙"]} count={9} spread={420} size={58} life={36} seed={3} />
      <Burst at={counterFrom + COUNTER_DUR} x={970} y={520} emojis={["⭐", "✨", "🪙"]} count={9} spread={420} size={58} life={36} seed={4} />
    </>
  );
};

const Redeem: React.FC = () => {
  const a = at(S.library), b = end(S.lounge);
  const chips = [
    { t: "📚 Library", s: at(S.library) },
    { t: "☕ Café", s: at(S.cafe) },
    { t: "🛋️ VIP Lounge", s: at(S.lounge) },
  ];
  return (
    <>
      <Scrim from={a} to={b} />
      <Line from={a} to={b} top={290} size={54}>Tebus untuk aktiviti<br />& fasiliti di MyToday ✨</Line>
      {chips.map((c, k) => (
        <Window key={k} from={c.s} to={c.s + 24}>
          <Pill emoji="" text={c.t} from={c.s} to={c.s + 24} top={470} />
        </Window>
      ))}
    </>
  );
};

/* ---------- the reel ---------- */
export const Reel: React.FC = () => {
  const legoStart = at(S.legoIn);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Footage />

      {/* HOOK */}
      <Scrim from={0} to={end(S.hookRun)} height={900} />
      <Kinetic lines={["Family clubhouse", "dekat PJ yang", "[ramai] [tak] [tahu] 🤫"]} from={1} to={end(S.hookRun)} top={250} stagger={3} markAt={HOOK_IMPACT + 4} punchAt={HOOK_IMPACT} />
      <Flash at={HOOK_IMPACT} peak={0.55} len={6} />
      <Burst at={HOOK_IMPACT} x={540} y={1250} emojis={["🩷", "🩵", "🤍"]} count={12} spread={520} size={70} life={26} seed={1} />

      {/* ARRIVAL */}
      <Pill emoji="📍" text="MyToday" from={at(S.sign)} to={end(S.sign)} top={300} sub="Level 3, Atria Shopping Gallery, PJ" />
      <Scrim from={at(S.band)} to={end(S.walk)} height={800} />
      <Kinetic lines={["Tengok sampai habis untuk", "[1,000] [Welcome] [Points] 👀"]} from={at(S.band)} to={end(S.walk)} top={300} size={54} stagger={2} markAt={at(S.band) + 14} />

      {/* DAY ITINERARY */}
      <Itinerary from={at(S.jumpA)} to={end(S.sip)} marks={[
        { emoji: "🛝", at: at(S.jumpA) },
        { emoji: "🧱", at: legoStart },
        { emoji: "🎨", at: at(S.artSit) },
        { emoji: "🍪", at: at(S.bakeStudio) },
        { emoji: "🎬", at: at(S.theatre) },
        { emoji: "🥤", at: at(S.drinks) },
      ]} />

      {/* PLAYGROUND */}
      <Pill emoji="🛝" text="Indoor Playground" from={at(S.jumpA) + 4} to={end(S.ballpit) - 20} />
      <Burst at={at(S.jumpSlow) + 24} x={540} y={1400} emojis={["🩷", "🩵", "🤍"]} count={10} spread={460} size={62} life={28} seed={5} />
      <Pill emoji="🤸" text="Ball pit + trampoline" from={at(S.tramp) + 2} to={end(S.tramp)} />

      {/* LEGO + ART */}
      <Pill emoji="🧱" text="LEGO Room" from={legoStart + 3} to={end(S.legoBuild) - 20} />
      <Pill emoji="🎨" text="Art Class" from={at(S.artSit) + 2} to={end(S.artTeacher)} />
      <Scrim from={at(S.artProud)} to={end(S.artProud)} height={700} />
      <Kinetic lines={["Masterpiece dia 🥹"]} from={at(S.artProud) + 2} to={end(S.artProud)} top={300} size={64} />

      {/* BAKING */}
      <Pill emoji="🍪" text="Baking Studio" from={at(S.bakeStudio) + 2} to={end(S.bakeClass)} sub="Next time bila dia dah besar sikit!" />

      {/* MOVIE + POPCORN + DRINKS */}
      <Pill emoji="🎬" text="Kids Theatre" from={at(S.theatre) + 3} to={end(S.screen)} />
      <Pill emoji="🍿" text="+ popcorn" from={at(S.popcorn) + 2} to={end(S.theatreSelfie)} />
      <Burst at={at(S.popcorn) + 4} x={540} y={1150} emojis={["🍿"]} count={10} spread={480} size={64} life={30} seed={7} />
      <Pill emoji="🥤" text="Minum dulu!" from={at(S.drinks) + 2} to={end(S.sip)} />

      {/* OFFER */}
      <Consult />
      <Points />
      <Redeem />

      {/* ENDING */}
      <Scrim from={at(S.dance)} to={end(S.cheer)} height={700} />
      <Kinetic lines={["Weekend sorted 💛"]} from={at(S.dance) + 8} to={end(S.cheer)} top={300} size={76} />
      <Window from={at(S.freeze)} to={TOTAL}>
        <EndCard from={at(S.freeze)} />
      </Window>

      <Captions />

      {/* SFX */}
      {SFX.map((s, i) => (
        <Sequence key={i} from={Math.max(0, s.at)} durationInFrames={90}>
          <Audio src={staticFile(`sfx/${s.name}.wav`)} volume={s.vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
