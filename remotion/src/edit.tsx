/**
 * The edit: which motion-graphics module sits on which shot, with all copy, positions and timing.
 * Frames are relative to the start of each segment (see src/timeline.json). Change props here to restyle the video.
 */
import React from 'react';
import {CinematicHook} from './mg/CinematicHook';
import {CinematicOutro} from './mg/CinematicOutro';
import {FoodCallout} from './mg/FoodCallout';
import {FreezeTitle} from './mg/FreezeTitle';
import {KineticText} from './mg/KineticText';
import {PriceCard} from './mg/PriceCard';
import {SoundIndicator} from './mg/AsmrSync';
import {COLORS} from './mg/theme';

export type OverlayCtx = {env: number[]; globalStart: number};

/** ASMR pulse strength per segment (scale breathing driven by the eating sound) */
export const PULSE: Record<string, number> = {
  slurp1: 0.03, asmr1: 0.03, firstbite: 0.02, int1: 0.02, int2: 0.02, int3: 0.02, int5: 0.015, gim1: 0.02,
};

export const OVERLAYS: Record<string, (c: OverlayCtx) => React.ReactNode> = {
  hook: () => (
    <CinematicHook kicker="K FRY  ·  MUKBANG" impactFrame={18} wordStagger={4} y={300}
      words={[{text: 'JANGAN'}, {text: 'TENGOK'}, {text: 'KALAU', br: true}, {text: 'TENGAH'}, {text: 'lapar.', accent: true, italic: true, br: true}]} />
  ),
  present: () => (
    <>
      <KineticText x={90} y={250} align="left" font="sans" size={30} tracking={0.42} uppercase color={COLORS.gold} stagger={2}
        words={[{text: 'K FRY URBAN KOREAN'}, {text: '·'}, {text: '떡볶이'}]} />
      <KineticText x={90} y={300} align="left" size={84} startFrame={4} stagger={4}
        words={[{text: 'Mini'}, {text: 'Tteokbokki', accent: true}, {text: 'Set', br: true}]} />
    </>
  ),
  stir: () => (
    <>
      <FoodCallout label="Eomuk" sub="fishcake" delay={6} exitFrame={108} anchor={{x: 400, y: 330}} side="left" underline={300}
        track={[[0, 525, 480], [30, 510, 540], [60, 660, 545], [90, 720, 600], [119, 630, 515]]} />
      <FoodCallout label="Gimmari" sub="2 batang rangup" delay={34} exitFrame={110} anchor={{x: 720, y: 330}} side="right" underline={300}
        track={[[0, 900, 570], [30, 885, 600], [60, 960, 720], [90, 990, 720], [119, 990, 690]]} />
      <FoodCallout label="Ramyeon" sub="add-on" delay={62} exitFrame={112} anchor={{x: 440, y: 1460}} side="left" underline={300}
        track={[[0, 900, 1200], [30, 900, 1200], [60, 840, 1340], [90, 900, 1260], [119, 840, 1420]]} />
    </>
  ),
  lift_slow: () => (
    <KineticText x={540} y={1200} size={104} stagger={10} exitFrame={58}
      words={[{text: 'Kenyal.'}, {text: 'Pedas.', accent: true}, {text: 'Berkeju.', br: true}]} />
  ),
  firstbite: () => (
    <KineticText x={540} y={1220} size={118} startFrame={26} stagger={5} exitFrame={86}
      words={[{text: 'Eh…'}, {text: 'sedap', accent: true}, {text: 'pula.', br: true}]} />
  ),
  slurp1: ({env, globalStart}) => <SoundIndicator env={env} globalStart={globalStart} label="ASMR" sub="dengar betul-betul" />,
  pedas: () => (
    <FreezeTitle startFrame={32} holdFrames={45} kicker="REAKSI SEBENAR" title="Pedas." sub="tahap tak boleh cakap" stamp="❚❚  00:19" />
  ),
  lips: () => (
    <KineticText x={540} y={1240} size={92} font="sans" uppercase startFrame={4} stagger={3} exitFrame={60}
      words={[{text: 'Aku'}, {text: 'dah'}, {text: 'hilang', br: true}, {text: 'fokus.', accent: true, italic: true}]} />
  ),
  asmr1: ({env, globalStart}) => <SoundIndicator env={env} globalStart={globalStart} label="ASMR" sub="slurp mode" />,
  gim1: () => (
    <FoodCallout label="Gimmari" sub="rangup luar, lembut dalam" delay={8} exitFrame={86} anchor={{x: 420, y: 1300}} side="left" underline={340}
      track={[[0, 870, 990], [24, 600, 735], [48, 600, 800], [72, 630, 800], [95, 840, 815]]} />
  ),
  int5: () => (
    <>
      <KineticText x={90} y={1040} align="left" size={150} stagger={0} exitFrame={68} drift={{x: 20, y: 0}}
        words={[{text: 'Diet?', accent: true}]} />
      <KineticText x={990} y={1260} align="right" font="sans" uppercase size={74} startFrame={12} stagger={3} exitFrame={70} drift={{x: -20, y: 0}}
        words={[{text: 'Esok'}, {text: 'kita'}, {text: 'fikir.'}]} />
    </>
  ),
  card: () => (
    <PriceCard startFrame={6} brand="K FRY URBAN KOREAN" title="Menu kita hari ni"
      items={[{name: 'Mini Tteokbokki Set', price: 'RM26.90'}, {name: '+ Ramyeon', price: 'RM5.30'}]}
      total={{label: 'TOTAL', price: 'RM32.20'}} note="termasuk SST + SVC" />
  ),
  final: () => (
    <CinematicOutro startFrame={58} fadeOutFrames={16} brand="K FRY URBAN KOREAN" tagline="Mini Tteokbokki Set · ada di Grab"
      words={[{text: 'Siapa'}, {text: 'tengok'}, {text: 'ni', br: false}, {text: 'terus', br: true}, {text: 'lapar?', accent: true, italic: true}]} />
  ),
};
