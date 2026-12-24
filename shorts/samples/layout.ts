// Sample scenes · LAYOUT: topic metadata, camera framing, captions, and character poses in D.
import type { Hour } from "./lights";

export const FPS = 30, FRAMES = 60, WIDTH = 1080, HEIGHT = 1920;
export const D_SCALE = 0.5;
export const m2D = (m: number) => m / D_SCALE;

export type TopicId = "archimedes" | "lighthouse" | "noodle_cart";

export type CaptionWord = { t: string; active?: boolean };

export type TopicSpec = {
  id: TopicId;
  hour: Hour;
  camPos: [number, number, number];
  camTarget: [number, number, number];
  fov: number;
  roll: number;
  caption: CaptionWord[];
};

export const TOPICS: Record<TopicId, TopicSpec> = {
  archimedes: {
    id: "archimedes",
    hour: "afternoon",
    camPos: [3.2, 1.65, 3.35],
    camTarget: [-0.25, 0.95, 0.1],
    fov: 56,
    roll: 0.6,
    caption: [
      { t: "HE" }, { t: "BUILT" }, { t: "A" }, { t: "GIANT" }, { t: "MIRROR!", active: true },
    ],
  },
  lighthouse: {
    id: "lighthouse",
    hour: "dawn",
    camPos: [3.05, 1.55, 2.85],
    camTarget: [-0.2, 1.1, 0.05],
    fov: 57,
    roll: -0.8,
    caption: [
      { t: "HE" }, { t: "CLIMBED", active: true }, { t: "300" }, { t: "STEPS!" },
    ],
  },
  noodle_cart: {
    id: "noodle_cart",
    hour: "night",
    camPos: [1.65, 1.48, 3.25],
    camTarget: [0.0, 1.15, -0.3],
    fov: 55,
    roll: 0.4,
    caption: [
      { t: "500" }, { t: "BOWLS", active: true }, { t: "BEFORE" }, { t: "DAWN!" },
    ],
  },
};
