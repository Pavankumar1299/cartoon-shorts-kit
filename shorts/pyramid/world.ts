// The Pyramid That Was Already Ancient · WORLD: Place A (Egypt Pyramid), Place B (Scroll of Kings), Place C (45 Century Strip + Moon Rocket).
import * as THREE from "three";
import { staticFile } from "remotion";
import { Builder } from "../../kit/builder";
import { inkOutline, INK } from "../../kit/ink";
import { texBase, texturesReady } from "../../kit/materials";
import { paintedWood } from "../../kit/painted_wood";
import { cloth, sailDrawing, type Cloth } from "../../kit/cloth";
import { worldMat } from "../../kit/light";
import { applySiteLight } from "../../kit/character/paint";
import { makeHat } from "../../kit/character/hats";
import { mountLights, skyUrls } from "./lights";
import {
  D_SCALE, PLACE_A, PLACE_B, PLACE_C,
  PYRAMID_AT, PYRAMID_BASE, PYRAMID_HEIGHT,
  CAMEL_AT, STATUE_AT, TENT_AT, GUEST_PLAZA, BEATS,
} from "./layout";

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const ramp = (f: number, a: number, b: number) => clamp01((f - a) / Math.max(1e-4, b - a));

function sandFloorTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const g = c.getContext("2d")!;
  g.fillStyle = "#d5cbb6";
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 24; i++) {
    const y = (i / 24) * 512;
    g.strokeStyle = i % 2 === 0 ? "rgba(246,240,226,0.22)" : "rgba(142,128,104,0.16)";
    g.lineWidth = 6;
    g.beginPath();
    for (let x = 0; x <= 512; x += 32) {
      const yy = y + Math.sin((x / 512) * Math.PI * 2 + i) * 9;
      if (x === 0) g.moveTo(x, yy); else g.lineTo(x, yy);
    }
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(22, 22);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function stonePlazaTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const g = c.getContext("2d")!;
  g.fillStyle = "#d8d0be";
  g.fillRect(0, 0, 512, 512);
  const rows = 4, cols = 4, rw = 512 / cols, rh = 512 / rows;
  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      const shade = 0.93 + ((r * 7 + col * 13) % 5) * 0.028;
      const cc = new THREE.Color("#dcd4c2").multiplyScalar(shade);
      g.fillStyle = `#${cc.getHexString()}`;
      const x = ((col + (r % 2) * 0.5) * rw) % 512;
      g.fillRect(x, r * rh, rw - 4, rh - 4);
      g.fillRect(x - 512, r * rh, rw - 4, rh - 4);
    }
  }
  g.strokeStyle = "rgba(86,74,56,0.48)";
  g.lineWidth = 4;
  for (let r = 0; r < rows; r++) {
    g.beginPath(); g.moveTo(0, r * rh); g.lineTo(512, r * rh); g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(4, 5);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Painted papyrus scroll canvas with hundreds of tiny stylized ancient kings in neat rows. */
function kingsScrollTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 512;
  const g = c.getContext("2d")!;
  g.fillStyle = "#f4dfb0";
  g.fillRect(0, 0, 1024, 512);
  g.strokeStyle = "#b87c38";
  g.lineWidth = 10;
  g.strokeRect(8, 8, 1008, 496);
  const rows = 8, cols = 20;
  for (let r = 0; r < rows; r++) {
    const y = 38 + r * 56;
    g.strokeStyle = "rgba(130,85,40,0.35)";
    g.lineWidth = 2;
    g.beginPath(); g.moveTo(20, y + 26); g.lineTo(1004, y + 26); g.stroke();
    for (let col = 0; col < cols; col++) {
      const x = 36 + col * 48;
      // tiny king figure + gold crown + robe
      g.fillStyle = (r + col) % 3 === 0 ? "#2155B8" : (r + col) % 3 === 1 ? "#C8382B" : "#0E857F";
      g.fillRect(x - 6, y - 4, 12, 22);
      g.fillStyle = "#FFF4E6";
      g.beginPath(); g.arc(x, y - 10, 7, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#F2B92E";
      g.fillRect(x - 6, y - 20, 12, 6);
      g.strokeStyle = "#321D26";
      g.lineWidth = 1.5;
      g.strokeRect(x - 6, y - 4, 12, 22);
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping;
  t.repeat.set(3, 1);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function signBoard(text: string, bg: string, fg: string, border: string, w = 1.05, h = 0.36): THREE.Mesh {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 192;
  const g = c.getContext("2d")!;
  g.fillStyle = bg;
  g.fillRect(0, 0, 512, 192);
  g.strokeStyle = border;
  g.lineWidth = 14;
  g.strokeRect(10, 10, 492, 172);
  g.fillStyle = fg;
  const px = text.length > 10 ? 48 : 60;
  g.font = `900 ${px}px Arial Black, Arial, sans-serif`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(text, 256, 98);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  const mat = new THREE.MeshStandardMaterial({
    map: tex,
    emissive: new THREE.Color("#ffffff"),
    emissiveMap: tex,
    emissiveIntensity: 0.44,
    roughness: 0.72,
  });
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.05), mat);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

/** Stylized desert camel built from primitives (Builder + inkOutline). */
function buildCamel(): THREE.Group {
  const fur = worldMat("#d49b56", { shine: 0.06 });
  const furDark = worldMat("#b47d3d", { shine: 0.05 });
  const saddle = worldMat("#2155B8", { shine: 0.1 });
  const trim = worldMat("#F2B92E", { shine: 0.25 });
  const eyeM = worldMat("#2a171c", { shine: 0.3 });

  const B = new Builder();
  B.ball(0.46, fur, 0, 1.15, 0, [1.45, 0.92, 0.72]);
  B.ball(0.32, fur, -0.05, 1.56, 0, [0.95, 0.95, 0.65]);
  B.box(0.62, 0.28, 0.72, saddle, -0.05, 1.48, 0, 0.06);
  B.box(0.68, 0.08, 0.75, trim, -0.05, 1.35, 0, 0.02);
  B.cyl(0.16, 0.72, fur, 0.64, 1.45, 0, [0, 0, -0.58], 12, 0.12);
  B.ball(0.22, fur, 0.96, 1.82, 0, [1.25, 0.85, 0.78]);
  B.ball(0.14, furDark, 1.18, 1.78, 0, [1.0, 0.78, 0.7]);
  for (const sz of [-0.14, 0.14]) {
    B.ball(0.055, furDark, 0.88, 1.98, sz, [0.6, 1.2, 0.5]);
    B.ball(0.032, eyeM, 1.04, 1.88, sz * 1.1);
  }
  for (const [lx, lz] of [[-0.42, -0.22], [-0.42, 0.22], [0.4, -0.22], [0.4, 0.22]]) {
    B.cyl(0.075, 0.95, furDark, lx, 0.48, lz, [0, 0, 0], 10, 0.095);
    B.ball(0.09, furDark, lx + 0.03, 0.05, lz, [1.2, 0.5, 0.9]);
  }
  B.cyl(0.035, 0.42, furDark, -0.68, 1.0, 0, [0, 0, 0.45], 8);
  return B.done();
}

export type PyramidWorld = ReturnType<typeof mountPyramidWorld>;

export const mountPyramidWorld = (scene: THREE.Scene, gl: THREE.WebGLRenderer) => {
  texBase(staticFile("tex/"));
  gl.toneMapping = THREE.NeutralToneMapping;
  gl.toneMappingExposure = 1.0;
  gl.localClippingEnabled = true;

  const root = new THREE.Group();
  const L = mountLights(scene, gl);
  const cloths: Cloth[] = [];

  const sandM = worldMat("#d5cbb6", { shine: 0.03, map: sandFloorTex() });
  const plazaM = worldMat("#dcd4c2", { shine: 0.06, map: stonePlazaTex() });
  const stoneM = worldMat("#d8ceb8", { shine: 0.05 });
  const stoneDark = worldMat("#b2a58c", { shine: 0.05 });
  const goldM = worldMat("#f3c33e", { shine: 0.45 });
  const turqM = worldMat("#189ba6", { shine: 0.2 });
  const redM = worldMat("#d63a2c", { shine: 0.15 });
  const grassM = worldMat("#6d8b3e", { shine: 0.05 });
  const wood = paintedWood({ base: "#9a6c44", width: 0.16, metres: 1.4, seed: 11 });

  // ==================== PLACE A: DESERT AT THE PYRAMID (0,0,0) ====================
  const placeA = new THREE.Group();
  placeA.position.set(...PLACE_A);
  root.add(placeA);

  const groundA = new THREE.Mesh(new THREE.CircleGeometry(180, 48).rotateX(-Math.PI / 2), sandM);
  groundA.position.y = -0.04;
  groundA.receiveShadow = true;
  groundA.userData.noInk = true;
  placeA.add(groundA);

  const duneM = worldMat("#c9beaa", { shine: 0.04 });
  const dunes = new Builder();
  dunes.ball(14, duneM, -26, -2.8, -32, [1.8, 0.28, 1.2]);
  dunes.ball(18, duneM, 28, -3.5, -36, [2.1, 0.32, 1.3]);
  dunes.ball(10, duneM, 16, -2.0, -14, [1.6, 0.24, 1.1]);
  const duneMesh = dunes.done(false);
  duneMesh.userData.noInk = true;
  placeA.add(duneMesh);

  const B = new Builder();
  B.box(11.5, 0.14, 15.0, plazaM, 0, -0.07, -3.2, 0.03);
  B.box(0.45, 0.32, 14.0, stoneDark, -3.8, 0.14, -3.5, 0.03);
  B.box(0.45, 0.32, 14.0, stoneDark, 3.8, 0.14, -3.5, 0.03);
  B.box(1.1, 0.62, 0.9, stoneM, -2.9, 0.31, -0.45, 0.04, [0, 0.18, 0]);
  B.box(0.8, 0.44, 0.75, stoneDark, 2.75, 0.22, -0.9, 0.03, [0, -0.25, 0]);
  B.cyl(0.05, 1.35, wood, 2.05, 0.67, -3.6, [0, 0, 0], 10);
  B.cyl(0.05, 1.35, wood, -2.45, 0.67, -1.5, [0, 0, 0], 10);
  B.cyl(0.05, 1.25, wood, 3.4, 0.62, -5.0, [0, 0, 0], 10);
  // Desert scrub grass tufts & pebbles along plaza curb (micro-detail)
  for (const [gx, gz] of [[-3.3, -0.8], [-3.4, -2.6], [3.3, -1.8], [3.2, -3.9], [-2.1, -4.6]] as const) {
    for (let k = 0; k < 5; k++) {
      const a = (k - 2) * 0.28;
      B.box(0.05, 0.24 + (k % 2) * 0.08, 0.03, grassM, gx + Math.sin(k) * 0.14, 0.12, gz + Math.cos(k) * 0.12, 0.01, [0, a, a * 0.6]);
    }
  }
  placeA.add(B.done());

  // Hero Pyramid
  const pyrB = new Builder();
  const tiers = 16;
  for (let i = 0; i < tiers; i++) {
    const t = i / tiers;
    const w = PYRAMID_BASE * (1 - t);
    const h = (PYRAMID_HEIGHT / tiers) * 1.03;
    const y = t * PYRAMID_HEIGHT + h / 2;
    const m = i === tiers - 1 ? goldM : i % 2 === 0 ? stoneM : stoneDark;
    pyrB.box(w, h, w, m, 0, y, 0, 0.05);
  }
  const tipGeo = new THREE.ConeGeometry(1.45, 2.2, 4);
  tipGeo.rotateY(Math.PI / 4);
  pyrB.put(tipGeo, goldM, [0, PYRAMID_HEIGHT + 0.9, 0]);
  const pyramid = pyrB.done();
  pyramid.position.set(PYRAMID_AT[0], 0, PYRAMID_AT[1]);
  pyramid.rotation.y = 0.26;
  placeA.add(pyramid);

  // Desert bird on pyramid tip (flies off f128-175, returns f1830-1868)
  const birdB = new Builder();
  const birdM = worldMat("#fff9ee", { shine: 0.1 });
  const beakM = worldMat("#e88c28", { shine: 0.2 });
  birdB.ball(0.22, birdM, 0, 0, 0, [1.4, 0.85, 0.75]);
  birdB.box(0.55, 0.08, 0.9, birdM, -0.1, 0.08, 0, 0.02);
  birdB.ball(0.12, birdM, 0.28, 0.14, 0);
  birdB.box(0.18, 0.05, 0.05, beakM, 0.42, 0.14, 0, 0.01);
  const bird = birdB.done();
  bird.position.set(PYRAMID_AT[0], PYRAMID_HEIGHT + 2.08, PYRAMID_AT[1]);
  bird.rotation.y = -0.35;
  placeA.add(bird);

  // Statue + Tent
  const statB = new Builder();
  statB.box(1.9, 0.8, 3.2, stoneDark, 0, 0.4, 0, 0.05);
  statB.box(1.1, 1.1, 2.2, stoneM, 0, 1.2, 0.1, 0.08);
  statB.ball(0.65, stoneM, 0, 2.1, 0.85, [0.9, 1.05, 0.9]);
  statB.box(1.4, 1.0, 0.45, stoneDark, 0, 2.05, 0.7, 0.06);
  const statue = statB.done();
  statue.position.set(STATUE_AT[0], 0, STATUE_AT[1]);
  statue.rotation.y = -0.55;
  placeA.add(statue);

  const tentB = new Builder();
  for (const [tx, tz] of [[-1.1, -1.0], [1.1, -1.0], [-1.1, 1.0], [1.1, 1.0]]) {
    tentB.cyl(0.05, 2.2, wood, tx, 1.1, tz, [0, 0, 0], 8);
  }
  const tentFrame = tentB.done();
  tentFrame.position.set(TENT_AT[0], 0, TENT_AT[1]);
  tentFrame.rotation.y = 0.35;
  const canopy = cloth({
    corners: [[-1.3, 0], [1.3, 0], [1.3, 2.2], [-1.3, 2.2]],
    drawing: sailDrawing({ color: "#f2e2c2", cloths: 6 }),
    belly: 0.22,
    wind: 0.45,
  });
  canopy.position.set(0, 2.2, -1.1);
  canopy.rotation.x = -Math.PI / 2;
  tentFrame.add(canopy);
  cloths.push(canopy);
  placeA.add(tentFrame);

  // Camel (laughs & sits f348-403, tumbles f1600-1645, stands & bows f1739-1775)
  const camel = buildCamel();
  camel.position.set(CAMEL_AT[0], 0, CAMEL_AT[1]);
  camel.rotation.y = -2.35;
  placeA.add(camel);

  // Place A signs
  const s1 = signBoard("GREAT PYRAMID", "#4b2e1a", "#ffe388", "#d49b38", 1.12, 0.36);
  s1.position.set(2.05, 1.25, -3.58);
  s1.rotation.y = -0.22;
  const s2 = signBoard("NO CLIMBING", "#9c2d24", "#fff5db", "#f2b92e", 0.98, 0.34);
  s2.position.set(-2.45, 1.25, -1.48);
  s2.rotation.y = 0.28;
  const s3 = signBoard("OLD STATUE", "#4b2e1a", "#ffe388", "#d49b38", 0.96, 0.34);
  s3.position.set(3.4, 1.15, -4.98);
  s3.rotation.y = -0.45;
  const s4 = signBoard("ROYAL RAMP", "#2155B8", "#ffe388", "#f2b92e", 1.05, 0.36);
  s4.position.set(-2.9, 0.82, -0.42);
  s4.rotation.y = 0.18;
  placeA.add(s1, s2, s3, s4);

  // Animated pebble (flicked at f257)
  const pebble = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), stoneDark);
  pebble.visible = false;
  placeA.add(pebble);

  // Animated flying straw hat (falls off Guest at f1690-1735)
  const flyingHat = makeHat({ t: "straw", color: "#E8C15A", band: "#C8382B" }, [0.6, 0.6, 0.5]);
  flyingHat.scale.setScalar(D_SCALE);
  flyingHat.visible = false;
  flyingHat.userData.noInk = true;
  placeA.add(flyingHat);

  // "HER THRONE" glowing stone marker for Climax shot (f1557-1677)
  const throneSlab = new THREE.Group();
  throneSlab.add(
    new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.14, 1.1), goldM),
  );
  const throneSign = signBoard("HER THRONE", "#2155B8", "#ffe680", "#f2b92e", 1.1, 0.32);
  throneSign.position.set(0, 0.22, -0.45);
  throneSlab.add(throneSign);
  throneSlab.position.set(-0.52, 0.05, 0.55);
  throneSlab.visible = false;
  placeA.add(throneSlab);

  // ==================== PLACE B: SCROLL ON THE SAND (200,0,0) ====================
  const placeB = new THREE.Group();
  placeB.position.set(...PLACE_B);
  root.add(placeB);

  const groundB = new THREE.Mesh(new THREE.PlaneGeometry(40, 26).rotateX(-Math.PI / 2), sandM);
  groundB.position.y = -0.02;
  groundB.receiveShadow = true;
  groundB.userData.noInk = true;
  placeB.add(groundB);

  const scrollTex = kingsScrollTex();
  const scrollMat = new THREE.MeshStandardMaterial({ map: scrollTex, roughness: 0.78 });
  const scrollMatEdge = worldMat("#e4c588", { shine: 0.05 });

  // Unrolled scroll strip (scales dynamically along +x from x = -4.5)
  const scrollStrip = new THREE.Mesh(new THREE.BoxGeometry(1, 0.04, 2.2), scrollMat);
  scrollStrip.position.set(-4.5, 0.04, 0);
  scrollStrip.receiveShadow = true;
  placeB.add(scrollStrip);

  // Rolling papyrus cylinder at the advancing front edge
  const scrollRoll = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 2.28, 20).rotateX(Math.PI / 2), scrollMatEdge);
  scrollRoll.position.set(-4.5, 0.29, 0);
  scrollRoll.castShadow = true;
  placeB.add(scrollRoll);

  // Mini props along the scroll path (camel, tents, sandals) + signs
  const miniCamel = buildCamel();
  miniCamel.scale.setScalar(0.55);
  miniCamel.position.set(1.8, 0, -1.7);
  miniCamel.rotation.y = 1.1;
  placeB.add(miniCamel);

  const bProps = new Builder();
  // Mini tent + Roman sandals
  bProps.box(1.4, 1.1, 1.4, worldMat("#efe0bf", { shine: 0.04 }), 4.5, 0.55, -2.0, 0.06);
  for (const sz of [-0.22, 0.22]) {
    bProps.box(0.48, 0.06, 0.2, worldMat("#9c5e36", { shine: 0.1 }), 7.4, 0.04, sz + 1.55, 0.02);
  }
  placeB.add(bProps.done());

  const sb1 = signBoard("SCROLL OF KINGS", "#4b2e1a", "#ffe388", "#d49b38", 1.35, 0.38);
  sb1.position.set(0.2, 0.45, -1.65);
  const sb2 = signBoard("100s OF KINGS", "#2155B8", "#ffe388", "#f2b92e", 1.25, 0.36);
  sb2.position.set(4.5, 0.45, -1.65);
  placeB.add(sb1, sb2);

  // ==================== PLACE C: THE CENTURY STRIP (400,0,0) ====================
  const placeC = new THREE.Group();
  placeC.position.set(...PLACE_C);
  root.add(placeC);

  const groundC = new THREE.Mesh(new THREE.PlaneGeometry(46, 22).rotateX(-Math.PI / 2), sandM);
  groundC.position.y = -0.02;
  groundC.receiveShadow = true;
  groundC.userData.noInk = true;
  placeC.add(groundC);

  const cBase = new Builder();
  cBase.box(24, 0.08, 2.4, worldMat("#efe0b8", { shine: 0.05 }), 0, 0.03, 0, 0.02);
  // Mini pyramid at start (-10.6)
  cBase.put(new THREE.ConeGeometry(1.15, 1.35, 4).rotateY(Math.PI / 4), stoneM, [-10.8, 0.72, 0]);
  placeC.add(cBase.done());

  // 45 Century stone markers (25 pyramid->throne in gold/stone, 20 throne->moon in turquoise/gold)
  const markers: THREE.Mesh[] = [];
  for (let i = 0; i < 45; i++) {
    const isPast = i < 25;
    const x = -9.6 + i * 0.44;
    const mat = isPast ? (i % 5 === 4 ? goldM : stoneM) : (i % 5 === 4 ? goldM : turqM);
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.36, 0.85), mat);
    m.position.set(x, 0.22, 0);
    m.castShadow = true;
    m.receiveShadow = true;
    markers.push(m);
    placeC.add(m);
  }

  // Painted Moon disc + 3D Rocket at x = +11.6
  const moonGroup = new THREE.Group();
  moonGroup.position.set(11.6, 0.08, 0);
  const moonDisc = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.35, 0.1, 28), worldMat("#e4eaf6", { shine: 0.1 }));
  moonGroup.add(moonDisc);
  const rktB = new Builder();
  rktB.cyl(0.26, 0.9, worldMat("#ffffff", { shine: 0.2 }), 0, 0.65, 0, [0, 0, 0], 16);
  rktB.put(new THREE.ConeGeometry(0.27, 0.45, 16), redM, [0, 1.3, 0]);
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI * 2) / 3;
    rktB.box(0.08, 0.36, 0.28, redM, Math.cos(a) * 0.28, 0.3, Math.sin(a) * 0.28, 0.02, [0, -a, 0]);
  }
  rktB.ball(0.11, turqM, 0, 0.85, 0.22);
  const rocket = rktB.done();
  rocket.rotation.z = -0.18;
  moonGroup.add(rocket);
  placeC.add(moonGroup);

  const sc1 = signBoard("25 CENTURIES", "#4b2e1a", "#ffe388", "#d49b38", 1.35, 0.36);
  sc1.position.set(-4.5, 0.38, -1.35);
  sc1.rotation.x = -0.6;
  const sc2 = signBoard("HER THRONE", "#2155B8", "#ffe680", "#f2b92e", 1.25, 0.36);
  sc2.position.set(1.2, 0.55, -1.35);
  sc2.rotation.x = -0.5;
  const sc3 = signBoard("20 CENTURIES", "#0E857F", "#fff6d6", "#f2b92e", 1.35, 0.36);
  sc3.position.set(6.0, 0.38, -1.35);
  sc3.rotation.x = -0.6;
  const sc4 = signBoard("MOON", "#1b2848", "#ffe680", "#f2b92e", 0.9, 0.36);
  sc4.position.set(11.6, 0.45, -1.55);
  sc4.rotation.x = -0.45;
  placeC.add(sc1, sc2, sc3, sc4);

  root.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).receiveShadow = true;
  });
  inkOutline(placeA, { width: 0.02, min: 1.8, max: 5.0 });
  inkOutline(placeB, { width: 0.018, min: 1.6, max: 4.5 });
  inkOutline(placeC, { width: 0.018, min: 1.6, max: 4.5 });
  scene.add(root);

  // Characters group in Place A (in D: 1 D = 0.5 m)
  const chars = new THREE.Group();
  chars.scale.setScalar(D_SCALE);
  placeA.add(chars);

  return {
    root,
    L,
    chars,
    load: async () => {
      await L.load(skyUrls(staticFile));
      await texturesReady();
    },
    update: (F: number, cam: THREE.PerspectiveCamera) => {
      const t = 3 + F / 30;
      const kSunset = F >= 493 && F < 701 ? Math.min(1, (F - 493) / 36) : 0;
      const e = L.update(cam, kSunset);

      const flash = F >= BEATS.exaggeration && F < BEATS.exaggeration + 24
        ? Math.sin(((F - BEATS.exaggeration) / 24) * Math.PI) * 3.8
        : 0;
      L.light.sun.intensity = (3.9 - 0.2 * kSunset) + flash;
      L.light.fit(cam, 46, 22);
      cloths.forEach((c) => c.update(t, e.sun, e.sunCol, cam));
      INK.color.set("#261610");

      if (F >= 134 && F < 1818) {
        const fly = ramp(F, 134, 180);
        bird.position.set(PYRAMID_AT[0] + fly * 12, PYRAMID_HEIGHT + 2.08 + fly * 8, PYRAMID_AT[1] - fly * 6);
        bird.visible = F < 190;
      } else if (F >= 1818) {
        const ret = ramp(F, 1818, 1852);
        bird.visible = true;
        bird.position.set(PYRAMID_AT[0] + (1 - ret) * 6, PYRAMID_HEIGHT + 2.08 + (1 - ret) * 4, PYRAMID_AT[1] - (1 - ret) * 3);
      } else {
        bird.visible = true;
        bird.position.set(PYRAMID_AT[0], PYRAMID_HEIGHT + 2.08, PYRAMID_AT[1]);
      }

      const pShake = F >= BEATS.exaggeration && F < BEATS.exaggeration + 34
        ? Math.sin((F - BEATS.exaggeration) * 2.1) * 0.35 * (1 - (F - BEATS.exaggeration) / 34)
        : 0;
      pyramid.position.set(PYRAMID_AT[0] + pShake, 0, PYRAMID_AT[1]);

      if (F >= 365 && F < 396) {
        camel.position.set(CAMEL_AT[0], Math.abs(Math.sin((F - 365) * 0.6)) * 0.14, CAMEL_AT[1]);
        camel.rotation.set(0, -2.35, 0);
      } else if (F >= 396 && F < 1589) {
        const sit = ramp(F, 396, 415);
        camel.position.set(CAMEL_AT[0], -0.42 * sit, CAMEL_AT[1]);
        camel.rotation.set(0, -2.35, 0.15 * sit);
      } else if (F >= 1589 && F < 1723) {
        const tumb = ramp(F, 1589, 1615);
        camel.position.set(CAMEL_AT[0], -0.25, CAMEL_AT[1]);
        camel.rotation.set(0, -2.35, -1.2 * tumb);
      } else if (F >= 1723 && F < 1768) {
        const bow = Math.sin(Math.PI * ramp(F, 1723, 1764));
        camel.position.set(CAMEL_AT[0], 0, CAMEL_AT[1]);
        camel.rotation.set(0, -2.35, -0.35 * bow);
      } else {
        camel.position.set(CAMEL_AT[0], 0, CAMEL_AT[1]);
        camel.rotation.set(0, -2.35, 0);
      }

      if (F >= 271 && F < 314) {
        const u = (F - 271) / 42;
        pebble.visible = true;
        pebble.position.set(GUEST_PLAZA[0] - 0.35 - u * 1.4, 0.85 - 0.8 * u * u, GUEST_PLAZA[1] - 0.25 - u * 1.6);
      } else {
        pebble.visible = false;
      }

      if (F >= 1676 && F < 1835) {
        const u = Math.min(1, (F - 1676) / 42);
        flyingHat.visible = true;
        flyingHat.position.set(
          GUEST_PLAZA[0] + 0.45 * u,
          1.45 + Math.sin(u * Math.PI) * 0.8 - 1.38 * u * u,
          GUEST_PLAZA[1] + 0.35 * u,
        );
        flyingHat.rotation.set(0.3 * u, u * 3.5, 0.5 * u);
      } else {
        flyingHat.visible = false;
      }

      throneSlab.visible = F >= 1549 && F < 1661;

      const rollK = F < 752 ? 0.05 : F < 920 ? ramp(F, 752, 919) : 1;
      const len = 0.8 + rollK * 13.5;
      scrollStrip.scale.x = len;
      scrollStrip.position.x = -4.5 + len / 2;
      scrollRoll.position.x = -4.5 + len;
      scrollRoll.rotation.y = -len * 2.5;
      const hop = F >= 830 && F < 852 ? Math.sin(Math.PI * ramp(F, 830, 852)) * 0.45 : 0;
      miniCamel.position.y = hop;

      for (let i = 0; i < 45; i++) {
        const fPop = i < 25 ? 1170 + i * 9.2 : 1409 + (i - 25) * 4.8;
        const pop = ramp(F, fPop, fPop + 5);
        markers[i].scale.y = Math.max(0.08, pop);
        markers[i].position.y = 0.08 + 0.14 * pop;
      }
      const rktLift = F >= 1510 ? Math.sin((F - 1510) * 0.35) * 0.08 + 0.06 * ramp(F, 1510, 1548) : 0;
      rocket.position.y = rktLift;

      return e;
    },
    siteLight: (group: THREE.Object3D, e: { character: { color: string; ambient: string } }) => {
      applySiteLight(group, { color: e.character.color, ambient: e.character.ambient, lamps: [] });
    },
  };
};
