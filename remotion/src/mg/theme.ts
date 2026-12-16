import {Easing, continueRender, delayRender, staticFile} from 'remotion';

/** Premium Korean food commercial palette */
export const COLORS = {
  cream: '#F6EFE4',
  red: '#E8432D',
  gold: '#E9B44C',
  ink: '#0E0B0A',
};

export const SERIF = "'MG Serif', 'WenQuanYi Zen Hei', serif";
export const SANS = "'MG Sans', 'WenQuanYi Zen Hei', sans-serif";

/** Expo-out: the "expensive" ease used across all modules */
export const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
export const easeInOut = Easing.bezier(0.65, 0, 0.35, 1);

export const CLAMP = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** Soft cinematic shadow: legible over food footage without heavy outlines */
export const TEXT_SHADOW = '0 2px 6px rgba(0,0,0,.35), 0 8px 30px rgba(0,0,0,.45)';

export type Word = {text: string; accent?: boolean; italic?: boolean; br?: boolean};

/** Split a word list into lines on `br` */
export const toLines = (words: Word[]): Word[][] => {
  const lines: Word[][] = [[]];
  words.forEach((w) => {
    if (w.br && lines[lines.length - 1].length) lines.push([]);
    lines[lines.length - 1].push(w);
  });
  return lines;
};

const FONTS: [string, string, FontFaceDescriptors][] = [
  ['MG Serif', 'playfair-display-latin-800-italic.woff2', {style: 'italic', weight: '800'}],
  ['MG Serif', 'playfair-display-latin-700-italic.woff2', {style: 'italic', weight: '700'}],
  ['MG Serif', 'playfair-display-latin-900-normal.woff2', {style: 'normal', weight: '900'}],
  ['MG Sans', 'inter-latin-500-normal.woff2', {weight: '500'}],
  ['MG Sans', 'inter-latin-600-normal.woff2', {weight: '600'}],
  ['MG Sans', 'inter-latin-800-normal.woff2', {weight: '800'}],
];

let loaded = false;
export const loadFonts = () => {
  if (loaded || typeof document === 'undefined') return;
  loaded = true;
  const handle = delayRender('Loading fonts');
  Promise.all(
    FONTS.map(([family, file, desc]) =>
      new FontFace(family, `url(${staticFile(`fonts/${file}`)})`, desc).load().then((f) => (document.fonts as any).add(f)),
    ),
  ).then(() => continueRender(handle));
};
