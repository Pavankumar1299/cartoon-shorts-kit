// Pink Prison Cell Experiment (First 20.17 s = 605 frames @ 30 fps) · LAYOUT & CAMERA PATH
export const FPS = 30;
export const FRAMES = 605;
export const WIDTH = 1080;
export const HEIGHT = 1920;

export const D_SCALE = 0.5;
export const m2D = (m: number) => m / D_SCALE;

// Four sets spaced far apart on X
export const CELLBLOCK_X = 0;    // Shots 1 & 6 & 7: Cellblock corridor + C-4 doorway + P-618 sign
export const SHOP_X = 100;       // Shot 2: Paint Shop + Workbench + Overhead mixing
export const CELL_IN_X = 200;    // Shots 3 & 4: Cell C-4 interior (wrong shade coat 1 vs P-618 card)
export const CAFE_X = 300;       // Shot 5: POD C Cafeteria bench

export const BENCH_Y = 0.78;     // Paint Shop oak workbench height (m) so Scientist upper chest/head stand proudly above table!

export type V3 = [number, number, number];
export type Shot = { pos: V3; target: V3; fov: number; roll: number };

const clamp01 = (t: number) => Math.max(0, Math.min(1, t));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const smooth = (t: number) => t * t * (3 - 2 * t);

type Seg = {
  f0: number;
  f1: number;
  pos0: V3;
  pos1: V3;
  tgt0: V3;
  tgt1: V3;
  fov0: number;
  fov1: number;
  roll0?: number;
  roll1?: number;
  ease?: boolean;
};

const SEGS: Seg[] = [
  // 1a (f0..f63): Cellblock corridor — Guard painting glowing pink C-4 doorway edge
  { f0: 0, f1: 63, pos0: [0.32, 1.48, 2.35], pos1: [0.46, 1.48, 2.05], tgt0: [0.48, 1.40, -1.2], tgt1: [0.58, 1.42, -1.2], fov0: 84, fov1: 80, ease: false },
  // 1b (f63..f77): Fast whip-pan right from Guard to P-618 notice pinned on block wall!
  { f0: 63, f1: 77, pos0: [0.46, 1.48, 2.05], pos1: [2.55, 1.68, 0.45], tgt0: [0.58, 1.42, -1.2], tgt1: [2.55, 1.68, -1.55], fov0: 80, fov1: 74, ease: true },
  // 1c (f77..f112): Push-in close on crisp "P-618 BAKER-MILLER PINK" wall notice
  { f0: 77, f1: 112, pos0: [2.55, 1.68, 0.45], pos1: [2.55, 1.68, -0.15], tgt0: [2.55, 1.68, -1.55], tgt1: [2.55, 1.68, -1.55], fov0: 74, fov1: 70, ease: false },

  // 2a (f112..f168): Paint Shop — Scientist behind wooden workbench mixing red & white cans (wide showing shelves + window!)
  { f0: 112, f1: 168, pos0: [SHOP_X - 0.1, 1.54, 2.85], pos1: [SHOP_X, 1.52, 2.45], tgt0: [SHOP_X, 1.38, -0.8], tgt1: [SHOP_X, 1.35, -0.7], fov0: 84, fov1: 80, ease: false },
  // 2b (f168..f205): Dynamic overhead swoop looking straight top-down into the paint bucket + gram scale!
  { f0: 168, f1: 205, pos0: [SHOP_X, 1.52, 2.45], pos1: [SHOP_X + 0.05, 2.22, 0.05], tgt0: [SHOP_X, 1.35, -0.7], tgt1: [SHOP_X + 0.04, BENCH_Y + 0.16, -0.08], fov0: 80, fov1: 72, ease: true },
  // 2c (f205..f246): Tight overhead stir-shot (Scientist cleanly behind/out of top edge!)
  { f0: 205, f1: 246, pos0: [SHOP_X + 0.05, 2.22, 0.05], pos1: [SHOP_X + 0.04, 1.98, 0.04], tgt0: [SHOP_X + 0.04, BENCH_Y + 0.16, -0.08], tgt1: [SHOP_X + 0.04, BENCH_Y + 0.18, -0.08], fov0: 72, fov1: 68, ease: false },

  // 3a (f246..f292): Cell C-4 Interior — Wrong Coat (#f545a5) — all 3 cast cleanly inside frame!
  { f0: 246, f1: 292, pos0: [CELL_IN_X, 1.52, 2.95], pos1: [CELL_IN_X, 1.48, 2.55], tgt0: [CELL_IN_X, 1.38, -0.6], tgt1: [CELL_IN_X, 1.40, -0.6], fov0: 88, fov1: 84, ease: false },
  // 3b (f292..f340): Snap zoom onto Scientist holding pale "P-618" swatch card on LEFT against bright wrong pink wall
  { f0: 292, f1: 306, pos0: [CELL_IN_X, 1.48, 2.55], pos1: [CELL_IN_X - 0.16, 1.38, 0.92], tgt0: [CELL_IN_X, 1.40, -0.6], tgt1: [CELL_IN_X - 0.16, 1.38, -0.6], fov0: 84, fov1: 74, ease: true },
  { f0: 306, f1: 340, pos0: [CELL_IN_X - 0.16, 1.38, 0.92], pos1: [CELL_IN_X - 0.16, 1.38, 0.72], tgt0: [CELL_IN_X - 0.16, 1.38, -0.6], tgt1: [CELL_IN_X - 0.16, 1.38, -0.6], fov0: 74, fov1: 72, ease: false },

  // 4 (f340..f432): POD C Cafeteria — Guards deadpan at blue bench ("Barbie's gonna love it in here.")
  { f0: 340, f1: 432, pos0: [CAFE_X - 0.45, 1.48, 2.25], pos1: [CAFE_X + 0.12, 1.42, 1.75], tgt0: [CAFE_X - 0.05, 1.28, -0.7], tgt1: [CAFE_X + 0.25, 1.28, -0.75], fov0: 84, fov1: 76, ease: false },

  // 5 (f432..f572): Back to Cellblock corridor C-4 — Scientist holds rule & stopwatch, Angry Prisoner enters & exits calm!
  { f0: 432, f1: 572, pos0: [0.35, 1.48, 2.30], pos1: [0.22, 1.48, 1.95], tgt0: [0.25, 1.38, -1.0], tgt1: [0.18, 1.38, -1.0], fov0: 84, fov1: 78, ease: false },

  // 6 (f572..FRAMES): Dramatic snap punch-in to Scientist's face (left) + gleaming "15" minute stopwatch (right)!
  { f0: 572, f1: 588, pos0: [0.22, 1.48, 1.95], pos1: [1.15, 1.56, 0.56], tgt0: [0.18, 1.38, -1.0], tgt1: [1.18, 1.52, -0.58], fov0: 78, fov1: 72, ease: true },
  { f0: 588, f1: FRAMES + 1, pos0: [1.15, 1.56, 0.56], pos1: [1.18, 1.56, 0.40], tgt0: [1.18, 1.52, -0.58], tgt1: [1.20, 1.52, -0.58], fov0: 72, fov1: 70, ease: false },
];

// Hard cuts between distinct architectural locations (`63..77`, `168..205`, `292..306`, `572..588` are continuous sweeps!)
export const CUTS: number[] = [112, 246, 340, 432];
export const SWEEPS = [
  { f0: 63, f1: 77 },
  { f0: 168, f1: 205 },
  { f0: 292, f1: 306 },
  { f0: 572, f1: 588 },
];

export const pinkCam = (F: number): Shot => {
  const f = Math.max(0, Math.min(FRAMES, F));
  const seg = SEGS.find((s) => f >= s.f0 && f < s.f1) ?? SEGS[SEGS.length - 1];
  const rawT = clamp01((f - seg.f0) / Math.max(1, seg.f1 - seg.f0));
  const t = seg.ease ? smooth(rawT) : rawT;
  return {
    pos: lerp3(seg.pos0, seg.pos1, t),
    target: lerp3(seg.tgt0, seg.tgt1, t),
    fov: lerp(seg.fov0, seg.fov1, t),
    roll: lerp(seg.roll0 ?? 0, seg.roll1 ?? 0, t),
  };
};

export type PinkPlace = "cellblock" | "shop" | "cellin" | "cafe";
export const placeAt = (F: number): PinkPlace => {
  if (F < 112) return "cellblock";
  if (F < 246) return "shop";
  if (F < 340) return "cellin";
  if (F < 432) return "cafe";
  return "cellblock";
};
