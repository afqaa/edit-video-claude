/**
 * One composition per motion-graphics module, over real footage, with zod schemas so every prop is
 * editable in Remotion Studio's props panel.
 */
import React from 'react';
import {z} from 'zod';
import {AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame} from 'remotion';
import audioEnv from './audio_env.json';
import tl from './timeline.json';
import {CinematicHook} from './mg/CinematicHook';
import {CinematicOutro} from './mg/CinematicOutro';
import {FoodCallout} from './mg/FoodCallout';
import {FreezeTitle} from './mg/FreezeTitle';
import {KineticText} from './mg/KineticText';
import {SoundIndicator, asmrScale, findPeaks} from './mg/AsmrSync';
import {FilmLook} from './mg/FilmLook';
import {loadFonts} from './mg/theme';
import {Freeze} from 'remotion';

loadFonts();
const ENV = audioEnv.env as number[];
const seg = (id: string) => tl.segs.find((s) => s.id === id)!;

const word = z.object({text: z.string(), accent: z.boolean().optional(), italic: z.boolean().optional(), br: z.boolean().optional()});
const bg = {bgSource: z.enum(['A', 'B', 'C', 'D', 'E', 'F', 'R']), bgFrom: z.number().min(0)};

const Bg: React.FC<{src: string; from: number; freezeAt?: number; scale?: number}> = ({src, from, freezeAt, scale = 1}) => {
  const frame = useCurrentFrame();
  const v = <OffthreadVideo src={staticFile(`src/${src}.mp4`)} startFrom={from} muted style={{width: 1080, height: 1920, objectFit: 'cover'}} />;
  return (
    <AbsoluteFill style={{transform: `scale(${scale})`}}>
      {freezeAt !== undefined && frame >= freezeAt ? <Freeze frame={freezeAt}>{v}</Freeze> : v}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 1. hook
export const hookSchema = z.object({
  ...bg, words: z.array(word), kicker: z.string(), impactFrame: z.number().int(), wordStagger: z.number(),
  y: z.number(), size: z.number(), letterbox: z.boolean(),
});
export const HookDemo: React.FC<z.infer<typeof hookSchema>> = ({bgSource, bgFrom, ...p}) => (
  <AbsoluteFill><Bg src={bgSource} from={bgFrom} /><FilmLook /><CinematicHook {...p} /></AbsoluteFill>
);
export const hookDefaults: z.infer<typeof hookSchema> = {
  bgSource: 'D', bgFrom: 30, kicker: 'K FRY  ·  MUKBANG', impactFrame: 18, wordStagger: 4, y: 300, size: 100, letterbox: true,
  words: [{text: 'JANGAN'}, {text: 'TENGOK'}, {text: 'KALAU', br: true}, {text: 'TENGAH'}, {text: 'lapar.', accent: true, italic: true, br: true}],
};

// ---------------------------------------------------------------- 2. callout
const callout = z.object({
  label: z.string(), sub: z.string(), delay: z.number().int(), side: z.enum(['left', 'right']), underline: z.number(),
  anchor: z.object({x: z.number(), y: z.number()}), track: z.array(z.tuple([z.number(), z.number(), z.number()])),
});
export const calloutSchema = z.object({...bg, callouts: z.array(callout)});
export const CalloutDemo: React.FC<z.infer<typeof calloutSchema>> = ({bgSource, bgFrom, callouts}) => (
  <AbsoluteFill>
    <Bg src={bgSource} from={bgFrom} /><FilmLook />
    {callouts.map((c, i) => <FoodCallout key={i} {...c} track={c.track as any} />)}
  </AbsoluteFill>
);
export const calloutDefaults: z.infer<typeof calloutSchema> = {
  bgSource: 'B', bgFrom: 18,
  callouts: [
    {label: 'Eomuk', sub: 'fishcake', delay: 6, side: 'left', underline: 300, anchor: {x: 400, y: 330},
      track: [[0, 525, 480], [30, 510, 540], [60, 660, 545], [90, 720, 600], [119, 630, 515]]},
    {label: 'Gimmari', sub: '2 batang rangup', delay: 34, side: 'right', underline: 300, anchor: {x: 720, y: 330},
      track: [[0, 900, 570], [30, 885, 600], [60, 960, 720], [90, 990, 720], [119, 990, 690]]},
    {label: 'Ramyeon', sub: 'add-on', delay: 62, side: 'left', underline: 300, anchor: {x: 440, y: 1460},
      track: [[0, 900, 1200], [30, 900, 1200], [60, 840, 1340], [90, 900, 1260], [119, 840, 1420]]},
  ],
};

// ---------------------------------------------------------------- 3. freeze frame
export const freezeSchema = z.object({
  ...bg, freezeAt: z.number().int(), holdFrames: z.number().int(), kicker: z.string(), title: z.string(), sub: z.string(), stamp: z.string(),
});
export const FreezeDemo: React.FC<z.infer<typeof freezeSchema>> = ({bgSource, bgFrom, freezeAt, holdFrames, ...p}) => (
  <AbsoluteFill>
    <Bg src={bgSource} from={bgFrom} freezeAt={freezeAt} scale={1.12} /><FilmLook />
    <FreezeTitle startFrame={freezeAt} holdFrames={holdFrames} {...p} />
  </AbsoluteFill>
);
export const freezeDefaults: z.infer<typeof freezeSchema> = {
  bgSource: 'C', bgFrom: 468, freezeAt: 32, holdFrames: 60, kicker: 'REAKSI SEBENAR', title: 'Pedas.', sub: 'tahap tak boleh cakap', stamp: '❚❚  00:19',
};

// ---------------------------------------------------------------- 4. kinetic typography
const kinetic = z.object({
  words: z.array(word), x: z.number(), y: z.number(), align: z.enum(['left', 'center', 'right']), size: z.number(),
  font: z.enum(['serif', 'sans']), uppercase: z.boolean(), startFrame: z.number().int(), stagger: z.number(), exitFrame: z.number().int(),
  drift: z.object({x: z.number(), y: z.number()}),
});
export const kineticSchema = z.object({...bg, blocks: z.array(kinetic)});
export const KineticDemo: React.FC<z.infer<typeof kineticSchema>> = ({bgSource, bgFrom, blocks}) => (
  <AbsoluteFill><Bg src={bgSource} from={bgFrom} /><FilmLook />{blocks.map((b, i) => <KineticText key={i} {...b} />)}</AbsoluteFill>
);
export const kineticDefaults: z.infer<typeof kineticSchema> = {
  bgSource: 'C', bgFrom: 360,
  blocks: [
    {words: [{text: 'Diet?', accent: true}], x: 90, y: 1040, align: 'left', size: 150, font: 'serif', uppercase: false,
      startFrame: 0, stagger: 0, exitFrame: 80, drift: {x: 20, y: 0}},
    {words: [{text: 'Esok'}, {text: 'kita'}, {text: 'fikir.'}], x: 990, y: 1260, align: 'right', size: 74, font: 'sans', uppercase: true,
      startFrame: 12, stagger: 3, exitFrame: 82, drift: {x: -20, y: 0}},
  ],
};

// ---------------------------------------------------------------- 5. ASMR sync
export const asmrSchema = z.object({label: z.string(), sub: z.string(), pulse: z.number().min(0).max(0.1), threshold: z.number()});
export const AsmrDemo: React.FC<z.infer<typeof asmrSchema>> = ({label, sub, pulse, threshold}) => {
  const frame = useCurrentFrame();
  const s = seg('asmr1');
  const peaks = findPeaks(ENV, s.start, s.start + s.frames, threshold);
  return (
    <AbsoluteFill>
      <Bg src="D" from={360} scale={asmrScale(ENV, s.start + frame, peaks, pulse)} /><FilmLook />
      <SoundIndicator env={ENV} globalStart={s.start} label={label} sub={sub} threshold={threshold} />
    </AbsoluteFill>
  );
};
export const asmrDefaults: z.infer<typeof asmrSchema> = {label: 'ASMR', sub: 'slurp mode', pulse: 0.03, threshold: 0.3};

// ---------------------------------------------------------------- 6. outro
export const outroSchema = z.object({
  ...bg, words: z.array(word), brand: z.string(), tagline: z.string(), startFrame: z.number().int(), fadeOutFrames: z.number().int(),
});
export const OutroDemo: React.FC<z.infer<typeof outroSchema>> = ({bgSource, bgFrom, ...p}) => (
  <AbsoluteFill><Bg src={bgSource} from={bgFrom} freezeAt={6} /><FilmLook /><CinematicOutro {...p} /></AbsoluteFill>
);
export const outroDefaults: z.infer<typeof outroSchema> = {
  bgSource: 'F', bgFrom: 840, startFrame: 4, fadeOutFrames: 16, brand: 'K FRY URBAN KOREAN', tagline: 'Mini Tteokbokki Set · ada di Grab',
  words: [{text: 'Siapa'}, {text: 'tengok'}, {text: 'ni'}, {text: 'terus', br: true}, {text: 'lapar?', accent: true, italic: true}],
};
