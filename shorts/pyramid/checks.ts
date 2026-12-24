// The Pyramid That Was Already Ancient · FULL CHECKS v2 (all 1852 frames).
import * as THREE from "three";
import { checkCamera } from "../../checkers/camera_check";
import { checkContacts, capsuleAir, type P3 } from "../../checkers/contacts";
import { DIM, type Pose3, type V3 } from "../../kit/character/skeleton";
import { setCam, FRAMES, HEIGHT, D_SCALE, CUTS, CAMEL_AT, STATUE_AT, TENT_AT } from "./layout";
import { queenPose, guestPose, scribePose, Q_WALK_1_END } from "./acting";
import { QUEEN_STYLE, GUEST_STYLE, SCRIBE_STYLE } from "./cast";

const m = (p: V3 | THREE.Vector3): P3 => (Array.isArray(p) ? [p[0] * D_SCALE, p[1] * D_SCALE, p[2] * D_SCALE] : [p.x * D_SCALE, p.y * D_SCALE, p.z * D_SCALE]);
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
const camelCap: Cap = { x: CAMEL_AT[0], z: CAMEL_AT[1], y0: 0, y1: 1.9, r: 0.8 };
const statueCap: Cap = { x: STATUE_AT[0], z: STATUE_AT[1], y0: 0, y1: 2.6, r: 1.4 };
const tentCap: Cap = { x: TENT_AT[0], z: TENT_AT[1], y0: 0, y1: 2.3, r: 1.4 };

const cam = checkCamera({ frames: FRAMES, height: HEIGHT, shot: setCam, cuts: CUTS, limits: { maxCuts: 18, loop: true } });
const con = checkContacts({
  frames: FRAMES,
  feet: [
    { name: "queen right foot, hook walk", to: Q_WALK_1_END, minOnGround: 0.5, foot: (F) => m(queenPose(F).pose.footR.p), ground: ANKLE },
    { name: "queen left foot, hook walk", to: Q_WALK_1_END, minOnGround: 0.5, foot: (F) => m(queenPose(F).pose.footL.p), ground: ANKLE },
    { name: "queen right foot, standing", from: Q_WALK_1_END + 1, to: 1829, foot: (F) => m(queenPose(F).pose.footR.p), ground: ANKLE },
    { name: "guest left foot, hook walk", to: Q_WALK_1_END, minOnGround: 0.5, foot: (F) => m(guestPose(F).pose.footL.p), ground: ANKLE },
    { name: "guest left foot, standing", from: Q_WALK_1_END + 1, to: 634, foot: (F) => m(guestPose(F).pose.footL.p), ground: ANKLE },
    { name: "guest left foot, walk away", from: 635, to: 700, minOnGround: 0.5, foot: (F) => m(guestPose(F).pose.footL.p), ground: ANKLE },
    { name: "guest left foot, late", from: 701, to: 1829, foot: (F) => m(guestPose(F).pose.footL.p), ground: ANKLE },
    { name: "scribe 1 right foot, sprint", from: 700, to: 751, minOnGround: 0.5, foot: (F) => m(scribePose(1, F).footR.p), ground: ANKLE },
  ],
  clear: [
    { name: "queen ↔ guest", air: (F) => air(body(queenPose(F).pose, QUEEN_STYLE.width), body(guestPose(F).pose, GUEST_STYLE.width)), minAir: 0.1 },
    { name: "queen ↔ scribes", air: (F) => Math.min(air(body(queenPose(F).pose, QUEEN_STYLE.width), body(scribePose(1, F), SCRIBE_STYLE.width)), air(body(queenPose(F).pose, QUEEN_STYLE.width), body(scribePose(2, F), SCRIBE_STYLE.width))) },
    { name: "cast ↔ camel", air: (F) => Math.min(air(body(queenPose(F).pose, QUEEN_STYLE.width), camelCap), air(body(guestPose(F).pose, GUEST_STYLE.width), camelCap)) },
    { name: "cast ↔ statue", air: (F) => air(body(guestPose(F).pose, GUEST_STYLE.width), statueCap) },
    { name: "cast ↔ tent", air: (F) => air(body(scribePose(2, F), SCRIBE_STYLE.width), tentCap) },
    {
      name: "camera ↔ cast (Place A)",
      air: (F) => {
        const c = setCam(F).pos;
        if (c[0] > 50) return Infinity;
        const camCap: Cap = { x: c[0], z: c[2], y0: c[1] - 0.3, y1: c[1] + 0.3, r: 0.25 };
        return Math.min(
          air(body(queenPose(F).pose, QUEEN_STYLE.width), camCap),
          air(body(guestPose(F).pose, GUEST_STYLE.width), camCap),
          air(body(scribePose(1, F), SCRIBE_STYLE.width), camCap),
          air(body(scribePose(2, F), SCRIBE_STYLE.width), camCap),
        );
      },
      minAir: 0.45,
    },
  ],
});

console.log(["CAMERA", ...cam.lines, "", "CONTACTS", ...con.lines, "", `RESULT: ${cam.pass && con.pass ? "PASS" : "FAIL"}`].join("\n"));
process.exit(cam.pass && con.pass ? 0 : 1);
