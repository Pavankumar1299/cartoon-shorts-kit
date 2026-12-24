// Sherlock-style mystery ("tracks") · THE ACTING: pure pose functions per frame (zero three.js, checked by checks.ts).
import { local, DIM, type Pose3, type V3, type Face } from "../../kit/character/skeleton";
import { blinkAt, faceChange, ramp, mix, mix3, talk } from "../../kit/character/motion";
import { CHIEF, CHIEF_YELL, DETECTIVE, DETECTIVE_EUREKA, THIEF, THIEF_CAUGHT } from "./cast";
import {
  BEATS,
  CHIEF_A_AT,
  DETECTIVE_A_AT,
  STABLE_CHIEF_AT,
  STABLE_DET_AT,
  STABLE_THIEF_AT,
  ZONES,
  m2D,
} from "./layout";

const D2 = (p: [number, number]): [number, number] => [m2D(p[0]), m2D(p[1])];
const dl = (turn: number, right: number, up: number, front: number): V3 => local([0, 0, 0], turn, right, up, front);

const FREE_TOE = 0.45;
const FREE_TOE_LIFT = DIM.foot * Math.sin(FREE_TOE);

export function stance(o: {
  at: [number, number];
  turn: number;
  weight?: 1 | -1;
  open?: number;
  lean?: [number, number];
  bend?: [number, number];
  head?: Pose3["head"];
  hipDrop?: number;
  handR: V3;
  handL: V3;
  face: Face;
}): Pose3 {
  const g = o.turn;
  const w = o.weight ?? 1;
  const hipY = 1.21 - (o.hipDrop ?? 0);
  const c = local([o.at[0], hipY, o.at[1]], g, 0.1 * w, 0, 0);
  const floor: V3 = [o.at[0], 0.034, o.at[1]];
  const support = { p: local(floor, g, 0.3 * w, 0, 0), heading: g - 0.55 * w };
  const free = {
    p: local(floor, g, -(0.34 + (o.open ?? 0)) * w, FREE_TOE_LIFT, 0.2),
    heading: g + 0.5 * w,
    toe: FREE_TOE,
  };
  const kneeA = dl(g, 0.85 * w, 0, 0.45);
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
    elbowPoleR: dl(g, 1, -0.2, -0.3),
    elbowPoleL: dl(g, -1, -0.2, -0.3),
    face: o.face,
  };
}

/** DETECTIVE: active across Gorge (Shots 2-5, 13), Desk (Shots 6-11), and Manor Stables (Shot 12). */
export function detectivePose(f: number): Pose3 {
  // Zone B: behind the drafting slab looking toward mud proof
  if (f >= 539 && f < 1066) {
    const at = D2([ZONES.desk - 0.2, -1.25]);
    const turn = 0.05;
    const eureka = ramp(f, 1004, 1018);
    let face = faceChange(DETECTIVE.face, DETECTIVE_EUREKA, eureka);
    face = { ...face, blink: Math.max(face.blink ?? 0, blinkAt(f, [620, 745, 920])) };
    return stance({
      at,
      turn,
      weight: 1,
      lean: [0, 0.06],
      head: { turn: 0.1 * Math.sin(f * 0.05), tilt: -0.08 + 0.08 * eureka },
      handR: [0.5, 0.55 + 0.25 * eureka, 0.35],
      handL: [-0.48, 0.35, 0.2],
      face,
    });
  }

  // Zone C: Manor Stables confrontation
  if (f >= 1066 && f < 1169) {
    const at = D2(STABLE_DET_AT);
    const turn = 0.45;
    const point = ramp(f, 1080, 1110);
    const face = { ...DETECTIVE_EUREKA, blink: blinkAt(f, [1120]) };
    return stance({
      at,
      turn,
      weight: 1,
      head: { turn: -0.15 + 0.2 * point, tilt: 0.03 },
      handR: mix3([0.52, 0.45, 0.2], [0.85, 1.05, 0.65], point),
      handL: [-0.45, 0.42, 0.15],
      face,
    });
  }

  // Zone A (Gorge Bridge): Shot 0-1 & Shot 13 loop stepped offstage so hero bike & loop match cleanly; Shot 5 kneels by rail
  const kneel = f >= 435 && f < 539 ? ramp(f, 438, 465) : 0;
  const at = D2(f < 55 || f >= 1169 ? [18.0, -15.0] : DETECTIVE_A_AT);
  const turn = f >= 435 && f < 539 ? -0.35 : 0.35;
  const face = { ...DETECTIVE.face, blink: blinkAt(f, [150, 290, 410, 495, 1210]) };
  return stance({
    at,
    turn,
    weight: -1,
    hipDrop: 0.46 * kneel,
    lean: [0, 0.08 * kneel],
    head: { turn: mix(0.1, -0.18, kneel), tilt: mix(0.02, -0.14, kneel) },
    handR: mix3([0.5, 0.38, 0.12], [0.42, 0.22, 0.62], kneel),
    handL: mix3([-0.5, 0.4, 0.12], [-0.48, 0.25, 0.32], kneel),
    face,
  });
}

/** POLICE CHIEF: smirks, points east, and yells in Zone A; shocked in Zone C Stables. */
export function chiefPose(f: number): Pose3 {
  if (f >= 539 && f < 1066) {
    // Parked cleanly out of Zone B desk shot
    return stance({ at: D2([ZONES.desk + 8, -8]), turn: 0, handR: [0.45, 0.3, 0.1], handL: [-0.45, 0.3, 0.1], face: CHIEF.face });
  }
  if (f >= 1066 && f < 1169) {
    const face = { ...CHIEF_YELL, mouth: "o" as const, blink: blinkAt(f, [1100]) };
    return stance({
      at: D2(STABLE_CHIEF_AT),
      turn: 0.65,
      weight: 1,
      head: { turn: -0.1, tilt: 0.08 },
      handR: [0.65, 0.85, 0.25],
      handL: [-0.52, 0.45, 0.15],
      face,
    });
  }

  // Zone A (Bridge): Shots 2-4 active; Shot 0-1 & Shot 13 stepped offstage so opening/loop bridge is pure & clean
  const at = D2(f < 55 || f >= 1169 ? [18.0, 15.0] : CHIEF_A_AT);
  const turn = -0.25;
  const pt = ramp(f, BEATS.chiefPoint[0] - 6, BEATS.chiefPoint[0] + 10) * (1 - ramp(f, BEATS.chiefPoint[1], BEATS.chiefPoint[1] + 14));
  const talkPhase = f >= BEATS.chiefTalks[0] && f < BEATS.chiefTalks[1];
  const yellAmt = ramp(f, BEATS.chiefTalks[0] - 4, BEATS.chiefTalks[0] + 6) * (1 - ramp(f, BEATS.chiefTalks[1], BEATS.chiefTalks[1] + 10));
  let face = faceChange(CHIEF.face, CHIEF_YELL, yellAmt);
  if (talkPhase) {
    const tlk = talk(f, [
      { t: "Nobody", f0: 282, f1: 286 },
      { t: "rides", f0: 286, f1: 298 },
      { t: "a", f0: 298, f1: 301 },
      { t: "bike", f0: 301, f1: 305 },
      { t: "backwards", f0: 305, f1: 318 },
    ]);
    if (tlk.talking) face = { ...face, mouth: "talk", talk: tlk.mouth };
  }
  face = { ...face, blink: Math.max(face.blink ?? 0, blinkAt(f, [165, 255, 395])) };
  return stance({
    at,
    turn,
    weight: 1,
    open: 0.08,
    lean: [-0.04 * pt, -0.04 * pt],
    head: { turn: -0.18 * pt, tilt: 0.05 * yellAmt, dy: talkPhase ? 0.02 * Math.sin(f * 0.8) : 0 },
    handR: [0.54, 0.38, 0.14],
    handL: mix3([-0.52, 0.42, 0.12], [-1.08, 1.25, 0.28], pt), // points clearly East (+X on screen right!)
    face,
  });
}

/** THIEF: crouched pedaling bike across bridge at Shot 0 (f0..54), caught sweating at Manor Stables (Shot 12). */
export function thiefPose(f: number): Pose3 {
  if (f < 55) {
    const bx = mix(1.2, -3.4, f / 54);
    const bz = 0.12 * Math.sin(bx * 0.55);
    const at: [number, number] = [m2D(bx), m2D(bz)];
    const turn = -Math.PI / 2; // facing West (-X)
    const crank = f * 0.45;
    const c = local([at[0], 1.72, at[1]], turn, 0, 0, 0);
    return {
      hips: c,
      turn,
      lean: [0, 0.28],
      head: { turn: 0.25, tilt: -0.08 }, // glancing anxiously back toward camera!
      footR: { p: local([at[0], 0.62 + 0.18 * Math.sin(crank), at[1]], turn, 0.25, 0, 0.18 * Math.cos(crank)), heading: turn },
      footL: { p: local([at[0], 0.62 - 0.18 * Math.sin(crank), at[1]], turn, -0.25, 0, -0.18 * Math.cos(crank)), heading: turn },
      kneePoleR: dl(turn, 0.25, 0.2, 1),
      kneePoleL: dl(turn, -0.25, 0.2, 1),
      handR: local(c, turn, 0.32, 0.3, 0.65),
      handL: local(c, turn, -0.32, 0.3, 0.65),
      elbowPoleR: dl(turn, 0.8, -0.2, -0.2),
      elbowPoleL: dl(turn, -0.8, -0.2, -0.2),
      face: { ...THIEF.face, blink: blinkAt(f, [28]) },
    };
  }
  if (f >= 1066 && f < 1169) {
    const panic = ramp(f, 1085, 1115);
    const face = { ...THIEF_CAUGHT, blink: blinkAt(f, [1095, 1140]) };
    return stance({
      at: D2(STABLE_THIEF_AT),
      turn: -0.45,
      weight: -1,
      lean: [-0.04 * panic, 0.05],
      head: { turn: 0.18 * Math.sin(f * 0.16) * panic, tilt: 0.05 },
      handR: mix3([0.5, 0.42, 0.15], [0.65, 1.35, 0.32], panic),
      handL: mix3([-0.5, 0.42, 0.15], [-0.65, 1.35, 0.32], panic),
      face,
    });
  }
  // Hidden offstage otherwise
  return stance({ at: D2([ZONES.stables + 15, -15]), turn: 0, handR: [0.45, 0.3, 0.1], handL: [-0.45, 0.3, 0.1], face: THIEF.face });
}

export const POSES = [
  { id: "detective", pose: detectivePose, style: DETECTIVE.style },
  { id: "chief", pose: chiefPose, style: CHIEF.style },
  { id: "thief", pose: thiefPose, style: THIEF.style },
];
