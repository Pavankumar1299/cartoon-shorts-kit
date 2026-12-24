// Place A (Bay 4 Day Yard), Place B (Dome & Gauge Macro), and Place E (Gatehouse, Night Storm & Crumpled Tank).
import * as THREE from "three";
import { worldMat } from "../../../kit/light";
import { inkOutline } from "../../../kit/ink";
import { TANK, CATWALK_Y, GATE, BEATS } from "../layout";
import { makeSignBoard, gravelTex, concreteTex, tankSteelTex, corrugatedTex, gaugeDialTex } from "./signs";

export interface YardHandle {
  group: THREE.Group;
  update: (F: number, isActive: boolean, flash?: number) => void;
}

const msh = (geo: THREE.BufferGeometry, mat: THREE.Material, p: [number, number, number] = [0, 0, 0], r: [number, number, number] = [0, 0, 0]) => {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(...p);
  m.rotation.set(...r);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
};

/** Builds a detailed crumpled/imploded tank cylinder geometry (accordion creases like a crushed soda can) */
function makeCrumpledTankGeo(len: number, radius: number): THREE.BufferGeometry {
  const segX = 42, segR = 32;
  const geo = new THREE.CylinderGeometry(radius, radius, len, segR, segX, false);
  geo.rotateZ(Math.PI / 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const nx = x / (len * 0.5); // -1 .. +1
    const midMask = Math.max(0, 1 - Math.pow(Math.abs(nx), 2.4)); // ends stay anchored on bolsters, middle implodes!
    const theta = Math.atan2(y, z);
    const buckle = 0.34 + 0.24 * Math.sin(x * 2.1 + theta * 2.0) + 0.14 * Math.cos(x * 4.7 - theta * 3.0);
    // Pinch vertically and fold sharply inward around middle waist
    const sy = y * (1 - midMask * (0.72 - 0.15 * Math.cos(x * 3.2)));
    const sz = z * (1 - midMask * buckle * 0.65);
    const sagY = -midMask * 0.32;
    pos.setXYZ(i, x, sy + sagY, sz);
  }
  geo.computeVertexNormals();
  return geo;
}

/** Shared articulated seagull/bird silhouette perched on gantry that scatters cleanly on beats */
function makeBird(mat: THREE.Material) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.16, 4, 8), mat);
  body.rotation.z = Math.PI / 2;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), mat);
  head.position.set(0.14, 0.05, 0);
  const wingL = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.015, 0.24), mat);
  wingL.position.set(0, 0.03, 0.12);
  const wingR = wingL.clone();
  wingR.position.z = -0.12;
  g.add(body, head, wingL, wingR);
  g.userData = { wingL, wingR };
  return g;
}

export function buildYard(originX: number, mode: "day" | "night"): YardHandle {
  const root = new THREE.Group();
  root.position.set(originX, 0, 0);
  const isNight = mode === "night";

  // Materials (desaturated industrial C50 ~ 11..17 so characters & signs pop)
  const padMat = worldMat("#ffffff", { shine: isNight ? 0.45 : 0.08, map: concreteTex(isNight) });
  const gravelMat = worldMat("#ffffff", { shine: isNight ? 0.25 : 0.02, map: gravelTex(isNight) });
  const ironDark = worldMat(isNight ? "#2a303c" : "#444a52", { shine: 0.25 });
  const steelFrame = worldMat(isNight ? "#3a4454" : "#5e6672", { shine: 0.3 });
  const woodSleeper = worldMat(isNight ? "#2e2824" : "#52463c", { shine: 0.05 });
  const railSteel = worldMat(isNight ? "#586478" : "#78808a", { shine: 0.72 });
  const yellowSafety = worldMat("#e4b428", { shine: 0.25 });
  const corrWall = worldMat("#ffffff", { shine: 0.2, map: corrugatedTex() });
  const tankMat = worldMat("#ffffff", { shine: 0.48, map: tankSteelTex(isNight) });
  const brickNight = worldMat(isNight ? "#484d56" : "#807a74", { shine: 0.05 });

  // 1) Ground apron + distant horizon + crushed ballast strip
  const ground = msh(new THREE.PlaneGeometry(90, 90).rotateX(-Math.PI / 2), padMat, [0, -0.01, 0]);
  ground.castShadow = false;
  root.add(ground);

  const ballast = msh(new THREE.BoxGeometry(56, 0.08, 3.4), gravelMat, [0, 0.02, 0]);
  ballast.castShadow = false;
  root.add(ballast);

  // Rails & creosote sleepers
  for (let x = -22; x <= 22; x += 0.72) {
    root.add(msh(new THREE.BoxGeometry(0.24, 0.09, 2.35), woodSleeper, [x, 0.055, 0]));
  }
  for (const rz of [-0.718, 0.718]) {
    root.add(msh(new THREE.BoxGeometry(56, 0.11, 0.085), railSteel, [0, 0.13, rz]));
  }

  // Yellow safety boundary stripes on concrete apron
  root.add(msh(new THREE.BoxGeometry(18, 0.015, 0.16), yellowSafety, [0, 0.008, 2.45]));
  root.add(msh(new THREE.BoxGeometry(18, 0.015, 0.16), yellowSafety, [0, 0.008, -2.45]));

  // 2) Pump house & Shift Office exterior silhouettes in mid-ground
  const pumpHouse = new THREE.Group();
  pumpHouse.position.set(-9.8, 0, -6.8);
  pumpHouse.add(
    msh(new THREE.BoxGeometry(5.6, 3.8, 4.4), corrWall, [0, 1.9, 0]),
    msh(new THREE.BoxGeometry(6.0, 0.25, 4.8), ironDark, [0, 3.9, 0], [0, 0, 0.06]),
    msh(new THREE.CylinderGeometry(0.14, 0.14, 2.4, 12), steelFrame, [2.9, 1.2, 1.2]),
    msh(new THREE.CylinderGeometry(0.09, 0.09, 5.2, 10).rotateZ(Math.PI / 2), steelFrame, [0, 2.2, 2.25]),
  );
  root.add(pumpHouse);

  const officeExt = new THREE.Group();
  officeExt.position.set(10.2, 0, -6.5);
  const winGlow = new THREE.MeshBasicMaterial({ color: isNight ? "#2a3c58" : "#ffe0a4", toneMapped: false });
  officeExt.add(
    msh(new THREE.BoxGeometry(5.2, 3.4, 4.2), brickNight, [0, 1.7, 0]),
    msh(new THREE.BoxGeometry(5.5, 0.22, 4.6), ironDark, [0, 3.45, 0]),
    msh(new THREE.PlaneGeometry(1.8, 1.2), winGlow, [0, 1.8, 2.12]),
    makeSignBoard(1.9, 0.45, "#232a34", "#f0ece2", "#505a68", ["SHIFT OFFICE"], "sign_shift_ext"),
  );
  officeExt.children[3].position.set(0, 2.75, 2.14);
  root.add(officeExt);

  // Distant industrial skyline + steel water tower silhouettes
  const skyBuildMat = worldMat(isNight ? "#1c2638" : "#7e8a98", { shine: 0.05 });
  const horizonBoxes: [number, number, number, number][] = [
    [-22, -32, 9, 8], [-12, -36, 7, 13], [4, -34, 12, 9], [20, -30, 8, 11],
  ];
  for (const [bx, bz, bw, bh] of horizonBoxes) {
    root.add(msh(new THREE.BoxGeometry(bw, bh, 5), skyBuildMat, [bx, bh / 2, bz]));
  }
  // Distant riveted water tower silhouette
  const wt = new THREE.Group();
  wt.position.set(-16, 0, -26);
  wt.add(
    msh(new THREE.CylinderGeometry(2.1, 2.1, 3.6, 16), skyBuildMat, [0, 11.5, 0]),
    msh(new THREE.ConeGeometry(2.3, 1.4, 16), skyBuildMat, [0, 14.0, 0]),
  );
  for (const lx of [-1.2, 1.2]) for (const lz of [-1.2, 1.2]) {
    wt.add(msh(new THREE.CylinderGeometry(0.14, 0.2, 10, 8), skyBuildMat, [lx, 5, lz]));
  }
  root.add(wt);

  // 3) Steel Gantry + Upper Catwalk at CATWALK_Y = 3.15 m (z = -0.55 .. -1.85 m so characters reach dome)
  const gantry = new THREE.Group();
  for (const gx of [-4.4, 4.4]) {
    gantry.add(msh(new THREE.BoxGeometry(0.28, 6.2, 0.28), steelFrame, [gx, 3.1, -2.35]));
    gantry.add(msh(new THREE.BoxGeometry(0.26, 6.2, 0.26), steelFrame, [gx, 3.1, 2.35]));
    // Cross-beam bridging track cleanly at y = 5.95 m
    gantry.add(msh(new THREE.BoxGeometry(0.32, 0.36, 5.1), steelFrame, [gx, 5.95, 0]));
  }
  // Overhead beam carrying "STEAM WASH BAY 4" banner
  gantry.add(msh(new THREE.BoxGeometry(9.2, 0.42, 0.34), steelFrame, [0, 5.95, -2.35]));
  const bayBanner = makeSignBoard(4.6, 0.95, "#232a36", "#f4c830", "#f4c830", ["STEAM WASH BAY 4"], "sign_bay4_gantry");
  bayBanner.position.set(0, 5.45, -2.14);
  gantry.add(bayBanner);

  // Grated catwalk deck (y = 3.15 m, behind tank dome) + safety handrail + stairs
  gantry.add(msh(new THREE.BoxGeometry(7.2, 0.14, 1.38), steelFrame, [0, CATWALK_Y - 0.07, -1.24]));
  // Side safety rail behind workers (z = -1.90)
  for (let rx = -3.4; rx <= 3.4; rx += 1.13) {
    gantry.add(msh(new THREE.CylinderGeometry(0.035, 0.035, 1.05, 8), yellowSafety, [rx, CATWALK_Y + 0.52, -1.88]));
  }
  gantry.add(msh(new THREE.BoxGeometry(7.0, 0.06, 0.06), yellowSafety, [0, CATWALK_Y + 1.02, -1.88]));
  gantry.add(msh(new THREE.BoxGeometry(7.0, 0.05, 0.05), yellowSafety, [0, CATWALK_Y + 0.52, -1.88]));
  // Stairs leading down on left/right rear
  for (let s = 0; s < 10; s++) {
    const sy = 0.28 + s * 0.29, sx = 3.9 + (9 - s) * 0.28;
    gantry.add(msh(new THREE.BoxGeometry(0.32, 0.07, 0.85), steelFrame, [sx, sy, -1.65]));
  }
  // Wind pennant + steam vent pipe beside gantry
  const pennantPivot = new THREE.Group();
  pennantPivot.position.set(-4.4, 6.25, -2.35);
  pennantPivot.add(
    msh(new THREE.CylinderGeometry(0.03, 0.03, 0.9, 8), ironDark, [0, 0.45, 0]),
    msh(new THREE.ConeGeometry(0.14, 0.72, 10).rotateZ(-Math.PI / 2), yellowSafety, [0.36, 0.82, 0]),
  );
  gantry.add(pennantPivot);
  inkOutline(gantry, { width: 0.015, min: 3, max: 6 });
  root.add(gantry);

  // Two perched seagulls on overhead gantry beam (scatter when action hits!)
  const birdMat = worldMat("#eef2f6", { shine: 0.1 });
  const birds = [makeBird(birdMat), makeBird(birdMat)];
  birds[0].position.set(-1.9, 6.22, -2.35);
  birds[1].position.set(1.6, 6.22, -2.35);
  birds[1].rotation.y = Math.PI;
  root.add(...birds);

  // 4) Tank Car Undercarriage (twin bogie trucks & steel cradle — shared intact & crumpled!)
  const tankCar = new THREE.Group();
  for (const tx of [-4.2, 4.2]) {
    const truck = new THREE.Group();
    truck.position.set(tx, 0, 0);
    truck.add(msh(new THREE.BoxGeometry(2.3, 0.28, 1.8), ironDark, [0, 0.56, 0]));
    for (const wx of [-0.72, 0.72]) {
      for (const wz of [-0.72, 0.72]) {
        truck.add(msh(new THREE.CylinderGeometry(0.42, 0.42, 0.14, 18).rotateX(Math.PI / 2), railSteel, [wx, 0.48, wz]));
      }
      truck.add(msh(new THREE.CylinderGeometry(0.08, 0.08, 1.56, 10).rotateX(Math.PI / 2), ironDark, [wx, 0.48, 0]));
    }
    tankCar.add(truck);
  }
  tankCar.add(msh(new THREE.BoxGeometry(TANK.len + 0.4, 0.22, 1.5), ironDark, [0, 0.78, 0]));
  // Bottom drain valve & cradle bolsters (featured in S08 underside glide)
  tankCar.add(
    msh(new THREE.CylinderGeometry(0.16, 0.12, 0.35, 12), steelFrame, [-2.7, 0.58, 0]),
    msh(new THREE.TorusGeometry(0.14, 0.025, 8, 16), worldMat("#c8382c", { shine: 0.3 }), [-2.7, 0.48, 0.18]),
  );

  // Intact Tank Hull Assembly
  const intactTank = new THREE.Group();
  const hullCyl = msh(new THREE.CylinderGeometry(TANK.r, TANK.r, TANK.len - 1.4, 36).rotateZ(Math.PI / 2), tankMat, [0, TANK.cy, 0]);
  intactTank.add(hullCyl);
  for (const sx of [-1, 1]) {
    const cap = msh(new THREE.SphereGeometry(TANK.r, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.5), tankMat, [sx * (TANK.len - 1.4) / 2, TANK.cy, 0], [0, 0, -sx * Math.PI / 2]);
    cap.scale.set(1, 0.58, 1);
    intactTank.add(cap);
  }
  // Welded structural rings along cylinder
  for (let rx = -4.8; rx <= 4.8; rx += 2.4) {
    intactTank.add(msh(new THREE.TorusGeometry(TANK.r + 0.02, 0.028, 8, 36).rotateY(Math.PI / 2), steelFrame, [rx, TANK.cy, 0]));
  }

  // Place B — Top Expansion Dome, Bolts, Yellow Warning Plate, Pressure Gauge, Cast Steel Wrench
  const dome = new THREE.Group();
  dome.position.set(0, TANK.domeY, 0);
  dome.add(
    msh(new THREE.CylinderGeometry(TANK.domeR, TANK.domeR + 0.08, 0.42, 24), steelFrame, [0, 0.18, 0]),
    msh(new THREE.CylinderGeometry(TANK.domeR * 0.86, TANK.domeR * 0.86, 0.1, 24), ironDark, [0, 0.41, 0]),
  );
  // 12 recessed hex flange bolts around dome collar
  for (let b = 0; b < 12; b++) {
    const ang = (b / 12) * Math.PI * 2;
    dome.add(msh(new THREE.CylinderGeometry(0.035, 0.035, 0.06, 6), railSteel, [Math.cos(ang) * 0.48, 0.46, Math.sin(ang) * 0.48]));
  }
  // Central hatch wheel / tightening lug
  dome.add(msh(new THREE.CylinderGeometry(0.11, 0.11, 0.12, 6), ironDark, [0, 0.49, 0]));

  // Animated Wrench gripping the hatch lug (rotates clockwise during "sealed" & "turn")
  const wrenchPivot = new THREE.Group();
  wrenchPivot.position.set(0, 0.50, 0);
  const wrenchMat = worldMat("#c62c24", { shine: 0.45 });
  wrenchPivot.add(
    msh(new THREE.CylinderGeometry(0.14, 0.14, 0.07, 6), wrenchMat, [0, 0, 0]),
    msh(new THREE.BoxGeometry(0.58, 0.065, 0.085), wrenchMat, [0.28, 0.01, 0]),
    msh(new THREE.BoxGeometry(0.14, 0.08, 0.12), ironDark, [0.52, 0.01, 0]),
  );
  dome.add(wrenchPivot);

  // Stenciled Yellow "DO NOT SEAL HOT" sign right beside dome facing front-catwalk lens
  const doNotSealSign = makeSignBoard(0.62, 0.34, "#f4c82a", "#181a1e", "#c83226", ["DO NOT", "SEAL HOT"], "sign_do_not_seal_hot");
  doNotSealSign.position.set(TANK.signAt[0], TANK.signAt[1] - TANK.domeY, TANK.signAt[2]);
  doNotSealSign.rotation.set(-0.32, -0.25, 0);
  dome.add(doNotSealSign);

  // Brass & glass PSI / VAC Gauge beside dome (needle snaps red at f1474!)
  const gaugeGrp = new THREE.Group();
  gaugeGrp.position.set(TANK.gaugeAt[0], TANK.gaugeAt[1] - TANK.domeY, TANK.gaugeAt[2]);
  gaugeGrp.rotation.set(-0.22, 0, 0);
  const brassMat = worldMat("#c89832", { shine: 0.65 });
  const dialFace = worldMat("#ffffff", { shine: 0.1, map: gaugeDialTex() });
  gaugeGrp.add(
    msh(new THREE.CylinderGeometry(0.03, 0.03, 0.25, 10), brassMat, [0, -0.14, 0]),
    msh(new THREE.CylinderGeometry(0.22, 0.22, 0.08, 24).rotateX(Math.PI / 2), brassMat, [0, 0.04, 0]),
    msh(new THREE.CircleGeometry(0.195, 24), dialFace, [0, 0.04, 0.043]),
  );
  const needlePivot = new THREE.Group();
  needlePivot.position.set(0, 0.04, 0.048);
  needlePivot.add(msh(new THREE.BoxGeometry(0.018, 0.15, 0.01), worldMat("#d6241e", { shine: 0.2 }), [0, 0.06, 0]));
  gaugeGrp.add(needlePivot);
  dome.add(gaugeGrp);

  intactTank.add(dome);

  // Bolted Iron Side Ladder (Foreman kicks this at f498 -> vibrates cleanly!)
  const ladderPivot = new THREE.Group();
  ladderPivot.position.set(TANK.ladderAt[0], 0.25, TANK.ladderAt[2]);
  for (const sx of [-0.26, 0.26]) {
    ladderPivot.add(msh(new THREE.CylinderGeometry(0.028, 0.028, 3.25, 8), ironDark, [sx, 1.62, 0]));
  }
  for (let ry = 0.25; ry <= 3.1; ry += 0.36) {
    ladderPivot.add(msh(new THREE.CylinderGeometry(0.02, 0.02, 0.54, 8).rotateZ(Math.PI / 2), railSteel, [0, ry, 0]));
  }
  intactTank.add(ladderPivot);
  tankCar.add(intactTank);

  // Steam wisps venting from dome edge (animated cleanly every frame)
  const steamPuffs: THREE.Mesh[] = [];
  const steamGeo = new THREE.SphereGeometry(0.18, 10, 10);
  const steamMat = new THREE.MeshBasicMaterial({ color: "#f6f8fa", transparent: true, opacity: 0.65, depthWrite: false, toneMapped: false });
  for (let i = 0; i < 14; i++) {
    const sm = new THREE.Mesh(steamGeo, steamMat.clone());
    dome.add(sm);
    steamPuffs.push(sm);
  }

  // Hero Crumpled Tank (only in Night Place E, replaces intactTank on f1563!)
  let crumpledTank: THREE.Group | null = null;
  const flashCones: THREE.Mesh[] = [];
  const floodSpots: THREE.SpotLight[] = [];
  const rainDrops: THREE.Mesh[] = [];
  let flashlightGrp: THREE.Group | null = null;
  let flashlightSpot: THREE.SpotLight | null = null;
  let mugGrp: THREE.Group | null = null;
  const mugShards: THREE.Mesh[] = [];
  let shockGravel: THREE.Mesh[] = [];

  if (isNight) {
    crumpledTank = new THREE.Group();
    const crumpleGeo = makeCrumpledTankGeo(TANK.len - 1.4, TANK.r).toNonIndexed();
    crumpleGeo.computeVertexNormals();
    const crumpleMat = worldMat("#96a4b6", { shine: 0.35, map: tankSteelTex(true) });
    crumpledTank.add(
      msh(crumpleGeo, crumpleMat, [0, TANK.cy - 0.12, 0]),
      msh(new THREE.CylinderGeometry(TANK.domeR * 0.85, TANK.domeR * 0.95, 0.25, 16), ironDark, [0, 2.38, 0], [0.42, 0, -0.32]),
    );
    crumpledTank.visible = false;
    tankCar.add(crumpledTank);

    // 2 Floodlight towers + subtle translucent beam cones + balanced SpotLights
    const coneMat = new THREE.MeshBasicMaterial({
      color: "#ffd98a",
      transparent: true,
      opacity: 0.09,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
      toneMapped: false,
    });
    for (const fx of [-6.4, 6.4]) {
      const mast = new THREE.Group();
      mast.position.set(fx, 0, -5.2);
      mast.add(
        msh(new THREE.CylinderGeometry(0.11, 0.16, 7.6, 10), ironDark, [0, 3.8, 0]),
        msh(new THREE.BoxGeometry(1.1, 0.35, 0.3), steelFrame, [0, 7.5, 0.18]),
        msh(new THREE.PlaneGeometry(0.95, 0.28), new THREE.MeshBasicMaterial({ color: "#fff4d8", toneMapped: false }), [0, 7.5, 0.35]),
      );
      const cone = new THREE.Mesh(new THREE.ConeGeometry(2.8, 8.2, 20, 1, true), coneMat.clone());
      cone.position.set(0, 3.6, 2.6);
      cone.rotation.x = -0.58;
      mast.add(cone);
      flashCones.push(cone);

      const sp = new THREE.SpotLight("#ffe0a8", 7.5, 22, 0.65, 0.65, 1.4);
      sp.position.set(0, 7.3, 0.4);
      sp.target.position.set(0, 0, 5.2);
      mast.add(sp, sp.target);
      floodSpots.push(sp);
      root.add(mast);
    }

    // Security Gatehouse Booth & Chain-Link Gate ("BAY 4", "NO ENTRY", "SECURITY")
    const booth = new THREE.Group();
    booth.position.set(...GATE.boothAt);
    const boothWarm = new THREE.PointLight("#ffc474", 4.5, 8, 1.4);
    boothWarm.position.set(0, 1.9, 0.2);
    booth.add(
      msh(new THREE.BoxGeometry(2.1, 2.5, 2.0), brickNight, [0, 1.25, 0]),
      msh(new THREE.BoxGeometry(2.4, 0.18, 2.3), ironDark, [0, 2.55, 0]),
      msh(new THREE.PlaneGeometry(1.2, 0.9), new THREE.MeshBasicMaterial({ color: "#ffcf82", toneMapped: false }), [0, 1.45, 1.02]),
      boothWarm,
    );
    const secSign = makeSignBoard(1.0, 0.28, "#1c2432", "#f6f2e8", "#50607a", ["SECURITY"], "sign_security");
    secSign.position.set(0, 2.18, 1.04);
    booth.add(secSign);
    root.add(booth);

    // Chain-link Yard Gate Posts & Fence Panel
    const fence = new THREE.Group();
    fence.add(
      msh(new THREE.CylinderGeometry(0.07, 0.07, 2.4, 10), steelFrame, [GATE.gatePostX, 1.2, GATE.gateZ]),
      msh(new THREE.CylinderGeometry(0.07, 0.07, 2.4, 10), steelFrame, [GATE.gatePostX + 2.8, 1.2, GATE.gateZ]),
      msh(new THREE.BoxGeometry(2.8, 0.07, 0.07), steelFrame, [GATE.gatePostX + 1.4, 2.25, GATE.gateZ]),
      msh(new THREE.BoxGeometry(2.8, 0.07, 0.07), steelFrame, [GATE.gatePostX + 1.4, 0.25, GATE.gateZ]),
    );
    for (let gx = GATE.gatePostX + 0.25; gx <= GATE.gatePostX + 2.55; gx += 0.25) {
      fence.add(msh(new THREE.CylinderGeometry(0.012, 0.012, 2.0, 6), railSteel, [gx, 1.25, GATE.gateZ]));
    }
    const bayGateSign = makeSignBoard(0.75, 0.34, "#e6c229", "#181a1f", "#181a1f", ["BAY 4"], "sign_bay4_gate");
    bayGateSign.position.set(GATE.gatePostX + 0.7, 1.65, GATE.gateZ + 0.06);
    const noEntrySign = makeSignBoard(0.75, 0.34, "#c82c24", "#ffffff", "#ffffff", ["NO ENTRY"], "sign_no_entry");
    noEntrySign.position.set(GATE.gatePostX + 1.9, 1.65, GATE.gateZ + 0.06);
    fence.add(bayGateSign, noEntrySign);
    root.add(fence);

    // Dropped Night Watchman Flashlight + live beam cone on gravel
    flashlightGrp = new THREE.Group();
    flashlightGrp.add(
      msh(new THREE.CylinderGeometry(0.036, 0.032, 0.24, 12).rotateZ(Math.PI / 2), ironDark, [0, 0, 0]),
      msh(new THREE.CylinderGeometry(0.052, 0.04, 0.06, 12).rotateZ(Math.PI / 2), yellowSafety, [0.14, 0, 0]),
      msh(new THREE.CircleGeometry(0.048, 12).rotateY(Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#fff8de", toneMapped: false }), [0.175, 0, 0]),
    );
    const flCone = new THREE.Mesh(
      new THREE.ConeGeometry(0.45, 2.2, 16, 1, true).rotateZ(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: "#fff6cc", transparent: true, opacity: 0.26, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }),
    );
    flCone.position.set(1.25, 0, 0);
    flashlightGrp.add(flCone);
    flashlightSpot = new THREE.SpotLight("#fff2c8", 12, 8, 0.42, 0.5, 1.2);
    flashlightSpot.position.set(0.18, 0, 0);
    flashlightSpot.target.position.set(3.2, 0, 0);
    flashlightGrp.add(flashlightSpot, flashlightSpot.target);
    flashlightGrp.visible = false;
    root.add(flashlightGrp);

    // Shattering Ceramic Coffee Mug + puddle + 6 shards (f1672..f1710)
    mugGrp = new THREE.Group();
    mugGrp.position.set(...GATE.mugDropAt);
    const mugBody = msh(new THREE.CylinderGeometry(0.068, 0.06, 0.14, 14), worldMat("#f2eee4", { shine: 0.55 }), [0, 0.07, 0]);
    const coffeePuddle = msh(new THREE.CircleGeometry(0.24, 18).rotateX(-Math.PI / 2), worldMat("#24150e", { shine: 0.78 }), [0, -0.025, 0]);
    mugGrp.add(mugBody, coffeePuddle);
    for (let s = 0; s < 6; s++) {
      const sh = msh(new THREE.BoxGeometry(0.045, 0.015, 0.04), worldMat("#f4f0e8", { shine: 0.5 }), [0, 0.02, 0]);
      mugGrp.add(sh);
      mugShards.push(sh);
    }
    mugGrp.visible = false;
    root.add(mugGrp);

    // Shockwave gravel chips around track on implosion f1563
    const chipGeo = new THREE.BoxGeometry(0.11, 0.07, 0.09);
    const chipMat = worldMat("#6c727e", { shine: 0.1 });
    for (let i = 0; i < 24; i++) {
      const ch = new THREE.Mesh(chipGeo, chipMat);
      ch.visible = false;
      root.add(ch);
      shockGravel.push(ch);
    }

    // Diagonal storm rain curtains (140 thin glowing streaks)
    const rainGeo = new THREE.CylinderGeometry(0.008, 0.008, 0.9, 4);
    const rainMat = new THREE.MeshBasicMaterial({ color: "#b6d2f8", transparent: true, opacity: 0.42, depthWrite: false, toneMapped: false });
    for (let i = 0; i < 140; i++) {
      const rd = new THREE.Mesh(rainGeo, rainMat);
      rd.rotation.z = 0.22;
      rd.userData = {
        x: ((i * 37) % 24) - 10,
        z: (((i * 53) % 18) - 7),
        phase: (i * 0.17) % 1,
      };
      root.add(rd);
      rainDrops.push(rd);
    }
  }

  inkOutline(tankCar, { width: 0.016, min: 3, max: 7 });
  root.add(tankCar);

  const update = (F: number, isActive: boolean, flash = 0) => {
    root.visible = isActive;
    if (!isActive) return;

    // 1) Wrench rotation during sealing (S01: f5..f100) and loop end (f1750..f1816 -> loops into f0!)
    let wAng = 0.35;
    if (F <= 120) {
      wAng = 0.35 + Math.min(1, Math.max(0, (F - 5) / 92)) * 2.1;
    } else if (F >= 1750) {
      const lp = (F - 1750) / 67;
      wAng = 0.35 - (1 - lp) * 0.55;
    }
    wrenchPivot.rotation.y = wAng;

    // 2) Ladder boot kick vibration (f498..f535)
    if (F >= BEATS.ladderKick && F <= BEATS.ladderKick + 34) {
      const dt = F - BEATS.ladderKick;
      ladderPivot.rotation.x = 0.045 * Math.sin(dt * 1.4) * Math.exp(-dt * 0.11);
    } else {
      ladderPivot.rotation.x = 0;
    }

    // 3) Dome pressure gauge needle: gentle boil tremor early -> snaps into crimson danger zone at f1474!
    if (!isNight) {
      needlePivot.rotation.z = -0.75 + 0.06 * Math.sin(F * 0.55);
    } else if (F < BEATS.needleSnap) {
      needlePivot.rotation.z = 0.15 + 0.08 * Math.sin(F * 0.7);
    } else {
      const sn = Math.min(1, (F - BEATS.needleSnap) / 5);
      needlePivot.rotation.z = 0.15 + sn * 1.45 + 0.09 * Math.sin(F * 2.1) * Math.exp(-(F - BEATS.needleSnap) * 0.12);
    }

    // 4) Volumetric white steam vents from dome collar (before f120 or in loop)
    const steamAmount = !isNight ? (F < 110 ? Math.max(0.18, 1 - F / 100) : F >= 1750 ? 0.9 : 0.2) : (F >= BEATS.tankCrumple ? 0.45 : 0);
    steamPuffs.forEach((sp, idx) => {
      sp.visible = steamAmount > 0.02;
      if (!sp.visible) return;
      const t = ((F / 24 + idx / steamPuffs.length) % 1 + 1) % 1;
      sp.position.set(Math.sin(idx * 2.3) * (0.12 + t * 0.45), 0.52 + t * 1.65, Math.cos(idx * 1.9) * (0.12 + t * 0.45));
      sp.scale.setScalar((0.35 + t * 1.15) * (0.6 + steamAmount * 0.5));
      (sp.material as THREE.MeshBasicMaterial).opacity = steamAmount * 0.55 * (1 - t);
    });

    // 5) Pennant flutter & startled birds
    pennantPivot.rotation.y = 0.25 * Math.sin(F * 0.22);
    birds.forEach((b, bi) => {
      const startFrame = bi === 0 ? 18 : BEATS.ladderKick;
      const dt = Math.max(0, F - startFrame);
      const scatter = !isNight && F >= startFrame && F < startFrame + 55 ? Math.min(1, dt / 30) : 0;
      b.position.y = 6.22 + scatter * 3.8;
      b.position.x = (bi === 0 ? -1.9 : 1.6) - scatter * (bi === 0 ? 3.5 : -3.5);
      const flap = scatter > 0 ? Math.sin(F * 1.1) * 0.8 : 0.04 * Math.sin(F * 0.1 + bi);
      (b.userData.wingL as THREE.Mesh).rotation.x = flap;
      (b.userData.wingR as THREE.Mesh).rotation.x = -flap;
    });

    if (isNight && crumpledTank) {
      // Implosion switch at BEATS.tankCrumple (f1563)
      const crushed = F >= BEATS.tankCrumple;
      intactTank.visible = !crushed;
      crumpledTank.visible = crushed;
      if (crushed) {
        const dt = Math.min(1, (F - BEATS.tankCrumple) / 5);
        crumpledTank.scale.set(1, 1.3 - 0.3 * dt, 1.2 - 0.2 * dt);
      }

      // Floodlights strobe flash (f1514 & f1563)
      floodSpots.forEach((sp, i) => {
        sp.intensity = 7.5 + flash * 14;
        sp.color.set(flash > 0.1 ? "#eef6ff" : "#ffdf9e");
        const cm = flashCones[i].material as THREE.MeshBasicMaterial;
        cm.opacity = 0.08 + flash * 0.14;
        cm.color.set(flash > 0.1 ? "#ffffff" : "#ffdf9e");
      });

      // Rain curtains animate continuously
      for (const rd of rainDrops) {
        const u = rd.userData as { x: number; z: number; phase: number };
        const cyc = ((F * 0.085 + u.phase) % 1 + 1) % 1;
        rd.position.set(u.x - cyc * 1.4, 8.2 - cyc * 8.4, u.z);
      }

      // Dropped flashlight rolling onto gravel (f959..f994)
      if (flashlightGrp) {
        flashlightGrp.visible = F >= BEATS.watchmanDrop && F < 1010;
        if (flashlightGrp.visible) {
          const dropT = Math.min(1, Math.max(0, (F - BEATS.watchmanDrop) / 13)); // hits f972!
          const rollT = Math.max(0, (F - BEATS.flashlightHit) / 22);
          flashlightGrp.position.set(
            7.42 - rollT * 0.55,
            1.15 * (1 - dropT * dropT) + 0.06,
            4.35 + rollT * 0.28,
          );
          flashlightGrp.rotation.set(rollT * 2.5, 2.35 + rollT * 0.45, -0.4 * (1 - dropT));
        }
      }

      // Implosion gravel burst (f1563..f1600)
      shockGravel.forEach((ch, idx) => {
        const activeShock = F >= BEATS.tankCrumple && F < BEATS.tankCrumple + 34;
        ch.visible = activeShock;
        if (activeShock) {
          const dt = (F - BEATS.tankCrumple) / 30;
          const ang = (idx / shockGravel.length) * Math.PI * 2;
          const r = 1.6 + dt * 5.8 + (idx % 3) * 0.6;
          ch.position.set(Math.cos(ang) * r * 2.1, Math.max(0.04, 2.1 * dt - 4.2 * dt * dt + 0.15), Math.sin(ang) * r);
          ch.rotation.set(F * 0.4 + idx, F * 0.3, idx);
        }
      });

      // Ceramic Coffee Mug Shatter (f1672..f1710)
      if (mugGrp) {
        const falling = F >= BEATS.mugShatter - 4 && F < BEATS.mugShatter;
        const smashed = F >= BEATS.mugShatter && F < 1720;
        mugGrp.visible = falling || smashed;
        if (mugGrp.visible) {
          const mugBody = mugGrp.children[0];
          const coffeePuddle = mugGrp.children[1];
          mugBody.visible = falling;
          coffeePuddle.visible = smashed;
          if (falling) {
            const k = (F - (BEATS.mugShatter - 4)) / 4;
            mugBody.position.set(0, 1.05 * (1 - k * k) + 0.05, 0);
            mugBody.rotation.z = k * 1.4;
          }
          if (smashed) {
            const dt = Math.min(1, (F - BEATS.mugShatter) / 14);
            coffeePuddle.scale.setScalar(0.35 + 0.65 * dt);
            mugShards.forEach((sh, si) => {
              sh.visible = true;
              const a = (si / mugShards.length) * Math.PI * 2 + 0.4;
              const dist = 0.08 + dt * (0.28 + (si % 2) * 0.14);
              sh.position.set(Math.cos(a) * dist, 0.02 + Math.sin(Math.min(1, dt * 1.6) * Math.PI) * 0.14, Math.sin(a) * dist);
              sh.rotation.y = a + dt * 2.2;
            });
          } else {
            mugShards.forEach((sh) => { sh.visible = false; });
          }
        }
      }
    }
  };

  return { group: root, update };
}
