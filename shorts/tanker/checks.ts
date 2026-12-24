// The Tank That Crushed Itself · CHECKS WITHOUT RENDERING across all 1817 frames.
import { checkCamera } from "../../checkers/camera_check";
import { checkContacts, capsuleAir, type P3 } from "../../checkers/contacts";
import { DIM, type Pose3, type V3 } from "../../kit/character/skeleton";
import { tankCam, FRAMES, HEIGHT, D_SCALE, CUTS, CATWALK_Y, m2D } from "./layout";
import { foremanPose, helperPose, watchmanPose } from "./acting";
import { FOREMAN, HELPER, WATCHMAN } from "./cast";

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
const CATWALK_GROUND = CATWALK_Y + ANKLE;

const cam = checkCamera({
  frames: FRAMES,
  height: HEIGHT,
  shot: tankCam,
  cuts: CUTS,
  limits: { maxCuts: 50, maxStillPct: 2.0, loop: true },
});

const con = checkContacts({
  frames: FRAMES,
  feet: [
    { name: "foreman catwalk right foot (S01)", from: 0, to: 109, foot: (F) => m(foremanPose(F).footR.p), ground: CATWALK_GROUND },
    { name: "foreman yard walk (S02)", from: 110, to: 187, minOnGround: 0.5, foot: (F) => m(foremanPose(F).footR.p), ground: ANKLE },
    { name: "foreman catwalk right foot (S04)", from: 326, to: 438, foot: (F) => m(foremanPose(F).footR.p), ground: CATWALK_GROUND },
    { name: "foreman left foot during kick (S05)", from: 439, to: 551, foot: (F) => m(foremanPose(F).footL.p), ground: ANKLE },
    { name: "foreman office walk (S06)", from: 552, to: 683, minOnGround: 0.5, foot: (F) => m(foremanPose(F).footR.p), ground: ANKLE },
    { name: "foreman gate right foot (S14)", from: 1616, to: 1710, foot: (F) => m(foremanPose(F).footR.p), ground: ANKLE },
    { name: "foreman catwalk loop foot (S15)", from: 1750, to: FRAMES, foot: (F) => m(foremanPose(F).footR.p), ground: CATWALK_GROUND },
    { name: "helper catwalk left foot (S01)", from: 0, to: 109, foot: (F) => m(helperPose(F).footL.p), ground: CATWALK_GROUND },
    { name: "watchman gate right foot (S09)", from: 924, to: 993, foot: (F) => m(watchmanPose(F).footR.p), ground: ANKLE },
  ],
  clear: [
    { name: "foreman <-> helper (S01)", from: 0, to: 109, air: (F) => air(body(foremanPose(F), FOREMAN.style.width), body(helperPose(F), HELPER.style.width)), minAir: 0.1 },
    { name: "foreman <-> helper (S05)", from: 439, to: 551, air: (F) => air(body(foremanPose(F), FOREMAN.style.width), body(helperPose(F), HELPER.style.width)), minAir: 0.1 },
    { name: "foreman <-> helper (S14)", from: 1616, to: 1710, air: (F) => air(body(foremanPose(F), FOREMAN.style.width), body(helperPose(F), HELPER.style.width)), minAir: 0.1 },
    { name: "foreman <-> watchman (S09)", from: 924, to: 993, air: (F) => air(body(foremanPose(F), FOREMAN.style.width), body(watchmanPose(F), WATCHMAN.style.width)), minAir: 0.1 },
    {
      name: "camera <-> cast clearance",
      air: (F) => {
        const c = tankCam(F).pos;
        const camCap: Cap = { x: c[0], z: c[2], y0: c[1] - 0.25, y1: c[1] + 0.25, r: 0.2 };
        return Math.min(
          air(body(foremanPose(F), FOREMAN.style.width), camCap),
          air(body(helperPose(F), HELPER.style.width), camCap),
          air(body(watchmanPose(F), WATCHMAN.style.width), camCap),
        );
      },
      minAir: 0.2,
    },
  ],
});

// Sanity check m2D import stays used
void m2D(1);

console.log(["CAMERA", ...cam.lines, "", "CONTACTS", ...con.lines, "", `RESULT: ${cam.pass && con.pass ? "PASS" : "FAIL"}`].join("\n"));
process.exit(cam.pass && con.pass ? 0 : 1);
