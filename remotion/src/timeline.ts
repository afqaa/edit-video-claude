import manifest from "./manifest.json";

export type Shot = { clip: string; src: string; frames: number; start: number; end: number };
export const SHOTS = manifest as Shot[];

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

/** shot indices, named so overlays read like the edit plan */
export const S = {
  hookSlide: 0, hookRun: 1, sign: 2, band: 3, walk: 4, door: 5,
  jumpA: 6, jumpSlow: 7, jumpLand: 8, ballpit: 9, slide: 10, selfie: 11, tramp: 12,
  legoIn: 13, legoHand: 14, legoBuild: 15,
  artSit: 16, artPencil: 17, artTeacher: 18, artProud: 19,
  bakeStudio: 20, bakeClass: 21,
  theatre: 22, screen: 23, popcorn: 24, theatreSelfie: 25,
  drinks: 26, sip: 27,
  consult: 28, points: 29, library: 30, cafe: 31, lounge: 32,
  dance: 33, cheer: 34, freeze: 35,
};

/** where the slide hits the ball pit inside shot 0 (0.8 s in) */
export const HOOK_IMPACT = 24;
