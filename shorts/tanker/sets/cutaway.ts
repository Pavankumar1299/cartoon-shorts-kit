// Place D · TANK X-RAY CUTAWAY (Pressure interior f188..f325 & Condensation + Vacuum Implosion Science f994..f1444).
import * as THREE from "three";
import { worldMat } from "../../../kit/light";
import { CUTAWAY_X, TANK, BEATS } from "../layout";
import { makeSignBoard, tankSteelTex } from "./signs";

export interface CutawayHandle {
  group: THREE.Group;
  update: (F: number, isActive: boolean) => void;
}

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

const msh = (geo: THREE.BufferGeometry, mat: THREE.Material, p: [number, number, number] = [0, 0, 0], r: [number, number, number] = [0, 0, 0]) => {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(...p);
  m.rotation.set(...r);
  return m;
};

/** 3D Arrow pointing cleanly along +Z so `lookAt(target)` always points arrow tip directly at target! */
function makeArrow(mat: THREE.Material) {
  const g = new THREE.Group();
  g.add(
    msh(new THREE.CylinderGeometry(0.055, 0.055, 0.48, 10).rotateX(Math.PI / 2), mat, [0, 0, -0.24]),
    msh(new THREE.ConeGeometry(0.14, 0.26, 12).rotateX(Math.PI / 2), mat, [0, 0, 0.12]),
  );
  return g;
}

export function buildCutaway(): CutawayHandle {
  const root = new THREE.Group();
  root.position.set(CUTAWAY_X, 0, 0);

  // Dark physics backdrop sphere & stage floor so X-ray science reads razor-clean
  const stageMat = new THREE.MeshBasicMaterial({ color: "#0b1320", side: THREE.BackSide, toneMapped: false });
  root.add(new THREE.Mesh(new THREE.SphereGeometry(28, 24, 16), stageMat));
  root.add(msh(new THREE.GridHelper(24, 24, "#1e3454", "#15243b").geometry, new THREE.LineBasicMaterial({ color: "#1d3252" }), [0, 0.05, 0]));

  // Subtle key & rim lights specific to the cutaway stage
  const cutKey = new THREE.DirectionalLight("#e6f0ff", 2.2);
  cutKey.position.set(4, 8, 9);
  const cutRim = new THREE.PointLight("#58b4ff", 8.0, 18, 1.2);
  cutRim.position.set(0, 2.2, 0);
  root.add(cutKey, cutRim);

  // Tank Cutaway Cylinder Assembly
  const cylGrp = new THREE.Group();
  cylGrp.position.set(0, TANK.cy, 0);

  // Outer tank shell (FrontSide painted steel) + Dark industrial slate inner lining (BackSide) so exterior stencil NEVER shows mirrored inside!
  const hullMat = worldMat("#ffffff", { shine: 0.48, map: tankSteelTex(false) });
  hullMat.side = THREE.FrontSide;
  const innerMat = worldMat("#18283e", { shine: 0.18 });
  innerMat.side = THREE.BackSide;
  const shellGeo = new THREE.CylinderGeometry(TANK.r, TANK.r, TANK.len - 2.2, 32, 1, true, Math.PI * 0.42, Math.PI * 1.16).rotateZ(Math.PI / 2);
  const backShell = msh(shellGeo, hullMat, [0, 0, 0]);
  const innerShell = msh(new THREE.CylinderGeometry(TANK.r - 0.015, TANK.r - 0.015, TANK.len - 2.2, 32, 1, true, Math.PI * 0.42, Math.PI * 1.16).rotateZ(Math.PI / 2), innerMat, [0, 0, 0]);
  cylGrp.add(backShell, innerShell);
  cylGrp.add(new THREE.Group()); // placeholder removed below — backShell & innerShell added directly above

  // Left & Right solid domed caps
  const capMat = worldMat("#8a95a4", { shine: 0.4 });
  for (const sx of [-1, 1]) {
    const cap = msh(new THREE.SphereGeometry(TANK.r, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.5), capMat, [sx * 5.2, 0, 0], [0, 0, -sx * Math.PI / 2]);
    cap.scale.set(1, 0.55, 1);
    cylGrp.add(cap);
  }

  // Interior ribs & zooming strain rivets along front edge (featured in S03c macro f285..f325!)
  const rimSteel = worldMat("#526074", { shine: 0.45 });
  const rivetMat = new THREE.MeshBasicMaterial({ color: "#ff5a3a", toneMapped: false });
  const strainRivets: THREE.Mesh[] = [];
  for (let rx = -4.2; rx <= 4.2; rx += 1.4) {
    cylGrp.add(msh(new THREE.TorusGeometry(TANK.r - 0.04, 0.035, 8, 28, Math.PI * 1.45).rotateY(Math.PI / 2), rimSteel, [rx, 0, 0], [Math.PI * 0.78, 0, 0]));
    const rv = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), rivetMat);
    rv.position.set(rx, 0.65, 1.30);
    cylGrp.add(rv);
    strainRivets.push(rv);
  }
  root.add(cylGrp);

  // A) Boiling Steam Clouds inside chamber (S03 & S10)
  const steamClouds: THREE.Mesh[] = [];
  const sGeo = new THREE.SphereGeometry(0.32, 12, 12);
  const sMat = new THREE.MeshBasicMaterial({ color: "#f6efe2", transparent: true, opacity: 0.85, toneMapped: false });
  for (let i = 0; i < 20; i++) {
    const sm = new THREE.Mesh(sGeo, sMat.clone());
    cylGrp.add(sm);
    steamClouds.push(sm);
  }

  // B) Outward Red Pressure Arrows (S03: boiling steam pushing outward!)
  const outArrowMat = new THREE.MeshBasicMaterial({ color: "#ff4428", toneMapped: false });
  const outArrows: THREE.Group[] = [];
  for (let i = 0; i < 14; i++) {
    const a = makeArrow(outArrowMat);
    const x = -3.6 + (i % 7) * 1.2;
    const ang = (Math.floor(i / 7) === 0 ? 1 : -1) * (0.45 + (i % 3) * 0.35);
    a.userData = { x, ang };
    a.position.set(x, Math.sin(ang) * 0.55, Math.cos(ang) * 0.55);
    a.lookAt(CUTAWAY_X + x, TANK.cy + Math.sin(ang) * 3.0, Math.cos(ang) * 3.0);
    cylGrp.add(a);
    outArrows.push(a);
  }

  // C) Rain wash & condensation water droplets + tank floor puddle (S10)
  const extRainDrops: THREE.Mesh[] = [];
  const rGeo = new THREE.CylinderGeometry(0.012, 0.012, 0.9, 5);
  const rMat = new THREE.MeshBasicMaterial({ color: "#90c8ff", transparent: true, opacity: 0.65, depthWrite: false, toneMapped: false });
  for (let i = 0; i < 80; i++) {
    const rd = new THREE.Mesh(rGeo, rMat);
    rd.rotation.z = 0.18;
    rd.userData = { x: ((i * 31) % 10) - 5, z: ((i * 17) % 3.4) - 1.2, phase: (i * 0.13) % 1 };
    root.add(rd);
    extRainDrops.push(rd);
  }

  const condDrops: THREE.Mesh[] = [];
  const dropGeo = new THREE.ConeGeometry(0.06, 0.16, 8).rotateX(Math.PI);
  const dropMat = new THREE.MeshBasicMaterial({ color: "#32c8ff", toneMapped: false });
  for (let i = 0; i < 28; i++) {
    const d = new THREE.Mesh(dropGeo, dropMat);
    d.userData = { x: -3.6 + (i % 14) * 0.55, phase: (i * 0.19) % 1 };
    cylGrp.add(d);
    condDrops.push(d);
  }
  const bottomPuddle = msh(new THREE.BoxGeometry(9.2, 0.12, 1.5), worldMat("#1e90e8", { shine: 0.85 }), [0, -TANK.r + 0.14, -0.1]);
  cylGrp.add(bottomPuddle);

  // D) Balloon Cloud shrinking to Silver Spoonful (S11 f1166..f1275)
  const balloonMesh = new THREE.Mesh(
    new THREE.SphereGeometry(1.15, 24, 18),
    new THREE.MeshBasicMaterial({ color: "#b6e2ff", transparent: true, opacity: 0.52, depthWrite: false, toneMapped: false }),
  );
  balloonMesh.position.set(0, 0, 0);
  cylGrp.add(balloonMesh);

  const popLines: THREE.Mesh[] = [];
  const lineMat = new THREE.MeshBasicMaterial({ color: "#ffffff", toneMapped: false });
  for (let i = 0; i < 10; i++) {
    const ln = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.03, 0.03), lineMat);
    const a = (i / 10) * Math.PI * 2;
    ln.userData = { a };
    ln.rotation.z = a;
    cylGrp.add(ln);
    popLines.push(ln);
  }

  // Gleaming Silver Tablespoon + single bright blue liquid droplet (macro f1238..f1275!)
  const spoonGrp = new THREE.Group();
  spoonGrp.position.set(0, -0.06, 0);
  const silverMat = worldMat("#e4eaf2", { shine: 0.92 });
  const bowl = msh(new THREE.SphereGeometry(0.11, 16, 12, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5), silverMat, [0, 0.04, 0]);
  bowl.scale.set(1.3, 0.45, 0.95);
  const handle = msh(new THREE.BoxGeometry(0.42, 0.018, 0.035), silverMat, [0.30, 0.055, 0], [0, 0, 0.08]);
  const spoonDrop = msh(new THREE.SphereGeometry(0.068, 16, 12), worldMat("#24b8ff", { shine: 0.88 }), [0, 0.035, 0]);
  spoonDrop.scale.set(1.15, 0.65, 0.9);
  spoonGrp.add(bowl, handle, spoonDrop);
  cylGrp.add(spoonGrp);

  // E) Vacuum Stencil & Converging Outside Air Press Arrows + Walls (S12 f1276..f1444)
  const vacSign = makeSignBoard(1.9, 0.52, "#121c2e", "#58d4ff", "#58d4ff", ["VACUUM"], "sign_vacuum_xray");
  vacSign.position.set(0, 0.15, -0.2);
  cylGrp.add(vacSign);

  const inArrowMat = new THREE.MeshBasicMaterial({ color: "#3cd2ff", toneMapped: false });
  const inArrows: THREE.Group[] = [];
  for (let i = 0; i < 16; i++) {
    const a = makeArrow(inArrowMat);
    const ring = i < 8 ? 0 : 1; // front & top-down visible ring!
    const ang = (i / 8) * Math.PI * 2;
    const x = ring === 0 ? ((i % 4) - 1.5) * 2.0 : ((i % 4) - 1.5) * 1.8;
    a.userData = { x, ang };
    cylGrp.add(a);
    inArrows.push(a);
  }

  const update = (F: number, isActive: boolean) => {
    root.visible = isActive;
    if (!isActive) return;

    const isS03 = F >= 188 && F < 326;
    const isS10Rain = F >= 994 && F < 1086;
    const isS10Cond = F >= 1086 && F < 1166;
    const isS11 = F >= 1166 && F < 1276;
    const isS12 = F >= 1276 && F < 1445;

    // Show closed outer skin during S10 rain-cooling macro, open X-ray otherwise!
    backShell.scale.set(1, 1, 1);

    // Thermal cooling tint: hot warm glow during S03 & start of S10 -> ice cool slate by f1065
    if (isS03) {
      hullMat.color.set("#f2b698");
    } else if (isS10Rain) {
      const coolK = clamp01((F - 1005) / 55);
      hullMat.color.lerpColors(new THREE.Color("#f0945e"), new THREE.Color("#7ca2cc"), coolK);
    } else if (isS12) {
      // Squeeze tank walls visibly inward in S12b top-down cross section!
      const sq = clamp01((F - 1351) / 75);
      hullMat.color.set("#8da6c2");
      backShell.scale.set(1, 1 - sq * 0.28, 1 - sq * 0.34);
      innerShell.scale.copy(backShell.scale);
    } else {
      hullMat.color.set("#b6c4d4");
      innerShell.scale.set(1, 1, 1);
    }

    // Rain curtain on S10a
    extRainDrops.forEach((rd) => {
      rd.visible = isS10Rain;
      if (isS10Rain) {
        const u = rd.userData as { x: number; z: number; phase: number };
        const cyc = ((F * 0.09 + u.phase) % 1 + 1) % 1;
        rd.position.set(u.x - cyc * 0.6, 5.8 - cyc * 5.8, u.z + 1.4);
      }
    });

    // Steam clouds in S03 & first half of S10b
    const steamVis = isS03 || isS10Cond;
    const shrinkCond = isS10Cond ? clamp01((F - 1095) / 55) : 0;
    steamClouds.forEach((sm, i) => {
      sm.visible = steamVis && shrinkCond < 0.96;
      if (!sm.visible) return;
      const t = F * 0.08 + i * 0.9;
      sm.position.set(-4.0 + (i % 10) * 0.88 + Math.sin(t) * 0.16, Math.cos(t * 1.2 + i) * 0.55, Math.sin(t * 0.7) * 0.35);
      sm.scale.setScalar((0.8 + 0.35 * Math.sin(t * 1.5)) * (1 - shrinkCond * 0.85));
      (sm.material as THREE.MeshBasicMaterial).opacity = (isS03 ? 0.85 : 0.75 * (1 - shrinkCond));
    });

    // Outward pressure arrows + straining rivets (S03)
    outArrows.forEach((a, i) => {
      a.visible = isS03 && F >= 220;
      if (a.visible) {
        const pulse = 0.5 + 0.5 * Math.sin(F * 0.45 + i);
        const r = 0.45 + pulse * 0.55;
        const { x, ang } = a.userData as { x: number; ang: number };
        a.position.set(x, Math.sin(ang) * r, Math.cos(ang) * r);
        a.scale.setScalar(0.8 + 0.35 * pulse);
      }
    });
    strainRivets.forEach((rv, i) => {
      rv.visible = !isS10Rain;
      const vibe = isS03 && F >= 285 ? 0.03 * Math.sin(F * 2.4 + i) : 0;
      rv.position.y = 0.65 + vibe;
      rv.scale.setScalar(isS03 && F >= 285 ? 1.45 + 0.3 * Math.sin(F * 1.5) : 0.85);
    });

    // Falling condensation droplets + bottom puddle (S10b)
    condDrops.forEach((d) => {
      d.visible = isS10Cond && F >= 1105;
      if (d.visible) {
        const u = d.userData as { x: number; phase: number };
        const fall = ((F * 0.055 + u.phase) % 1 + 1) % 1;
        d.position.set(u.x, 0.85 - fall * 2.0, 0.25);
      }
    });
    bottomPuddle.visible = isS10Cond || isS11 || isS12;
    bottomPuddle.scale.set(1, isS10Cond ? clamp01((F - 1125) / 35) : 0.8, 1);

    // S11 Balloon collapse -> pop lines -> gleaming silver spoonful
    balloonMesh.visible = isS11 && F < 1218;
    if (balloonMesh.visible) {
      const sh = clamp01((F - BEATS.balloonShrink) / 28);
      balloonMesh.scale.setScalar(Math.max(0.06, (1 - sh) * (1 + 0.04 * Math.sin(F * 0.4))));
    }
    popLines.forEach((ln) => {
      const showPop = isS11 && F >= BEATS.balloonPop && F <= BEATS.balloonPop + 14;
      ln.visible = showPop;
      if (showPop) {
        const dt = (F - BEATS.balloonPop) / 14;
        const a = ln.userData.a as number;
        const r = 0.3 + dt * 0.9;
        ln.position.set(Math.cos(a) * r, Math.sin(a) * r, 0.2);
      }
    });
    spoonGrp.visible = isS11 && F >= BEATS.balloonPop + 4;
    if (spoonGrp.visible) {
      spoonDrop.scale.set(1.15, 0.65 + 0.08 * Math.sin(F * 0.3), 0.9);
    }

    // S12 Vacuum & converging inward atmospheric press arrows
    vacSign.visible = isS12 && F >= 1295;
    inArrows.forEach((a, i) => {
      a.visible = isS12 && F >= 1320;
      if (a.visible) {
        const sq = clamp01((F - 1351) / 70);
        const { x, ang } = a.userData as { x: number; ang: number };
        const r = 2.65 - sq * 0.85 - 0.18 * Math.abs(Math.sin(F * 0.28 + i));
        const px = x, py = Math.sin(ang) * r, pz = Math.cos(ang) * r;
        a.position.set(px, py, pz);
        a.lookAt(CUTAWAY_X + px, TANK.cy, 0);
        a.scale.setScalar(0.95 + sq * 0.45);
      }
    });
  };

  return { group: root, update };
}
