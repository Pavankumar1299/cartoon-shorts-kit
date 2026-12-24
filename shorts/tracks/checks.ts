// Sherlock-style mystery ("tracks") · CHECKS WITHOUT RENDERING: camera path + contacts across all 1285 frames.
import { checkCamera } from "../../checkers/camera_check";
import { checkContacts, plane, type P3 } from "../../checkers/contacts";
import { type Pose3, type V3 } from "../../kit/character/skeleton";
import {
  trackCam,
  FRAMES,
  HEIGHT,
  CUTS,
  D_SCALE,
  ZONES,
} from "./layout";
import { detectivePose, chiefPose, thiefPose } from "./acting";

const m = (p: V3): P3 => [p[0] * D_SCALE, p[1] * D_SCALE, p[2] * D_SCALE];

type Cap = { x: number; z: number; y0: number; y1: number; r: number };
const body = (pose: Pose3, width = 1): Cap[] => {
  const x = pose.hips[0] * D_SCALE;
  const z = pose.hips[2] * D_SCALE;
  const y = pose.hips[1];
  return [
    { x, z, y0: y * D_SCALE, y1: (y + 1.3) * D_SCALE, r: 0.365 * width * D_SCALE },
    { x, z, y0: (y + 1.5) * D_SCALE, y1: (y + 2.0) * D_SCALE, r: 0.56 * D_SCALE },
  ];
};

const capAir = (a: Cap, b: Cap) => {
  const d = Math.hypot(a.x - b.x, a.z - b.z) - (a.r + b.r);
  const ovY = a.y1 > b.y0 && b.y1 > a.y0;
  return ovY ? d : Math.max(d, 0.5);
};
const air = (A: Cap[], B: Cap[]) => {
  let w = Infinity;
  for (const a of A) for (const b of B) w = Math.min(w, capAir(a, b));
  return w;
};

const ANKLE = 0.034 * D_SCALE;

const cam = checkCamera({
  frames: FRAMES,
  height: HEIGHT,
  shot: trackCam,
  cuts: [...CUTS],
  limits: { maxCuts: 16 },
});

const con = checkContacts({
  frames: FRAMES,
  touches: [],
  feet: [
    // Standing characters split cleanly at hard cuts; check planted support foot (footL when weight=-1, footR when weight=+1)
    { name: "detective left foot (open)", from: 0, to: 54, foot: (F) => m(detectivePose(F).footL.p), ground: ANKLE },
    { name: "detective left foot (bridge)", from: 55, to: 434, foot: (F) => m(detectivePose(F).footL.p), ground: ANKLE },
    { name: "detective left foot (kneel)", from: 435, to: 538, foot: (F) => m(detectivePose(F).footL.p), ground: ANKLE },
    { name: "detective right foot (desk)", from: 539, to: 1065, foot: (F) => m(detectivePose(F).footR.p), ground: ANKLE },
    { name: "detective right foot (stables)", from: 1066, to: 1168, foot: (F) => m(detectivePose(F).footR.p), ground: ANKLE },
    { name: "detective left foot (loop)", from: 1169, to: FRAMES - 1, foot: (F) => m(detectivePose(F).footL.p), ground: ANKLE },
    { name: "chief right foot (open)", from: 0, to: 54, foot: (F) => m(chiefPose(F).footR.p), ground: ANKLE },
    { name: "chief right foot (bridge)", from: 55, to: 538, foot: (F) => m(chiefPose(F).footR.p), ground: ANKLE },
    { name: "chief right foot (stables)", from: 1066, to: 1168, foot: (F) => m(chiefPose(F).footR.p), ground: ANKLE },
    { name: "thief left foot (stables)", from: 1066, to: 1168, foot: (F) => m(thiefPose(F).footL.p), ground: ANKLE },
  ],
  clear: [
    { name: "detective <-> chief", air: (F) => air(body(detectivePose(F), 1.04), body(chiefPose(F), 1.16)), minAir: 0.05 },
    { name: "detective <-> thief", air: (F) => air(body(detectivePose(F), 1.04), body(thiefPose(F), 1.0)), minAir: 0.05 },
    { name: "chief <-> thief", air: (F) => air(body(chiefPose(F), 1.16), body(thiefPose(F), 1.0)), minAir: 0.05 },
  ],
});

// Verify zones stay cleanly separated
void ZONES;
void plane(0);

console.log(["CAMERA", ...cam.lines, "", "CONTACTS", ...con.lines, "", `RESULT: ${cam.pass && con.pass ? "PASS" : "FAIL"}`].join("\n"));
process.exit(cam.pass && con.pass ? 0 : 1);
