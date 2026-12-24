// The Tank That Crushed Itself · LAYOUT: all world coordinates, timings, place IDs, and pure camera path.
import { WORDS } from "./words";

export const FPS = 30;
export const FRAMES = 1817; // 60.56 s (exact voice_en.wav length)
export const WIDTH = 1080;
export const HEIGHT = 1920;

/** 1 D (character head width) = 0.50 m -> standing character ~3.3 D = 1.65 m */
export const D_SCALE = 0.5;
export const m2D = (m: number) => m / D_SCALE;

// ---------- Five distinct places spaced far apart on X so light & geometry never bleed ----------
export const YARD_X = 0;       // Place A (Bay 4 Yard Day) + Place B (Dome / Gauge Macro)
export const OFFICE_X = 100;   // Place C (Shift Office Interior)
export const CUTAWAY_X = 200;  // Place D (X-Ray Tank Cutaway Stage)
export const NIGHT_X = 300;    // Place E (Gatehouse & Night Storm Yard + Crumpled Tank)

// ---------- Shared Tank Car & Gantry dimensions (metres, relative to Yard/Night place X) ----------
export const TANK = {
  len: 12.6,
  r: 1.45,
  cy: 2.08,         // cylinder center height above rails/pad
  domeY: 3.53,      // cylinder top / dome collar base
  domeR: 0.62,
  domeTopY: 3.95,   // top surface of dome hatch
  wrenchPivotY: 4.02,
  signAt: [-0.46, 3.84, 0.56] as [number, number, number],
  gaugeAt: [0.58, 3.96, 0.44] as [number, number, number],
  ladderAt: [2.8, 0, 1.48] as [number, number, number],
};

/** Folding inspection catwalk alongside tank dome (z < 0, floor at y = 3.15 m) */
export const CATWALK_Y = 3.15;
export const FOREMAN_CATWALK: [number, number] = [0.42, -0.72];
export const HELPER_CATWALK: [number, number] = [-0.92, -0.82];

export const FOREMAN_KICK_AT: [number, number] = [2.42, 2.28];
export const HELPER_GROUND_AT: [number, number] = [0.95, 2.55];

/** Place C — Yard Office landmarks (local offset from OFFICE_X) */
export const OFFICE = {
  doorX: -1.85,
  doorZ: -1.95,
  deskAt: [0.45, 0, 0.15] as [number, number, number],
  deskTopY: 0.78,
  lampAt: [0.85, 0.78, -0.15] as [number, number, number],
  clockAt: [1.55, 2.15, -2.02] as [number, number, number],
  windowZ: -2.08,
};

/** Place E — Gatehouse landmarks (relative to NIGHT_X = 300) */
export const GATE = {
  boothAt: [8.8, 0, 4.4] as [number, number, number],
  watchmanAt: [7.6, 0, 4.1] as [number, number, number],
  foremanAt: [7.0, 0, 5.75] as [number, number, number],
  helperAt: [8.35, 0, 3.8] as [number, number, number],
  mugDropAt: [7.15, 0.04, 6.2] as [number, number, number],
  gatePostX: 6.2,
  gateZ: 5.3,
};

// ---------- Exact voice-aligned frame helpers ----------
export const wf = (idx: number) => Math.round((WORDS[idx]?.a ?? 0) * FPS);
export const wfEnd = (idx: number) => Math.round((WORDS[idx]?.b ?? 0) * FPS);

/** Exact frame timings derived from words.ts (guaranteed ±1 frame sync to audio) */
export const BEATS = {
  sealStart: wf(1),         // "sealed" f5
  steamCut: wf(3),          // "steaming" f20 (1st camera jump f32 "steel")
  wrenchTurn: wf(10),       // "turn" f79
  foremanClock: wf(21),     // "clock" f152
  xrayInside: wf(27),       // "inside" f194
  steamBoil: wf(32),        // "boiling" f254
  steamPush: wf(35),        // "pushing" f277
  rivetMacro: 285,          // "outward" f285
  helperPoint: wf(43),      // "pointed" f344
  signMacro: 377,           // "yellow" f377
  foremanLaugh: wf(58),     // "laughed" f481
  ladderKick: wf(60),       // "kicked" f498
  doorSlam: wf(70),         // "slammed" f560
  wrenchToss: wf(75),       // "tossed" f606
  wrenchDesk: wf(77),       // "wrench" f614
  lampFlip: wf(82),         // "flipped" f641
  lampDark: wf(85),         // "lamp" f659
  rainOutside: wf(86),      // "Outside" f684
  clockTick: wf(95),        // "ticked" f754
  watchmanDrop: wf(117),    // "drop" f959
  flashlightHit: wf(119),   // "flashlight" f972
  steelCool: wf(125),       // "cooled" f1028
  condenseCut: 1086,        // just before "steam" f1091
  dropsFall: wf(139),       // "drops" f1138
  balloonShrink: wf(146),   // "shrinks" f1187
  balloonPop: wf(149),      // "popped" f1208
  spoonMacro: 1238,         // just before "spoonful" f1241
  vacuumShow: wf(161),      // "vacuum" f1304
  airSqueeze: 1351,         // "squeezes" f1358
  pressHit: wf(173),        // "press" f1423
  needleSnap: wf(178),      // "snapped" f1474
  floodFlash: wf(183),      // "flashed" f1514
  tankCrumple: wf(189),     // "crumpled" f1563
  foremanFroze: wf(197),    // "froze" f1629
  mugShatter: wf(204),      // "shattering" f1676
  loopBackCut: 1750,        // cut back to daylight Bay 4 before "lazy" f1754
};

// ---------- Camera Path (pure function of frame F, 34 planned cuts, zero static frames, seamless loop) ----------
export type V3 = [number, number, number];
export type Shot = { pos: V3; target: V3; fov: number; roll: number };

const clamp01 = (t: number) => Math.max(0, Math.min(1, t));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const easeInOut = (t: number) => t * t * (3 - 2 * t);

type Seg = {
  f0: number;
  f1: number;
  pos0: V3;
  pos1: V3;
  tgt0: V3;
  tgt1: V3;
  fov0: number;
  fov1: number;
  roll0?: number;
  roll1?: number;
  shake?: (f: number, t: number) => [number, number, number];
};

const SEGS: Seg[] = [
  // S01a (f0..f31): Hook opening — hero chest-up on catwalk gripping dome wrench, smooth push-in (1st cut at f32 = 1.07 s!)
  { f0: 0, f1: 32, pos0: [0.35, 4.32, 1.38], pos1: [0.30, 4.28, 1.02], tgt0: [0.22, 4.18, -0.35], tgt1: [0.14, 4.14, -0.22], fov0: 87.7, fov1: 82.0 },
  // S01b (f32..f74): High gantry wide drop showing whole "STEAM WASH BAY 4" car & steam plume
  { f0: 32, f1: 75, pos0: [4.2, 6.4, 6.2], pos1: [3.2, 5.5, 5.1], tgt0: [0.0, 2.9, 0.0], tgt1: [0.0, 3.1, 0.0], fov0: 96, fov1: 88 },
  // S01c (f75..f109): Hatch lug wrench macro — crisp torque turn
  { f0: 75, f1: 110, pos0: [0.46, 4.46, 0.72], pos1: [0.30, 4.38, 0.56], tgt0: [0.02, 4.02, 0.0], tgt1: [0.0, 4.00, 0.0], fov0: 76, fov1: 74, roll0: 2, roll1: -2 },

  // S02a (f110..f149): Context — Foreman striding across wash pad away from tank toward office, Helper trailing
  { f0: 110, f1: 150, pos0: [3.2, 1.45, 4.9], pos1: [4.7, 1.38, 4.3], tgt0: [1.6, 1.15, 2.3], tgt1: [3.6, 1.25, 2.2], fov0: 87.7, fov1: 84 },
  // S02b (f150..f187): Quick push toward his watch / background Shift Office clock window
  { f0: 150, f1: 188, pos0: [4.2, 1.55, 4.05], pos1: [5.55, 1.62, 3.25], tgt0: [4.5, 1.42, 2.0], tgt1: [6.8, 1.85, -3.5], fov0: 80, fov1: 74 },

  // S03a (f188..f253): Place D X-Ray Cutaway — dolly into bisected silver tank wall ("inside that giant silver tank")
  { f0: 188, f1: 254, pos0: [CUTAWAY_X + 0.0, 2.45, 7.6], pos1: [CUTAWAY_X + 0.0, 2.22, 4.8], tgt0: [CUTAWAY_X, 2.1, 0.0], tgt1: [CUTAWAY_X, 2.1, 0.0], fov0: 86, fov1: 92 },
  // S03b (f254..f284): Inside tank boiling steam & red outward pressure arrows
  { f0: 254, f1: 285, pos0: [CUTAWAY_X - 2.6, 1.52, 3.25], pos1: [CUTAWAY_X - 0.8, 1.85, 3.15], tgt0: [CUTAWAY_X + 0.4, 2.25, 0.0], tgt1: [CUTAWAY_X + 0.2, 2.18, 0.0], fov0: 96, fov1: 90, roll0: -3, roll1: 3 },
  // S03c (f285..f325): Tight macro on straining glowing rivets ("pushing outward at full blast")
  { f0: 285, f1: 326, pos0: [CUTAWAY_X + 2.6, 2.68, 2.35], pos1: [CUTAWAY_X + 2.95, 2.74, 1.95], tgt0: [CUTAWAY_X + 3.2, 2.75, 1.25], tgt1: [CUTAWAY_X + 3.2, 2.78, 1.30], fov0: 74, fov1: 74 },

  // S04a (f326..f376): Place A catwalk — nervous helper pointing straight at dome warning plate
  { f0: 326, f1: 377, pos0: [-1.58, 4.24, 1.82], pos1: [-1.32, 4.18, 1.56], tgt0: [-0.85, 4.10, -0.58], tgt1: [-0.72, 4.02, -0.32], fov0: 86, fov1: 80 },
  // S04b (f377..f438): Snap macro on bright yellow "DO NOT SEAL HOT" sign
  { f0: 377, f1: 439, pos0: [-0.36, 3.92, 1.48], pos1: [-0.46, 3.88, 1.32], tgt0: [-0.46, 3.84, 0.56], tgt1: [-0.46, 3.84, 0.56], fov0: 78, fov1: 75, roll0: 2, roll1: 0 },

  // S05a (f439..f493): Ground level boast — foreman laughing ("Solid steel")
  { f0: 439, f1: 494, pos0: [2.32, 1.25, 3.72], pos1: [2.42, 1.38, 3.22], tgt0: [2.42, 1.32, 2.28], tgt1: [2.42, 1.38, 2.28], fov0: 84, fov1: 79 },
  // S05b (f494..f551): Worm's-eye boot kick into towering silver tank ladder (hero 4x taller than foreman!)
  { f0: 494, f1: 552, pos0: [3.28, 0.42, 3.38], pos1: [2.98, 0.55, 2.98], tgt0: [2.65, 1.85, 1.55], tgt1: [2.55, 2.25, 1.35], fov0: 106, fov1: 102, roll0: -5, roll1: -2,
    shake: (f) => (f >= 498 && f <= 514 ? [0.04 * Math.sin(f * 3.1), 0.05 * Math.cos(f * 4.2), 0] : [0, 0, 0]) },

  // S06a (f552..f600): Place C Office — view from inside desk side looking toward wired-glass door as foreman slams it
  { f0: 552, f1: 601, pos0: [OFFICE_X + 0.65, 1.35, 1.45], pos1: [OFFICE_X + 0.15, 1.30, 0.95], tgt0: [OFFICE_X - 1.45, 1.35, -1.65], tgt1: [OFFICE_X - 0.65, 1.30, -1.15], fov0: 88, fov1: 84,
    shake: (f) => (f >= 560 && f <= 572 ? [0.03 * Math.sin(f * 3.8), 0.03 * Math.cos(f * 4.5), 0] : [0, 0, 0]) },
  // S06b (f601..f637): Tabletop close-up — wrench lands across OAK desk papers ("tossed his wrench on the desk")
  { f0: 601, f1: 638, pos0: [OFFICE_X + 0.28, 1.48, 1.25], pos1: [OFFICE_X + 0.45, 1.24, 0.88], tgt0: [OFFICE_X + 0.45, 0.80, 0.15], tgt1: [OFFICE_X + 0.50, 0.80, 0.12], fov0: 78, fov1: 74 },
  // S06c (f638..f683): Brass gooseneck lamp toggle switch macro ("and flipped off the lamp")
  { f0: 638, f1: 684, pos0: [OFFICE_X + 1.42, 1.12, 0.62], pos1: [OFFICE_X + 1.26, 1.06, 0.45], tgt0: [OFFICE_X + 0.80, 0.90, -0.15], tgt1: [OFFICE_X + 0.82, 0.92, -0.15], fov0: 76, fov1: 74 },

  // S07a (f684..f738): Shot THROUGH rain-streaked office window looking outside at cold storm rain hitting silver tank
  { f0: 684, f1: 739, pos0: [OFFICE_X - 0.25, 1.56, -0.68], pos1: [OFFICE_X + 0.15, 1.54, -1.15], tgt0: [OFFICE_X, 1.68, -6.5], tgt1: [OFFICE_X + 0.1, 1.72, -7.2], fov0: 92, fov1: 88 },
  // S07b (f739..f792): Illuminated dark office wall clock macro ticking past 12:00
  { f0: 739, f1: 793, pos0: [OFFICE_X + 2.25, 2.02, -0.95], pos1: [OFFICE_X + 2.05, 2.10, -1.28], tgt0: [OFFICE_X + 1.55, 2.15, -2.02], tgt1: [OFFICE_X + 1.55, 2.15, -2.02], fov0: 78, fov1: 74 },

  // S08a (f793..f829): Place E Night Yard — tight wet seam glide ("nothing cracked")
  { f0: 793, f1: 830, pos0: [NIGHT_X - 2.2, 2.45, 2.55], pos1: [NIGHT_X + 1.1, 2.42, 2.48], tgt0: [NIGHT_X - 1.2, 2.35, 1.35], tgt1: [NIGHT_X + 1.6, 2.35, 1.35], fov0: 78, fov1: 78 },
  // S08b (f830..f859): Underside bogie drain valve glide ("nothing leaked")
  { f0: 830, f1: 860, pos0: [NIGHT_X - 3.9, 0.55, 2.05], pos1: [NIGHT_X - 2.4, 0.52, 1.85], tgt0: [NIGHT_X - 3.3, 0.65, 0.3], tgt1: [NIGHT_X - 2.2, 0.65, 0.3], fov0: 82, fov1: 80 },
  // S08c (f860..f923): Wide desolate high crane pullback ("empty rail yard sat dead silent")
  { f0: 860, f1: 924, pos0: [NIGHT_X + 3.8, 3.8, 7.6], pos1: [NIGHT_X + 7.2, 6.2, 11.4], tgt0: [NIGHT_X, 2.0, 0.0], tgt1: [NIGHT_X + 0.5, 2.2, 0.0], fov0: 96, fov1: 106 },

  // S09a (f924..f958): Watchman at gatehouse looking up at Bay 4 ("So why did the night watchman...")
  { f0: 924, f1: 959, pos0: [NIGHT_X + 7.35, 1.48, 5.85], pos1: [NIGHT_X + 7.48, 1.52, 5.40], tgt0: [NIGHT_X + 7.60, 1.42, 4.10], tgt1: [NIGHT_X + 7.60, 1.46, 4.10], fov0: 84, fov1: 78 },
  // S09b (f959..f993): Low gravel cut following dropped flashlight landing & rolling beam ("drop his flashlight?")
  { f0: 959, f1: 994, pos0: [NIGHT_X + 6.95, 0.58, 5.45], pos1: [NIGHT_X + 7.45, 0.28, 5.15], tgt0: [NIGHT_X + 7.48, 0.16, 4.35], tgt1: [NIGHT_X + 7.15, 0.08, 4.42], fov0: 94, fov1: 88,
    shake: (f) => (f >= 972 && f <= 980 ? [0.02 * Math.sin(f * 4), 0.03 * Math.cos(f * 4), 0] : [0, 0, 0]) },

  // S10a (f994..f1085): Place D Tank thermal shift — warm glowing steel cools down to icy slate blue in pouring rain
  { f0: 994, f1: 1086, pos0: [CUTAWAY_X - 2.4, 3.05, 5.2], pos1: [CUTAWAY_X + 2.4, 3.05, 4.6], tgt0: [CUTAWAY_X - 0.5, 2.15, 0.0], tgt1: [CUTAWAY_X + 0.5, 2.15, 0.0], fov0: 86, fov1: 86 },
  // S10b (f1086..f1165): Cross-section interior — trapped steam condensing into falling cyan water drops
  { f0: 1086, f1: 1166, pos0: [CUTAWAY_X - 1.2, 1.85, 3.65], pos1: [CUTAWAY_X - 0.8, 1.72, 3.25], tgt0: [CUTAWAY_X, 2.05, 0.0], tgt1: [CUTAWAY_X, 1.75, 0.0], fov0: 84, fov1: 80 },

  // S11a (f1166..f1237): Shrinking volume cloud / popping balloon in dark chamber ("shrinks like a popped balloon")
  { f0: 1166, f1: 1238, pos0: [CUTAWAY_X + 2.1, 2.45, 5.2], pos1: [CUTAWAY_X + 1.2, 2.28, 4.2], tgt0: [CUTAWAY_X, 2.08, 0.0], tgt1: [CUTAWAY_X, 2.05, 0.0], fov0: 90, fov1: 84 },
  // S11b (f1238..f1275): Tight macro on gleaming silver spoon with single blue drop ("into a single spoonful of liquid")
  { f0: 1238, f1: 1276, pos0: [CUTAWAY_X + 0.12, 2.24, 1.15], pos1: [CUTAWAY_X + 0.04, 2.18, 0.82], tgt0: [CUTAWAY_X, 2.02, 0.0], tgt1: [CUTAWAY_X, 2.02, 0.0], fov0: 76, fov1: 74 },

  // S12a (f1276..f1350): Vacuum void & incoming outside air arrows ("empty vacuum inside")
  { f0: 1276, f1: 1351, pos0: [CUTAWAY_X, 2.25, 6.2], pos1: [CUTAWAY_X, 2.15, 5.2], tgt0: [CUTAWAY_X, 2.08, 0.0], tgt1: [CUTAWAY_X, 2.08, 0.0], fov0: 94, fov1: 92 },
  // S12b (f1351..f1444): Dramatic top-down cross-section showing outside press arrows squeezing tank walls flat
  { f0: 1351, f1: 1445, pos0: [CUTAWAY_X, 8.6, 2.4], pos1: [CUTAWAY_X, 7.2, 1.9], tgt0: [CUTAWAY_X, 2.08, 0.0], tgt1: [CUTAWAY_X, 2.08, 0.0], fov0: 100, fov1: 94 },

  // S13a (f1445..f1499): Place B/E gauge macro — pressure needle snaps into crimson red ("snapped into the red")
  { f0: 1445, f1: 1500, pos0: [NIGHT_X + 0.58, 4.02, 1.15], pos1: [NIGHT_X + 0.58, 4.00, 0.92], tgt0: [NIGHT_X + 0.58, 3.96, 0.44], tgt1: [NIGHT_X + 0.58, 3.96, 0.44], fov0: 76, fov1: 74,
    shake: (f) => (f >= 1474 && f <= 1484 ? [0.02 * Math.sin(f * 5), 0.02 * Math.cos(f * 5), 0] : [0, 0, 0]) },
  // S13b (f1500..f1537): Low floodlight gantry strobe ("floodlights flashed")
  { f0: 1500, f1: 1538, pos0: [NIGHT_X - 4.2, 1.1, 5.4], pos1: [NIGHT_X - 3.6, 1.4, 4.8], tgt0: [NIGHT_X - 6.0, 6.8, -5.0], tgt1: [NIGHT_X - 5.5, 6.4, -4.5], fov0: 105, fov1: 102, roll0: -4, roll1: -1 },
  // S13c (f1538..f1615): Hero wide implosion — tank car crushes flat like a soda can, watchman dives, gravel jumps
  { f0: 1538, f1: 1616, pos0: [NIGHT_X + 4.4, 2.6, 8.8], pos1: [NIGHT_X + 3.4, 2.1, 7.2], tgt0: [NIGHT_X + 0.2, 2.05, 0.0], tgt1: [NIGHT_X + 0.4, 1.85, 0.0], fov0: 104, fov1: 98,
    shake: (f) => (f >= 1563 && f <= 1592 ? [0.16 * Math.sin(f * 2.9) * Math.exp(-(f - 1563) * 0.08), 0.20 * Math.cos(f * 3.7) * Math.exp(-(f - 1563) * 0.08), 0] : [0, 0, 0]) },

  // S14a (f1616..f1666): Foreman frozen at Bay 4 chain-link gate, helper peeking from gatehouse
  { f0: 1616, f1: 1667, pos0: [NIGHT_X + 7.25, 1.38, 7.65], pos1: [NIGHT_X + 7.10, 1.38, 7.10], tgt0: [NIGHT_X + 7.15, 1.32, 5.75], tgt1: [NIGHT_X + 7.05, 1.32, 5.75], fov0: 84, fov1: 79 },
  // S14b (f1667..f1710): Ground gravel macro — ceramic coffee mug shatters into pieces ("shattering on the wet gravel")
  { f0: 1667, f1: 1711, pos0: [NIGHT_X + 7.45, 0.48, 7.10], pos1: [NIGHT_X + 7.28, 0.34, 6.76], tgt0: [NIGHT_X + 7.15, 0.08, 6.20], tgt1: [NIGHT_X + 7.15, 0.05, 6.20], fov0: 78, fov1: 74,
    shake: (f) => (f >= 1676 && f <= 1684 ? [0.025 * Math.sin(f * 4.2), 0.025 * Math.cos(f * 4.8), 0] : [0, 0, 0]) },

  // S15a (f1711..f1749): Wide night wreckage pull ("And all it took...")
  { f0: 1711, f1: 1750, pos0: [NIGHT_X - 2.8, 2.35, 6.4], pos1: [NIGHT_X - 3.6, 2.65, 7.2], tgt0: [NIGHT_X, 1.75, 0.0], tgt1: [NIGHT_X, 1.75, 0.0], fov0: 96, fov1: 100 },
  // S15b (f1750..FRAMES): Seamless loop cut to Daylight Dome & Wrench arriving EXACTLY at f0 state on f1817!
  { f0: 1750, f1: FRAMES + 1, pos0: [0.46, 4.44, 1.78], pos1: [0.35, 4.32, 1.38], tgt0: [0.34, 4.22, -0.42], tgt1: [0.22, 4.18, -0.35], fov0: 91.0, fov1: 87.7 },
];

export const CUTS: number[] = SEGS.slice(1).map((s) => s.f0);

export const tankCam = (F: number): Shot => {
  const f = Math.max(0, Math.min(FRAMES, F));
  if (f === FRAMES) {
    // Exact loop identity with frame 0
    return { pos: [...SEGS[0].pos0], target: [...SEGS[0].tgt0], fov: SEGS[0].fov0, roll: SEGS[0].roll0 ?? 0 };
  }
  const seg = SEGS.find((s) => f >= s.f0 && f < s.f1) ?? SEGS[SEGS.length - 1];
  const rawT = clamp01((f - seg.f0) / Math.max(1, seg.f1 - seg.f0));
  // Smooth continuous drift on the last segment so it arrives smoothly at pos1 (= SEGS[0].pos0) on F = FRAMES
  const t = seg.f0 === 1750 ? clamp01((f - seg.f0) / (FRAMES - seg.f0)) : easeInOut(rawT) * 0.65 + rawT * 0.35;
  const pos = lerp3(seg.pos0, seg.pos1, t);
  const target = lerp3(seg.tgt0, seg.tgt1, t);
  if (seg.shake) {
    const [sx, sy, sz] = seg.shake(f, t);
    pos[0] += sx; pos[1] += sy; pos[2] += sz;
    target[0] += sx * 0.6; target[1] += sy * 0.6; target[2] += sz * 0.6;
  }
  return {
    pos,
    target,
    fov: lerp(seg.fov0, seg.fov1, t),
    roll: lerp(seg.roll0 ?? 0, seg.roll1 ?? 0, t),
  };
};

/** Helper returning which Place is active for lighting / shadows / sky dome */
export type ActivePlace = "yard" | "office" | "cutaway" | "night";
export const placeAt = (F: number): ActivePlace => {
  if (F >= 1750 || F < 188 || (F >= 326 && F < 552)) return "yard";
  if (F >= 552 && F < 793) return "office";
  if ((F >= 188 && F < 326) || (F >= 994 && F < 1445)) return "cutaway";
  return "night";
};
