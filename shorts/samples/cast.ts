// Sample scenes · CAST & POSES: 2 distinct invented characters per topic using kit/character.
import { local, DIM, type Pose3, type V3, type Face } from "../../kit/character/skeleton";
import type { Style3 } from "../../kit/character/build";
import { TOPICS, m2D, type TopicId } from "./layout";

const D2 = (p: [number, number]): [number, number] => [m2D(p[0]), m2D(p[1])];
const towards = (p: [number, number], q: [number, number]) => Math.atan2(q[0] - p[0], q[1] - p[1]);
const dl = (turn: number, right: number, up: number, front: number): V3 => local([0, 0, 0], turn, right, up, front);

const FREE_TOE = 0.45, FREE_TOE_LIFT = DIM.foot * Math.sin(FREE_TOE);

function stance(o: {
  at: [number, number];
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
    handR: o.handRAt ?? local(c, g, ...o.handR),
    handL: o.handLAt ?? local(c, g, ...o.handL),
    elbowPoleR: dl(g, 1, -0.25, -0.3),
    elbowPoleL: dl(g, -1, -0.25, -0.3),
    face: o.face,
  };
}

export type CharacterDef = { id: string; style: Style3; pose: Pose3; handProp?: { side: "R" | "L"; kind: "mug" | "spyglass" | "pan" | "spoon" } };

export function getCast(topic: TopicId): CharacterDef[] {
  const spec = TOPICS[topic];
  const cam2: [number, number] = [m2D(spec.camPos[0]), m2D(spec.camPos[2])];

  if (topic === "archimedes") {
    const invAt = D2([0.55, 0.45]);
    const invTurn = towards(invAt, cam2) - 0.2;
    const asstAt = D2([-0.38, 0.85]);
    const asstTurn = towards(asstAt, cam2) + 0.16;
    const invStyle: Style3 = {
      stripeA: "#0E857F", stripeB: "#F5ECE8", bandana: "#C65A28", dots: "#FFF6E2",
      skin: "#FFF3E3", skinShade: [0.84, 0.79, 0.94], width: 1.08,
      clothes: [
        { t: "plain", color: "#0E857F" },
        { t: "open", s0: 0.35, s1: 1.25, a0: 0.16, a1: 0.28, inner: "#F7EFE3" },
        { t: "band", s0: 0.26, s1: 0.42, color: "#9C5E36" },
        { t: "tail", ang: 0.35, s0: 0.05, s1: 0.3, width: 0.16, color: "#9C5E36" },
      ],
      hat: null,
      hair: { color: "#D6DCE4", theta: 1.05, amp: 0.16, spikes: 10, tufts: 7, vol: 0.07 },
      mark: { t: "mustache" },
    };
    const asstStyle: Style3 = {
      stripeA: "#E54826", stripeB: "#F9F0E7", bandana: "#E13525", dots: "#FBEDE6",
      skin: "#FFF3E3", skinShade: [0.84, 0.79, 0.94], width: 0.96,
      hat: { t: "straw", color: "#E8C15A", band: "#C83428" },
      hair: { color: "#4A2E20", theta: 0.85 },
    };
    return [
      {
        id: "inventor",
        style: invStyle,
        pose: stance({
          at: invAt, turn: invTurn, weight: 1, open: 0.12, lean: [-0.04, -0.05], bend: [0.03, -0.02],
          head: { turn: invTurn + 0.18, tilt: -0.06 },
          handR: [0.95, 1.32, 0.42],
          handL: [-0.52, 0.48, 0.22],
          face: { eyes: "moon", lid: 0.48, mouth: "teeth", mouthTilt: -0.08, brows: { ang: -0.18, height: 0.02 }, eyesY: 0.03 },
        }),
      },
      {
        id: "assistant",
        style: asstStyle,
        pose: stance({
          at: asstAt, turn: asstTurn, weight: -1, open: 0.1, lean: [0.04, -0.03],
          head: { turn: asstTurn - 0.1, tilt: 0.06 },
          handR: [0.52, 0.85, 0.28],
          handL: [-0.58, 0.72, 0.22],
          face: { eyes: "O", mouth: "o", brows: { ang: 0.22, height: 0.06 }, eyesY: 0.02 },
        }),
      },
    ];
  }

  if (topic === "lighthouse") {
    const keepAt = D2([0.62, 0.45]);
    const keepTurn = towards(keepAt, cam2) - 0.2;
    const appAt = D2([-0.32, 0.65]);
    const appTurn = towards(appAt, cam2) + 0.22;
    const keeperStyle: Style3 = {
      stripeA: "#27409A", stripeB: "#F5ECE8", bandana: "#27409A", dots: "#FFF6E2",
      skin: "#FFF0E4", skinShade: [0.81, 0.77, 0.94], width: 1.15,
      clothes: [
        { t: "plain", color: "#233978" },
        { t: "open", s0: 0.42, s1: 1.28, a0: 0.1, a1: 0.28, inner: "#E4D3B6" },
        { t: "buttons", ang: 0.46, s0: 0.62, s1: 0.96, n: 3, r: 0.04, color: "#F2B92E" },
        { t: "buttons", ang: -0.46, s0: 0.62, s1: 0.96, n: 3, r: 0.04, color: "#F2B92E" },
        { t: "band", s0: 0.28, s1: 0.43, color: "#B83B2E" },
      ],
      furCollar: { color: "#C8A67D", s: 1.0, thick: 0.16 },
      coatTail: { color: "#233978", lining: "#1A2957", length: 0.76 },
      hat: { t: "tricorn", color: "#1C2858", trim: "#F2B92E" },
      hair: { color: "#3C2B25", theta: 0.75 },
      mark: { t: "mustache" },
    };
    const apprenticeStyle: Style3 = {
      stripeA: "#2F62C9", stripeB: "#F7F0E8", bandana: "#F5B72A", dots: "#FFF6E2",
      skin: "#FFF0E4", skinShade: [0.81, 0.77, 0.94], width: 0.95,
    };
    return [
      {
        id: "keeper",
        style: keeperStyle,
        handProp: { side: "R", kind: "mug" },
        pose: stance({
          at: keepAt, turn: keepTurn, weight: 1, open: 0.12, lean: [-0.04, 0.03],
          head: { turn: keepTurn + 0.15, tilt: -0.05 },
          handR: [0.64, 0.74, 0.34],
          handL: [-0.54, 0.45, 0.16],
          face: { eyes: "moon", lid: 0.45, mouth: "smirk", mouthTilt: -0.08, brows: { ang: -0.15, height: 0.01 }, eyesY: 0.03 },
        }),
      },
      {
        id: "apprentice",
        style: apprenticeStyle,
        handProp: { side: "L", kind: "spyglass" },
        pose: stance({
          at: appAt, turn: appTurn, weight: -1, open: 0.08, lean: [0.05, 0.04],
          head: { turn: appTurn - 0.12, tilt: 0.07 },
          handR: [0.5, 0.38, 0.14],
          handL: [-0.52, 1.18, 0.42],
          face: { eyes: "O", mouth: "laugh", mouthOpen: 0.65, brows: { ang: 0.2, height: 0.04 }, eyesY: 0.02 },
        }),
      },
    ];
  }

  // noodle_cart
  const chefAt = D2([-0.82, -0.15]);
  const chefTurn = towards(chefAt, cam2) + 0.14;
  const custAt = D2([0.65, 0.55]);
  const custTurn = towards(custAt, cam2) - 0.32;
  const chefStyle: Style3 = {
    stripeA: "#E54826", stripeB: "#F9F0E7", bandana: "#E13525", dots: "#FBEDE6",
    skin: "#F4F0FA", skinShade: [0.68, 0.72, 0.92], width: 1.04,
    clothes: [
      { t: "stripes", a: "#E54826", b: "#F9F0E7" },
      { t: "panel", s0: 0.06, s1: 0.92, a: 0.62, color: "#FCF9F2" },
      { t: "band", s0: 0.56, s1: 0.64, color: "#D63A28" },
    ],
    hat: null,
    hair: { color: "#2D2129", theta: 1.0, amp: 0.12, spikes: 8, tufts: 4 },
    ponytail: { color: "#2D2129", band: "#E54826", az: -2.5, length: 0.42 },
  };
  const custStyle: Style3 = {
    stripeA: "#0A97A3", stripeB: "#F5ECE8", bandana: "#2C8ADC", dots: "#F4F4FB",
    skin: "#F4F0FA", skinShade: [0.68, 0.72, 0.92], width: 0.98,
    clothes: [
      { t: "plain", color: "#0A97A3" },
      { t: "band", s0: 0.28, s1: 0.44, color: "#F2B92E" },
      { t: "buttons", ang: 0.0, s0: 0.56, s1: 0.95, n: 3, r: 0.04, color: "#FFF3D6" },
    ],
    hat: null,
    hair: { color: "#4E2B1E", theta: 0.96, amp: 0.15, spikes: 9, tufts: 5, vol: 0.06, fall: { phi: 0.42, width: 0.35, length: 0.36 } },
  };
  return [
    {
      id: "chef",
      style: chefStyle,
      handProp: { side: "R", kind: "spoon" },
      pose: stance({
        at: chefAt, turn: chefTurn, weight: 1, open: 0.1, lean: [0.02, 0.06],
        head: { turn: chefTurn + 0.08, tilt: -0.04 },
        handR: [0.58, 0.92, 0.44],
        handL: [-0.52, 0.48, 0.22],
        face: { eyes: "arc", mouth: "laugh", mouthOpen: 0.85, brows: { ang: 0.14, height: 0.04 }, eyesY: 0.02 },
      }),
    },
    {
      id: "customer",
      style: custStyle,
      pose: stance({
        at: custAt, turn: custTurn, weight: -1, open: 0.12, lean: [-0.08, -0.05],
        head: { turn: custTurn - 0.1, tilt: 0.07 },
        handR: [0.46, 0.86, 0.42],
        handL: [-0.46, 0.88, 0.42],
        face: { eyes: "big", look: [-0.35, -0.1], mouth: "smile", brows: { ang: 0.18, height: 0.05 }, eyesY: 0.01 },
      }),
    },
  ];
}
