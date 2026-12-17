import React from "react";
import { AbsoluteFill, Composition } from "remotion";
import { Reel, TOTAL_FRAMES } from "./Reel";
import { SafeGuide, Story1, Story2, Story3, Story4, Story5, storyFrames } from "./Stories";

const STORIES = [Story1, Story2, Story3, Story4, Story5];

/* render with --props='{"guide":true}' to see the safe-zone overlay */
const withGuide = (C: React.FC, n: number) => {
  const W: React.FC<{ guide?: boolean }> = ({ guide }) => (
    <AbsoluteFill>
      <C />
      {guide ? <SafeGuide sticker={n === 5} /> : null}
    </AbsoluteFill>
  );
  return W;
};

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="MyTodayReel" component={Reel} durationInFrames={TOTAL_FRAMES} fps={30} width={1080} height={1920} />
    {STORIES.map((C, i) => (
      <Composition key={i} id={`Story0${i + 1}`} component={withGuide(C, i + 1)} durationInFrames={storyFrames(i + 1)}
        fps={30} width={1080} height={1920} defaultProps={{ guide: false }} />
    ))}
  </>
);
