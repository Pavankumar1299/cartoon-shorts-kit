// Sherlock-style mystery ("tracks") · Root compositions.
import React from "react";
import { Composition } from "remotion";
import { Tracks } from "./Tracks";
import { FRAMES, FPS, WIDTH, HEIGHT } from "./layout";

export const Root: React.FC = () => (
  <>
    <Composition
      id="Tracks"
      component={Tracks}
      durationInFrames={FRAMES}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
      defaultProps={{ skeleton: false, captions: true, audio: true }}
    />
    <Composition
      id="TracksNoCaptions"
      component={Tracks}
      durationInFrames={FRAMES}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
      defaultProps={{ skeleton: false, captions: false, audio: false }}
    />
    <Composition
      id="TracksSkeleton"
      component={Tracks}
      durationInFrames={FRAMES}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
      defaultProps={{ skeleton: true, captions: true, audio: false }}
    />
  </>
);
