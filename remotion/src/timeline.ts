import manifest from "./manifest.json";
import voDur from "./vo_durations.json";
import voWords from "./vo_words.json";

export type Shot = { clip: string; src: string; frames: number; start: number; end: number };
export const SHOTS = manifest as Shot[];
export const FPS = 30;
const sec = (s: number) => Math.round(s * FPS);

const starts: number[] = [];
let acc = 0;
for (const s of SHOTS) {
  starts.push(acc);
  acc += s.frames;
}
export const TOTAL = acc;
/** first frame of shot i */
export const at = (i: number) => starts[i];
/** frame just after shot i ends */
export const end = (i: number) => starts[i] + SHOTS[i].frames;

/** shot indices (render/shots_vo.py) */
export const S = {
  hookSlide: 0, hookRun: 1, walk: 2, sign: 3, band: 4, door: 5,
  jumpA: 6, jumpSlow: 7, jumpLand: 8, ballpit: 9, slide: 10, tramp: 11,
  legoIn: 12, legoBuild: 13,
  artPencil: 14, artTeacher: 15, artProud: 16,
  bakeStudio: 17, bakeClass: 18,
  theatre: 19, screen: 20, popcorn: 21, theatreSelfie: 22,
  drinks: 23, sip: 24,
  consult: 25, points: 26, library: 27, cafe: 28, lounge: 29,
  dance: 30, endBg: 31,
};

/** where the slide hits the ball pit inside shot 0 (0.8 s in) */
export const HOOK_IMPACT = 24;

/* ---------- voiceover schedule ----------
   Each line starts at its planned frame, or 5 frames after the previous line ends,
   whichever is later, so lines never overlap. */
const GAP = 5;
const PLAN: [string, number | null][] = [
  ["v01", 3],
  ["v02", sec(2.45)],
  ["v03", at(S.sign) + 3],
  ["v04", null],
  ["v05", at(S.jumpA) + 24],
  ["v06", at(S.legoIn) + 3],
  ["v07a", at(S.artPencil) + 3],
  ["v07b", at(S.artProud) + 3],
  ["v09", at(S.bakeStudio) + 3],
  ["v10", at(S.theatre) + 3],
  ["v11", at(S.drinks) + 3],
  ["v12", at(S.consult) + 3],
  ["v13", null],
  ["v14", at(S.library) + 2],
  ["v15", at(S.dance) + 3],
  ["v16", at(S.endBg) + 4],
];
export type Vo = { id: string; from: number; to: number };
export const VO: Record<string, Vo> = {};
{
  let prev = 0;
  for (const [id, plan] of PLAN) {
    const from = Math.max(plan ?? 0, prev + GAP);
    const to = from + sec((voDur as Record<string, number>)[id]);
    VO[id] = { id, from, to };
    prev = to;
  }
}
/** frame of a word inside a voiceover line (seconds from line start) */
export const word = (id: string, s: number) => VO[id].from + sec(s);
/** frame where `text` (as written in lines.tsv) is spoken in line `id` */
export const wordAt = (id: string, text: string) => {
  const w = (voWords as Record<string, { w: string; s: number }[]>)[id].find((x) => x.w === text);
  if (!w) throw new Error(`word "${text}" not found in ${id}`);
  return VO[id].from + sec(w.s);
};
/** true while any voiceover line is speaking (used to duck camera audio) */
export const speaking = (f: number) => Object.values(VO).some((v) => f >= v.from - 3 && f < v.to + 3);
