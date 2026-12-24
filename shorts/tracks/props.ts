// Sherlock-style mystery ("tracks") · PROPS & ARCHITECTURAL MODULES using all 11 kit/atmosphere.ts craft techniques.
import * as THREE from "three";
import { worldMat } from "../../kit/light";
import { paintedWood, paintedMetal } from "../../kit/painted_wood";
import {
  alphaFoliageMat,
  applyCornerAO,
  buildFractalTree,
  createVolumetricBeam,
  displacedCliffMat,
  hdrLanternMat,
  proceduralTextures,
} from "../../kit/atmosphere";
import { frontFromRear, rearTrackZ } from "./layout";

const msh = (
  geo: THREE.BufferGeometry,
  mat: THREE.Material,
  p: [number, number, number] = [0, 0, 0],
  r: [number, number, number] = [0, 0, 0],
) => {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(...p);
  m.rotation.set(...r);
  return m;
};

const shadowed = <T extends THREE.Object3D>(g: T) => {
  g.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });
  return g;
};

/** 1. Victorian iron post lantern with HDR Bloom core + soft Volumetric haze beam. */
export const postLantern = (o: { height?: number; beam?: boolean; light?: boolean } = {}) => {
  const g = new THREE.Group();
  const h = o.height ?? 2.35;
  const iron = paintedMetal("#252a33", { rough: 0.45, metal: 0.55 });

  // Tapered cast-iron post with baked corner Ambient Occlusion at base
  const postGeo = applyCornerAO(new THREE.CylinderGeometry(0.045, 0.095, h, 10), { baseY: -h / 2, height: 0.6 });
  const aoMat = new THREE.MeshStandardMaterial({ color: "#29303b", roughness: 0.55, metalness: 0.45, vertexColors: true });
  const post = msh(postGeo, aoMat, [0, h / 2, 0]);
  g.add(post);
  g.add(msh(new THREE.CylinderGeometry(0.14, 0.17, 0.24, 10), iron, [0, 0.12, 0]));

  // Lantern housing at top
  const head = new THREE.Group();
  head.position.set(0, h + 0.05, 0);
  head.add(msh(new THREE.CylinderGeometry(0.02, 0.19, 0.14, 6), iron, [0, 0.22, 0]));
  head.add(msh(new THREE.CylinderGeometry(0.15, 0.11, 0.05, 6), iron, [0, -0.02, 0]));
  // Four corner struts
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    head.add(msh(new THREE.CylinderGeometry(0.009, 0.009, 0.22, 6), iron, [Math.cos(a) * 0.11, 0.1, Math.sin(a) * 0.11]));
  }
  shadowed(g);

  // HDR glowing lantern glass core (casts no shadow, blooms cleanly under createBloomPipeline)
  const core = msh(new THREE.CylinderGeometry(0.085, 0.075, 0.17, 10), hdrLanternMat("#ffbe55", 3.3), [0, 0.1, 0]);
  head.add(core);

  if (o.beam !== false) {
    const beam = createVolumetricBeam({ topRadius: 0.14, bottomRadius: 1.45, length: 2.9, color: "#ffd896", opacity: 0.10 });
    beam.position.set(0, 0.08, 0);
    head.add(beam);
  }
  if (o.light) {
    const pl = new THREE.PointLight("#ffba62", 2.2, 7.5, 1.8);
    pl.position.set(0, 0.1, 0);
    head.add(pl);
  }
  g.add(head);
  return g;
};

/** 2. Vintage Victorian bicycle with rolling spoked wheels & dark frame. */
export const vintageBicycle = (frameColor = "#24576b") => {
  const g = new THREE.Group();
  const metal = paintedMetal(frameColor, { rough: 0.38, metal: 0.5 });
  const chrome = paintedMetal("#c8d0d8", { rough: 0.25, metal: 0.85 });
  const rubber = worldMat("#1e2024", { shine: 0.15 });
  const leather = worldMat("#6d3f22", { shine: 0.25 });

  const makeWheel = () => {
    const wg = new THREE.Group();
    const tire = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.032, 10, 28), rubber);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.295, 0.014, 8, 28), chrome);
    wg.add(tire, rim);
    for (let i = 0; i < 6; i++) {
      const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.58, 5), chrome);
      sp.rotation.z = (i * Math.PI) / 6;
      wg.add(sp);
    }
    return wg;
  };

  const rearW = makeWheel();
  rearW.position.set(-0.52, 0.34, 0);
  const frontW = makeWheel();
  frontW.position.set(0.52, 0.34, 0);
  g.add(rearW, frontW);

  // Frame diamond + fork + handlebar + leather saddle
  const tube = (a: [number, number, number], b: [number, number, number], r = 0.02, mat: THREE.Material = metal) => {
    const va = new THREE.Vector3(...a);
    const vb = new THREE.Vector3(...b);
    const len = va.distanceTo(vb);
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 8), mat);
    mesh.position.copy(va).lerp(vb, 0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize());
    return mesh;
  };

  g.add(
    tube([-0.52, 0.34, 0], [-0.08, 0.35, 0], 0.018),
    tube([-0.52, 0.34, 0], [-0.22, 0.82, 0], 0.018),
    tube([-0.08, 0.35, 0], [-0.22, 0.88, 0], 0.021),
    tube([-0.08, 0.35, 0], [0.34, 0.78, 0], 0.021),
    tube([-0.22, 0.82, 0], [0.34, 0.78, 0], 0.02),
    tube([0.52, 0.34, 0], [0.30, 0.96, 0], 0.02, chrome),
    tube([0.30, 0.96, -0.18], [0.30, 0.96, 0.18], 0.016, chrome),
  );
  const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.06, 0.12), leather);
  saddle.position.set(-0.23, 0.91, 0);
  g.add(saddle);

  shadowed(g);
  return { group: g, rearW, frontW };
};

/** 3. Displacement-mapped cracked cliff monolith for the gorge walls. */
export const crackedCliff = (w: number, h: number, seed: number) => {
  const geo = new THREE.PlaneGeometry(w, h, 42, 32);
  // Subtle amphitheater curve + corner AO at cliff base
  const pos = geo.getAttribute("position");
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    pos.setZ(i, 0.65 * Math.sin((x / w) * Math.PI) + 0.15 * Math.cos(y * 0.7));
  }
  geo.computeVertexNormals();
  const mat = displacedCliffMat({ displacementScale: 0.78, repeat: [2, 2], seed });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
};

/** 4. Alpha-masked fern & vine cluster along rocks/railings. */
export const fernCluster = (seed = 13, scale = 1.0) => {
  const g = new THREE.Group();
  const mat = alphaFoliageMat("fern", seed);
  const geo = new THREE.PlaneGeometry(0.75 * scale, 0.85 * scale);
  geo.translate(0, 0.42 * scale, 0);
  for (let i = 0; i < 4; i++) {
    const card = new THREE.Mesh(geo, mat);
    card.rotation.y = (i * Math.PI) / 2 + 0.3;
    card.rotation.x = 0.35;
    card.castShadow = true;
    g.add(card);
  }
  return g;
};

export const hangingVines = (width: number, seed = 29) => {
  const mat = alphaFoliageMat("vine", seed);
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, 1.8), mat);
  mesh.castShadow = true;
  return mesh;
};

/** 5. Build a continuous 3D mud/glowing track ribbon from curve points. */
export const trackRibbon = (
  pts: [number, number][],
  y: number,
  radius: number,
  color: string,
  emissive?: string,
  emissiveIntensity = 0,
) => {
  // Build at y = 0, flatten cross-section, THEN translate to target y so geometry never drops below the surface!
  const curve = new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, 0, z)));
  const geo = new THREE.TubeGeometry(curve, 64, radius, 8, false);
  geo.scale(1, 0.42, 1);
  geo.translate(0, y, 0);
  const mat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(color),
    roughness: 0.65,
    metalness: 0.05,
    ...(emissive ? { emissive: new THREE.Color(emissive), emissiveIntensity } : {}),
  });
  const m = new THREE.Mesh(geo, mat);
  m.receiveShadow = true;
  return m;
};

/** Helper to sample bridge or diagram bicycle curves consistently from layout.ts math. */
export const sampleBikeCurves = (x0: number, x1: number, n = 48, wobbleFreq = 2.6, wobbleAmp = 0.14) => {
  const rear: [number, number][] = [];
  const front: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n;
    rear.push([x, rearTrackZ(x)]);
    const [fx, fz] = frontFromRear(x);
    front.push([fx, fz + Math.sin(x * wobbleFreq) * wobbleAmp]);
  }
  return { rear, front };
};

/** 6. Brass Pocket Magnifying Glass. */
export const brassMagnifier = (radius = 0.17) => {
  const g = new THREE.Group();
  const brass = paintedMetal("#d8a43c", { rough: 0.28, metal: 0.8 });
  const handleMat = worldMat("#4f2b18", { shine: 0.35 });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.018, 12, 32), brass);
  ring.rotation.x = Math.PI / 2;
  const glass = new THREE.Mesh(
    new THREE.CylinderGeometry(radius - 0.01, radius - 0.01, 0.012, 24),
    new THREE.MeshStandardMaterial({ color: "#dff4ff", transparent: true, opacity: 0.24, roughness: 0.08, metalness: 0.1 }),
  );
  const neck = msh(new THREE.CylinderGeometry(0.014, 0.018, 0.08, 10), brass, [0, 0, radius + 0.04], [Math.PI / 2, 0, 0]);
  const grip = msh(new THREE.CylinderGeometry(0.022, 0.016, 0.22, 12), handleMat, [0, 0, radius + 0.18], [Math.PI / 2, 0, 0]);
  g.add(ring, glass, neck, grip);
  shadowed(g);
  return g;
};

/** 7. Zone B: Detective's Illuminated Mud-Slab Drafting Table (physicalized 3D tractrix diagram). */
export const buildDiagramDesk = () => {
  const g = new THREE.Group();
  const oak = paintedWood({ base: "#7a5232", width: 0.22, metres: 1.6, grain: 1.6, seed: 44 });
  const deskMat = new THREE.MeshStandardMaterial({ color: "#5f4128", roughness: 0.85, vertexColors: true });

  // Table top (y = 0.86..0.92) + AO legs
  const top = msh(new THREE.BoxGeometry(2.8, 0.07, 1.85), oak, [0, 0.885, 0]);
  top.castShadow = top.receiveShadow = true;
  g.add(top);
  for (const sx of [-1.2, 1.2]) {
    for (const sz of [-0.75, 0.75]) {
      const legGeo = applyCornerAO(new THREE.BoxGeometry(0.11, 0.85, 0.11), { baseY: -0.425, height: 0.3 });
      const leg = msh(legGeo, deskMat, [sx, 0.425, sz]);
      leg.castShadow = leg.receiveShadow = true;
      g.add(leg);
    }
  }

  // Sculpted wet mud test slab resting on brass-cornered survey tray (y = 0.915..0.955, top = 0.955)
  const mudTex = proceduralTextures("mud", { size: 1024, seed: 77, repeat: [2, 1.5] });
  const slab = msh(
    new THREE.BoxGeometry(2.35, 0.04, 1.38),
    new THREE.MeshStandardMaterial({
      map: mudTex.map,
      bumpMap: mudTex.bumpMap,
      bumpScale: 0.025,
      roughnessMap: mudTex.roughnessMap,
      roughness: 0.85,
    }),
    [0, 0.935, 0],
  );
  slab.receiveShadow = true;
  g.add(slab);

  // Brass corner plaques & parchment blueprint corner label (facing +Z camera cleanly)
  const labelCv = document.createElement("canvas");
  labelCv.width = 512;
  labelCv.height = 160;
  const ctx = labelCv.getContext("2d")!;
  ctx.fillStyle = "#eee3c8";
  ctx.fillRect(0, 0, 512, 160);
  ctx.strokeStyle = "#3a2e22";
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 496, 144);
  ctx.fillStyle = "#241d18";
  ctx.font = "bold 40px Georgia, serif";
  ctx.fillText("WEST  <---   BRIDGE RUTS   --->  EAST", 24, 62);
  ctx.font = "bold 30px monospace";
  ctx.fillStyle = "#8a3220";
  ctx.fillText("REAR = SMOOTH DEEP   |   FRONT = STEER", 24, 118);
  const labelTex = new THREE.CanvasTexture(labelCv);
  labelTex.colorSpace = THREE.SRGBColorSpace;
  const placard = msh(
    new THREE.PlaneGeometry(1.05, 0.32),
    new THREE.MeshStandardMaterial({ map: labelTex, roughness: 0.8 }),
    [-0.45, 0.962, -0.51],
    [-Math.PI / 2, 0, 0],
  );
  g.add(placard);

  // Exact raised curved rear (bright glowing amber) & front (crisp emerald) tracks clearly above slab top (y = 0.955)
  const xStart = -0.95;
  const xEnd = 0.95;
  const rearPts: [number, number][] = [];
  const frontPts: [number, number][] = [];
  for (let i = 0; i <= 50; i++) {
    const x = xStart + ((xEnd - xStart) * i) / 50;
    const rz = 0.14 * Math.sin(x * 1.45) - 0.04;
    const sl = 0.14 * 1.45 * Math.cos(x * 1.45);
    const L = 0.62;
    const n = Math.hypot(1, sl);
    rearPts.push([x, rz]);
    const fx = x - L / n;
    const fz = rz - (L * sl) / n + 0.095 * Math.sin(x * 5.2 + 0.4);
    frontPts.push([fx, fz]);
  }

  const rearMesh = trackRibbon(rearPts, 0.962, 0.026, "#f29b38", "#ff9d3b", 1.15);
  const frontMesh = trackRibbon(frontPts, 0.959, 0.020, "#32c4a2", "#3ad1ad", 0.75);
  rearMesh.castShadow = frontMesh.castShadow = true;
  g.add(frontMesh, rearMesh);

  // Raised brass distance pins along the curves
  const brassPinMat = hdrLanternMat("#ffe27a", 2.2);
  for (const [px, pz] of [frontPts[10], frontPts[25], frontPts[38]]) {
    const pin = msh(new THREE.CylinderGeometry(0.015, 0.015, 0.036, 10), brassPinMat, [px, 0.972, pz]);
    g.add(pin);
  }

  // Animated wooden ruler (bike frame stick) hinged at rear point x = 0.25
  const rx0 = 0.25;
  const rz0 = 0.14 * Math.sin(rx0 * 1.45) - 0.04;
  const sl0 = 0.14 * 1.45 * Math.cos(rx0 * 1.45);
  const westYaw = Math.atan2(-sl0, -1);
  const eastYaw = Math.atan2(sl0, 1);

  const rulerGroup = new THREE.Group();
  rulerGroup.position.set(rx0, 1.005, rz0);
  const stick = msh(
    new THREE.BoxGeometry(0.64, 0.024, 0.058),
    paintedWood({ base: "#e2b268", width: 0.06, metres: 0.6, grain: 1.5, seamWidth: 0.004 }),
    [0.31, 0, 0],
  );
  stick.castShadow = true;
  const pinMat = hdrLanternMat("#ffda66", 2.8);
  const tipPin = msh(new THREE.CylinderGeometry(0.026, 0.026, 0.05, 14), pinMat, [0.62, 0.02, 0]);
  rulerGroup.add(stick, tipPin);
  g.add(rulerGroup);

  // Magnifying glass hovering right above the crossing zone
  const mag = brassMagnifier(0.18);
  mag.position.set(-0.08, 1.15, 0.04);
  mag.rotation.set(0.1, 0.45, 0);
  g.add(mag);

  // Gooseneck brass desk lamp at top-left casting volumetric beam & HDR bloom
  const lamp = new THREE.Group();
  lamp.position.set(-1.12, 0.92, -0.58);
  const brass = paintedMetal("#d8a43c", { rough: 0.3, metal: 0.75 });
  lamp.add(msh(new THREE.CylinderGeometry(0.11, 0.13, 0.04, 14), brass, [0, 0.02, 0]));
  lamp.add(msh(new THREE.CylinderGeometry(0.02, 0.024, 0.85, 8), brass, [0, 0.42, 0]));
  const shade = msh(new THREE.ConeGeometry(0.18, 0.18, 16, 1, true), brass, [0.22, 0.78, 0.18], [0, 0, -0.65]);
  const bulb = msh(new THREE.SphereGeometry(0.065, 12, 12), hdrLanternMat("#ffd278", 3.5), [0.2, 0.73, 0.16]);
  const beam = createVolumetricBeam({ topRadius: 0.12, bottomRadius: 1.05, length: 1.65, color: "#ffd898", opacity: 0.16 });
  beam.position.set(0.2, 0.73, 0.16);
  beam.rotation.set(0.18, 0, 0.35);
  const pt = new THREE.PointLight("#ffc470", 2.4, 5.5, 1.8);
  pt.position.set(0.2, 0.72, 0.16);
  lamp.add(shade, bulb, beam, pt);
  g.add(lamp);

  return {
    group: g,
    rulerGroup,
    tipPinMat: pinMat,
    mag,
    westYaw,
    eastYaw,
    update: (F: number) => {
      // Lower ruler at Shot 8 (f757..841), test East (f951..1003), flip West (f1004..1065)
      const drop = F < 757 ? 0.55 : F < 790 ? 0.55 * (1 - (F - 757) / 33) : 0;
      rulerGroup.position.y = 0.99 + drop;
      const flipK = F < 951 ? 0 : F < 1004 ? 0 : Math.min(1, (F - 1004) / 14);
      // Shot 8-9 holds along true west dir slightly lifted / checking, Shot 10 snaps east (miss), Shot 11 snaps west (hit!)
      if (F >= 951 && F < 1004) {
        rulerGroup.rotation.y = eastYaw;
        pinMat.color.set("#ff4238").multiplyScalar(2.6);
      } else {
        const startYaw = F < 1004 ? westYaw : eastYaw;
        const t = F >= 1004 ? flipK : 1;
        rulerGroup.rotation.y = THREE.MathUtils.lerp(startYaw, westYaw, t);
        pinMat.color.set("#ffda66").multiplyScalar(F >= 1004 ? 3.2 : 2.2);
      }
      mag.position.x = -0.08 + 0.08 * Math.sin(F * 0.04);
      mag.position.y = 1.12 + 0.015 * Math.cos(F * 0.06);
    },
  };
};

/** 8. Zone C: Manor Stables Courtyard with procedural cobbles, timber doors, fractal oak & blooming lantern. */
export const buildManorStables = () => {
  const g = new THREE.Group();
  const cob = proceduralTextures("cobble", { size: 512, seed: 55, repeat: [5, 4] });
  const ground = msh(
    new THREE.PlaneGeometry(18, 16),
    new THREE.MeshStandardMaterial({ map: cob.map, bumpMap: cob.bumpMap, bumpScale: 0.03, roughnessMap: cob.roughnessMap, roughness: 0.85 }),
    [0, 0, 0],
    [-Math.PI / 2, 0, 0],
  );
  ground.receiveShadow = true;
  g.add(ground);

  const brickTex = proceduralTextures("cliff", { size: 512, seed: 91, repeat: [4, 2], tint: "#9e7c72" });
  const wallGeo = applyCornerAO(new THREE.BoxGeometry(10, 4.4, 0.5), { baseY: -2.2, height: 0.9 });
  const wall = msh(
    wallGeo,
    new THREE.MeshStandardMaterial({ map: brickTex.map, bumpMap: brickTex.bumpMap, bumpScale: 0.03, roughness: 0.9, vertexColors: true }),
    [0.5, 2.2, -2.6],
  );
  wall.castShadow = wall.receiveShadow = true;
  g.add(wall);

  // Timber carriage stable doors with cross braces, roof overhang & hay bales
  const doorMat = paintedWood({ base: "#8b5a36", width: 0.24, metres: 2.2, grain: 1.5, seed: 12 });
  const frameMat = paintedWood({ base: "#472c1a", width: 0.16, metres: 1.2, grain: 1.2, seed: 19 });
  const door = msh(new THREE.BoxGeometry(2.6, 2.75, 0.14), doorMat, [1.4, 1.375, -2.30]);
  door.castShadow = door.receiveShadow = true;
  g.add(door);
  g.add(
    msh(new THREE.BoxGeometry(2.9, 0.22, 0.22), frameMat, [1.4, 2.82, -2.28]),
    msh(new THREE.BoxGeometry(0.14, 2.75, 0.18), frameMat, [0.1, 1.375, -2.27]),
    msh(new THREE.BoxGeometry(0.14, 2.75, 0.18), frameMat, [2.7, 1.375, -2.27]),
    msh(new THREE.BoxGeometry(0.08, 2.75, 0.18), frameMat, [1.4, 1.375, -2.25]),
  );
  // Hay bale & wooden crate beside stable door (foreground/midground texture & shadow punch)
  const hayMat = worldMat("#cfa854", { shine: 0 });
  const hay = msh(new THREE.BoxGeometry(0.85, 0.55, 0.65), hayMat, [2.85, 0.275, -1.95], [0, 0.18, 0]);
  hay.castShadow = hay.receiveShadow = true;
  g.add(hay);

  // Readable world sign "MANOR STABLES"
  const sCv = document.createElement("canvas");
  sCv.width = 512;
  sCv.height = 128;
  const sc = sCv.getContext("2d")!;
  sc.fillStyle = "#2b2019";
  sc.fillRect(0, 0, 512, 128);
  sc.strokeStyle = "#d9a94e";
  sc.lineWidth = 6;
  sc.strokeRect(8, 8, 496, 112);
  sc.fillStyle = "#f4e5c8";
  sc.font = "bold 46px Georgia, serif";
  sc.textAlign = "center";
  sc.fillText("MANOR STABLES", 256, 78);
  const sTex = new THREE.CanvasTexture(sCv);
  sTex.colorSpace = THREE.SRGBColorSpace;
  g.add(msh(new THREE.PlaneGeometry(2.3, 0.56), new THREE.MeshStandardMaterial({ map: sTex, roughness: 0.75 }), [1.4, 3.35, -2.32]));

  // Hanging blooming iron wall lantern & beam
  const lamp = postLantern({ height: 0.4, beam: true, light: true });
  lamp.position.set(-0.25, 2.55, -2.05);
  g.add(lamp);

  // Fractal oak tree flanking the left side of courtyard
  const oak = buildFractalTree({ seed: 303, height: 1.8, trunkRadius: 0.21, depth: 3 });
  oak.position.set(-3.3, 0, -1.8);
  g.add(oak);

  return g;
};
