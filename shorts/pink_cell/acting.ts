// Pink Prison Cell Experiment · ACTING: pure frame-indexed poses with planted feet & word-synced actions.
import { local, DIM, type Pose3, type V3, type Face } from "../../kit/character/skeleton";
import { stepWalk, talk, blinkAt, faceChange, ramp, mix, mix3, type StepPlan } from "../../kit/character/motion";
import {
  GUARD, GUARD_DEADPAN, GUARD_SHOCK,
  SCIENTIST, SCIENTIST_UNIMPRESSED,
  PRISONER, PRISONER_CALM,
} from "./cast";
import { CELLBLOCK_X, SHOP_X, CELL_IN_X, CAFE_X, m2D } from "./layout";
import { WORDS } from "./words";

const D2 = (p: [number, number]): [number, number] => [m2D(p[0]), m2D(p[1])];
const dl = (turn: number, right: number, up: number, front: number): V3 => local([0, 0, 0], turn, right, up, front);

const FREE_TOE = 0.45;
const FREE_TOE_LIFT = DIM.foot * Math.sin(FREE_TOE);

type Stance = {
  at: [number, number];
  groundY?: number;
  turn: number;
  weight?: 1 | -1;
  open?: number;
  lean?: [number, number];
  bend?: [number, number];
  head?: Pose3["head"];
  handR: V3;
  handL: V3;
  face: Face;
};

export function stance(o: Stance): Pose3 {
  const g = o.turn;
  const w = o.weight ?? 1;
  const gyD = m2D(o.groundY ?? 0);
  const c: V3 = local([o.at[0], gyD + 1.21, o.at[1]], g, 0.08 * w, 0, 0);
  const floor: V3 = [o.at[0], gyD + 0.034, o.at[1]];
  const support = { p: local(floor, g, 0.30 * w, 0, 0), heading: g - 0.55 * w };
  const free = { p: local(floor, g, -(0.35 + (o.open ?? 0)) * w, FREE_TOE_LIFT, 0.22), heading: g + 0.5 * w, toe: FREE_TOE };
  const kneeA = dl(g, 0.85 * w, 0, 0.48);
  const kneeB = dl(g, -0.22 * w, 0, 1.0);
  return {
    hips: c,
    turn: g,
    lean: o.lean,
    bend: o.bend,
    head: o.head,
    footR: w > 0 ? support : free,
    footL: w > 0 ? free : support,
    kneePoleR: w > 0 ? kneeA : kneeB,
    kneePoleL: w > 0 ? kneeB : kneeA,
    handR: local(c, g, ...o.handR),
    handL: local(c, g, ...o.handL),
    elbowPoleR: dl(g, 1, -0.25, -0.32),
    elbowPoleL: dl(g, -1, -0.25, -0.32),
    face: o.face,
  };
}

const OFFSTAGE = (face: Face): Pose3 =>
  stance({ at: [-40, -60], turn: 0, handR: [0.45, -0.2, 0.1], handL: [-0.45, -0.2, 0.1], face });

const BARBIE_WORDS = WORDS.slice(44, 50).map((w) => ({
  t: w.w,
  f0: Math.round(w.a * 30),
  f1: Math.round(w.b * 30),
}));

// ====================================================
// GUARD 1 POSE
// ====================================================
export function guard1Pose(F: number): Pose3 {
  const blink = blinkAt(F, [24, 270, 378]);
  const breath = Math.sin(F * 0.12) * 0.02;

  // Shot 1 (f0..f111): Rolling pink paint vertically along C-4 corridor wall!
  if (F < 112) {
    const stroke = Math.sin((F / 30) * Math.PI * 1.8);
    return stance({
      at: D2([CELLBLOCK_X + 0.85, -0.58]),
      turn: -0.32,
      weight: 1,
      lean: [0.06 * stroke, -0.08 * Math.abs(stroke)],
      head: { turn: -0.25, tilt: 0.05 * stroke, dy: breath },
      handR: [0.42, 0.72 + 0.25 * stroke, 0.36],
      handL: [-0.36, 0.45 + 0.20 * stroke, 0.34],
      face: { ...GUARD.face, blink },
    });
  }

  // Shot 3 (f246..f339): Left side inside Cell C-4 holding roller, stunned!
  if (F >= 246 && F < 340) {
    return stance({
      at: D2([CELL_IN_X - 1.25, -0.58]),
      turn: 0.25,
      weight: 1,
      head: { turn: 0.15, tilt: 0.04, dy: breath },
      handR: [0.38, 0.56, 0.32],
      handL: [-0.42, 0.38, 0.22],
      face: { ...GUARD_SHOCK, blink },
    });
  }

  // Shot 4 (f340..f431): Seated upright on POD C cafeteria bench left
  if (F >= 340 && F < 432) {
    return stance({
      at: D2([CAFE_X - 0.52, -0.78]),
      groundY: 0.26,
      turn: 0.08,
      weight: 1,
      head: { turn: 0.05, tilt: -0.04, dy: breath },
      handR: [0.36, 0.28, 0.42],
      handL: [-0.38, 0.26, 0.42],
      face: { ...GUARD_DEADPAN, blink },
    });
  }

  return OFFSTAGE(GUARD.face);
}

// ====================================================
// GUARD 2 POSE
// ====================================================
export function guard2Pose(F: number): Pose3 {
  const blink = blinkAt(F, [262, 360, 415]);
  const breath = Math.sin(F * 0.11 + 1.0) * 0.02;

  // Shot 3 (f246..f339): Right side inside Cell C-4 holding roller!
  if (F >= 246 && F < 340) {
    return stance({
      at: D2([CELL_IN_X + 1.25, -0.58]),
      turn: -0.25,
      weight: -1,
      head: { turn: -0.15, tilt: 0.04, dy: breath },
      handR: [0.42, 0.38, 0.22],
      handL: [-0.38, 0.58, 0.32],
      face: { ...GUARD_SHOCK, blink },
    });
  }

  // Shot 4 (f340..f431): Seated at POD C cafeteria bench right -> delivers "Barbie's gonna love it in here."
  if (F >= 340 && F < 432) {
    const t = talk(F, BARBIE_WORDS);
    const baseFace: Face = { ...GUARD_DEADPAN, blink };
    const face = t.talking ? { ...baseFace, mouth: "talk" as const, talk: t.mouth } : baseFace;
    return stance({
      at: D2([CAFE_X + 0.42, -0.78]),
      groundY: 0.26,
      turn: -0.08,
      weight: -1,
      head: { turn: -0.06, tilt: t.talking ? 0.03 * Math.sin(F * 0.6) : -0.02, dy: breath },
      handR: [0.38, 0.30, 0.42],
      handL: [-0.36, 0.28, 0.42],
      face,
    });
  }

  return OFFSTAGE(GUARD.face);
}

// ====================================================
// SCIENTIST POSE
// ====================================================
export function scientistPose(F: number): Pose3 {
  const blink = blinkAt(F, [138, 288, 468, 560]);
  const breath = Math.sin(F * 0.1) * 0.02;

  // Shot 2 (f112..f245): Paint Shop mixing red paint into white bucket on workbench!
  if (F >= 112 && F < 246) {
    const pour = ramp(F, 155, 195);
    const stir = ramp(F, 200, 240);
    return stance({
      at: D2([SHOP_X, -1.15]),
      turn: 0.0,
      weight: 1,
      lean: [0, 0.08 * pour],
      head: { turn: 0.0, tilt: -0.08 * pour, dy: breath },
      handR: mix3([0.38, 0.56, 0.46], [0.22 + 0.08 * Math.sin(F * 0.4) * stir, 0.46, 0.62], Math.max(pour, stir)),
      handL: [-0.42, 0.35, 0.32],
      face: { ...SCIENTIST.face, blink },
    });
  }

  // Shot 3 (f246..f339): Inside Cell C-4 holding pale "P-618" swatch card up on LEFT (his right hand!)
  if (F >= 246 && F < 340) {
    const raiseK = ramp(F, 280, 305);
    const face = faceChange(SCIENTIST.face, SCIENTIST_UNIMPRESSED, raiseK);
    return stance({
      at: D2([CELL_IN_X, -0.68]),
      turn: 0.0,
      weight: 1,
      head: { turn: -0.05, tilt: 0.03 * raiseK, dy: breath },
      handR: mix3([0.46, 0.48, 0.35], [0.62, 0.85, 0.38], raiseK),
      handL: [-0.42, 0.25, 0.15],
      face: { ...face, blink },
    });
  }

  // Shot 5 & 6 (f432..f605): Standing beside C-4 doorway holding gleaming "15" minute stopwatch UP beside his cheek!
  if (F >= 432) {
    const raiseWatch = ramp(F, 444, 466);
    const holdRule = ramp(F, 560, 588);
    return stance({
      at: D2([CELLBLOCK_X + 1.05, -0.58]),
      turn: -0.08,
      weight: 1,
      head: { turn: -0.05, tilt: 0.04 * holdRule, dy: breath },
      handR: [0.44, 0.24 + breath, 0.18],
      handL: mix3([-0.46, 0.42, 0.28], [-0.62, 1.30, 0.42], Math.max(raiseWatch, holdRule)),
      face: { ...SCIENTIST.face, blink },
    });
  }

  return OFFSTAGE(SCIENTIST.face);
}

// ====================================================
// PRISONER POSE (Walks in angry f495..532, exits calm f536..576)
// ====================================================
const PRISONER_WALK_IN: StepPlan = {
  f0: 496,
  origin: D2([-1.45, -0.68]),
  heading: 1.95, // walking right & into C-4 doorway (-Z)
  L: 1.05,
  width: 0.17,
  steps: 4,
  height: 1.21,
  drop: 0.1,
};

const PRISONER_WALK_OUT: StepPlan = {
  f0: 538,
  origin: D2([-0.15, -1.95]),
  heading: -0.45, // walking out from C-4 toward front-left (+Z / -X)
  L: 0.98,
  width: 0.17,
  steps: 4,
  height: 1.21,
  drop: 0.09,
};

export function prisonerPose(F: number): Pose3 {
  const blink = blinkAt(F, [512, 558]);

  // Entering C-4 angry (f496..f536)
  if (F >= 496 && F < 537) {
    const w = stepWalk(PRISONER_WALK_IN, F);
    const turn = mix(1.2, 2.8, ramp(F, 520, 535)); // turns toward interior door as he enters
    const sw = 0.28 * w.forwardR;
    return {
      hips: w.hips,
      turn,
      lean: [0, 0.08 * w.env],
      footR: w.footR,
      footL: w.footL,
      handR: local(w.hips, turn, 0.48, 0.34, 0.14 - sw),
      handL: local(w.hips, turn, -0.48, 0.34, 0.14 + sw),
      elbowPoleR: dl(turn, 1, -0.25, -0.35),
      elbowPoleL: dl(turn, -1, -0.25, -0.35),
      kneePoleR: dl(turn, 0.2, 0, 1),
      kneePoleL: dl(turn, -0.2, 0, 1),
      head: { turn: -0.2, tilt: -0.05 },
      face: { ...PRISONER.face, blink },
    };
  }

  // Exiting C-4 calm & smiling (f537..f578)
  if (F >= 537 && F <= 582) {
    const w = stepWalk(PRISONER_WALK_OUT, F);
    const turn = -0.38;
    const sw = 0.22 * w.forwardR;
    return {
      hips: w.hips,
      turn,
      lean: [0, 0.03 * w.env],
      footR: w.footR,
      footL: w.footL,
      handR: local(w.hips, turn, 0.46, 0.28, 0.12 - sw),
      handL: local(w.hips, turn, -0.46, 0.28, 0.12 + sw),
      elbowPoleR: dl(turn, 1, -0.25, -0.35),
      elbowPoleL: dl(turn, -1, -0.25, -0.35),
      kneePoleR: dl(turn, 0.2, 0, 1),
      kneePoleL: dl(turn, -0.2, 0, 1),
      head: { turn: 0.12, tilt: 0.04 },
      face: { ...PRISONER_CALM, blink },
    };
  }

  return OFFSTAGE(PRISONER.face);
}

export const POSES = [
  { id: "guard1", pose: guard1Pose, style: () => GUARD.style },
  { id: "guard2", pose: guard2Pose, style: () => GUARD.style },
  { id: "scientist", pose: scientistPose, style: () => SCIENTIST.style },
  { id: "prisoner", pose: prisonerPose, style: () => PRISONER.style },
];
