import React from 'react';
import {Composition, Folder} from 'remotion';
import {KFryPremium} from './KFryPremium';
import tl from './timeline.json';
import {
  AsmrDemo, CalloutDemo, FreezeDemo, HookDemo, KineticDemo, OutroDemo,
  asmrDefaults, asmrSchema, calloutDefaults, calloutSchema, freezeDefaults, freezeSchema,
  hookDefaults, hookSchema, kineticDefaults, kineticSchema, outroDefaults, outroSchema,
} from './demos';

const V = {fps: 30, width: 1080, height: 1920} as const;

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="KFryPremium" component={KFryPremium} durationInFrames={tl.total} {...V} />
    <Folder name="MotionGraphics">
      <Composition id="MG-1-Hook" component={HookDemo} schema={hookSchema} defaultProps={hookDefaults} durationInFrames={90} {...V} />
      <Composition id="MG-2-FoodCallout" component={CalloutDemo} schema={calloutSchema} defaultProps={calloutDefaults} durationInFrames={120} {...V} />
      <Composition id="MG-3-FreezeFrame" component={FreezeDemo} schema={freezeSchema} defaultProps={freezeDefaults} durationInFrames={120} {...V} />
      <Composition id="MG-4-KineticType" component={KineticDemo} schema={kineticSchema} defaultProps={kineticDefaults} durationInFrames={95} {...V} />
      <Composition id="MG-5-AsmrSync" component={AsmrDemo} schema={asmrSchema} defaultProps={asmrDefaults} durationInFrames={159} {...V} />
      <Composition id="MG-6-Outro" component={OutroDemo} schema={outroSchema} defaultProps={outroDefaults} durationInFrames={75} {...V} />
    </Folder>
  </>
);
