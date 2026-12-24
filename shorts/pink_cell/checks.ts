// Pink Prison Cell Experiment · CAMERA & CONTACT CHECKS (all 605 frames).
import { checkCamera } from "../../checkers/camera_check";
import { checkContacts, capsuleAir, type P3 } from "../../checkers/contacts";
import { DIM, type Pose3, type V3 } from "../../kit/character/skeleton";
import { pinkCam, FRAMES, HEIGHT, D_SCALE, CUTS, SWEEPS } from "./layout";
import { guard1Pose, guard2Pose, scientistPose, prisonerPose } from "./acting";
import { GUARD, SCIENTIST, PRISONER } from "./cast";

const m = (p: V3): P3 => [p[0] * D_SCALE, p[1] * D_SCALE, p[2] * D_SCALE];
type Cap = { x: number; z: number; y0: number; y1: number; r: number };
const body = (pose: Pose3, width = 1): Cap[] => {
  const x = pose.hips[0] * D_SCALE, z = pose.hips[2] * D_SCALE, y = pose.hips[1];
  const hr = DIM.headR + DIM.inkHead;
  return [
    { x, z, y0: y * D_SCALE, y1: (y + 1.3) * D_SCALE, r: 0.365 * width * D_SCALE },
    { x, z, y0: (y + 1.5) * D_SCALE, y1: (y + 2.2 - hr) * D_SCALE, r: hr * D_SCALE },
  ];
};
const air = (A: Cap | Cap[], B: Cap | Cap[]) => {
  let w = Infinity;
  for (const a of [A].flat()) for (const b of [B].flat()) w = Math.min(w, capsuleAir(a, b));
  return w;
};

const ANKLE = 0.034 * D_SCALE;

const cam = checkCamera({
  frames: FRAMES,
  height: HEIGHT,
  shot: pinkCam,
  cuts: CUTS,
  sweeps: SWEEPS,
  limits: { maxCuts: 15, maxStillPct: 2.0 },
});

const con = checkContacts({
  frames: FRAMES,
  feet: [
    { name: "guard1 cellblock right foot (S01)", from: 0, to: 111, foot: (F) => m(guard1Pose(F).footR.p), ground: ANKLE },
    { name: "guard1 coat1 cell foot (S03)", from: 246, to: 339, foot: (F) => m(guard1Pose(F).footR.p), ground: ANKLE },
    { name: "guard2 coat1 cell foot (S03)", from: 246, to: 339, foot: (F) => m(guard2Pose(F).footL.p), ground: ANKLE },
    { name: "scientist shop foot (S02)", from: 112, to: 245, foot: (F) => m(scientistPose(F).footR.p), ground: ANKLE },
    { name: "scientist coat1 foot (S03)", from: 246, to: 339, foot: (F) => m(scientistPose(F).footR.p), ground: ANKLE },
    { name: "scientist C-4 hallway foot (S05-6)", from: 432, to: FRAMES, foot: (F) => m(scientistPose(F).footR.p), ground: ANKLE },
    { name: "prisoner walk in (S05)", from: 496, to: 536, minOnGround: 0.5, foot: (F) => m(prisonerPose(F).footR.p), ground: ANKLE },
    { name: "prisoner walk out (S05)", from: 537, to: 582, minOnGround: 0.5, foot: (F) => m(prisonerPose(F).footR.p), ground: ANKLE },
  ],
  clear: [
    { name: "scientist <-> guards (S03)", from: 246, to: 339, air: (F) => Math.min(air(body(scientistPose(F), SCIENTIST.style.width), body(guard1Pose(F), GUARD.style.width)), air(body(scientistPose(F), SCIENTIST.style.width), body(guard2Pose(F), GUARD.style.width))), minAir: 0.1 },
    { name: "guard1 <-> guard2 (cafe)", from: 340, to: 431, air: (F) => air(body(guard1Pose(F), GUARD.style.width), body(guard2Pose(F), GUARD.style.width)), minAir: 0.1 },
    { name: "scientist <-> prisoner (C-4)", from: 496, to: 582, air: (F) => air(body(scientistPose(F), SCIENTIST.style.width), body(prisonerPose(F), PRISONER.style.width)), minAir: 0.1 },
    {
      name: "camera <-> cast clearance",
      air: (F) => {
        const c = pinkCam(F).pos;
        const camCap: Cap = { x: c[0], z: c[2], y0: c[1] - 0.25, y1: c[1] + 0.25, r: 0.2 };
        return Math.min(
          air(body(guard1Pose(F), GUARD.style.width), camCap),
          air(body(guard2Pose(F), GUARD.style.width), camCap),
          air(body(scientistPose(F), SCIENTIST.style.width), camCap),
          air(body(prisonerPose(F), PRISONER.style.width), camCap),
        );
      },
      minAir: 0.2,
    },
  ],
});

console.log(["CAMERA", ...cam.lines, "", "CONTACTS", ...con.lines, "", `RESULT: ${cam.pass && con.pass ? "PASS" : "FAIL"}`].join("\n"));
process.exit(cam.pass && con.pass ? 0 : 1);
