import React from 'react';
import {Composition} from 'remotion';
import {KFry} from './KFry';
import tl from './timeline.json';

export const RemotionRoot: React.FC = () => (
  <Composition id="KFry" component={KFry} durationInFrames={tl.total} fps={tl.fps} width={1080} height={1920} />
);
