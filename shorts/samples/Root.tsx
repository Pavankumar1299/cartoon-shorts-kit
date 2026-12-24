import React from "react";
import { Composition } from "remotion";
import { SampleScene } from "./SampleScene";
import { FPS, FRAMES, WIDTH, HEIGHT } from "./layout";

export const Root: React.FC = () => (
  <>
    <Composition id="SampleArchimedes" component={SampleScene} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ topic: "archimedes" as const }} />
    <Composition id="SampleLighthouse" component={SampleScene} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ topic: "lighthouse" as const }} />
    <Composition id="SampleNoodleCart" component={SampleScene} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ topic: "noodle_cart" as const }} />
  </>
);
