// The Pyramid That Was Already Ancient · LAYOUT v2: 0.87s first cut, rapid macro/low/top-down variety, 1852f seamless loop.
export const FPS = 30, FRAMES = 1852, WIDTH = 1080, HEIGHT = 1920;
export const D_SCALE = 0.5;
export const m2D = (m: number) => m / D_SCALE;

export const PLACE_A: [number, number, number] = [0, 0, 0];
export const PLACE_B: [number, number, number] = [200, 0, 0];
export const PLACE_C: [number, number, number] = [400, 0, 0];

export const PYRAMID_AT: [number, number] = [-1.8, -28.0];
export const PYRAMID_BASE = 26.0;
export const PYRAMID_HEIGHT = 17.5;

export const QUEEN_START: [number, number] = [-1.6, 0.55];
export const QUEEN_PLAZA: [number, number] = [-0.52, 0.55];
export const GUEST_START: [number, number] = [-0.4, 0.72];
export const GUEST_PLAZA: [number, number] = [0.72, 0.72];
export const SCRIBE_1_AT: [number, number] = [-1.55, -1.65];
export const SCRIBE_2_AT: [number, number] = [-2.25, -2.05];
export const CAMEL_AT: [number, number] = [0.1, -4.5];
export const STATUE_AT: [number, number] = [4.6, -5.2];
export const TENT_AT: [number, number] = [-5.4, -7.2];

// Exact word-anchored beats from v2 words_en.json (1852 frames)
export const BEATS = {
  hookCut1: 26,            // 0.87s: first scale jump (close-up on Queen)
  hookCut2: 60,            // 2.00s: dramatic low wide reveal of giant pyramid
  queenSweeps: 112,        // "You see,"
  guestYawnStart: 169,     // "But the guest"
  guestYawnPeak: 196,      // "yawned"
  guestMocks: 257,         // '"Nice pile of rocks,"'
  pebbleFlick: 271,        // "rocks,"
  camelReacts: 314,        // "scribes gasped, and a camel laughed"
  camelSits: 396,          // "sat down"
  queenRed: 420,           // "The queen turned red"
  queenSnaps: 458,         // "snapped"
  tourStart: 493,          // "She showed him..."
  guestWalksOff: 602,      // "He nodded politely"
  guestTurns: 631,         // "turned around"
  scribesSprint: 701,      // "Then the scribes"
  placeBScroll: 752,       // "They rolled it"
  placeBKings: 920,        // "Every line on the scroll"
  queenCries: 1018,        // '"It was ancient..."'
  guestStops: 1097,        // "The guest stopped walking"
  guestAsks: 1129,         // "But how old is old?"
  placeC25: 1170,          // "Well, from the day..."
  placeC20: 1409,          // "Now count forward..."
  rocketMoon: 1514,        // "rocket lands on the Moon"
  climaxStart: 1549,       // "So the queen stood closer"
  exaggeration: 1589,      // "astronauts"
  hatFalls: 1661,          // "The guest's hat fell off"
  camelBows: 1723,         // "camel stood up and bowed"
  queenPats: 1769,         // "patted the pyramid"
  walkHome: 1830,          // "and walked home."
};

export const CUTS = [26, 60, 169, 257, 314, 420, 602, 701, 752, 920, 1018, 1097, 1170, 1409, 1549, 1661];

export type Shot = { pos: [number, number, number]; target: [number, number, number]; fov: number; roll: number };

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const ease = (t: number) => {
  const k = clamp01(t);
  return k * k * (3 - 2 * k);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp3 = (a: [number, number, number], b: [number, number, number], t: number): [number, number, number] => [
  lerp(a[0], b[0], t),
  lerp(a[1], b[1], t),
  lerp(a[2], b[2], t),
];
const add3 = (a: [number, number, number], b: [number, number, number]): [number, number, number] => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

export const setCam = (F: number): Shot => {
  const f = F >= FRAMES ? 0 : Math.max(0, F);

  // 1a) Hook medium (f0-25): moving across plaza
  if (f < 26) {
    const k = ease(f / 25);
    return {
      pos: lerp3([0.35, 1.12, 4.15], [0.1, 1.1, 3.65], k),
      target: lerp3([-0.22, 1.45, -3.0], [-0.4, 1.35, -1.5], k),
      fov: lerp(84, 82, k),
      roll: 0.4 * Math.sin(k * Math.PI),
    };
  }

  // 1b) Hook CUT 1 at 0.87s (f26-59): crisp >25° angle jump onto Queen's proud face (2nd scale < 1s!)
  if (f < 60) {
    const k = ease((f - 26) / 33);
    return {
      pos: lerp3([-1.85, 1.24, 1.85], [-1.35, 1.26, 1.75], k),
      target: lerp3([-0.75, 1.25, 0.55], [-0.55, 1.26, 0.55], k),
      fov: lerp(76, 74, k),
      roll: -0.6 * k,
    };
  }

  // 1c) Hook CUT 2 at 2.0s + Context (f60-168): >3m jump to dramatic low-angle wide reveal up at the towering pyramid
  if (f < 169) {
    const k = ease((f - 60) / 108);
    return {
      pos: lerp3([1.25, 0.58, 3.65], [0.25, 1.18, 4.35], k),
      target: lerp3([-0.65, 2.45, -6.5], [-0.35, 1.75, -4.5], k),
      fov: lerp(98, 86, k),
      roll: 0.6 * Math.sin(k * Math.PI),
    };
  }

  // 2a) Turn (f169-256): tight reverse close-up on Guest yawning
  if (f < 257) {
    const k = ease((f - 169) / 87);
    return {
      pos: lerp3([1.65, 1.22, 2.05], [1.15, 1.26, 1.75], k),
      target: lerp3([0.72, 1.22, 0.72], [0.72, 1.25, 0.72], k),
      fov: lerp(76, 74, k),
      roll: 0.6 * k,
    };
  }

  // 2b) Mockery Macro (f257-313): low axial macro of Guest's pebble-flicking hand & block
  if (f < 314) {
    const k = ease((f - 257) / 56);
    return {
      pos: lerp3([-0.15, 0.78, 1.95], [0.45, 1.05, 2.85], k),
      target: lerp3([0.35, 0.85, 0.5], [0.15, 1.05, 0.45], k),
      fov: lerp(88, 84, k),
      roll: -0.8 * Math.sin(k * Math.PI),
    };
  }

  // 3) Reaction (f314-419): low 100° angle from right-front looking past cast at scribes & camel sitting
  if (f < 420) {
    const k = ease((f - 314) / 105);
    return {
      pos: lerp3([1.85, 0.72, 2.35], [1.45, 0.85, 2.55], k),
      target: lerp3([-0.95, 1.15, -3.2], [-0.45, 1.18, -2.5], k),
      fov: lerp(100, 92, k),
      roll: -1.4 * Math.sin(k * Math.PI),
    };
  }

  // 4) Anger + Sunset Tour (f420-601): >3m jump to tight push on Queen turning red/snapping -> golden sunset sideways track
  if (f < 602) {
    if (f < 492) {
      const k = ease((f - 420) / 72);
      return {
        pos: lerp3([-1.75, 1.18, 1.85], [-0.95, 1.2, 1.85], k),
        target: [-0.52, 1.28, 0.55],
        fov: lerp(76, 74, k),
        roll: -0.8 * k,
      };
    }
    const k = ease((f - 492) / 109);
    return {
      pos: lerp3([-0.95, 1.2, 1.85], [2.45, 1.45, 2.45], k),
      target: lerp3([-0.52, 1.28, 0.55], [3.2, 1.35, -3.8], k),
      fov: lerp(74, 88, k),
      roll: -0.8 * (1 - k),
    };
  }

  // 5) False Ending (f602-700): golden sunset wide 102° pull-back as Guest walks off
  if (f < 701) {
    const k = ease((f - 602) / 98);
    return {
      pos: lerp3([-0.6, 1.08, 2.65], [-0.2, 1.25, 4.45], k),
      target: lerp3([0.72, 1.1, 0.72], [1.45, 1.1, -2.5], k),
      fov: lerp(94, 102, k),
      roll: 0.4 * k,
    };
  }

  // 6) Scribes Sprint (f701-751): reverse angle looking left-back at scribes sprinting in
  if (f < 752) {
    const k = ease((f - 701) / 50);
    return {
      pos: lerp3([0.65, 1.05, 2.55], [0.25, 1.02, 2.25], k),
      target: lerp3([-2.1, 1.05, -2.0], [-1.7, 1.0, -1.6], k),
      fov: lerp(88, 82, k),
      roll: 1.2 * Math.sin(k * Math.PI),
    };
  }

  // 7) Place B — Scroll rolling on sand (f752-919): low 108° tracking along scroll edge
  if (f < 920) {
    const k = ease((f - 752) / 167);
    return {
      pos: add3(PLACE_B, lerp3([-4.2, 0.65, 1.35], [6.2, 0.72, 1.45], k)),
      target: add3(PLACE_B, lerp3([-1.8, 0.35, 0.0], [8.6, 0.38, 0.0], k)),
      fov: lerp(108, 104, k),
      roll: 1.8 * Math.sin(k * Math.PI),
    };
  }

  // 8) Place B — Top-down painted kings on the scroll (f920-1017)
  if (f < 1018) {
    const k = ease((f - 920) / 97);
    return {
      pos: add3(PLACE_B, lerp3([-1.2, 3.3, 0.35], [3.6, 2.25, 0.2], k)),
      target: add3(PLACE_B, lerp3([-0.8, 0.05, 0.0], [3.8, 0.05, 0.0], k)),
      fov: lerp(82, 76, k),
      roll: 0,
    };
  }

  // 9) Place A — Queen cries "It was ancient..." (f1018-1096)
  if (f < 1097) {
    const k = ease((f - 1018) / 78);
    return {
      pos: lerp3([-0.3, 1.08, 2.65], [-0.45, 1.15, 1.95], k),
      target: lerp3([-0.52, 1.22, 0.55], [-0.52, 1.26, 0.55], k),
      fov: lerp(87, 78, k),
      roll: -0.6 * k,
    };
  }

  // 10) Guest stops & asks "But how old is old?" (f1097-1169)
  if (f < 1170) {
    const k = ease((f - 1097) / 72);
    return {
      pos: lerp3([1.85, 1.08, 2.15], [1.25, 1.22, 1.75], k),
      target: lerp3([0.72, 1.12, 0.72], [0.72, 1.26, 0.72], k),
      fov: lerp(78, 74, k),
      roll: 0.4 * k,
    };
  }

  // 11a) Place C — 25 century markers (f1170-1408)
  if (f < 1409) {
    const k = ease((f - 1170) / 238);
    return {
      pos: add3(PLACE_C, lerp3([-9.0, 3.6, 0.65], [1.0, 3.2, 0.55], k)),
      target: add3(PLACE_C, lerp3([-8.5, 0.1, 0.0], [1.4, 0.1, 0.0], k)),
      fov: lerp(100, 96, k),
      roll: 0,
    };
  }

  // 11b) Place C CUT at "Now count forward" -> Moon rocket macro (f1409-1548)
  if (f < 1549) {
    const k = ease((f - 1409) / 139);
    return {
      pos: add3(PLACE_C, lerp3([2.2, 1.85, 1.95], [10.3, 1.95, 1.45], k)),
      target: add3(PLACE_C, lerp3([3.6, 0.2, 0.0], [11.5, 0.55, 0.0], k)),
      fov: lerp(92, 102, k),
      roll: 0.8 * Math.sin(k * Math.PI),
    };
  }

  // 12) Climax / Exaggeration (f1549-1660)
  if (f < 1661) {
    const k = ease((f - 1549) / 111);
    const shk = f >= 1589 && f < 1621 ? Math.sin((f - 1589) * 1.9) * 0.08 * (1 - (f - 1589) / 32) : 0;
    return {
      pos: lerp3([-0.25, 0.95, 3.65], [-0.45, 1.05, 2.15], k),
      target: [-0.48 + shk, 1.28, -0.5],
      fov: lerp(88, 82, k),
      roll: 1.5 * Math.sin(k * Math.PI),
    };
  }

  // 13) Reaction + Ending & Loop (f1661-1852)
  if (f < 1765) {
    const k = ease((f - 1661) / 104);
    return {
      pos: lerp3([1.95, 0.95, 2.85], [0.45, 1.1, 3.85], k),
      target: lerp3([0.55, 1.25, 0.1], [0.1, 1.2, -1.5], k),
      fov: lerp(100, 92, k),
      roll: -0.6 * Math.sin(k * Math.PI),
    };
  }
  const k = ease((f - 1765) / (FRAMES - 1765));
  return {
    pos: lerp3([0.45, 1.1, 3.85], [0.35, 1.12, 4.15], k),
    target: lerp3([0.1, 1.2, -1.5], [-0.22, 1.45, -3.0], k),
    fov: lerp(92, 84, k),
    roll: 0,
  };
};
