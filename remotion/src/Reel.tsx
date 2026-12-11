import React from "react";
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, Series, getInputProps, interpolate, staticFile, useCurrentFrame, spring } from "remotion";

/* render with --props='{"noVo":true}' for a draft without the AI voice */
const NO_VO = Boolean((getInputProps() as { noVo?: boolean }).noVo);
import { SHOTS, TOTAL, at, end, S, HOOK_IMPACT, VO, wordAt, speaking } from "./timeline";
import { Burst, C, Flash, Itinerary, Kinetic, Line, Scrim, Window, useIn, useOut } from "./graphics";
import { Card, Chip, Confetti, GemSticker, Hearts, LightLeak, P, PinDrop, Rain, Sparkles, Tick, Wipe } from "./mg";

export const TOTAL_FRAMES = TOTAL;

/* ---------- camera: hook punch-in + zoom-blur at a few section changes ---------- */
const ZOOM_CUTS = [at(S.jumpA), at(S.dance)];
/* brand-colour ring wipes on section changes */
const WIPES: { at: number; color: string }[] = [
  { at: at(S.legoIn), color: P.sun },
  { at: at(S.artPencil), color: P.pink },
  { at: at(S.bakeStudio), color: P.coral },
  { at: at(S.theatre), color: P.purple },
  { at: at(S.consult), color: P.teal },
];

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
              volume={(fr) => baseVol(i) * (!NO_VO && speaking(at(i) + fr) ? 0.35 : 1)}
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
/* end-card rows: synced to the AI voice, or on a fixed reading pace when there is no voice */
const EB = at(S.endBg);
const HOURS = NO_VO ? EB + 20 : VO.v16.from;
const APP = NO_VO ? EB + 28 : wordAt("v16", "Download");
const RSVP = NO_VO ? EB + 42 : APP + 24;
const SHARE = NO_VO ? EB + 64 : Math.max(wordAt("v16", "Save"), RSVP + 12);

/* ---------- sound effects ---------- */
type Sfx = { at: number; name: string; vol: number };
const SFX: Sfx[] = [
  { at: 2, name: "whoosh", vol: 0.3 },
  { at: HOOK_IMPACT - 1, name: "impact", vol: 0.85 },
  { at: VO.v03.from, name: "pop", vol: 0.45 },
  { at: wordAt("v04", "1,000"), name: "sparkle", vol: 0.25 },
  ...ZOOM_CUTS.map((c) => ({ at: c - 7, name: "whoosh", vol: 0.45 })),
  ...WIPES.filter((w) => w.at !== at(S.consult)).map((w) => ({ at: w.at - 8, name: "whoosh", vol: 0.45 })),
  { at: wordAt("v02", "hidden"), name: "impact", vol: 0.35 },
  { at: VO.v03.from + 6, name: "impact", vol: 0.3 },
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
  { at: wordAt("v14", "aktiviti"), name: "pop", vol: 0.35 },
  { at: wordAt("v14", "fasiliti"), name: "pop", vol: 0.35 },
  { at: VO.v15.from, name: "pop", vol: 0.35 },
  { at: VO.v15.from + 10, name: "tick", vol: 0.4 },
  { at: at(S.endBg), name: "shutter", vol: 0.5 },
  { at: at(S.endBg) + 12, name: "pop", vol: 0.35 },
  { at: RSVP, name: "pop", vol: 0.4 },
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
  const rsvp = useIn(RSVP, 10, 0.5);
  const arrow = Math.sin((f - from) / 4) * 10;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: `rgba(0,0,0,${dim})` }} />
      <AbsoluteFill style={{ top: 330, alignItems: "center" }}>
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
          marginTop: 36, background: C.sun, color: C.ink, fontFamily: C.font, fontWeight: 900, fontSize: 44, lineHeight: 1.2,
          textAlign: "center", padding: "20px 40px", borderRadius: 28, boxShadow: "0 12px 30px rgba(0,0,0,.35)", border: "5px solid #fff",
          opacity: Math.min(1, rsvp * 1.5),
          transform: `rotate(${-2 + (1 - rsvp) * -10}deg) scale(${(0.6 + 0.4 * rsvp) * (f > RSVP + 12 ? 1 + 0.03 * Math.sin((f - RSVP) / 5) : 1)})`,
        }}>
          📝 Jangan lupa register di<br /><span style={{ color: C.coral }}>RSVP link</span> sebelum datang!
        </div>
        <div style={{
          marginTop: 36, display: "flex", alignItems: "center", gap: 22, fontFamily: C.font, fontWeight: 800, fontSize: 56, color: "#fff",
          textShadow: "0 3px 18px rgba(0,0,0,.6)", opacity: cta, transform: `scale(${0.8 + 0.2 * cta})`,
        }}>
          {["🔖", "📤"].map((e, k) => (
            <div key={k} style={{
              width: 96, height: 96, borderRadius: 999, background: k ? P.teal : C.coral, display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 50, textShadow: "none", boxShadow: "0 8px 22px rgba(0,0,0,.35)",
              transform: `scale(${1 + 0.08 * Math.sin((f - SHARE) / 4 + k * 1.6)})`,
            }}>{e}</div>
          ))}
          <span>Save & share tau! <span style={{ display: "inline-block", transform: `translateY(${arrow}px)` }}>👇</span></span>
        </div>
      </AbsoluteFill>
      <Confetti at={from + 8} />
      <Sparkles at={from + 14} x={150} y={420} color={C.sun} size={50} />
      <Sparkles at={from + 20} x={930} y={1050} color="#fff" size={44} />
    </AbsoluteFill>
  );
};

/* ---------- offer ---------- */
const Consult: React.FC = () => {
  const a = VO.v12.from, b = VO.v13.from;
  const f = useCurrentFrame();
  const card = useIn(ONE2ONE - 6, 12);
  const out = useOut(b, 6);
  const rows: [string, number, boolean][] = [["👥  Sesi 1-to-1", ONE2ONE, false], ["⏱️  45 minit", MIN45, false], ["🎁  PERCUMA", FREE, true]];
  return (
    <>
      <Scrim from={a - 2} to={b} height={1150} strength={0.6} />
      <Line from={a} to={b} top={250} size={54}>
        Sesi <span style={{ color: C.sun }}>Family Financial Planning<br />& Protection Consultation</span>
      </Line>
      <AbsoluteFill style={{ top: 440, alignItems: "center", opacity: out }}>
        <div style={{
          width: 640, background: C.cream, borderRadius: 36, padding: "26px 34px", boxShadow: "0 16px 44px rgba(0,0,0,.32)",
          fontFamily: C.font, color: C.ink, opacity: card, transform: `translateY(${(1 - card) * 120}px) rotate(${-2 * card}deg)`,
          borderBottom: `8px solid ${P.teal}`,
        }}>
          {rows.map(([t, w, hi], k) => {
            const on = f >= w;
            const sp = useIn(w, 9, 0.4);
            return (
              <div key={k} style={{
                display: "flex", alignItems: "center", gap: 22, padding: "12px 16px", marginTop: k ? 8 : 0, borderRadius: 20,
                background: hi && on ? C.sun : "transparent", fontSize: hi ? 50 : 46, fontWeight: hi ? 900 : 800,
                opacity: on ? 1 : 0.35, transform: `scale(${on ? 1 + 0.06 * Math.sin(Math.PI * Math.min(1, sp)) : 1})`,
              }}>
                <Tick at={w} />
                <span>{t}</span>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
      <Window from={FREE} to={b}>
        <AbsoluteFill style={{ opacity: out }}>
          <Sparkles at={FREE + 2} x={820} y={760} color={C.sun} size={54} />
        </AbsoluteFill>
      </Window>
    </>
  );
};

const Points: React.FC = () => {
  const a = VO.v13.from, b = at(S.library);
  const f = useCurrentFrame();
  const ticketAt = wordAt("v13", "dapat");
  const tk = useIn(ticketAt, 10, 0.5);
  const out = useOut(b, 6);
  const t = interpolate(f, [COUNT_FROM, COUNT_FROM + COUNT_DUR], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const v = Math.round(1000 * (1 - Math.pow(1 - t, 3)));
  const land = useIn(COUNT_FROM + COUNT_DUR, 7, 0.4);
  const pulse = f >= COUNT_FROM + COUNT_DUR ? 1 + 0.12 * Math.sin(Math.PI * Math.min(1, land)) : 1;
  const shine = interpolate(f, [COUNT_FROM + COUNT_DUR, COUNT_FROM + COUNT_DUR + 16], [-40, 140], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const after = useIn(wordAt("v13", "lepas"), 13);
  const notch = "radial-gradient(circle at 0 50%, transparent 32px, #000 33px) left / 51% 100% no-repeat, radial-gradient(circle at 100% 50%, transparent 32px, #000 33px) right / 51% 100% no-repeat";
  return (
    <>
      <Scrim from={a} to={b} height={1150} strength={0.6} />
      <Rain at={COUNT_FROM + COUNT_DUR} to={b} emojis={["🪙", "⭐", "🪙", "✨"]} count={20} />
      <Line from={a} to={b} top={230} size={44} weight={700}>Keluarga yang <span style={{ color: C.sun }}>pertama kali</span> datang</Line>
      <AbsoluteFill style={{ top: 330, alignItems: "center", opacity: out }}>
        <div style={{ opacity: Math.min(1, tk * 1.5), transform: `rotate(${(1 - tk) * 14 - 2}deg) scale(${(0.5 + 0.5 * tk) * pulse})`, filter: "drop-shadow(0 16px 30px rgba(0,0,0,.4))" }}>
          <div style={{
            position: "relative", width: 860, padding: "30px 0 34px", textAlign: "center", fontFamily: C.font, color: C.ink, overflow: "hidden",
            background: "linear-gradient(135deg, #FFE9A8 0%, #FFD24D 45%, #F5A623 100%)", borderRadius: 38,
            WebkitMask: notch, mask: notch,
          }}>
            <div style={{ fontSize: 30, fontWeight: 900, letterSpacing: 8 }}>🎟️ WELCOME POINTS</div>
            <div style={{ fontSize: 190, fontWeight: 900, lineHeight: 1, letterSpacing: -6, margin: "6px 0 10px", textShadow: "0 4px 0 rgba(255,255,255,.55)" }}>
              {v.toLocaleString("en-US")}
            </div>
            <div style={{ margin: "0 70px", borderTop: "4px dashed rgba(58,42,28,.35)" }} />
            <div style={{ fontSize: 36, fontWeight: 800, marginTop: 16, opacity: after }}>selepas selesai konsultasi 45 minit ✅</div>
            <div style={{
              position: "absolute", top: 0, bottom: 0, left: `${shine}%`, width: "22%", transform: "skewX(-20deg)",
              background: "linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,.75), rgba(255,255,255,0))",
            }} />
          </div>
        </div>
      </AbsoluteFill>
      <Sparkles at={COUNT_FROM + COUNT_DUR} x={120} y={360} color={C.sun} size={56} />
      <Sparkles at={COUNT_FROM + COUNT_DUR + 4} x={960} y={720} color="#fff" size={48} />
    </>
  );
};

const Redeem: React.FC = () => {
  const a = VO.v14.from, b = end(S.lounge);
  const out = useOut(b, 6);
  return (
    <>
      <Scrim from={a} to={b} height={1000} />
      <Line from={a} to={b} top={280} size={50}>Boleh tebus untuk</Line>
      <AbsoluteFill style={{ top: 380, alignItems: "center", opacity: out }}>
        <div style={{ display: "flex", gap: 22 }}>
          <Chip at={wordAt("v14", "aktiviti")} color={P.pink} rot={-4}>🎨 Aktiviti</Chip>
          <Chip at={wordAt("v14", "fasiliti")} color={P.teal} rot={3}>🛝 Fasiliti</Chip>
        </div>
      </AbsoluteFill>
      <Line from={wordAt("v14", "MyToday.")} to={b} top={530} size={54}>di MyToday ✨</Line>
    </>
  );
};

/* ---------- the reel ---------- */
const N = 6;
export const Reel: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <Footage />
    <LightLeak from={0} to={HOOK_IMPACT + 20} peak={0.35} />
    <LightLeak from={at(S.dance)} to={TOTAL} peak={0.3} />

    {/* HOOK: two lines, each appears as it is spoken */}
    <Scrim from={0} to={VO.v03.from} height={900} />
    <Kinetic lines={["Bosan tak tahu nak bawa", "anak pergi [mana?] 😩"]} from={VO.v01.from} to={VO.v02.from} top={250} size={70} stagger={2} markAt={HOOK_IMPACT + 6} punchAt={HOOK_IMPACT} />
    <Kinetic lines={["Ni [hidden] [gem] yang", "WAJIB korang explore 🤫"]} from={VO.v02.from} to={VO.v03.from} top={250} size={72} stagger={2} markAt={VO.v02.from + 4} />
    <GemSticker at={wordAt("v02", "hidden")} to={VO.v03.from} x={790} y={620} />
    <Flash at={HOOK_IMPACT} peak={0.55} len={6} />
    <Burst at={HOOK_IMPACT} x={540} y={1250} emojis={["🩷", "🩵", "🤍"]} count={12} spread={520} size={70} life={26} seed={1} />

    {/* ARRIVAL */}
    <PinDrop at={VO.v03.from} to={VO.v04.from} top={250} title="MyToday" sub="Atria Shopping Gallery, PJ" />
    <Scrim from={VO.v04.from} to={VO.v04.to + 8} height={800} />
    <Kinetic lines={["Tengok sampai habis, ada", "[1,000] [Welcome] [Points] 👀"]} from={VO.v04.from} to={VO.v04.to + 8} top={300} size={54} stagger={2} markAt={wordAt("v04", "1,000")} />
    <Sparkles at={wordAt("v04", "1,000") + 4} x={880} y={330} color={C.sun} size={44} />

    {/* DAY ITINERARY */}
    <Itinerary from={VO.v05.from} to={end(S.sip)} marks={[
      { emoji: "🛝", at: VO.v05.from },
      { emoji: "🧱", at: VO.v06.from },
      { emoji: "🎨", at: VO.v07a.from },
      { emoji: "🍪", at: VO.v09.from },
      { emoji: "🎬", at: VO.v10.from },
      { emoji: "🥤", at: VO.v11.from },
    ]} />
    {WIPES.map((w, i) => <Wipe key={i} at={w.at} color={w.color} />)}

    {/* PLAYGROUND */}
    <Card n={1} total={N} emoji="🛝" title="Indoor Playground" color={P.teal} from={VO.v05.from} to={end(S.tramp)} sub="Ball pit, gelongsor & trampoline 🤸" subAt={PG_LIST} />
    <Burst at={at(S.jumpSlow) + 24} x={540} y={1400} emojis={["🩷", "🩵", "🤍"]} count={10} spread={460} size={62} life={28} seed={5} />

    {/* LEGO + ART */}
    <Card n={2} total={N} emoji="🧱" title="LEGO Room" color={P.sun} from={VO.v06.from} to={end(S.legoBuild)} tilt={2} />
    <Card n={3} total={N} emoji="🎨" title="Art class pun ada!" color={P.pink} from={VO.v07a.from} to={at(S.artProud)} />
    <Scrim from={VO.v07b.from} to={end(S.artProud)} height={700} />
    <Kinetic lines={["[Masterpiece] dia 🥹"]} from={VO.v07b.from} to={end(S.artProud)} top={300} size={66} markAt={VO.v07b.from + 6} />
    <Sparkles at={VO.v07b.from + 8} x={170} y={290} color={C.sun} size={48} />
    <Hearts at={VO.v07b.from + 4} to={end(S.artProud)} x={540} y={1150} />

    {/* BAKING */}
    <Card n={4} total={N} emoji="🍪" title="Baking Studio" color={P.coral} from={VO.v09.from} to={end(S.bakeClass)} sub="Next time bila dah besar! 🧁" subAt={wordAt("v09", "next")} tilt={2} />

    {/* MOVIE + POPCORN + DRINKS */}
    <Card n={5} total={N} emoji="🎬" title="Kids Theatre" color={P.purple} from={VO.v10.from} to={end(S.theatreSelfie)} sub="Siap dengan popcorn! 🍿" subAt={POPCORN} />
    <Burst at={POPCORN + 2} x={540} y={1150} emojis={["🍿"]} count={10} spread={480} size={64} life={30} seed={7} />
    <Card n={6} total={N} emoji="🥤" title="Minum dulu!" color={P.green} from={VO.v11.from} to={end(S.sip)} tilt={2} />

    {/* OFFER */}
    <Consult />
    <Points />
    <Redeem />

    {/* ENDING */}
    <Scrim from={at(S.dance)} to={end(S.dance)} height={700} />
    <Kinetic lines={["Weekend [sorted] 💛"]} from={VO.v15.from} to={end(S.dance)} top={300} size={78} markAt={VO.v15.from + 8} />
    <Window from={VO.v15.from + 10} to={end(S.dance)}>
      <AbsoluteFill style={{ top: 420, alignItems: "center" }}><Tick at={VO.v15.from + 10} size={110} /></AbsoluteFill>
    </Window>
    <Window from={at(S.endBg)} to={TOTAL}>
      <EndCard from={at(S.endBg)} />
    </Window>

    {/* VOICEOVER */}
    {!NO_VO && Object.values(VO).map((v) => (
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
