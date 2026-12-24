// The Tank That Crushed Itself · Remotion Composition Registry
import React from "react";
import { Composition } from "remotion";
import { Tanker } from "./Tanker";
import { FRAMES, FPS, WIDTH, HEIGHT } from "./layout";

export const Root: React.FC = () => (
  <>
    <Composition id="Tanker" component={Tanker} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ captions: true, skeleton: false }} />
    <Composition id="TankerNoCaptions" component={Tanker} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ captions: false, skeleton: false }} />
    <Composition id="TankerSkeleton" component={Tanker} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ captions: true, skeleton: true }} />
  </>
);
