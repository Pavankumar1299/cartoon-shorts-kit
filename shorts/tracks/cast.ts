// Sherlock-style mystery ("The Tracks That Pointed Backwards") · THE CAST (data only).
import type { Style3 } from "../../kit/character/build";
import type { Face } from "../../kit/character/skeleton";

const SKIN = "#FFF3E4", SHIRT = "#F7EFE2";
const BASE = {
  stripeA: "#2E6D8C",
  stripeB: "#F5ECE0",
  bandana: "#4C5E70",
  dots: "#EAE2D4",
  skin: SKIN,
  skinShade: [0.84, 0.80, 0.94] as [number, number, number],
};

export interface CastMember {
  id: string;
  style: Style3;
  face: Face;
}

/** DETECTIVE: slate-teal trench coat with open cream waistcoat, burnt-orange tie, brown parted hair, sharp focus. */
export const DETECTIVE: CastMember = {
  id: "detective",
  style: {
    ...BASE,
    width: 1.04,
    clothes: [
      { t: "plain", color: "#39526B" },
      { t: "open", s0: 0.42, s1: 1.28, a0: 0.14, a1: 0.34, inner: SHIRT },
      { t: "tail", ang: 0, s0: 0.52, s1: 1.26, width: 0.08, color: "#C64B2C" },
      { t: "buttons", ang: 0.48, s0: 0.62, s1: 0.96, n: 3, r: 0.036, color: "#D9A84E" },
      { t: "buttons", ang: -0.48, s0: 0.62, s1: 0.96, n: 3, r: 0.036, color: "#D9A84E" },
      { t: "band", s0: 0.32, s1: 0.45, color: "#273748" },
    ],
    coatTail: { color: "#39526B", lining: "#273748", length: 0.44 },
    hat: null,
    hair: { color: "#36251F", theta: 0.92, tufts: 4, amp: 0.08, vol: 0.05 },
  },
  face: {
    eyes: "moon",
    lid: 0.34,
    mouth: "smile",
    mouthTilt: -0.04,
    brows: { ang: -0.14, height: 0.01 },
    eyesY: 0.03,
  },
};

/** CHIEF: cocky harbor police chief in deep navy tunic, gold badge buttons, black belt, peaked cap hair, thick mustache. */
export const CHIEF: CastMember = {
  id: "chief",
  style: {
    ...BASE,
    width: 1.16,
    clothes: [
      { t: "plain", color: "#22396E" },
      { t: "open", s0: 0.95, s1: 1.28, a0: 0.06, a1: 0.16, inner: "#FFFFFF" },
      { t: "tail", ang: 0, s0: 0.72, s1: 1.24, width: 0.09, color: "#1B2542" },
      { t: "buttons", ang: 0.24, s0: 0.56, s1: 1.05, n: 4, r: 0.042, color: "#F2B92E" },
      { t: "buttons", ang: -0.24, s0: 0.56, s1: 1.05, n: 4, r: 0.042, color: "#F2B92E" },
      { t: "band", s0: 0.32, s1: 0.46, color: "#141A29" },
    ],
    hat: null,
    hair: { color: "#4A3A33", theta: 0.85, amp: 0.04, spikes: 3 },
    mark: { t: "mustache" },
  },
  face: {
    eyes: "moon",
    lid: 0.38,
    mouth: "teeth",
    mouthTilt: -0.08,
    brows: { ang: 0.14, height: 0.02 },
    eyesY: 0.035,
  },
};

export const CHIEF_YELL: Face = {
  eyes: "O",
  mouth: "laugh",
  mouthOpen: 0.85,
  brows: { ang: -0.22, height: 0.05 },
  eyesY: 0.035,
};

/** THIEF: emerald striped sweater under dark vest, knit hair tufts, smug then sweating panicked. */
export const THIEF: CastMember = {
  id: "thief",
  style: {
    ...BASE,
    width: 1.0,
    clothes: [
      { t: "stripes", a: "#23785B", b: "#ECE3D3" },
      { t: "panel", s0: 0.32, s1: 1.24, a: 0.55, color: "#2D3835" },
      { t: "open", s0: 0.36, s1: 1.26, a0: 0.16, a1: 0.34, inner: "#23785B" },
      { t: "band", s0: 0.24, s1: 0.36, color: "#1C2124" },
    ],
    hat: null,
    hair: { color: "#1E1A18", theta: 0.86, spikes: 6, amp: 0.1 },
  },
  face: {
    eyes: "moon",
    lid: 0.25,
    mouth: "smile",
    mouthTilt: 0.12,
    brows: { ang: 0.18, height: 0.03 },
    eyesY: 0.025,
  },
};

export const THIEF_CAUGHT: Face = {
  eyes: "O",
  mouth: "o",
  mouthOpen: 0.75,
  brows: { ang: 0.34, height: 0.08 },
  eyesY: 0.03,
};

export const DETECTIVE_EUREKA: Face = {
  eyes: "O",
  mouth: "smile",
  brows: { ang: -0.18, height: 0.04 },
  eyesY: 0.03,
};
