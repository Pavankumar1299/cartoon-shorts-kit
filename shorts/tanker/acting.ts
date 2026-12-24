// The Tank That Crushed Itself · ACTING: pure frame-indexed poses with planted feet and ±1f voice-verb sync.
import { local, DIM, type Pose3, type V3, type Face } from "../../kit/character/skeleton";
import { stepWalk, blinkAt, faceChange, ramp, mix, mix3, type StepPlan } from "../../kit/character/motion";
import { FOREMAN, FOREMAN_LAUGH, FOREMAN_SHOCK, HELPER, HELPER_PANIC, WATCHMAN, WATCHMAN_SHOCK } from "./cast";
import {
  D_SCALE, m2D, CATWALK_Y, FOREMAN_CATWALK, HELPER_CATWALK,
  FOREMAN_KICK_AT, HELPER_GROUND_AT, OFFICE_X, NIGHT_X, GATE, TANK, BEATS, tankCam,
} from "./layout";

const D2 = (p: [number, number]): [number, number] => [m2D(p[0]), m2D(p[1])];
const dl = (turn: number, right: number, up: number, front: number): V3 => local([0, 0, 0], turn, right, up, front);

const FREE_TOE = 0.45;
const FREE_TOE_LIFT = DIM.foot * Math.sin(FREE_TOE);

type Stance = {
  at: [number, number];
  groundY?: number; // metres!
  turn: number;
  weight?: 1 | -1;
  open?: number;
  lean?: [number, number];
  bend?: [number, number];
  head?: Pose3["head"];
  handR: V3;
  handL: V3;
  handRAt?: V3;
  handLAt?: V3;
  footRAt?: Pose3["footR"];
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
    footR: o.footRAt ?? (w > 0 ? support : free),
    footL: w > 0 ? free : support,
    kneePoleR: w > 0 ? kneeA : kneeB,
    kneePoleL: w > 0 ? kneeB : kneeA,
    handR: o.handRAt ?? local(c, g, ...o.handR),
    handL: o.handLAt ?? local(c, g, ...o.handL),
    elbowPoleR: dl(g, 1, -0.25, -0.32),
    elbowPoleL: dl(g, -1, -0.25, -0.32),
    face: o.face,
  };
}

/** Offstage safe resting pose when a shot has no actors visible */
const OFFSTAGE = (face: Face): Pose3 =>
  stance({ at: [-40, -60], groundY: 0, turn: 0, handR: [0.45, -0.2, 0.1], handL: [-0.45, -0.2, 0.1], face });

// ==========================================
// 1) FOREMAN POSE
// ==========================================
const FOREMAN_YARD_WALK: StepPlan = {
  f0: 110,
  origin: D2([1.6, 2.25]),
  heading: Math.PI * 0.5, // walking +X toward Shift Office
  L: 1.08,
  width: 0.18,
  steps: 6,
  height: 1.21,
  drop: 0.1,
};

const FOREMAN_OFFICE_WALK: StepPlan = {
  f0: 572,
  origin: D2([OFFICE_X - 1.25, -1.25]),
  heading: 0.92,
  L: 1.25,
  width: 0.17,
  steps: 4,
  height: 1.21,
  drop: 0.1,
};

export function foremanPose(F: number): Pose3 {
  const blink = blinkAt(F, [44, 140, 355, 465, 595, 1655]);
  const breath = Math.sin(F * 0.11) * 0.02;

  // S01 (f0..f109) & S15b Loop (f1750..f1817): standing on Bay 4 catwalk turning dome wrench
  if (F < 110 || F >= 1750) {
    const fEq = F >= 1750 ? Math.max(0, (F - 1750) * 0.0) : F; // loop matches f0 pose!
    const fTurn = F >= 1750 ? 0.35 - (1 - (F - 1750) / 67) * 0.55 : 0.35 + Math.min(1, Math.max(0, (F - 5) / 92)) * 2.1;
    const wGrip: V3 = [m2D(Math.cos(fTurn) * 0.28), m2D(TANK.wrenchPivotY + 0.03), m2D(Math.sin(fTurn) * 0.28)];
    const turn = -0.15; // facing +Z toward camera/dome!
    const smirkTalk = F < 95 ? Math.sin(fEq * 0.5) * 0.01 : 0;
    return stance({
      at: D2(FOREMAN_CATWALK),
      groundY: CATWALK_Y,
      turn,
      weight: 1,
      open: 0.12,
      lean: [0.06, 0.12],
      head: { turn: 0.12, tilt: -0.04, dy: breath + smirkTalk },
      handR: [0.42, 0.35, 0.3],
      handRAt: wGrip,
      handL: [-0.52, 0.22 + breath, 0.24],
      face: { ...FOREMAN.face, blink },
    });
  }

  // S02 (f110..f187): walking across Bay 4 apron checking watch/clock before dinner
  if (F >= 110 && F < 188) {
    const w = stepWalk(FOREMAN_YARD_WALK, F);
    const turn = mix(Math.PI * 0.5, 0.25, ramp(F, 142, 155)); // turns face neatly toward camera on "clock"!
    const checkWatch = ramp(F, BEATS.foremanClock - 8, BEATS.foremanClock + 6);
    const sw = 0.25 * w.forwardR;
    const handL = mix3(local(w.hips, turn, -0.5, 0.28, 0.12 + sw), local(w.hips, turn, -0.25, 0.72, 0.42), checkWatch);
    const handR = local(w.hips, turn, 0.52, 0.28, 0.12 - sw);
    return {
      hips: w.hips,
      turn,
      lean: [0, 0.05 * w.env],
      footR: w.footR,
      footL: w.footL,
      handR,
      handL,
      elbowPoleR: dl(turn, 1, -0.3, -0.35),
      elbowPoleL: dl(turn, -1, -0.3, -0.35),
      kneePoleR: dl(turn, 0.25, 0, 1),
      kneePoleL: dl(turn, -0.25, 0, 1),
      head: { turn: mix(0.2, 0.0, checkWatch), tilt: -0.08 * checkWatch, dy: breath },
      face: { ...FOREMAN.face, blink },
    };
  }

  // S04 (f326..f438): also visible smugly on catwalk behind nervous Helper
  if (F >= 326 && F < 439) {
    return stance({
      at: D2(FOREMAN_CATWALK),
      groundY: CATWALK_Y,
      turn: -0.15,
      weight: 1,
      head: { turn: -0.25, tilt: 0.04, dy: breath },
      handR: [0.46, 0.18 + breath, 0.22],
      handL: [-0.48, 0.26, 0.26],
      face: { ...FOREMAN.face, blink },
    });
  }

  // S05 (f439..f551): laughs ("Solid steel") -> kicks iron side ladder with right boot!
  if (F >= 439 && F < 552) {
    const laughAmt = ramp(F, 442, 465) * (1 - ramp(F, 488, 496));
    const prepKick = ramp(F, BEATS.ladderKick - 10, BEATS.ladderKick - 2);
    const kickStrike = ramp(F, BEATS.ladderKick - 2, BEATS.ladderKick + 2) * (1 - ramp(F, BEATS.ladderKick + 8, BEATS.ladderKick + 20));
    const face = { ...faceChange(FOREMAN.face, FOREMAN_LAUGH, laughAmt), blink };
    const turn = 0.42; // fixed planted supporting left foot during kick!
    const restFootR: V3 = local([m2D(FOREMAN_KICK_AT[0]), 0.034, m2D(FOREMAN_KICK_AT[1])], turn, 0.32, 0, 0);
    const cockFootR: V3 = local([m2D(FOREMAN_KICK_AT[0]), 0.45, m2D(FOREMAN_KICK_AT[1])], turn, 0.34, 0, -0.35);
    const hitFootR: V3 = [m2D(2.68), m2D(0.45), m2D(1.58)];
    const frPos = mix3(mix3(restFootR, cockFootR, prepKick), hitFootR, kickStrike);

    const st = stance({
      at: D2(FOREMAN_KICK_AT),
      groundY: 0,
      turn,
      weight: -1, // stand firm on left foot while right leg kicks!
      lean: [0, -0.14 * laughAmt + 0.1 * prepKick - 0.12 * kickStrike],
      head: { turn: 0.08, tilt: 0.16 * laughAmt - 0.08 * kickStrike, dy: laughAmt * 0.05 * Math.sin(F * 1.1) },
      handR: [0.58, 0.42 + 0.3 * laughAmt, 0.25],
      handL: [-0.55, 0.38 + 0.25 * laughAmt, 0.22],
      footRAt: F >= 488 && F <= 518 ? { p: frPos, heading: turn - 0.3 } : undefined,
      face,
    });
    return st;
  }

  // S06 (f552..f683): Place C Office — slams door (`f560`), walks to desk, tosses wrench (`f606`), flips off lamp (`f641`)
  if (F >= 552 && F < 684) {
    const slamPush = ramp(F, BEATS.doorSlam - 5, BEATS.doorSlam) * (1 - ramp(F, BEATS.doorSlam + 4, BEATS.doorSlam + 14));
    const tossAmt = ramp(F, BEATS.wrenchToss - 4, BEATS.wrenchToss + 2) * (1 - ramp(F, BEATS.wrenchToss + 6, BEATS.wrenchToss + 18));
    const lampReach = ramp(F, BEATS.lampFlip - 8, BEATS.lampFlip + 2) * (1 - ramp(F, BEATS.lampDark + 2, BEATS.lampDark + 14));
    const w = stepWalk(FOREMAN_OFFICE_WALK, F);
    const turn = mix(0.35, 0.0, ramp(F, 595, 610));
    const handL = mix3(local(w.hips, turn, -0.48, 0.28, 0.14), local(w.hips, turn, -0.78, 0.72, -0.28), slamPush);
    let handR = mix3(local(w.hips, turn, 0.48, 0.28, 0.16), local(w.hips, turn, 0.35, 0.92, 0.85), tossAmt);
    // On f638..f683, reach handR precisely to lamp toggle switch
    if (F >= 638) {
      handR = mix3(handR, [m2D(OFFICE_X + 0.72), m2D(0.92), m2D(-0.12)], lampReach);
    }
    return {
      hips: w.hips,
      turn,
      lean: [0, 0.05 * w.env - 0.08 * tossAmt],
      footR: w.footR,
      footL: w.footL,
      handR,
      handL,
      elbowPoleR: dl(turn, 1, -0.25, -0.35),
      elbowPoleL: dl(turn, -1, -0.25, -0.35),
      kneePoleR: dl(turn, 0.2, 0, 1),
      kneePoleL: dl(turn, -0.2, 0, 1),
      head: { turn: mix(0.2, -0.1, lampReach), tilt: -0.04, dy: breath },
      face: { ...FOREMAN.face, blink },
    };
  }

  // S14 (f1616..f1710): Frozen at Bay 4 Gate (`NIGHT_X + GATE.foremanAt`) watching crumpled tank, mug drops!
  if (F >= 1616 && F < 1711) {
    const frozeK = ramp(F, 1616, BEATS.foremanFroze + 2);
    const dropK = ramp(F, BEATS.mugShatter - 5, BEATS.mugShatter);
    const face = { ...faceChange(FOREMAN.face, FOREMAN_SHOCK, frozeK), blink: 0 };
    return stance({
      at: D2([NIGHT_X + GATE.foremanAt[0], GATE.foremanAt[2]]),
      groundY: 0,
      turn: -0.28,
      weight: 1,
      lean: [0, -0.06 * frozeK],
      head: { turn: -0.12, tilt: 0.06 * frozeK, dy: 0 },
      handR: mix3([0.36, 0.58, 0.48], [0.58, 0.18, 0.28], dropK),
      handL: mix3([-0.46, 0.34, 0.20], [-0.62, 0.42, 0.25], frozeK),
      face,
    });
  }

  return OFFSTAGE(FOREMAN.face);
}

// ==========================================
// 2) HELPER POSE
// ==========================================
const HELPER_YARD_WALK: StepPlan = {
  f0: 112,
  origin: D2([0.25, 2.48]),
  heading: Math.PI * 0.5,
  L: 0.96,
  width: 0.16,
  steps: 6,
  height: 1.21,
  drop: 0.09,
};

export function helperPose(F: number): Pose3 {
  const blink = blinkAt(F, [62, 165, 336, 420, 515, 1645]);
  const breath = Math.sin(F * 0.14 + 1.2) * 0.025;

  // S01 (f0..f109), S04 (f326..f438), S15b Loop (f1750..f1817) on Catwalk
  if (F < 110 || (F >= 326 && F < 439) || F >= 1750) {
    const flinch = F >= 12 && F <= 40 ? Math.sin(Math.PI * ramp(F, 12, 40)) : 0;
    const pt = ramp(F, BEATS.helperPoint - 8, BEATS.helperPoint + 3) * (1 - ramp(F, 430, 442));
    const panicFace = faceChange(HELPER.face, HELPER_PANIC, Math.max(flinch * 0.7, pt));
    // Point sharply at yellow "DO NOT SEAL HOT" plate: TANK.signAt
    const signTarget: V3 = [m2D(TANK.signAt[0] - 0.08), m2D(TANK.signAt[1] + 0.05), m2D(TANK.signAt[2] - 0.15)];
    return stance({
      at: D2(HELPER_CATWALK),
      groundY: CATWALK_Y,
      turn: 0.22,
      weight: -1,
      lean: [0, -0.05 * flinch + 0.06 * pt],
      head: { turn: 0.18 * pt, tilt: -0.05 * pt, dy: breath },
      handR: [0.44, 0.36, 0.25],
      handRAt: pt > 0.05 ? mix3(local([m2D(HELPER_CATWALK[0]), m2D(CATWALK_Y) + 1.21, m2D(HELPER_CATWALK[1])], 0.22, 0.44, 0.36, 0.25), signTarget, pt) : undefined,
      handL: [-0.46, 0.42 + 0.18 * flinch, 0.28],
      face: { ...panicFace, blink },
    });
  }

  // S02 (f110..f187): trailing behind Foreman across concrete pad
  if (F >= 110 && F < 188) {
    const w = stepWalk(HELPER_YARD_WALK, F);
    const sw = 0.22 * w.forwardR;
    return {
      hips: w.hips,
      turn: 0.85,
      footR: w.footR,
      footL: w.footL,
      handR: local(w.hips, 0.85, 0.46, 0.32, 0.15 - sw),
      handL: local(w.hips, 0.85, -0.46, 0.32, 0.15 + sw),
      elbowPoleR: dl(0.85, 1, -0.3, -0.35),
      elbowPoleL: dl(0.85, -1, -0.3, -0.35),
      kneePoleR: dl(0.85, 0.2, 0, 1),
      kneePoleL: dl(0.85, -0.2, 0, 1),
      head: { turn: 0.15, tilt: 0.02, dy: breath },
      face: { ...HELPER.face, blink },
    };
  }

  // S05 (f439..f551): wincing beside iron ladder kick
  if (F >= 439 && F < 552) {
    const wince = ramp(F, BEATS.ladderKick - 2, BEATS.ladderKick + 8) * (1 - ramp(F, 530, 548));
    return stance({
      at: D2(HELPER_GROUND_AT),
      groundY: 0,
      turn: 0.32,
      weight: -1,
      lean: [0, -0.08 * wince],
      head: { turn: 0.25, tilt: 0.08 * wince, dy: breath },
      handR: mix3([0.42, 0.32, 0.25], [0.22, 0.92, 0.48], wince),
      handL: mix3([-0.42, 0.34, 0.25], [-0.24, 0.88, 0.45], wince),
      face: { ...faceChange(HELPER.face, HELPER_PANIC, wince), blink },
    });
  }

  // S14 (f1616..f1710): peering wide-eyed around security booth corner behind Foreman
  if (F >= 1616 && F < 1711) {
    return stance({
      at: D2([NIGHT_X + GATE.helperAt[0], GATE.helperAt[2]]),
      groundY: 0,
      turn: -0.35,
      weight: 1,
      head: { turn: -0.15, tilt: 0.05, dy: breath },
      handR: [0.42, 0.55, 0.32],
      handL: [-0.42, 0.42, 0.24],
      face: { ...HELPER_PANIC, blink },
    });
  }

  return OFFSTAGE(HELPER.face);
}

// ==========================================
// 3) NIGHT WATCHMAN POSE
// ==========================================
export function watchmanPose(F: number): Pose3 {
  const blink = blinkAt(F, [935, 1546]);
  const breath = Math.sin(F * 0.1) * 0.02;

  // S09 (f924..f993): Night Watchman hears deep steel groan, freezes & drops flashlight (`f959`)
  if (F >= 924 && F < 994) {
    const shockK = ramp(F, 945, BEATS.watchmanDrop);
    const dropK = ramp(F, BEATS.watchmanDrop - 2, BEATS.watchmanDrop + 6);
    const face = { ...faceChange(WATCHMAN.face, WATCHMAN_SHOCK, shockK), blink };
    return stance({
      at: D2([NIGHT_X + GATE.watchmanAt[0], GATE.watchmanAt[2]]),
      groundY: 0,
      turn: -0.38,
      weight: 1,
      lean: [0, -0.05 * shockK],
      head: { turn: -0.22, tilt: 0.08 * shockK, dy: breath },
      handR: mix3([0.38, 0.56, 0.52], [0.56, 0.08, 0.25], dropK),
      handL: mix3([-0.46, 0.28, 0.16], [-0.58, 0.45, 0.26], shockK),
      face,
    });
  }

  // S13c (f1538..f1615): standing near gatehouse as tank implodes flat (`f1563`), dives/flinches hard!
  if (F >= 1538 && F < 1616) {
    const dive = ramp(F, BEATS.tankCrumple, BEATS.tankCrumple + 8);
    const camX = tankCam(F).pos[0];
    const _dirHint = camX > NIGHT_X ? 1 : -1;
    void _dirHint;
    return stance({
      at: D2([NIGHT_X + 6.8 + dive * 0.55, 4.2]),
      groundY: 0,
      turn: -0.55,
      weight: -1,
      lean: [0.16 * dive, -0.18 * dive],
      head: { turn: -0.2, tilt: 0.12 * dive, dy: -0.18 * dive },
      handR: [0.55, 0.85, 0.35],
      handL: [-0.55, 0.82, 0.35],
      face: { ...faceChange(WATCHMAN.face, WATCHMAN_SHOCK, dive), blink },
    });
  }

  return OFFSTAGE(WATCHMAN.face);
}

export const POSES = [
  { id: "foreman", pose: foremanPose, style: () => FOREMAN.style },
  { id: "helper", pose: helperPose, style: () => HELPER.style },
  { id: "watchman", pose: watchmanPose, style: () => WATCHMAN.style },
];
