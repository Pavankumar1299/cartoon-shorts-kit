import React from "react";
import { Composition } from "remotion";
import { Pyramid } from "./Pyramid";
import { FPS, FRAMES, WIDTH, HEIGHT } from "./layout";

export const Root: React.FC = () => (
  <>
    <Composition id="Pyramid" component={Pyramid} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ captions: true, skeleton: false }} />
    <Composition id="PyramidNoCaptions" component={Pyramid} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ captions: false, skeleton: false }} />
    <Composition id="PyramidSkeleton" component={Pyramid} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ captions: true, skeleton: true }} />
  </>
);
