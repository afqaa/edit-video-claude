import React from "react";
import { AbsoluteFill, useCurrentFrame, interpolate } from "remotion";
import captions from "./captions.json";
import { C } from "./graphics";

/** Spoken-word subtitles (from the transcript), placed above the Instagram caption area. */
type Cap = { from: number; to: number; text: string };
export const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const c = (captions as Cap[]).find((x) => f >= x.from && f < x.to);
  if (!c) return null;
  const o = interpolate(f, [c.from, c.from + 4, c.to - 4, c.to], [0, 1, 1, 0]);
  return (
    <AbsoluteFill style={{ top: 1380, alignItems: "center", opacity: o }}>
      <div style={{ maxWidth: 860, background: "rgba(0,0,0,.55)", color: "#fff", fontFamily: C.font, fontWeight: 700, fontSize: 40, lineHeight: 1.3, padding: "12px 26px", borderRadius: 18, textAlign: "center" }}>
        {c.text}
      </div>
    </AbsoluteFill>
  );
};
