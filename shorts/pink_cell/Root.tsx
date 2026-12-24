import React from "react";
import { Composition } from "remotion";
import { PinkCell } from "./PinkCell";
import { FRAMES, FPS, WIDTH, HEIGHT } from "./layout";

export const Root: React.FC = () => (
  <>
    <Composition id="PinkCell" component={PinkCell} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ captions: true, skeleton: false }} />
    <Composition id="PinkCellNoCaptions" component={PinkCell} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ captions: false, skeleton: false }} />
    <Composition id="PinkCellSkeleton" component={PinkCell} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ captions: true, skeleton: true }} />
  </>
);
