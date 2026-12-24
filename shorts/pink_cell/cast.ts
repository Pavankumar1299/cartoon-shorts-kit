// Pink Prison Cell Experiment · CAST matching exact character outfits & expressions from pink_cell.mp4.
import type { Style3 } from "../../kit/character/build";
import type { Face } from "../../kit/character/skeleton";

const SKIN = "#FFF3E8";
const SHADE: [number, number, number] = [0.85, 0.80, 0.94];
const BASE = {
  stripeA: "#253D60",
  stripeB: "#F5F4F0",
  bandana: "#253D60",
  dots: "#E6BE2E",
  skin: SKIN,
  skinShade: SHADE,
};

export interface CastMember {
  id: string;
  style: Style3;
  face: Face;
}

/** GUARD: Dark navy police shirt, black utility belt, brass buttons (peaked police cap attached in scene) */
export const GUARD: CastMember = {
  id: "guard",
  style: {
    ...BASE,
    width: 1.0,
    clothes: [
      { t: "plain", color: "#253D60" },
      { t: "band", s0: 0.24, s1: 0.36, color: "#19202C" },
      { t: "buttons", ang: 0.0, s0: 0.56, s1: 1.02, n: 3, r: 0.032, color: "#E6BE2E" },
    ],
    hat: null,
    hair: { color: "#1F242E", theta: 0.98, amp: 0.02, spikes: 4 },
  },
  face: {
    eyes: "moon",
    lid: 0.44,
    mouth: "line",
    brows: { ang: -0.06, height: 0.0 },
    eyesY: 0.03,
  },
};

export const GUARD_SHOCK: Face = {
  eyes: "O",
  mouth: "wavy",
  brows: { ang: 0.16, height: 0.04 },
  eyesY: 0.025,
};

export const GUARD_DEADPAN: Face = {
  eyes: "moon",
  lid: 0.56,
  mouth: "line",
  brows: { ang: -0.1, height: -0.02 },
  eyesY: 0.035,
};

/** SCIENTIST: Pure clean white lab shirt (zero belt — crisp striped tie attached cleanly in scene!) */
export const SCIENTIST: CastMember = {
  id: "scientist",
  style: {
    ...BASE,
    skin: "#FDFDFB",
    skinShade: [0.94, 0.94, 0.97],
    width: 0.96,
    clothes: [
      { t: "plain", color: "#FAF9F6" },
    ],
    hat: null,
    hair: { color: "#4E3222", theta: 0.96, amp: 0.04, spikes: 4, vol: 0.02 },
  },
  face: {
    eyes: "moon",
    lid: 0.40,
    mouth: "smirk",
    brows: { ang: -0.08, height: 0.01 },
    eyesY: 0.03,
  },
};

export const SCIENTIST_UNIMPRESSED: Face = {
  eyes: "moon",
  lid: 0.46,
  mouth: "line",
  brows: { ang: -0.14, height: 0.0 },
  eyesY: 0.03,
};

/** PRISONER: Bright orange jumpsuit (#E66824), curly ginger hair */
export const PRISONER: CastMember = {
  id: "prisoner",
  style: {
    ...BASE,
    width: 0.94,
    clothes: [
      { t: "plain", color: "#E66824" },
      { t: "band", s0: 0.24, s1: 0.32, color: "#B84C14" },
      { t: "buttons", ang: 0.0, s0: 0.56, s1: 1.02, n: 3, r: 0.03, color: "#F4E8DC" },
    ],
    hat: null,
    hair: { color: "#A84C24", theta: 0.84, amp: 0.09, spikes: 8, vol: 0.06, tufts: 5 },
  },
  face: {
    eyes: "O",
    mouth: "wavy",
    brows: { ang: -0.26, height: -0.02 },
    eyesY: 0.03,
  },
};

export const PRISONER_CALM: Face = {
  eyes: "arc",
  mouth: "smile",
  brows: { ang: 0.08, height: 0.03 },
  eyesY: 0.025,
};
