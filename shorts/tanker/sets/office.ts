// Place C · SHIFT OFFICE INTERIOR (4-wall room, slammed wired-glass door, oak desk + tossed wrench, lamp switch, rain window & ticking wall clock).
import * as THREE from "three";
import { worldMat } from "../../../kit/light";
import { inkOutline } from "../../../kit/ink";
import { OFFICE_X, OFFICE, BEATS } from "../layout";
import { makeSignBoard, officeTileTex, clockDialTex, concreteTex, tankSteelTex } from "./signs";

export interface OfficeHandle {
  group: THREE.Group;
  update: (F: number, isActive: boolean) => void;
}

const msh = (geo: THREE.BufferGeometry, mat: THREE.Material, p: [number, number, number] = [0, 0, 0], r: [number, number, number] = [0, 0, 0]) => {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(...p);
  m.rotation.set(...r);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
};

export function buildOffice(): OfficeHandle {
  const root = new THREE.Group();
  root.position.set(OFFICE_X, 0, 0);

  const floorMat = worldMat("#ffffff", { shine: 0.1, map: concreteTex(false) });
  const tileMat = worldMat("#ffffff", { shine: 0.15, map: officeTileTex() });
  const plasterMat = worldMat("#d2cfc4", { shine: 0.04 });
  const ironDark = worldMat("#2f3640", { shine: 0.25 });
  const oakWood = worldMat("#7e5534", { shine: 0.22 });
  const brassMat = worldMat("#d4a438", { shine: 0.65 });
  const steelMat = worldMat("#8a929c", { shine: 0.55 });
  const glassMat = new THREE.MeshBasicMaterial({ color: "#9eb4cc", transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false, toneMapped: false });

  // 1) Room shell (5.6 m wide x 4.4 m deep x 3.2 m high; south wall omitted only well behind camera +Z=2.4)
  root.add(
    msh(new THREE.PlaneGeometry(5.6, 4.8).rotateX(-Math.PI / 2), floorMat, [0, 0, 0]),
    msh(new THREE.PlaneGeometry(5.6, 4.8).rotateX(Math.PI / 2), plasterMat, [0, 3.2, 0]),
    // West & East walls
    msh(new THREE.BoxGeometry(0.14, 1.25, 4.8), tileMat, [-2.75, 0.625, 0]),
    msh(new THREE.BoxGeometry(0.14, 1.95, 4.8), plasterMat, [-2.75, 2.225, 0]),
    msh(new THREE.BoxGeometry(0.14, 1.25, 4.8), tileMat, [2.75, 0.625, 0]),
    msh(new THREE.BoxGeometry(0.14, 1.95, 4.8), plasterMat, [2.75, 2.225, 0]),
    // South back wall (behind camera, encloses shadows cleanly)
    msh(new THREE.BoxGeometry(5.6, 3.2, 0.14), plasterMat, [0, 1.6, 2.35]),
  );

  // North wall (z = -2.1) split around door (x = -1.85) & rain window (x = 0.0)
  root.add(
    msh(new THREE.BoxGeometry(0.45, 1.25, 0.14), tileMat, [-2.52, 0.625, -2.1]),
    msh(new THREE.BoxGeometry(0.45, 1.95, 0.14), plasterMat, [-2.52, 2.225, -2.1]),
    msh(new THREE.BoxGeometry(0.55, 1.25, 0.14), tileMat, [-1.05, 0.625, -2.1]),
    msh(new THREE.BoxGeometry(0.55, 1.95, 0.14), plasterMat, [-1.05, 2.225, -2.1]),
    // Door lintel & "SHIFT OFFICE" transom plaque
    msh(new THREE.BoxGeometry(1.05, 0.85, 0.14), plasterMat, [-1.85, 2.78, -2.1]),
    // Window sill below window (x = -0.78..+0.78) & header above
    msh(new THREE.BoxGeometry(1.6, 1.05, 0.14), tileMat, [0, 0.525, -2.1]),
    msh(new THREE.BoxGeometry(1.6, 0.85, 0.14), plasterMat, [0, 2.78, -2.1]),
    // Right wall panel (supports wall clock at x = 1.55)
    msh(new THREE.BoxGeometry(2.0, 1.25, 0.14), tileMat, [1.75, 0.625, -2.1]),
    msh(new THREE.BoxGeometry(2.0, 1.95, 0.14), plasterMat, [1.75, 2.225, -2.1]),
  );

  const shiftSign = makeSignBoard(0.95, 0.26, "#202732", "#f6f0e4", "#f0c832", ["SHIFT OFFICE"], "sign_shift_in");
  shiftSign.position.set(OFFICE.doorX, 2.52, -2.01);
  root.add(shiftSign);

  // 2) Animated Steel-Framed Wired-Glass Door (slams shut at f560!)
  const doorPivot = new THREE.Group();
  doorPivot.position.set(OFFICE.doorX - 0.44, 0, OFFICE.doorZ);
  doorPivot.add(
    msh(new THREE.BoxGeometry(0.88, 1.0, 0.06), ironDark, [0.44, 0.5, 0]),
    msh(new THREE.BoxGeometry(0.1, 2.25, 0.06), ironDark, [0.05, 1.125, 0]),
    msh(new THREE.BoxGeometry(0.1, 2.25, 0.06), ironDark, [0.83, 1.125, 0]),
    msh(new THREE.BoxGeometry(0.88, 0.12, 0.06), ironDark, [0.44, 2.2, 0]),
    msh(new THREE.PlaneGeometry(0.68, 1.12), glassMat, [0.44, 1.58, 0]),
    msh(new THREE.SphereGeometry(0.04, 10, 10), brassMat, [0.76, 1.05, 0.06]),
  );
  root.add(doorPivot);

  // 3) Mullioned Rain-Streaked Window + Exterior Miniature Diorama visible THROUGH the glass (S07!)
  const winFrame = new THREE.Group();
  winFrame.position.set(0, 1.7, OFFICE.windowZ);
  winFrame.add(
    msh(new THREE.BoxGeometry(1.56, 0.06, 0.16), ironDark, [0, -0.62, 0]),
    msh(new THREE.BoxGeometry(1.56, 0.06, 0.16), ironDark, [0, 0.62, 0]),
    msh(new THREE.BoxGeometry(0.04, 1.24, 0.08), ironDark, [0, 0, 0]),
    msh(new THREE.BoxGeometry(1.52, 0.04, 0.08), ironDark, [0, 0, 0]),
    msh(new THREE.PlaneGeometry(1.52, 1.22), glassMat, [0, 0, 0]),
  );
  root.add(winFrame);

  // Volumetric angled window light beam inside office (visible while stormy twilight enters, dims at lamp off)
  const lightBeam = new THREE.Mesh(
    new THREE.ConeGeometry(1.3, 3.2, 16, 1, true),
    new THREE.MeshBasicMaterial({
      color: "#a8c4ec",
      transparent: true,
      opacity: 0.13,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
      toneMapped: false,
    }),
  );
  lightBeam.position.set(0.15, 1.25, -0.75);
  lightBeam.rotation.set(1.05, 0, -0.15);
  root.add(lightBeam);

  // Exterior storm diorama visible directly through the window during S07
  const winDiorama = new THREE.Group();
  winDiorama.position.set(0, 0, -7.2);
  const extTank = msh(new THREE.CylinderGeometry(1.25, 1.25, 9.5, 24).rotateZ(Math.PI / 2), worldMat("#ffffff", { shine: 0.45, map: tankSteelTex(true) }), [0, 1.55, 0]);
  const extRainDrops: THREE.Mesh[] = [];
  const rGeo = new THREE.CylinderGeometry(0.008, 0.008, 0.65, 4);
  const rMat = new THREE.MeshBasicMaterial({ color: "#b8d6ff", transparent: true, opacity: 0.6, depthWrite: false, toneMapped: false });
  for (let i = 0; i < 65; i++) {
    const rd = new THREE.Mesh(rGeo, rMat);
    rd.rotation.z = 0.24;
    rd.userData = { x: ((i * 29) % 8) - 4, z: ((i * 19) % 4) + 1.5, phase: (i * 0.13) % 1 };
    winDiorama.add(rd);
    extRainDrops.push(rd);
  }
  const winMoonSpot = new THREE.SpotLight("#b6d4ff", 24, 16, 0.85, 0.4, 1.0);
  winMoonSpot.position.set(-2.5, 5.2, 3.5);
  winMoonSpot.target.position.set(0, 1.4, 0);
  winDiorama.add(extTank, winMoonSpot, winMoonSpot.target);
  root.add(winDiorama);

  // 4) Oak Foreman Desk + Ledger Papers + Tossed Wrench + Toggle Brass Desk Lamp
  const desk = new THREE.Group();
  desk.position.set(...OFFICE.deskAt);
  desk.add(
    msh(new THREE.BoxGeometry(1.55, 0.07, 0.88), oakWood, [0, 0.745, 0]),
    msh(new THREE.BoxGeometry(0.45, 0.71, 0.76), oakWood, [0.48, 0.355, 0]),
    msh(new THREE.BoxGeometry(0.45, 0.71, 0.76), oakWood, [-0.48, 0.355, 0]),
  );
  // "BAY 4 LOG" binder + 4 loose paper sheets that jump when wrench hits desk (f614)
  const binder = makeSignBoard(0.32, 0.24, "#264878", "#ffffff", "#f2c832", ["BAY 4 LOG"], "sign_bay4_log");
  binder.rotation.x = -Math.PI / 2;
  binder.position.set(-0.22, OFFICE.deskTopY + 0.015, 0.1);
  desk.add(binder);

  const looseSheets: THREE.Mesh[] = [];
  const sheetMat = worldMat("#f4f0e6", { shine: 0.04 });
  for (let i = 0; i < 4; i++) {
    const sh = msh(new THREE.BoxGeometry(0.22, 0.004, 0.28), sheetMat, [-0.1 + i * 0.06, OFFICE.deskTopY + 0.008 + i * 0.004, -0.05 + (i % 2) * 0.08], [0, 0.15 * i - 0.2, 0]);
    desk.add(sh);
    looseSheets.push(sh);
  }
  root.add(desk);

  // Tossed Steel Wrench (flies onto desk at f606..f614!)
  const deskWrench = new THREE.Group();
  const wRed = worldMat("#c82e24", { shine: 0.45 });
  deskWrench.add(
    msh(new THREE.BoxGeometry(0.42, 0.035, 0.05), wRed, [0, 0, 0]),
    msh(new THREE.CylinderGeometry(0.065, 0.065, 0.045, 6), ironDark, [-0.21, 0, 0]),
    msh(new THREE.BoxGeometry(0.09, 0.048, 0.08), ironDark, [0.21, 0, 0]),
  );
  deskWrench.visible = false;
  root.add(deskWrench);

  // Brass Gooseneck Desk Lamp + Warm Bulb + Switch Toggle (flips off at f659!)
  const lampGrp = new THREE.Group();
  lampGrp.position.set(...OFFICE.lampAt);
  const lampBulbMat = new THREE.MeshBasicMaterial({ color: "#ffe29a", toneMapped: false });
  const lampConeMat = new THREE.MeshBasicMaterial({
    color: "#ffd682",
    transparent: true,
    opacity: 0.28,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
  });
  const toggleSwitch = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.05, 0.02), steelMat);
  toggleSwitch.position.set(-0.08, 0.05, 0.06);
  const lampBulb = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), lampBulbMat);
  lampBulb.position.set(-0.14, 0.34, 0.06);
  const lampCone = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.5, 16, 1, true), lampConeMat);
  lampCone.position.set(-0.14, 0.15, 0.06);
  const lampPoint = new THREE.PointLight("#ffc872", 9.0, 7.5, 1.4);
  lampPoint.position.set(-0.14, 0.32, 0.12);
  lampGrp.add(
    msh(new THREE.CylinderGeometry(0.12, 0.14, 0.04, 16), brassMat, [0, 0.02, 0]),
    msh(new THREE.CylinderGeometry(0.018, 0.018, 0.42, 8), brassMat, [0, 0.22, -0.02]),
    msh(new THREE.ConeGeometry(0.14, 0.16, 16), brassMat, [-0.14, 0.40, 0.06], [0, 0, 0.35]),
    toggleSwitch,
    lampBulb,
    lampCone,
    lampPoint,
  );
  root.add(lampGrp);

  // 5) Illuminated Wall Clock (ticks past midnight during f739..f792!)
  const clockGrp = new THREE.Group();
  clockGrp.position.set(...OFFICE.clockAt);
  const clockLight = new THREE.PointLight("#c2d8f8", 2.8, 3.0, 1.5);
  clockLight.position.set(0, 0, 0.55);
  const hourPivot = new THREE.Group();
  hourPivot.position.set(0, 0, 0.055);
  hourPivot.add(msh(new THREE.BoxGeometry(0.024, 0.16, 0.01), ironDark, [0, 0.07, 0]));
  const minPivot = new THREE.Group();
  minPivot.position.set(0, 0, 0.062);
  minPivot.add(msh(new THREE.BoxGeometry(0.016, 0.24, 0.01), ironDark, [0, 0.11, 0]));
  const secPivot = new THREE.Group();
  secPivot.position.set(0, 0, 0.068);
  secPivot.add(msh(new THREE.BoxGeometry(0.009, 0.26, 0.01), worldMat("#d22a22", { shine: 0.2 }), [0, 0.11, 0]));
  clockGrp.add(
    msh(new THREE.CylinderGeometry(0.36, 0.36, 0.09, 28).rotateX(Math.PI / 2), steelMat, [0, 0, 0]),
    msh(new THREE.CircleGeometry(0.32, 28), new THREE.MeshBasicMaterial({ map: clockDialTex(), toneMapped: false }), [0, 0, 0.048]),
    hourPivot,
    minPivot,
    secPivot,
    clockLight,
  );
  root.add(clockGrp);

  inkOutline(desk, { width: 0.012, min: 1.5, max: 4 });
  inkOutline(doorPivot, { width: 0.012, min: 1.5, max: 4 });

  const update = (F: number, isActive: boolean) => {
    root.visible = isActive;
    if (!isActive) return;

    // 1) Door swing -> slams shut at BEATS.doorSlam (f560)
    if (F < BEATS.doorSlam) {
      const k = Math.min(1, Math.max(0, (F - 552) / (BEATS.doorSlam - 552)));
      doorPivot.rotation.y = (1 - k) * 0.95;
    } else if (F <= BEATS.doorSlam + 14) {
      const dt = F - BEATS.doorSlam;
      doorPivot.rotation.y = 0.04 * Math.sin(dt * 1.9) * Math.exp(-dt * 0.22);
    } else {
      doorPivot.rotation.y = 0;
    }

    // 2) Tossed Wrench trajectory onto desk (f606..f614) + fluttering sheets
    if (F >= BEATS.wrenchToss) {
      deskWrench.visible = true;
      const flyT = Math.min(1, Math.max(0, (F - BEATS.wrenchToss) / (BEATS.wrenchDesk - BEATS.wrenchToss)));
      deskWrench.position.set(
        OFFICE.deskAt[0] - 0.55 + flyT * 0.65,
        OFFICE.deskTopY + 0.03 + Math.sin(flyT * Math.PI) * 0.36,
        OFFICE.deskAt[2] - 0.15 + flyT * 0.22,
      );
      deskWrench.rotation.set(0.2 * (1 - flyT), -0.4 + flyT * 1.8, (1 - flyT) * 1.1);
    } else {
      deskWrench.visible = false;
    }
    const ruffle = F >= BEATS.wrenchDesk && F <= BEATS.wrenchDesk + 24 ? Math.sin((F - BEATS.wrenchDesk) * 0.9) * Math.exp(-(F - BEATS.wrenchDesk) * 0.1) : 0;
    looseSheets.forEach((sh, i) => {
      sh.position.y = OFFICE.deskTopY + 0.008 + i * 0.004 + Math.max(0, ruffle * 0.03 * (i + 1));
      sh.rotation.z = ruffle * 0.08 * (i % 2 ? 1 : -1);
    });

    // 3) Desk Lamp flips off at f659 ("lamp")!
    const lampOn = F < BEATS.lampDark;
    toggleSwitch.rotation.x = F >= BEATS.lampFlip ? 0.55 : -0.45;
    lampPoint.intensity = lampOn ? 9.5 : 0;
    lampBulbMat.color.set(lampOn ? "#ffe29a" : "#3a3e48");
    lampCone.visible = lampOn;
    lightBeam.visible = F < BEATS.lampDark + 80;

    // 4) Storm rain outside window
    for (const rd of extRainDrops) {
      const u = rd.userData as { x: number; z: number; phase: number };
      const cyc = ((F * 0.095 + u.phase) % 1 + 1) % 1;
      rd.position.set(u.x - cyc * 0.8, 4.5 - cyc * 4.8, u.z);
    }

    // 5) Wall Clock ticking sharply past 12:00 during f739..f792
    const tickProg = Math.min(1, Math.max(0, (F - 739) / 50));
    const steppedSec = Math.floor(tickProg * 14) * 0.22; // crisp clockwork ticks
    hourPivot.rotation.z = -0.05;
    minPivot.rotation.z = 0.25 - tickProg * 0.42;
    secPivot.rotation.z = 0.45 - steppedSec;
  };

  return { group: root, update };
}
