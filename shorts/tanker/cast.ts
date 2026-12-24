// The Tank That Crushed Itself · CAST: distinct modern rail-yard designs & expressive faces.
import type { Style3 } from "../../kit/character/build";
import type { Face } from "../../kit/character/skeleton";

const SKIN = "#FCECE0";
const SHADE: [number, number, number] = [0.85, 0.78, 0.92];
const BASE = {
  stripeA: "#D95628",
  stripeB: "#F5F0E6",
  bandana: "#D95628",
  dots: "#FFF6E8",
  skin: SKIN,
  skinShade: SHADE,
};

export interface CastMember {
  id: string;
  style: Style3;
  face: Face;
}

/** FOREMAN: rugged rail-yard veteran in bright safety orange high-vis vest over dark charcoal shirt, tool belt & thick mustache */
export const FOREMAN: CastMember = {
  id: "foreman",
  style: {
    ...BASE,
    width: 1.12,
    clothes: [
      { t: "plain", color: "#3B4350" },
      { t: "open", s0: 0.42, s1: 1.24, a0: 0.14, a1: 0.34, inner: "#E86222" },
      { t: "band", s0: 0.24, s1: 0.38, color: "#22262E" },
      { t: "buttons", ang: 0.0, s0: 0.56, s1: 0.98, n: 3, r: 0.035, color: "#F2D238" },
    ],
    hat: null,
    hair: { color: "#422E24", theta: 0.95, amp: 0.03, spikes: 6 },
    mark: { t: "mustache" },
  },
  face: {
    eyes: "moon",
    lid: 0.34,
    mouth: "smile",
    brows: { ang: -0.1, height: 0.01 },
    eyesY: 0.03,
  },
};

export const FOREMAN_LAUGH: Face = {
  eyes: "arc",
  mouth: "laugh",
  mouthOpen: 0.85,
  brows: { ang: -0.16, height: 0.05 },
  eyesY: 0.03,
};

export const FOREMAN_SHOCK: Face = {
  eyes: "O",
  mouth: "o",
  mouthOpen: 0.9,
  brows: { ang: 0.22, height: 0.08 },
  eyesY: 0.035,
};

/** HELPER: lean junior rail technician in crisp cobalt work coveralls */
export const HELPER: CastMember = {
  id: "helper",
  style: {
    ...BASE,
    width: 0.92,
    clothes: [
      { t: "plain", color: "#2D5BA8" },
      { t: "band", s0: 0.88, s1: 1.04, color: "#F2C632" },
      { t: "band", s0: 0.24, s1: 0.34, color: "#1E2634" },
      { t: "buttons", ang: 0.0, s0: 0.52, s1: 0.82, n: 3, r: 0.03, color: "#D6DCE6" },
    ],
    hat: null,
    hair: { color: "#2B2220", theta: 0.88, amp: 0.05, spikes: 7, vol: 0.03 },
  },
  face: {
    eyes: "O",
    mouth: "wavy",
    brows: { ang: 0.16, height: 0.04 },
    eyesY: 0.025,
  },
};

export const HELPER_PANIC: Face = {
  eyes: "O",
  mouth: "o",
  mouthOpen: 0.72,
  brows: { ang: 0.26, height: 0.07 },
  eyesY: 0.03,
};

/** NIGHT WATCHMAN: tall weathered security guard in waterproof mustard rain slicker */
export const WATCHMAN: CastMember = {
  id: "watchman",
  style: {
    ...BASE,
    width: 1.0,
    size: 1.05,
    clothes: [
      { t: "plain", color: "#D69E24" },
      { t: "open", s0: 0.36, s1: 1.22, a0: 0.12, a1: 0.28, inner: "#27354A" },
      { t: "band", s0: 0.26, s1: 0.38, color: "#1B2230" },
    ],
    coatTail: { color: "#D69E24", lining: "#7C5B16", length: 0.82 },
    hat: null,
    hair: { color: "#5C606B", theta: 1.0, amp: 0.02, spikes: 5 },
    mark: { t: "mustache" },
  },
  face: {
    eyes: "O",
    mouth: "line",
    mouthOpen: 0.2,
    brows: { ang: 0.04, height: 0.01 },
    eyesY: 0.025,
  },
};

export const WATCHMAN_SHOCK: Face = {
  eyes: "O",
  mouth: "o",
  mouthOpen: 0.85,
  brows: { ang: 0.24, height: 0.07 },
  eyesY: 0.03,
};
