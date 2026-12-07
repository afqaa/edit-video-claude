import React from "react";
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, Series, interpolate, staticFile, useCurrentFrame, spring } from "remotion";
import { SHOTS, TOTAL, at, end, S, HOOK_IMPACT, VO, wordAt, speaking } from "./timeline";
import { Captions } from "./Captions";
import { Burst, C, ClockRing, Counter, Flash, Itinerary, Kinetic, Line, Pill, Scrim, Stamp, Window, useIn, useOut } from "./graphics";

export const TOTAL_FRAMES = TOTAL;

/* ---------- camera: hook punch-in + zoom-blur at a few section changes ---------- */
const ZOOM_CUTS = [at(S.jumpA), at(S.legoIn), at(S.theatre), at(S.consult), at(S.dance)];

const camera = (f: number) => {
  let scale = 1, blur = 0, x = 0, y = 0;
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

/* camera audio: natural sound up where it is the moment, ducked under the voiceover */
const baseVol = (i: number) => {
  if (i === S.hookSlide || i === S.hookRun) return 1.0;
  if (i === S.points) return 0.15;
  if (i === S.endBg) return 0.25;
  return 0.6;
};

const Footage: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ ...camera(f), backgroundColor: "#000" }}>
      <Series>
        {SHOTS.map((s, i) => (
          <Series.Sequence key={i} durationInFrames={s.frames}>
            <OffthreadVideo
              src={staticFile(s.src)}
              volume={(fr) => baseVol(i) * (speaking(at(i) + fr) ? 0.35 : 1)}
              style={{ width: 1080, height: 1920 }}
            />
          </Series.Sequence>
        ))}
      </Series>
    </AbsoluteFill>
  );
};

/* ---------- key moments, synced to spoken words (vo_words.json) ---------- */
const PG_LIST = wordAt("v05", "ball");                            // "ball pit, gelongsor ..."
const POPCORN = Math.max(at(S.popcorn), wordAt("v10", "siap"));    // "siap dengan popcorn"
const ONE2ONE = wordAt("v12", "One-to-one,");
const MIN45 = wordAt("v12", "45");
const FREE = wordAt("v12", "percuma!");
const COUNT_FROM = wordAt("v13", "1,000");                          // "1,000"
const COUNT_DUR = 30;
const HOURS = VO.v16.from;
const APP = wordAt("v16", "Download");
const SHARE = wordAt("v16", "Save");

/* ---------- sound effects ---------- */
type Sfx = { at: number; name: string; vol: number };
const SFX: Sfx[] = [
  { at: 2, name: "whoosh", vol: 0.3 },
  { at: HOOK_IMPACT - 1, name: "impact", vol: 0.85 },
  { at: VO.v02.from, name: "pop", vol: 0.3 },
  { at: VO.v03.from, name: "pop", vol: 0.45 },
  { at: wordAt("v04", "1,000"), name: "sparkle", vol: 0.25 },
  ...ZOOM_CUTS.filter((c) => c !== at(S.consult)).map((c) => ({ at: c - 7, name: "whoosh", vol: 0.45 })),
  { at: at(S.jumpSlow) + 22, name: "impact", vol: 0.3 },
  { at: VO.v05.from, name: "pop", vol: 0.35 },
  { at: PG_LIST, name: "pop", vol: 0.3 },
  { at: VO.v06.from, name: "pop", vol: 0.35 },
  { at: VO.v07a.from, name: "pop", vol: 0.35 },
  { at: VO.v07b.from, name: "sparkle", vol: 0.35 },
  { at: VO.v09.from, name: "pop", vol: 0.35 },
  { at: VO.v10.from, name: "pop", vol: 0.35 },
  { at: POPCORN, name: "pop", vol: 0.4 },
  { at: POPCORN + 4, name: "pop", vol: 0.28 },
  { at: VO.v11.from, name: "pop", vol: 0.35 },
  { at: at(S.consult) - 27, name: "riser", vol: 0.45 },
  { at: ONE2ONE, name: "tick", vol: 0.35 },
  { at: MIN45, name: "tick", vol: 0.35 },
  { at: FREE, name: "impact", vol: 0.45 },
  ...Array.from({ length: 10 }, (_, k) => ({ at: COUNT_FROM + k * 3, name: "tick", vol: 0.22 })),
  { at: COUNT_FROM + COUNT_DUR, name: "ding", vol: 0.5 },
  { at: COUNT_FROM + COUNT_DUR + 1, name: "sparkle", vol: 0.35 },
  { at: VO.v14.from, name: "pop", vol: 0.3 },
  { at: VO.v15.from, name: "pop", vol: 0.35 },
  { at: at(S.endBg), name: "shutter", vol: 0.5 },
  { at: at(S.endBg) + 12, name: "pop", vol: 0.35 },
  { at: SHARE, name: "sparkle", vol: 0.3 },
];

/* ---------- end card: rows appear as the voice reads them ---------- */
const EndCard: React.FC<{ from: number }> = ({ from }) => {
  const f = useCurrentFrame();
  const card = useIn(from + 6, 12);
  const dim = interpolate(f, [from, from + 8], [0, 0.25], { extrapolateRight: "clamp" });
  const rowAt = (t: number) => {
    const s = useIn(t, 14);
    return { opacity: s, transform: `translateY(${(1 - s) * 18}px)` };
  };
  const r0 = rowAt(from + 12), r1 = rowAt(from + 16), r2 = rowAt(Math.max(HOURS, from + 20)), r3 = rowAt(Math.max(APP, from + 24)), r4 = rowAt(from + 24);
  const cta = useIn(SHARE, 12);
  const arrow = Math.sin((f - from) / 4) * 10;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: `rgba(0,0,0,${dim})` }} />
      <AbsoluteFill style={{ top: 400, alignItems: "center" }}>
        <div style={{
          width: 900, background: "rgba(255,248,238,.96)", borderRadius: 44, padding: "52px 56px", color: C.ink, textAlign: "center",
          fontFamily: C.font, boxShadow: "0 14px 44px rgba(0,0,0,.35)", opacity: card, transform: `translateY(${(1 - card) * 160}px) scale(${0.9 + 0.1 * card})`,
        }}>
          <div style={{ fontSize: 66, fontWeight: 900, letterSpacing: -1, ...r0 }}>📍 MyToday</div>
          <div style={{ fontSize: 38, fontWeight: 600, lineHeight: 1.4, marginTop: 14, ...r1 }}>Level 3, Atria Shopping Gallery<br />Damansara Jaya, PJ</div>
          <div style={{ fontSize: 40, fontWeight: 700, lineHeight: 1.4, marginTop: 18, ...r2 }}>🕙 Buka setiap hari, 10 pagi</div>
          <div style={{ fontSize: 40, fontWeight: 700, lineHeight: 1.4, marginTop: 6, ...r3 }}>📲 Download MyToday Family app</div>
          <div style={{ fontSize: 44, fontWeight: 900, color: C.coral, marginTop: 26, ...r4 }}>@mytodayofficial · #MyToday</div>
        </div>
        <div style={{
          marginTop: 46, fontFamily: C.font, fontWeight: 800, fontSize: 56, color: "#fff", textShadow: "0 3px 18px rgba(0,0,0,.6)",
          opacity: cta, transform: `scale(${0.8 + 0.2 * cta})`,
        }}>
          Save & share tau! <span style={{ display: "inline-block", transform: `translateY(${arrow}px)` }}>👇</span>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ---------- offer ---------- */
const Consult: React.FC = () => {
  const a = VO.v12.from, b = VO.v13.from;
  const chipStyle = (t: number) => {
    const s = useIn(t, 11);
    return { opacity: s, transform: `scale(${0.6 + 0.4 * s})` };
  };
  const c1 = chipStyle(ONE2ONE), c2 = chipStyle(MIN45);
  const out = useOut(b, 6);
  return (
    <>
      <Scrim from={a - 2} to={b} height={1150} strength={0.6} />
      <Line from={a} to={b} top={250} size={54}>
        Sesi <span style={{ color: C.sun }}>Family Financial Planning<br />& Protection Consultation</span>
      </Line>
      <AbsoluteFill style={{ top: 420, alignItems: "center", opacity: out }}>
        <div style={{ display: "flex", gap: 14 }}>
          {([["👥 1-to-1", c1], ["⏱️ 45 minit", c2]] as [string, object][]).map(([t, st], k) => (
            <div key={k} style={{ background: "rgba(255,248,238,.94)", color: C.ink, fontFamily: C.font, fontWeight: 800, fontSize: 40, padding: "14px 30px", borderRadius: 999, ...st }}>{t}</div>
          ))}
        </div>
      </AbsoluteFill>
      <Window from={MIN45} to={b}>
        <AbsoluteFill style={{ opacity: out }}><ClockRing from={MIN45} x={540} y={640} /></AbsoluteFill>
      </Window>
      <Window from={FREE} to={b}>
        <AbsoluteFill style={{ opacity: out }}><Stamp at={FREE} text="PERCUMA" x={540} y={810} /></AbsoluteFill>
      </Window>
    </>
  );
};

const Points: React.FC = () => {
  const a = VO.v13.from, b = at(S.library);
  return (
    <>
      <Scrim from={a} to={b} height={1150} strength={0.6} />
      <Line from={a} to={b} top={230} size={42} weight={700}>Keluarga yang pertama kali datang</Line>
      <Counter from={COUNT_FROM} to={b} dur={COUNT_DUR} />
      <Line from={COUNT_FROM + 8} to={b} top={560} size={56}>Welcome Points 🎁</Line>
      <Line from={wordAt("v13", "lepas")} to={b} top={650} size={38} weight={600}>selepas selesai konsultasi 45 minit</Line>
      <Burst at={COUNT_FROM + COUNT_DUR} x={110} y={520} emojis={["⭐", "✨", "🪙"]} count={9} spread={420} size={58} life={36} seed={3} />
      <Burst at={COUNT_FROM + COUNT_DUR} x={970} y={520} emojis={["⭐", "✨", "🪙"]} count={9} spread={420} size={58} life={36} seed={4} />
    </>
  );
};

/* ---------- the reel ---------- */
export const Reel: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <Footage />

    {/* HOOK: two lines, each appears as it is spoken */}
    <Scrim from={0} to={VO.v03.from} height={900} />
    <Kinetic lines={["Bosan tak tahu nak bawa", "anak pergi [mana?] 😩"]} from={VO.v01.from} to={VO.v02.from} top={250} size={70} stagger={2} markAt={HOOK_IMPACT + 6} punchAt={HOOK_IMPACT} />
    <Kinetic lines={["Ni [hidden] [gem] yang", "WAJIB korang explore 🤫"]} from={VO.v02.from} to={VO.v03.from} top={250} size={72} stagger={2} markAt={VO.v02.from + 4} />
    <Flash at={HOOK_IMPACT} peak={0.55} len={6} />
    <Burst at={HOOK_IMPACT} x={540} y={1250} emojis={["🩷", "🩵", "🤍"]} count={12} spread={520} size={70} life={26} seed={1} />

    {/* ARRIVAL */}
    <Pill emoji="📍" text="MyToday" from={VO.v03.from} to={VO.v04.from} top={300} sub="Atria Shopping Gallery, PJ" />
    <Scrim from={VO.v04.from} to={VO.v04.to + 8} height={800} />
    <Kinetic lines={["Tengok sampai habis, ada", "[1,000] [Welcome] [Points] 👀"]} from={VO.v04.from} to={VO.v04.to + 8} top={300} size={54} stagger={2} markAt={wordAt("v04", "1,000")} />

    {/* DAY ITINERARY */}
    <Itinerary from={VO.v05.from} to={end(S.sip)} marks={[
      { emoji: "🛝", at: VO.v05.from },
      { emoji: "🧱", at: VO.v06.from },
      { emoji: "🎨", at: VO.v07a.from },
      { emoji: "🍪", at: VO.v09.from },
      { emoji: "🎬", at: VO.v10.from },
      { emoji: "🥤", at: VO.v11.from },
    ]} />

    {/* PLAYGROUND */}
    <Pill emoji="🛝" text="Indoor Playground" from={VO.v05.from} to={PG_LIST} />
    <Pill emoji="🤸" text="Ball pit, gelongsor & trampoline" from={PG_LIST} to={end(S.tramp)} />
    <Burst at={at(S.jumpSlow) + 24} x={540} y={1400} emojis={["🩷", "🩵", "🤍"]} count={10} spread={460} size={62} life={28} seed={5} />

    {/* LEGO + ART */}
    <Pill emoji="🧱" text="LEGO Room" from={VO.v06.from} to={end(S.legoBuild)} />
    <Pill emoji="🎨" text="Art class pun ada!" from={VO.v07a.from} to={at(S.artProud)} />
    <Scrim from={VO.v07b.from} to={end(S.artProud)} height={700} />
    <Kinetic lines={["Masterpiece dia 🥹"]} from={VO.v07b.from} to={end(S.artProud)} top={300} size={64} />

    {/* BAKING */}
    <Pill emoji="🍪" text="Baking Studio" from={VO.v09.from} to={end(S.bakeClass)} sub="Next time bila dah besar!" />

    {/* MOVIE + POPCORN + DRINKS */}
    <Pill emoji="🎬" text="Kids Theatre" from={VO.v10.from} to={POPCORN} />
    <Pill emoji="🍿" text="Siap dengan popcorn!" from={POPCORN} to={end(S.theatreSelfie)} />
    <Burst at={POPCORN + 2} x={540} y={1150} emojis={["🍿"]} count={10} spread={480} size={64} life={30} seed={7} />
    <Pill emoji="🥤" text="Minum dulu!" from={VO.v11.from} to={end(S.sip)} />

    {/* OFFER */}
    <Consult />
    <Points />
    <Scrim from={VO.v14.from} to={end(S.lounge)} />
    <Line from={VO.v14.from} to={end(S.lounge)} top={290} size={54}>Boleh tebus untuk aktiviti<br />& fasiliti di MyToday ✨</Line>

    {/* ENDING */}
    <Scrim from={at(S.dance)} to={end(S.dance)} height={700} />
    <Kinetic lines={["Weekend sorted 💛"]} from={VO.v15.from} to={end(S.dance)} top={300} size={76} />
    <Window from={at(S.endBg)} to={TOTAL}>
      <EndCard from={at(S.endBg)} />
    </Window>

    {/* CAPTIONS of the voiceover */}
    <Captions />

    {/* VOICEOVER */}
    {Object.values(VO).map((v) => (
      <Sequence key={v.id} from={v.from} durationInFrames={v.to - v.from + 6}>
        <Audio src={staticFile(`vo/${v.id}.wav`)} volume={1} />
      </Sequence>
    ))}

    {/* SFX */}
    {SFX.map((s, i) => (
      <Sequence key={i} from={Math.max(0, s.at)} durationInFrames={90}>
        <Audio src={staticFile(`sfx/${s.name}.wav`)} volume={s.vol} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
