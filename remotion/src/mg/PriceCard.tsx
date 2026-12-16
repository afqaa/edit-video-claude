import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {CLAMP, COLORS, SANS, SERIF, easeOut} from './theme';

export type PriceCardProps = {
  brand: string;
  title: string;
  items: {name: string; price: string}[];
  total: {label: string; price: string};
  note?: string;
  startFrame?: number;
  y?: number;
};

/** Editorial menu card: drawn frame, rows revealed through masks, dotted leaders. */
export const PriceCard: React.FC<PriceCardProps> = ({brand, title, items, total, note, startFrame = 0, y = 560}) => {
  const frame = useCurrentFrame();
  const f = frame - startFrame;
  if (f < 0) return null;
  const panel = interpolate(f, [0, 10], [0, 1], {...CLAMP, easing: easeOut});
  const border = interpolate(f, [2, 20], [0, 1], {...CLAMP, easing: easeOut});
  const row = (i: number) => interpolate(f, [8 + i * 4, 18 + i * 4], [0, 1], {...CLAMP, easing: easeOut});
  const W = 880, H = 780, P = 2 * (W + H);
  const Row: React.FC<{i: number; name: string; price: string; strong?: boolean}> = ({i, name, price, strong}) => {
    const p = row(i);
    return (
      <div style={{display: 'flex', alignItems: 'baseline', gap: 16, margin: '22px 0', clipPath: `inset(-30% ${(1 - p) * 100}% -30% 0)`}}>
        <span style={{fontFamily: strong ? SANS : SERIF, fontStyle: strong ? 'normal' : 'italic', fontWeight: strong ? 800 : 700,
          fontSize: strong ? 44 : 46, letterSpacing: strong ? '0.14em' : 0, color: COLORS.cream}}>{name}</span>
        <span style={{flex: 1, borderBottom: `3px dotted rgba(246,239,228,.45)`, transform: 'translateY(-10px)'}} />
        <span style={{fontFamily: SANS, fontWeight: 800, fontSize: strong ? 56 : 44, color: strong ? COLORS.gold : COLORS.cream}}>{price}</span>
      </div>
    );
  };
  return (
    <div style={{position: 'absolute', left: (1080 - W) / 2, top: y, width: W, height: H}}>
      <div style={{position: 'absolute', inset: 0, background: 'rgba(14,11,10,.74)', opacity: panel, borderRadius: 6}} />
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <rect x={14} y={14} width={W - 28} height={H - 28} fill="none" stroke={COLORS.gold} strokeWidth={2}
          strokeDasharray={P} strokeDashoffset={P * (1 - border)} />
      </svg>
      <div style={{position: 'relative', padding: '64px 70px'}}>
        <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 28, letterSpacing: '0.42em', color: COLORS.gold, opacity: row(0)}}>{brand}</div>
        <div style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 800, fontSize: 84, color: COLORS.cream, marginTop: 10,
          clipPath: `inset(-30% ${(1 - row(1)) * 100}% -30% 0)`}}>{title}</div>
        <div style={{height: 2, background: 'rgba(233,180,76,.6)', width: `${row(2) * 100}%`, margin: '20px 0 10px'}} />
        {items.map((it, i) => <Row key={i} i={i + 3} name={it.name} price={it.price} />)}
        <Row i={items.length + 4} name={total.label} price={total.price} strong />
        {note && <div style={{fontFamily: SANS, fontWeight: 500, fontSize: 28, color: 'rgba(246,239,228,.75)', marginTop: 8,
          opacity: row(items.length + 5)}}>{note}</div>}
      </div>
    </div>
  );
};
