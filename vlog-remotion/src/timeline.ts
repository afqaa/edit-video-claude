// Semua masa dalam saat, ikut video asal (123.8 s).
export const FPS = 30;
export const DURATION_S = 123.8;

// Safe zone gabungan TikTok + Instagram Reels pada kanvas 1080x1920.
// Atas: nama akaun/tab "Following | For You" & header Reels. Bawah: caption, nama, muzik.
// Kanan: butang like/komen/share. Semua grafik penting duduk dalam kotak ini.
export const SAFE = {top: 250, bottom: 480, left: 64, right: 170};
export const SAFE_BOX = {x: SAFE.left, y: SAFE.top, w: 1080 - SAFE.left - SAFE.right, h: 1920 - SAFE.top - SAFE.bottom};

export type Sfx = 'whoosh' | 'pop' | 'ding' | 'sparkle' | 'shutter' | 'chime' | 'sizzle' | 'register' | 'bubbly' | 'tape' | 'drop';

export type Item =
  | {kind: 'hook'; at: number; dur: number; lines: string[]; sub: string}
  | {kind: 'chapter'; at: number; dur: number; num: string; text: string; color: string}
  | {kind: 'caption'; at: number; dur: number; text: string}
  | {kind: 'pin'; at: number; dur: number; text: string; sub: string}
  | {kind: 'callout'; at: number; dur: number; text: string; x: number; y: number; dir: 'left' | 'right'}
  | {kind: 'rating'; at: number; dur: number; label: string}
  | {kind: 'sticker'; at: number; dur: number; text: string; x: number; y: number; rot: number; color: string}
  | {kind: 'endcard'; at: number; dur: number};

const PINK = '#FF5C8A', MINT = '#2BC4A0', GOLD = '#FFB020', BLUE = '#4D7CFF', PURPLE = '#9B5CFF';

export const ITEMS: Item[] = [
  {kind: 'hook', at: 0.2, dur: 3.6, lines: ['WEEKEND', 'MALL DATE'], sub: 'dengan si kecil'},
  {kind: 'chapter', at: 3.9, dur: 3.6, num: '01', text: 'Get Ready With Me', color: PINK},
  {kind: 'caption', at: 4.2, dur: 3.8, text: 'Make-up ringan je, nak keluar jalan-jalan'},
  {kind: 'chapter', at: 8.8, dur: 3.5, num: '02', text: 'OOTD', color: BLUE},
  {kind: 'caption', at: 10.2, dur: 3.8, text: 'Shawl corak kotak + denim jacket'},
  {kind: 'sticker', at: 14.0, dur: 3.2, text: 'comfy look', x: 600, y: 640, rot: 8, color: BLUE},
  {kind: 'caption', at: 20.8, dur: 4.8, text: 'Si kecil dah tak sabar nak keluar'},
  {kind: 'chapter', at: 27.0, dur: 3.5, num: '03', text: 'Jalan-jalan Mall', color: MINT},
  {kind: 'pin', at: 31.0, dur: 4.5, text: 'Deko Krismas', sub: 'dah keluar!'},
  {kind: 'caption', at: 35.8, dur: 6.0, text: 'Cantiknya lampu-lampu dia, rasa macam festival'},
  {kind: 'chapter', at: 44.3, dur: 3.5, num: '04', text: 'Lunch Time', color: GOLD},
  {kind: 'caption', at: 47.9, dur: 4.0, text: 'Selfie dulu sebelum makan'},
  {kind: 'callout', at: 56.3, dur: 3.6, text: 'Nasi goreng + telur mata', x: 720, y: 1240, dir: 'right'},
  {kind: 'caption', at: 60.6, dur: 3.0, text: 'Sesuap untuk anak, sesuap untuk mama'},
  {kind: 'chapter', at: 65.0, dur: 3.5, num: '05', text: 'Bakery Stop', color: PURPLE},
  {kind: 'caption', at: 68.6, dur: 5.0, text: 'Beli pastri untuk makan kejap lagi'},
  {kind: 'chapter', at: 76.3, dur: 3.5, num: '06', text: 'Pasta Date', color: PINK},
  {kind: 'callout', at: 83.0, dur: 3.0, text: 'Spaghetti pedas', x: 330, y: 1240, dir: 'left'},
  {kind: 'caption', at: 86.2, dur: 4.0, text: 'Teman makan paling setia'},
  {kind: 'rating', at: 90.6, dur: 3.6, label: 'Pasta'},
  {kind: 'caption', at: 95.7, dur: 4.0, text: 'Tutup dengan air coklat sejuk'},
  {kind: 'sticker', at: 100.3, dur: 2.8, text: 'sedapnya!', x: 560, y: 560, rot: -7, color: GOLD},
  {kind: 'chapter', at: 103.2, dur: 3.5, num: '07', text: 'Shopping Time', color: MINT},
  {kind: 'caption', at: 108.8, dur: 4.5, text: 'Last stop: cari barang dapur & mandian'},
  {kind: 'endcard', at: 117.4, dur: 6.4},
];

export const SFX: {at: number; s: Sfx; v?: number}[] = [
  {at: 0.2, s: 'whoosh', v: 0.6}, {at: 0.5, s: 'pop', v: 0.5}, {at: 3.9, s: 'whoosh', v: 0.45},
  {at: 8.8, s: 'whoosh'}, {at: 9.3, s: 'shutter', v: 0.7},
  {at: 14.0, s: 'pop'},
  {at: 27.0, s: 'whoosh'}, {at: 31.0, s: 'drop', v: 0.5}, {at: 31.6, s: 'sparkle', v: 0.5},
  {at: 44.3, s: 'whoosh'},
  {at: 56.3, s: 'pop'}, {at: 56.6, s: 'sizzle', v: 0.35},
  {at: 65.0, s: 'whoosh'}, {at: 66.0, s: 'tape', v: 0.5},
  {at: 76.3, s: 'whoosh'}, {at: 83.0, s: 'pop'},
  {at: 90.6, s: 'ding', v: 0.6},
  {at: 100.3, s: 'bubbly', v: 0.5},
  {at: 103.2, s: 'whoosh'}, {at: 104.0, s: 'register', v: 0.45},
  {at: 117.4, s: 'whoosh'}, {at: 118.2, s: 'chime', v: 0.5},
];
