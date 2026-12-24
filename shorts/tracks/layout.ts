// Sherlock-style mystery ("tracks") · LAYOUT: pure spatial marks, curve geometry, timing, and pure camera-per-frame function.
export const FPS = 30;
export const FRAMES = 1285;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const D_SCALE = 0.5;
export const m2D = (m: number) => m / D_SCALE;

// Zone world X offsets (200 m apart so hard cuts never collide across places)
export const ZONES = { gorge: 0, desk: 200, stables: 400 } as const;

// ---------- Zone A: Bridge & Waterfall Gorge marks (m relative to Zone A origin) ----------
export const BRIDGE_Y = 0.0;
export const POOL_Y = -0.68;
export const BRIDGE_LEN = 12.0;
export const BRIDGE_W = 3.2;

// Character positions in Zone A (bridge deck is along X: west = -X, east = +X)
export const CHIEF_A_AT: [number, number] = [1.45, -0.45];
export const DETECTIVE_A_AT: [number, number] = [-0.55, 0.35];

// Character positions in Zone C (Manor Stables Courtyard, centered around x = ZONES.stables)
export const STABLE_THIEF_AT: [number, number] = [ZONES.stables + 1.15, -0.75];
export const STABLE_DET_AT: [number, number] = [ZONES.stables - 0.15, 0.15];
export const STABLE_CHIEF_AT: [number, number] = [ZONES.stables - 1.05, -0.35];
export const STABLE_BIKE_AT: [number, number, number] = [ZONES.stables + 2.15, 0.0, -1.45];

// ---------- Bicycle Track Mathematics (shared by 3D ground grooves & Zone B diagram) ----------
/** Parametric curve (u in [-1, 1]) for rear (smoother tractrix) and front (wider steering wobble) wheel tracks.
 *  Bike travels WEST (-X direction): at any u along rear curve, moving -L along rear tangent lands on the front curve! */
export const rearTrackZ = (x: number) => 0.22 * Math.sin(x * 0.55) + 0.08 * Math.cos(x * 0.9);
export const rearSlope = (x: number) => 0.22 * 0.55 * Math.cos(x * 0.55) - 0.08 * 0.9 * Math.sin(x * 0.9);
export const WHEELBASE = 1.05;
/** Exact tractrix companion front wheel position given rear wheel x when riding WEST (-X). */
export const frontFromRear = (rx: number): [number, number] => {
  const rz = rearTrackZ(rx);
  const s = rearSlope(rx);
  const norm = Math.hypot(1, s);
  // Riding toward -X: front axle sits distance WHEELBASE ahead in direction (-1, -s)/norm
  return [rx - (WHEELBASE / norm), rz - (WHEELBASE * s) / norm];
};

// ---------- Exact Beat & Cut Landmarks (aligned to words_en.json) ----------
export const CUTS = [55, 121, 213, 327, 435, 539, 660, 757, 842, 951, 1004, 1066, 1169] as const;

export const BEATS = {
  thiefPass: [0, 54] as [number, number],
  chiefSmirk: [214, 240] as [number, number],
  chiefPoint: [238, 318] as [number, number],
  chiefTalks: [280, 318] as [number, number],
  detKneels: [435, 538] as [number, number],
  diagramFrontWobble: [540, 606] as [number, number],
  diagramRearCut: [607, 659] as [number, number],
  diagramCrossStamp: [660, 756] as [number, number],
  rulerLay: [757, 841] as [number, number],
  rulerTrueDir: [842, 950] as [number, number],
  rulerTestEast: [951, 1003] as [number, number],
  rulerFlipWest: [1004, 1065] as [number, number],
  thiefBust: [1066, 1168] as [number, number],
} as const;

// ---------- Camera Path (pure function of frame F; never stands still) ----------
export type Shot = { pos: [number, number, number]; target: [number, number, number]; fov: number; roll: number };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp3 = (a: [number, number, number], b: [number, number, number], t: number): [number, number, number] => [
  lerp(a[0], b[0], t),
  lerp(a[1], b[1], t),
  lerp(a[2], b[2], t),
];
const seg = (F: number, f0: number, f1: number) => Math.min(1, Math.max(0, (F - f0) / Math.max(1, f1 - f0)));

export const trackCam = (F: number): Shot => {
  // Shot 0 (0..54): Fast opening bridge dolly-in as thief whips past glowing lanterns (matches loop end!)
  if (F < 55) {
    const k = seg(F, 0, 54);
    return {
      pos: lerp3([-2.7, 1.32, 3.65], [-1.35, 1.15, 2.95], k),
      target: lerp3([0.3, 0.72, -0.15], [0.9, 0.65, -0.25], k),
      fov: 86 - 4 * k,
      roll: 1.2 * Math.sin(k * Math.PI),
    };
  }
  // Shot 1 (55..120): Low macro push onto muddy tire ruts steaming in mist ("with two tire tracks...")
  if (F < 121) {
    const k = seg(F, 55, 120);
    return {
      pos: lerp3([1.85, 0.42, 1.35], [0.25, 0.36, 0.92], k),
      target: lerp3([-0.2, 0.04, 0.05], [-1.35, 0.03, 0.1], k),
      fov: 74,
      roll: -0.8,
    };
  }
  // Shot 2 (121..212): Wide dramatic gorge sweep showing cracked cliffs, waterfall, reflecting pool & bridge
  if (F < 213) {
    const k = seg(F, 121, 212);
    return {
      pos: lerp3([4.6, 2.35, 5.4], [3.1, 1.85, 4.3], k),
      target: lerp3([-0.4, 0.75, -0.9], [0.25, 0.85, -0.35], k),
      fov: 90 - 4 * k,
      roll: 0.8 * Math.sin(k * Math.PI),
    };
  }
  // Shot 3 (213..326): Two-shot INSIDE bridge rail — Chief smirks, points East (+X), yells; mud tracks visible at feet!
  if (F < 327) {
    const k = seg(F, 213, 326);
    const punch = k > 0.6 ? (k - 0.6) * 1.4 : 0;
    return {
      pos: lerp3([0.15, 1.42, 1.36], [0.75, 1.32, 1.28 - 0.12 * punch], k),
      target: lerp3([0.65, 0.88, -0.15], [1.28, 0.98, -0.38], k),
      fov: 84 - 4 * k,
      roll: 0.9 * Math.sin(k * Math.PI),
    };
  }
  // Shot 4 (327..434): High tilted angle over bridge tracks & pool reflection ("both tracks look identical")
  if (F < 435) {
    const k = seg(F, 327, 434);
    return {
      pos: lerp3([-1.8, 2.45, 2.15], [0.9, 2.15, 1.85], k),
      target: lerp3([-0.2, 0.0, -0.15], [0.8, -0.15, -0.45], k),
      fov: 86,
      roll: 2.0 * (0.5 - k),
    };
  }
  // Shot 5 (435..538): Low hero shot INSIDE bridge rail — Detective kneels beside glowing pool with brass lens
  if (F < 539) {
    const k = seg(F, 435, 538);
    return {
      pos: lerp3([-1.85, 1.05, 1.24], [-1.42, 0.86, 1.12], k),
      target: lerp3([-0.55, 0.52, 0.25], [-0.55, 0.58, 0.35], k),
      fov: 82 - 4 * k,
      roll: -0.9 * Math.sin(k * Math.PI),
    };
  }
  // Shot 6 (539..659): Zone B Desk Slab — overhead 45° looking -Z toward enclosed study & glowing tracks
  if (F < 660) {
    const k = seg(F, 539, 659);
    const x0 = ZONES.desk;
    return {
      pos: lerp3([x0 - 0.75, 2.22, 1.68], [x0 + 0.45, 1.96, 1.48], k),
      target: lerp3([x0 - 0.1, 0.96, -0.05], [x0 + 0.08, 0.96, -0.05], k),
      fov: 78,
      roll: 0.6,
    };
  }
  // Shot 7 (660..756): Zone B Macro — looking toward slab intersection under magnifying lens
  if (F < 757) {
    const k = seg(F, 660, 756);
    const x0 = ZONES.desk;
    return {
      pos: lerp3([x0 - 0.45, 1.56, 0.72], [x0 - 0.22, 1.42, 0.56], k),
      target: lerp3([x0 - 0.06, 0.97, 0.02], [x0 - 0.04, 0.97, 0.02], k),
      fov: 74,
      roll: -0.8 * k,
    };
  }
  // Shot 8 (757..841): Zone B 3/4 — wooden ruler lowers tangent onto deeper curve
  if (F < 842) {
    const k = seg(F, 757, 841);
    const x0 = ZONES.desk;
    return {
      pos: lerp3([x0 + 0.85, 2.02, 1.58], [x0 + 0.35, 1.82, 1.32], k),
      target: lerp3([x0, 0.97, -0.05], [x0 - 0.1, 0.97, -0.05], k),
      fov: 80,
      roll: 0.7,
    };
  }
  // Shot 9 (842..950): Zone B oblique low sweep along ruler edge toward geometric arc hit
  if (F < 951) {
    const k = seg(F, 842, 950);
    const x0 = ZONES.desk;
    return {
      pos: lerp3([x0 + 0.95, 1.42, 1.15], [x0 - 0.45, 1.46, 1.18], k),
      target: lerp3([x0 - 0.2, 0.97, 0.0], [x0 - 0.3, 0.97, 0.0], k),
      fov: 76 - 2 * k,
      roll: -0.7,
    };
  }
  // Shot 10 (951..1003): Top-down East miss ("Pointed east, nothing touches")
  if (F < 1004) {
    const k = seg(F, 951, 1003);
    const x0 = ZONES.desk;
    return {
      pos: lerp3([x0 + 0.42, 2.28, 0.78], [x0 + 0.52, 2.12, 0.68], k),
      target: lerp3([x0 + 0.35, 0.96, -0.02], [x0 + 0.42, 0.96, -0.02], k),
      fov: 74,
      roll: 0.6,
    };
  }
  // Shot 11 (1004..1065): Reverse oblique West snap looking from +Z ("Flip it west, every mark lines up!")
  if (F < 1066) {
    const k = seg(F, 1004, 1065);
    const x0 = ZONES.desk;
    return {
      pos: lerp3([x0 - 0.75, 1.72, 1.18], [x0 - 0.45, 1.56, 0.92], k),
      target: lerp3([x0 - 0.12, 0.97, -0.02], [x0 - 0.22, 0.97, -0.02], k),
      fov: 74,
      roll: -0.8,
    };
  }
  // Shot 12 (1066..1168): Zone C Manor Stables Courtyard — frames Chief, Detective, Thief & muddy bike cleanly!
  if (F < 1169) {
    const k = seg(F, 1066, 1168);
    const x0 = ZONES.stables;
    return {
      pos: lerp3([x0 - 0.15, 1.48, 3.85], [x0 + 0.22, 1.32, 3.15], k),
      target: lerp3([x0 + 0.15, 0.92, -0.55], [x0 + 0.35, 0.98, -0.65], k),
      fov: 86 - 4 * k,
      roll: 0.7 * Math.sin(k * Math.PI),
    };
  }
  // Shot 13 (1169..1284): Back to Zone A Bridge — seamlessly converges into Shot 0 f0 camera at f1284!
  const k = seg(F, 1169, FRAMES - 1);
  return {
    pos: lerp3([-3.6, 1.58, 4.25], [-2.7, 1.32, 3.65], k),
    target: lerp3([-0.2, 0.68, -0.05], [0.3, 0.72, -0.15], k),
    fov: 88 - 2 * k,
    roll: -1.2 * (1 - k),
  };
};

/** Place mode per frame so world.ts sets lights & HDR sky cleanly per cut. */
export const placeAtFrame = (F: number): "gorge" | "desk" | "stables" => {
  if (F >= 539 && F < 1066) return "desk";
  if (F >= 1066 && F < 1169) return "stables";
  return "gorge";
};
