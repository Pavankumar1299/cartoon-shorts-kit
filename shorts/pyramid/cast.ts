// The Pyramid That Was Already Ancient · CAST STYLES (styles only; animation poses live in acting.ts).
import type { Style3 } from "../../kit/character/build";

const SKIN = "#FFF4E6";
const SHADE: [number, number, number] = [0.85, 0.8, 0.94];

export const QUEEN_STYLE: Style3 = {
  stripeA: "#2155B8", stripeB: "#FAF3E4", bandana: "#2155B8", dots: "#F2B92E",
  skin: SKIN, skinShade: SHADE, width: 0.94,
  clothes: [
    { t: "plain", color: "#FAF3E4" },
    { t: "band", s0: 0.86, s1: 1.08, color: "#F2B92E" },
    { t: "band", s0: 0.24, s1: 0.42, color: "#2155B8" },
    { t: "tail", ang: -0.35, s0: 0.04, s1: 0.28, width: 0.16, color: "#2155B8" },
    { t: "buttons", ang: 0.0, s0: 0.95, s1: 0.95, n: 1, r: 0.055, color: "#2155B8" },
  ],
  hat: null,
  hair: { color: "#1C1622", theta: 0.95, amp: 0.06, spikes: 6, vol: 0.05 },
  earring: { side: -1, color: "#F2B92E" },
};

export const QUEEN_RED_STYLE: Style3 = {
  ...QUEEN_STYLE,
  skin: "#F8A094",
  skinShade: [0.78, 0.44, 0.48],
};

export const GUEST_STYLE: Style3 = {
  stripeA: "#C8382B", stripeB: "#F7F0E6", bandana: "#C8382B", dots: "#FFF6E2",
  skin: SKIN, skinShade: SHADE, width: 1.04,
  clothes: [
    { t: "plain", color: "#C8382B" },
    { t: "open", s0: 0.3, s1: 1.25, a0: 0.18, a1: 0.34, inner: "#F7F0E6" },
    { t: "band", s0: 0.28, s1: 0.4, color: "#E8B438" },
  ],
  hat: { t: "straw", color: "#E8C15A", band: "#C8382B" },
  hair: { color: "#4B2E1E", theta: 0.82 },
};

export const GUEST_NO_HAT_STYLE: Style3 = {
  ...GUEST_STYLE,
  hat: null,
};

export const SCRIBE_STYLE: Style3 = {
  stripeA: "#9C5E36", stripeB: "#F5EDE0", bandana: "#E5DEC8", dots: "#9C5E36",
  skin: SKIN, skinShade: SHADE, width: 0.92,
  clothes: [
    { t: "plain", color: "#F5EDE0" },
    { t: "band", s0: 0.24, s1: 0.38, color: "#8C5832" },
  ],
  hat: null,
  hair: { color: "#221A20", theta: 0.9, vol: 0.02 },
};
