// The Pyramid That Was Already Ancient · ACTING v2: synced to v2 1852-frame word timestamps.
import { local, DIM, type Pose3, type V3, type Face } from "../../kit/character/skeleton";
import { stepWalk, talk, blinkAt, ramp, mix, mix3, type StepPlan } from "../../kit/character/motion";
import { QUEEN_STYLE, QUEEN_RED_STYLE, GUEST_STYLE, GUEST_NO_HAT_STYLE, SCRIBE_STYLE } from "./cast";
import {
  QUEEN_START, QUEEN_PLAZA, GUEST_START, GUEST_PLAZA,
  SCRIBE_1_AT, SCRIBE_2_AT, BEATS, setCam, m2D, FRAMES,
} from "./layout";

const D2 = (p: [number, number]): [number, number] => [m2D(p[0]), m2D(p[1])];
const towards = (p: [number, number], q: [number, number]) => Math.atan2(q[0] - p[0], q[1] - p[1]);
const dl = (turn: number, right: number, up: number, front: number): V3 => local([0, 0, 0], turn, right, up, front);

const FREE_TOE = 0.45, FREE_TOE_LIFT = DIM.foot * Math.sin(FREE_TOE);

export function stance(o: {
  at: [number, number];
  turn: number;
  weight?: 1 | -1;
  open?: number;
  lean?: [number, number];
  bend?: [number, number];
  head?: Pose3["head"];
  handR: V3;
  handL: V3;
  face: Face;
}): Pose3 {
  const g = o.turn, w = o.weight ?? 1;
  const c = local([o.at[0], 1.21, o.at[1]], g, 0.1 * w, 0, 0);
  const floor: V3 = [o.at[0], 0.034, o.at[1]];
  const support = { p: local(floor, g, 0.3 * w, 0, 0), heading: g - 0.6 * w };
  const free = { p: local(floor, g, -(0.36 + (o.open ?? 0)) * w, FREE_TOE_LIFT, 0.22), heading: g + 0.55 * w, toe: FREE_TOE };
  const kneeA = dl(g, 0.9 * w, 0, 0.45), kneeB = dl(g, -0.25 * w, 0, 1);
  return {
    hips: c, turn: g, lean: o.lean, bend: o.bend, head: o.head,
    footR: w > 0 ? support : free, footL: w > 0 ? free : support,
    kneePoleR: w > 0 ? kneeA : kneeB, kneePoleL: w > 0 ? kneeB : kneeA,
    handR: local(c, g, ...o.handR),
    handL: local(c, g, ...o.handL),
    elbowPoleR: dl(g, 1, -0.25, -0.3),
    elbowPoleL: dl(g, -1, -0.25, -0.3),
    face: o.face,
  };
}

const GUEST_LINE_WORDS = [
  { t: "Nice", f0: 257, f1: 262 },
  { t: "pile", f0: 262, f1: 271 },
  { t: "of", f0: 271, f1: 276 },
  { t: "rocks", f0: 276, f1: 289 },
];
const QUEEN_LINE_WORDS = [
  { t: "It", f0: 1018, f1: 1020 },
  { t: "was", f0: 1020, f1: 1025 },
  { t: "ancient", f0: 1025, f1: 1037 },
  { t: "when", f0: 1037, f1: 1042 },
  { t: "my", f0: 1042, f1: 1048 },
  { t: "family", f0: 1048, f1: 1055 },
  { t: "arrived", f0: 1055, f1: 1072 },
];

const speaking = (base: Face, f: number, words: { t: string; f0: number; f1: number }[]): Face => {
  const s = talk(f, words);
  return s.talking ? { ...base, mouth: "talk", talk: s.mouth } : base;
};

const cam0 = setCam(0).pos;
const CAM2: [number, number] = [m2D(cam0[0]), m2D(cam0[2])];

const Q_FROM = D2(QUEEN_START), Q_TO = D2(QUEEN_PLAZA), Q_HEAD = towards(Q_FROM, Q_TO), Q_STEPS = 4;
const Q_STRIDE = (Math.hypot(Q_TO[0] - Q_FROM[0], Q_TO[1] - Q_FROM[1]) - 0.07) / (Q_STEPS - 1);
export const QUEEN_WALK_1: StepPlan = { f0: 0, origin: Q_FROM, heading: Q_HEAD, L: Q_STRIDE, width: 0.16, steps: Q_STEPS, height: 1.21, drop: 0.1 };
export const Q_WALK_1_END = Math.ceil(Q_STEPS * 10.6);

const G_FROM = D2(GUEST_START), G_TO = D2(GUEST_PLAZA), G_HEAD = towards(G_FROM, G_TO), G_STEPS = 4;
const G_STRIDE = (Math.hypot(G_TO[0] - G_FROM[0], G_TO[1] - G_FROM[1]) - 0.07) / (G_STEPS - 1);
export const GUEST_WALK_1: StepPlan = { f0: 0, origin: G_FROM, heading: G_HEAD, L: G_STRIDE, width: 0.16, steps: G_STEPS, height: 1.21, drop: 0.08 };

const G_AWAY_TO = D2([2.4, -2.1]), G_AWAY_HEAD = towards(G_TO, G_AWAY_TO), G_AWAY_STEPS = 5;
const G_AWAY_STRIDE = (Math.hypot(G_AWAY_TO[0] - G_TO[0], G_AWAY_TO[1] - G_TO[1]) - 0.07) / (G_AWAY_STEPS - 1);
export const GUEST_WALK_AWAY: StepPlan = { f0: 635, origin: G_TO, heading: G_AWAY_HEAD, L: G_AWAY_STRIDE, width: 0.16, steps: G_AWAY_STEPS, height: 1.21, drop: 0.08 };

const S1_FROM = D2([-3.4, -2.5]), S1_TO = D2(SCRIBE_1_AT), S1_HEAD = towards(S1_FROM, S1_TO), S_STEPS = 4;
const S1_STRIDE = (Math.hypot(S1_TO[0] - S1_FROM[0], S1_TO[1] - S1_FROM[1]) - 0.07) / (S_STEPS - 1);
export const SCRIBE_1_WALK: StepPlan = { f0: 700, origin: S1_FROM, heading: S1_HEAD, L: S1_STRIDE, width: 0.16, steps: S_STEPS, height: 1.21, drop: 0.1 };
const S2_FROM = D2([-4.1, -2.9]), S2_TO = D2(SCRIBE_2_AT), S2_HEAD = towards(S2_FROM, S2_TO);
const S2_STRIDE = (Math.hypot(S2_TO[0] - S2_FROM[0], S2_TO[1] - S2_FROM[1]) - 0.07) / (S_STEPS - 1);
export const SCRIBE_2_WALK: StepPlan = { f0: 702, origin: S2_FROM, heading: S2_HEAD, L: S2_STRIDE, width: 0.16, steps: S_STEPS, height: 1.21, drop: 0.1 };

export function queenPose(f: number): { pose: Pose3; red: boolean } {
  const qCamTurn = towards(Q_TO, CAM2) + 0.16;
  const blink = blinkAt(f, [62, 225, 515, 860, 1065, 1720]);

  if (f <= Q_WALK_1_END) {
    const w = stepWalk(QUEEN_WALK_1, f);
    const turn = mix(Q_HEAD, qCamTurn, ramp(f, Q_WALK_1_END - 8, Q_WALK_1_END));
    const sw = 0.28 * w.forwardR;
    return {
      red: false,
      pose: {
        hips: w.hips, turn, lean: [0, 0.06 * w.env], footR: w.footR, footL: w.footL,
        handR: local(w.hips, turn, 0.52, 0.36, 0.14 - sw),
        handL: local(w.hips, turn, -0.52, 0.44, 0.24 + sw),
        elbowPoleR: dl(turn, 1, -0.3, -0.4), elbowPoleL: dl(turn, -1, -0.3, -0.4),
        kneePoleR: dl(turn, 0.2, 0, 1), kneePoleL: dl(turn, -0.2, 0, 1),
        head: { turn: mix(0.25, qCamTurn - 0.08, ramp(f, 10, 40)), tilt: -0.05 },
        face: { eyes: "moon", lid: 0.44, mouth: "smirk", mouthTilt: -0.1, brows: { ang: 0.1, height: 0.02 }, eyesY: 0.025, blink },
      },
    };
  }

  if (f < 169) {
    const swp = ramp(f, BEATS.queenSweeps, BEATS.queenSweeps + 14);
    const handL = mix3([-0.52, 0.42, 0.2], [-0.92, 1.38, -0.25], swp);
    return {
      red: false,
      pose: stance({
        at: Q_TO, turn: qCamTurn, weight: 1, open: 0.12, lean: [-0.05 * swp, -0.04], bend: [0.03, -0.02],
        head: { turn: qCamTurn - 0.12, tilt: -0.06 * swp },
        handR: [0.52, 0.46, 0.22], handL,
        face: { eyes: "moon", lid: 0.45, mouth: "smile", brows: { ang: 0.14, height: 0.03 }, eyesY: 0.025, blink },
      }),
    };
  }

  if (f < 420) {
    const shock = ramp(f, 200, 206);
    return {
      red: false,
      pose: stance({
        at: Q_TO, turn: qCamTurn, weight: 1, open: 0.08, lean: [-0.03, 0],
        head: { turn: qCamTurn - 0.2, tilt: 0.04 * shock },
        handR: [0.5, 0.44, 0.18], handL: [-0.52, 0.44, 0.18],
        face: { eyes: f > 200 ? "line" : "moon", lid: 0.5, mouth: "line", brows: { ang: -0.16 * shock, height: 0 }, eyesY: 0.03, blink },
      }),
    };
  }

  if (f < 602) {
    const isRed = f >= 431 && f < 493;
    const snap = ramp(f, BEATS.queenSnaps - 5, BEATS.queenSnaps) * (1 - ramp(f, BEATS.queenSnaps + 10, BEATS.queenSnaps + 20));
    const tour = ramp(f, BEATS.tourStart, BEATS.tourStart + 18);
    const handR = mix3([0.52, 0.5, 0.22], [0.75, 1.38, 0.42], snap);
    const handL = mix3([-0.5, 0.42, 0.18], [-0.88, 1.25, 0.3], tour);
    return {
      red: isRed,
      pose: stance({
        at: Q_TO, turn: qCamTurn, weight: 1, open: 0.12, lean: [0.04 * snap, -0.04],
        head: { turn: qCamTurn - 0.08 + 0.12 * tour, tilt: -0.05 },
        handR, handL,
        face: {
          eyes: isRed ? "ring" : "moon",
          lid: 0.42,
          mouth: isRed ? "teeth" : "smirk",
          brows: { ang: isRed ? -0.28 : 0.1, height: isRed ? -0.02 : 0.02 },
          eyesY: 0.025,
          blink,
        },
      }),
    };
  }

  if (f < 1170) {
    const cry = ramp(f, BEATS.queenCries, BEATS.queenCries + 10) * (1 - ramp(f, 1090, 1104));
    const talking = f >= 1018 && f < 1074;
    const baseFace: Face = {
      eyes: cry > 0.3 ? "O" : "moon",
      lid: 0.45,
      mouth: "smirk",
      brows: { ang: 0.18 * cry, height: 0.04 * cry },
      eyesY: 0.025,
      blink,
    };
    return {
      red: false,
      pose: stance({
        at: Q_TO, turn: qCamTurn, weight: 1, open: 0.1, lean: [-0.04 * cry, 0],
        head: { turn: qCamTurn - 0.05, tilt: -0.05 * cry, dy: talking ? 0.015 * Math.sin(f * 0.9) : 0 },
        handR: mix3([0.52, 0.44, 0.2], [0.85, 1.4, 0.45], cry),
        handL: [-0.52, 0.46, 0.18],
        face: speaking(baseFace, f, QUEEN_LINE_WORDS),
      }),
    };
  }

  if (f < 1661) {
    const shrug = ramp(f, BEATS.exaggeration - 6, BEATS.exaggeration + 8);
    return {
      red: false,
      pose: stance({
        at: Q_TO, turn: qCamTurn, weight: 1, open: 0.14, lean: [0, -0.05],
        head: { turn: qCamTurn, tilt: 0.08 * shrug },
        handR: mix3([0.52, 0.5, 0.2], [0.76, 0.96, 0.34], shrug),
        handL: mix3([-0.52, 0.5, 0.2], [-0.76, 0.96, 0.34], shrug),
        face: { eyes: "arc", mouth: "laugh", mouthOpen: 0.5, brows: { ang: 0.18, height: 0.04 }, eyesY: 0.02, blink },
      }),
    };
  }

  const pat = ramp(f, BEATS.queenPats - 8, BEATS.queenPats + 6) * (1 - ramp(f, BEATS.queenPats + 18, BEATS.queenPats + 32));
  const home = ramp(f, BEATS.walkHome, FRAMES);
  const pos: [number, number] = [mix(Q_TO[0], Q_FROM[0], home), mix(Q_TO[1], Q_FROM[1], home)];
  const bob = home > 0 && home < 1 ? Math.abs(Math.sin(home * Math.PI * 3)) * 0.06 : 0;
  return {
    red: false,
    pose: stance({
      at: pos, turn: qCamTurn, weight: 1, open: 0.12, lean: [-0.04 * pat, -0.03],
      head: { turn: qCamTurn - 0.08, tilt: -0.04 * pat, dy: bob },
      handR: [0.52, 0.44, 0.2],
      handL: mix3([-0.52, 0.44, 0.2], [-0.88, 1.32, -0.25], pat),
      face: { eyes: "moon", lid: 0.44, mouth: "smile", brows: { ang: 0.12, height: 0.02 }, eyesY: 0.025, blink },
    }),
  };
}

export function guestPose(f: number): { pose: Pose3; hatOff: boolean } {
  const gCamTurn = towards(G_TO, CAM2) - 0.14;
  const blink = blinkAt(f, [74, 330, 540, 1110, 1630]);

  if (f <= Q_WALK_1_END) {
    const w = stepWalk(GUEST_WALK_1, f);
    const turn = mix(G_HEAD, gCamTurn, ramp(f, Q_WALK_1_END - 8, Q_WALK_1_END));
    const sw = 0.22 * w.forwardR;
    return {
      hatOff: false,
      pose: {
        hips: w.hips, turn, lean: [0, 0.03 * w.env], footR: w.footR, footL: w.footL,
        handR: local(w.hips, turn, 0.48, 0.34, 0.12 - sw),
        handL: local(w.hips, turn, -0.48, 0.34, 0.12 + sw),
        elbowPoleR: dl(turn, 1, -0.3, -0.4), elbowPoleL: dl(turn, -1, -0.3, -0.4),
        kneePoleR: dl(turn, 0.2, 0, 1), kneePoleL: dl(turn, -0.2, 0, 1),
        head: { turn: gCamTurn + 0.05, tilt: 0.05 },
        face: { eyes: "moon", lid: 0.72, mouth: "line", brows: { ang: -0.1, height: -0.01 }, eyesY: 0.03, blink },
      },
    };
  }

  if (f < 314) {
    const yawn = ramp(f, BEATS.guestYawnPeak - 8, BEATS.guestYawnPeak + 4) * (1 - ramp(f, 228, 244));
    const flick = ramp(f, BEATS.pebbleFlick - 4, BEATS.pebbleFlick + 6) * (1 - ramp(f, BEATS.pebbleFlick + 14, BEATS.pebbleFlick + 26));
    const baseFace: Face = yawn > 0.25
      ? { eyes: "chevron", mouth: "o", mouthOpen: 0.95, mouthScale: 1.4, brows: { ang: -0.18, height: 0.02 }, eyesY: 0.03 }
      : { eyes: "moon", lid: 0.7, mouth: "smirk", mouthTilt: 0.08, brows: { ang: -0.1, height: 0 }, eyesY: 0.03, blink };
    return {
      hatOff: false,
      pose: stance({
        at: G_TO, turn: gCamTurn, weight: -1, open: 0.08, lean: [0.04, 0.03 * yawn],
        head: { turn: gCamTurn + 0.08, tilt: 0.08 * yawn },
        handR: mix3([0.48, 0.32, 0.16], [0.35, 1.38, 0.42], yawn),
        handL: mix3([-0.48, 0.36, 0.18], [-0.72, 0.96, 0.46], flick),
        face: speaking(baseFace, f, GUEST_LINE_WORDS),
      }),
    };
  }

  if (f >= 602 && f < 701) {
    if (f >= 635) {
      const w = stepWalk(GUEST_WALK_AWAY, f);
      const sw = 0.24 * w.forwardR;
      return {
        hatOff: false,
        pose: {
          hips: w.hips, turn: G_AWAY_HEAD, lean: [0, 0.04 * w.env], footR: w.footR, footL: w.footL,
          handR: local(w.hips, G_AWAY_HEAD, 0.48, 0.34, 0.12 - sw),
          handL: local(w.hips, G_AWAY_HEAD, -0.48, 0.34, 0.12 + sw),
          elbowPoleR: dl(G_AWAY_HEAD, 1, -0.3, -0.4), elbowPoleL: dl(G_AWAY_HEAD, -1, -0.3, -0.4),
          kneePoleR: dl(G_AWAY_HEAD, 0.2, 0, 1), kneePoleL: dl(G_AWAY_HEAD, -0.2, 0, 1),
          head: { turn: G_AWAY_HEAD, tilt: 0 },
          face: { eyes: "moon", lid: 0.55, mouth: "smile", eyesY: 0.025, blink },
        },
      };
    }
    const nod = Math.sin(Math.PI * ramp(f, 604, 622));
    const headTurn = mix(gCamTurn, G_AWAY_HEAD, ramp(f, 625, 635));
    return {
      hatOff: false,
      pose: stance({
        at: G_TO, turn: gCamTurn, weight: -1, open: 0.08,
        head: { turn: headTurn, tilt: 0, dy: -0.06 * nod },
        handR: [0.48, 0.34, 0.16], handL: [-0.48, 0.34, 0.16],
        face: { eyes: "moon", lid: 0.6, mouth: "smile", eyesY: 0.025, blink },
      }),
    };
  }

  if (f >= 1097 && f < 1170) {
    const ask = ramp(f, BEATS.guestAsks, BEATS.guestAsks + 12);
    return {
      hatOff: false,
      pose: stance({
        at: G_TO, turn: gCamTurn, weight: -1, open: 0.1, lean: [0.03, 0],
        head: { turn: mix(gCamTurn + 0.3, gCamTurn, ask), tilt: 0.08 * ask },
        handR: mix3([0.48, 0.34, 0.16], [0.58, 0.85, 0.32], ask),
        handL: [-0.48, 0.34, 0.16],
        face: { eyes: ask > 0.3 ? "O" : "moon", mouth: "o", mouthOpen: 0.5, brows: { ang: 0.2 * ask, height: 0.05 * ask }, eyesY: 0.02, blink },
      }),
    };
  }

  if (f >= 1661) {
    const hatOff = f >= 1676 && f < 1835;
    const shock = ramp(f, 1666, 1680) * (1 - ramp(f, 1820, 1844));
    const home = ramp(f, BEATS.walkHome, FRAMES);
    const pos: [number, number] = [mix(G_TO[0], G_FROM[0], home), mix(G_TO[1], G_FROM[1], home)];
    return {
      hatOff,
      pose: stance({
        at: pos, turn: gCamTurn, weight: -1, open: 0.12, lean: [0.08 * shock, 0],
        head: { turn: gCamTurn + 0.06, tilt: 0.09 * shock },
        handR: mix3([0.48, 0.34, 0.16], [0.68, 1.15, 0.26], shock),
        handL: mix3([-0.48, 0.34, 0.16], [-0.68, 1.15, 0.26], shock),
        face: {
          eyes: shock > 0.2 ? "O" : "moon",
          lid: 0.7,
          mouth: shock > 0.2 ? "laugh" : "line",
          mouthOpen: shock > 0.2 ? 0.9 : 0,
          brows: { ang: 0.24 * shock, height: 0.06 * shock },
          eyesY: 0.02,
          blink,
        },
      }),
    };
  }

  return {
    hatOff: false,
    pose: stance({
      at: G_TO, turn: gCamTurn, weight: -1, open: 0.08,
      head: { turn: gCamTurn + 0.08, tilt: 0.04 },
      handR: [0.48, 0.32, 0.16], handL: [-0.48, 0.36, 0.18],
      face: { eyes: "moon", lid: 0.72, mouth: "line", brows: { ang: -0.1, height: -0.01 }, eyesY: 0.03, blink },
    }),
  };
}

export function scribePose(which: 1 | 2, f: number): Pose3 {
  const at = which === 1 ? D2(SCRIBE_1_AT) : D2(SCRIBE_2_AT);
  const turn = towards(at, CAM2) + 0.22;

  if (f >= 700 && f < 752) {
    const plan = which === 1 ? SCRIBE_1_WALK : SCRIBE_2_WALK;
    const w = stepWalk(plan, f);
    const t = mix(plan.heading, turn, ramp(f, 738, 750));
    return {
      hips: w.hips, turn: t, lean: [0, 0.12 * w.env], footR: w.footR, footL: w.footL,
      handR: local(w.hips, t, 0.4, 0.75, 0.42),
      handL: local(w.hips, t, -0.4, 0.75, 0.42),
      elbowPoleR: dl(t, 1, -0.3, -0.4), elbowPoleL: dl(t, -1, -0.3, -0.4),
      kneePoleR: dl(t, 0.2, 0, 1), kneePoleL: dl(t, -0.2, 0, 1),
      head: { turn: t, tilt: which === 1 ? -0.05 : 0.05 },
      face: { eyes: "O", mouth: "o", brows: { ang: 0.18, height: 0.04 }, eyesY: 0.02 },
    };
  }

  const gasp = ramp(f, 316, 328) * (1 - ramp(f, 410, 422));
  const jump = ramp(f, 458, 468) * (1 - ramp(f, 476, 488));
  return stance({
    at, turn, weight: which === 1 ? 1 : -1, open: 0.08,
    head: { turn: turn - 0.06, tilt: 0.04 * gasp, dy: 0.08 * jump },
    handR: mix3([0.44, 0.56, 0.28], [0.52, 1.1, 0.35], Math.max(gasp, jump)),
    handL: mix3([-0.44, 0.56, 0.28], [-0.52, 1.1, 0.35], Math.max(gasp, jump)),
    face: {
      eyes: gasp > 0.2 || jump > 0.2 ? "O" : which === 1 ? "O" : "moon",
      lid: 0.5,
      mouth: gasp > 0.2 ? "o" : "smile",
      eyesY: 0.02,
    },
  });
}

export const POSES = [
  { id: "queen", pose: (f: number) => queenPose(f).pose, style: (f: number) => (queenPose(f).red ? QUEEN_RED_STYLE : QUEEN_STYLE) },
  { id: "guest", pose: (f: number) => guestPose(f).pose, style: (f: number) => (guestPose(f).hatOff ? GUEST_NO_HAT_STYLE : GUEST_STYLE) },
  { id: "scribe_1", pose: (f: number) => scribePose(1, f), style: () => SCRIBE_STYLE },
  { id: "scribe_2", pose: (f: number) => scribePose(2, f), style: () => SCRIBE_STYLE },
];
