import React from 'react';
import {Composition} from 'remotion';
import {Grwm} from './Grwm';
export const Root: React.FC = () => (
  <Composition id="Grwm" component={Grwm} width={1080} height={1920} fps={30} durationInFrames={600} defaultProps={{guides: false}} />
);
