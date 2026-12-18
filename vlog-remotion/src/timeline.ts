// Semua masa grafik/SFX dalam saat ikut VIDEO ASAL (123.8 s).
// SEGMENTS menentukan bahagian video asal yang dikekalkan (dipotong ke 1:20).
export const FPS = 30;

export const SEGMENTS: [number, number][] = [
  [0.0, 5.0],     // makeup
  [9.0, 16.0],    // tudung + ON POINT + perfume
  [21.0, 26.6],   // outfit check + Noah
  [27.0, 31.0],   // MALL DAY OUT
  [34.0, 40.0],   // belon sabun + SEJAM
  [44.3, 52.4],   // lunch Hometown Hainan Coffee + price tag
  [56.6, 59.8],   // nasib baik sedap
  [61.1, 64.3],   // susu Noah
  [67.0, 69.5],   // dessert
  [71.8, 75.1],   // food hunting... TAK MENGECEWAKAN
  [75.2, 78.5],   // Luna Luna
  [83.0, 90.0],   // kid's burger + pasta gochujang
  [95.7, 106.2],  // cheese fries + chocolate ais + Watson
  [108.3, 111.9], // BUY 1 FREE 1
  [112.0, 114.9], // grocery next time
  [118.9, 123.7], // TOTAL DAMAGE
];

const OUT_STARTS = SEGMENTS.reduce<number[]>((acc, [a, b], i) => [...acc, i === 0 ? 0 : acc[i - 1] + (SEGMENTS[i - 1][1] - SEGMENTS[i - 1][0])], []);
export const DURATION_S = SEGMENTS.reduce((s, [a, b]) => s + (b - a), 0);
export const SEG_OUT = SEGMENTS.map(([a, b], i) => ({src: a, srcEnd: b, out: OUT_STARTS[i], len: b - a}));

/** Masa asal -> masa output. mode 'start': kalau dalam bahagian dipotong, lompat ke segmen seterusnya;
 *  'end': undur ke hujung segmen sebelumnya; 'point': null kalau dipotong. */
export const toOut = (t: number, mode: 'start' | 'end' | 'point'): number | null => {
  for (let i = 0; i < SEG_OUT.length; i++) {
    const s = SEG_OUT[i];
    if (t >= s.src - 1e-6 && t <= s.srcEnd + 1e-6) return s.out + (t - s.src);
    if (t < s.src) {
      if (mode === 'point') return null;
      if (mode === 'start') return s.out;
      return i === 0 ? 0 : SEG_OUT[i - 1].out + SEG_OUT[i - 1].len;
    }
  }
  return mode === 'point' ? null : DURATION_S;
};
/** Masa output -> masa asal. */
export const toSrc = (o: number): number => {
  for (let i = SEG_OUT.length - 1; i >= 0; i--) if (o >= SEG_OUT[i].out) return SEG_OUT[i].src + (o - SEG_OUT[i].out);
  return 0;
};

// Safe zone gabungan TikTok + Instagram Reels pada kanvas 1080x1920.
// Atas: tab "Following | For You" & header Reels. Bawah: caption, nama, muzik.
// Kanan: butang like/komen/share. Semua teks & grafik penting duduk dalam kotak ini.
export const SAFE = {top: 250, bottom: 480, left: 64, right: 170};
export const SAFE_BOX = {x: SAFE.left, y: SAFE.top, w: 1080 - SAFE.left - SAFE.right, h: 1920 - SAFE.top - SAFE.bottom};

// Beat lagu asal (dikesan dari audio): ~88.7 BPM.
export const BEAT = {period: 0.6765, phase: 0.365};

// Potongan antara bahagian: wipe berwarna di sini.
export const WIPES: {at: number; colors: [string, string, string]}[] = [
  {at: 9.0, colors: ['#FF5C8A', '#FFD84D', '#FFFFFF']},
  {at: 21.0, colors: ['#4D7CFF', '#FF5C8A', '#FFFFFF']},
  {at: 27.0, colors: ['#2BC4A0', '#FFD84D', '#FFFFFF']},
  {at: 44.3, colors: ['#FFB020', '#FF5C8A', '#FFFFFF']},
  {at: 67.0, colors: ['#9B5CFF', '#FFD84D', '#FFFFFF']},
  {at: 75.2, colors: ['#FF5C8A', '#2BC4A0', '#FFFFFF']},
  {at: 103.2, colors: ['#E8465B', '#FFD84D', '#FFFFFF']},
  {at: 112.0, colors: ['#2BC4A0', '#4D7CFF', '#FFFFFF']},
];

export type Sfx = 'whoosh' | 'pop' | 'ding' | 'sparkle' | 'shutter' | 'chime' | 'sizzle' | 'register' | 'bubbly' | 'tape' | 'drop' | 'spray' | 'scratch' | 'money' | 'neon';

export const SFX: {at: number; s: Sfx; v?: number}[] = [
  // makeup: muzik pop lembut (lihat MUSIC) + pop kecil pada tajuk & tag
  {at: 0.3, s: 'pop', v: 0.45}, {at: 1.0, s: 'pop', v: 0.35},
  // tudung & perfume
  {at: 9.6, s: 'sparkle', v: 0.55}, {at: 11.4, s: 'pop', v: 0.6},
  {at: 13.4, s: 'spray', v: 0.6}, {at: 14.2, s: 'sparkle', v: 0.35},
  // outfit check
  {at: 21.0, s: 'drop', v: 0.75}, {at: 24.0, s: 'pop', v: 0.45},
  // mall + belon sabun
  {at: 27.3, s: 'neon', v: 0.4},
  {at: 34.2, s: 'bubbly', v: 0.3}, {at: 37.6, s: 'ding', v: 0.45},
  // lunch Hometown Hainan Coffee
  {at: 49.2, s: 'pop', v: 0.4}, {at: 51.0, s: 'sizzle', v: 0.3}, {at: 51.3, s: 'pop', v: 0.4},
  {at: 56.6, s: 'sizzle', v: 0.25}, {at: 57.2, s: 'pop', v: 0.35},
  // buat susu anak
  {at: 61.1, s: 'bubbly', v: 0.55},
  // dessert
  {at: 69.0, s: 'chime', v: 0.55}, {at: 72.3, s: 'ding', v: 0.45},
  // Luna Luna
  {at: 76.0, s: 'pop', v: 0.4},
  {at: 83.1, s: 'pop', v: 0.45}, {at: 84.5, s: 'sizzle', v: 0.2},
  {at: 86.3, s: 'pop', v: 0.45}, {at: 87.0, s: 'sizzle', v: 0.25},
  {at: 95.8, s: 'pop', v: 0.45}, {at: 96.6, s: 'ding', v: 0.5},
  {at: 98.3, s: 'pop', v: 0.45}, {at: 100.4, s: 'scratch', v: 0.8},
  // Watson
  {at: 105.0, s: 'pop', v: 0.4},
  {at: 108.6, s: 'register', v: 0.6}, {at: 109.3, s: 'money', v: 0.5},
  // akhir
  {at: 119.0, s: 'register', v: 0.5}, {at: 119.6, s: 'money', v: 0.6},
];

// Muzik pop lembut untuk bahagian makeup (dari ai-vlog-editor/public/music).
export const MUSIC = {src: 'music/upbeat-pop.m4a', from: 0, to: 9.0, volume: 0.32};

// Titik pada badan untuk tag outfit (x,y 0..1 pada frame), dikesan manual dari footage 21-26 s.
type Track = [number, number, number][]; // [masa, x, y]
export const TRACK: Record<'hijab' | 'jacket' | 'bag' | 'baju', Track> = {
  hijab: [[21.0, 0.43, 0.47], [22.0, 0.44, 0.45], [22.8, 0.48, 0.42], [23.6, 0.46, 0.41], [24.4, 0.47, 0.40]],
  jacket: [[21.0, 0.40, 0.60], [22.0, 0.40, 0.58], [22.8, 0.37, 0.60], [23.6, 0.35, 0.60], [24.4, 0.36, 0.60]],
  bag: [[21.0, 0.40, 0.68], [22.0, 0.46, 0.67], [22.8, 0.38, 0.70], [23.6, 0.47, 0.72], [24.4, 0.46, 0.72]],
  baju: [[21.0, 0.44, 0.58], [22.0, 0.46, 0.56], [22.8, 0.51, 0.55], [23.6, 0.51, 0.54], [24.4, 0.50, 0.53]],
};
