import React from 'react';
import {Composition} from 'remotion';
import {Vlog} from './Vlog';
import {DURATION_S, FPS} from './timeline';

export const Root: React.FC = () => (
  <>
    <Composition id="Vlog" component={Vlog} durationInFrames={Math.floor(DURATION_S * FPS)} fps={FPS} width={1080} height={1920} defaultProps={{showSafeZone: false}} />
    <Composition id="VlogSafeZone" component={Vlog} durationInFrames={Math.floor(DURATION_S * FPS)} fps={FPS} width={1080} height={1920} defaultProps={{showSafeZone: true}} />
  </>
);
