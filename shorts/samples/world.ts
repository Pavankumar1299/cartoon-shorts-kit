// Sample scenes · THE WORLD: 3 distinct 3D sets built with kit/ (Builder, paintedWood, paintedMetal, Sea, cloth, Ropes, inkOutline).
import * as THREE from "three";
import { staticFile } from "remotion";
import { Builder } from "../../kit/builder";
import { Sea } from "../../kit/sea";
import { inkOutline, INK } from "../../kit/ink";
import { texBase, texturesReady } from "../../kit/materials";
import { paintedWood, paintedMetal } from "../../kit/painted_wood";
import { Ropes, ropeMat, ropeTime } from "../../kit/rope";
import { cloth, sailDrawing, type Cloth } from "../../kit/cloth";
import { worldMat } from "../../kit/light";
import { applySiteLight, type Lamp } from "../../kit/character/paint";
import { mountLights, skyUrls, type Hour } from "./lights";
import { D_SCALE, TOPICS, type TopicId } from "./layout";

function signBoard(text: string, bg: string, fg: string, border: string, w = 1.15, h = 0.42): THREE.Mesh {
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
  const px = text.length > 9 ? 54 : 68;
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
    emissiveIntensity: 0.48,
    roughness: 0.7,
  });
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.05), mat);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

function makeLantern(color = "#ffad42", emissive = "#ff8c20", withLight = true): { g: THREE.Group; light: THREE.PointLight | null } {
  const g = new THREE.Group();
  const iron = worldMat("#39404c", { shine: 0.4 });
  const glow = new THREE.MeshStandardMaterial({
    color,
    emissive: new THREE.Color(emissive),
    emissiveIntensity: 2.3,
    roughness: 0.4,
  });
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.09, 12), iron);
  cap.position.y = 0.14;
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), glow);
  body.scale.set(1, 1.25, 1);
  body.userData.noInk = true;
  const bot = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.05, 0.04, 12), iron);
  bot.position.y = -0.16;
  g.add(cap, body, bot);
  const pl = withLight ? new THREE.PointLight(color, 2.1, 6.5, 1.6) : null;
  if (pl) g.add(pl);
  return { g, light: pl };
}

export type SampleWorld = ReturnType<typeof mountSampleWorld>;

export const mountSampleWorld = (scene: THREE.Scene, gl: THREE.WebGLRenderer, topic: TopicId) => {
  texBase(staticFile("tex/"));
  gl.toneMapping = THREE.NeutralToneMapping;
  gl.toneMappingExposure = 1.0;
  gl.localClippingEnabled = true;

  const spec = TOPICS[topic];
  const root = new THREE.Group();
  const L = mountLights(scene, gl);
  const sea = new Sea(root);
  const setG = new THREE.Group();
  root.add(setG);

  const cloths: Cloth[] = [];
  const lamps: THREE.PointLight[] = [];

  if (topic === "archimedes") {
    // Sunlit stone harbor pier above turquoise Mediterranean sea
    const stone = worldMat("#dfd1b8", { shine: 0.06 });
    const stoneDark = worldMat("#bfb097", { shine: 0.05 });
    const wood = paintedWood({ base: "#c88d52", width: 0.2, metres: 1.8, seed: 3 });
    const timber = paintedWood({ base: "#8b5a30", width: 0.16, metres: 1.4, seed: 9 });
    const brass = paintedMetal("#e6b63b", { rough: 0.25, metal: 0.45 });
    const mirrorM = new THREE.MeshStandardMaterial({ color: "#fff6cc", emissive: new THREE.Color("#ffd97a"), emissiveIntensity: 0.45, roughness: 0.15, metalness: 0.6 });
    const iron = paintedMetal("#4b5462", { rough: 0.45, metal: 0.3 });

    const B = new Builder();
    // Pier floor + stone quay wall + bollards
    B.box(6.4, 0.9, 5.8, stoneDark, 0, -0.45, 0.6, 0.04);
    B.box(5.8, 0.08, 5.2, wood, 0, -0.02, 0.5, 0.02);
    // Low crenellated stone parapet along the sea edge
    for (let x = -2.6; x <= 2.6; x += 1.05) {
      B.box(0.68, 0.52, 0.34, stone, x, 0.26, -1.75, 0.03);
    }
    B.box(6.0, 0.22, 0.36, stoneDark, 0, 0.08, -1.75, 0.02);
    // Giant parabolic burning mirror stand on wheeled timber frame
    B.at([-1.05, 0, -0.55], [0, 0.35, 0], 1, () => {
      B.box(1.5, 0.14, 1.0, timber, 0, 0.26, 0, 0.02);
      for (const sx of [-0.65, 0.65]) for (const sz of [-0.46, 0.46]) {
        B.cyl(0.22, 0.1, timber, sx, 0.22, sz, [Math.PI / 2, 0, 0], 16);
        B.cyl(0.06, 0.12, iron, sx, 0.22, sz, [Math.PI / 2, 0, 0], 12);
      }
      // Uprights + brass yoke + huge tilted concave mirror dish
      B.box(0.14, 1.35, 0.14, timber, -0.68, 0.95, 0, 0.02);
      B.box(0.14, 1.35, 0.14, timber, 0.68, 0.95, 0, 0.02);
      B.at([0, 1.48, 0], [-0.18, 0, 0], 1, () => {
        B.cyl(0.92, 0.12, brass, 0, 0, 0, [Math.PI / 2, 0, 0], 28, 0.96);
        B.cyl(0.82, 0.06, mirrorM, 0, 0, 0.045, [Math.PI / 2, 0, 0], 28);
      });
    });
    // Foreground barrel + crate on the right
    B.cyl(0.24, 0.68, timber, 1.72, 0.34, 1.05, [0, 0, 0], 18, 0.22);
    B.box(0.5, 0.42, 0.5, wood, 1.95, 0.21, 0.2, 0.02, [0, 0.3, 0]);
    // Signpost
    B.cyl(0.055, 1.4, timber, 1.25, 0.7, -1.08, [0, 0, 0], 10);
    setG.add(B.done());

    const sign = signBoard("PIER 7", "#4f2f1b", "#ffe28a", "#c98b3a", 0.95, 0.36);
    sign.position.set(1.25, 1.26, -1.05);
    sign.rotation.y = -0.35;
    setG.add(sign);

    // Distant wooden ship in the harbor for the mirror to target!
    const shipB = new Builder();
    shipB.box(3.4, 0.7, 1.1, timber, 0, 0.25, 0, 0.08);
    shipB.cyl(0.07, 3.1, wood, 0, 1.8, 0, [0, 0, 0], 10);
    const farShip = shipB.done();
    farShip.position.set(-2.2, 0.1, -13.5);
    farShip.rotation.y = 0.55;
    const farSail = cloth({
      corners: [[-1.1, 0.8], [1.1, 0.8], [0.95, 2.7], [-0.95, 2.7]],
      drawing: sailDrawing({ color: "#f6ead2", cloths: 6 }),
      belly: 0.45,
      wind: 0.4,
    });
    farSail.position.set(0, 0.2, 0.1);
    farShip.add(farSail);
    cloths.push(farSail);
    setG.add(farShip);

    const R = new Ropes();
    R.coil([1.3, 0.02, -0.35], 0.35, 6, 0.018);
    setG.add(R.mesh(ropeMat("#c9a46a")));

    setG.position.y = 0.75; // pier sits above the sea!
  } else if (topic === "lighthouse") {
    // High lighthouse balcony at dawn above the sea
    const stone = worldMat("#c9ced8", { shine: 0.08 });
    const stoneTrim = worldMat("#8d96a8", { shine: 0.1 });
    const redBand = worldMat("#c83b32", { shine: 0.12 });
    const iron = paintedMetal("#313846", { rough: 0.38, metal: 0.35 });
    const brass = paintedMetal("#e8b83a", { rough: 0.24, metal: 0.5 });
    const wood = paintedWood({ base: "#9b6a3c", width: 0.18, metres: 1.6, seed: 12 });

    const B = new Builder();
    // Tower base + balcony slab + parapet
    B.cyl(2.45, 5.0, stone, -0.2, -2.5, -0.2, [0, 0, 0], 24);
    B.cyl(2.5, 1.2, redBand, -0.2, -2.0, -0.2, [0, 0, 0], 24);
    B.cyl(2.85, 0.32, stoneTrim, -0.2, -0.14, -0.2, [0, 0, 0], 28);
    // Iron gallery railing posts around the balcony edge
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const rx = -0.2 + Math.cos(a) * 2.65;
      const rz = -0.2 + Math.sin(a) * 2.65;
      if (rz > 1.2 && rx > 0.2) continue; // keep foreground clean for camera
      B.cyl(0.032, 0.88, iron, rx, 0.44, rz, [0, 0, 0], 8);
    }
    // Lantern house on the left-back
    B.at([-0.95, 0, -0.95], [0, 0, 0], 1, () => {
      B.cyl(0.95, 0.85, stone, 0, 0.42, 0, [0, 0, 0], 18);
      B.cyl(0.98, 0.12, brass, 0, 0.88, 0, [0, 0, 0], 18);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        B.cyl(0.035, 1.15, iron, Math.cos(a) * 0.82, 1.48, Math.sin(a) * 0.82, [0, 0, 0], 8);
      }
      B.cyl(1.02, 0.65, redBand, 0, 2.35, 0, [0, 0, 0], 18, 0.08);
      B.ball(0.14, brass, 0, 2.72, 0);
    });
    // Foreground wooden crate & flagpole
    B.box(0.58, 0.46, 0.58, wood, 1.45, 0.23, 0.45, 0.02, [0, -0.3, 0]);
    B.cyl(0.04, 2.4, wood, -1.75, 1.2, 0.65, [0, 0, 0], 10);
    setG.add(B.done());

    // Top railing ring
    const rail = new THREE.Mesh(new THREE.TorusGeometry(2.65, 0.036, 8, 40, Math.PI * 1.45), iron);
    rail.rotation.x = Math.PI / 2;
    rail.rotation.z = 0.85;
    rail.position.set(-0.2, 0.88, -0.2);
    setG.add(rail);

    // Glowing Fresnel beacon inside the lantern room
    const beaconMat = new THREE.MeshStandardMaterial({
      color: "#fff1b8",
      emissive: new THREE.Color("#ffb845"),
      emissiveIntensity: 3.0,
      roughness: 0.2,
    });
    const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.78, 16), beaconMat);
    beacon.position.set(-0.95, 1.45, -0.95);
    beacon.userData.noInk = true;
    const beaconLight = new THREE.PointLight("#ffbe5c", 2.8, 9, 1.5);
    beaconLight.position.set(-0.95, 1.5, -0.95);
    lamps.push(beaconLight);
    setG.add(beacon, beaconLight);

    // Flapping dawn signal flag
    const flag = cloth({
      corners: [[0, 0], [0.95, 0.05], [0.9, 0.55], [0, 0.5]],
      drawing: (g, W, H) => {
        g.fillStyle = "#e54826";
        g.fillRect(0, 0, W, H);
        g.fillStyle = "#fff6e2";
        g.fillRect(0, H * 0.34, W, H * 0.32);
      },
      belly: 0.16,
      wind: 0.9,
    });
    flag.position.set(-1.75, 1.78, 0.65);
    flag.rotation.y = 0.25;
    cloths.push(flag);
    setG.add(flag);

    const sign = signBoard("CAPE NORTH", "#22324d", "#ffd870", "#e59b38", 1.05, 0.36);
    sign.position.set(-0.95, 0.58, -0.02);
    setG.add(sign);

    const R = new Ropes();
    R.coil([1.15, 0.02, -0.55], 0.32, 6, 0.018);
    setG.add(R.mesh(ropeMat("#c8a872")));

    setG.position.y = 4.2; // high lighthouse gallery above the dawn sea!
  } else {
    // noodle_cart: Bright moonlit night waterfront boardwalk & street-food stall
    const deckWood = paintedWood({ base: "#9f724a", width: 0.2, metres: 1.8, seed: 21 });
    const stallWood = paintedWood({ base: "#7a4d2c", width: 0.14, metres: 1.2, seed: 5 });
    const brick = worldMat("#8c4438", { shine: 0.05 });
    const copper = paintedMetal("#d47c3e", { rough: 0.25, metal: 0.45 });
    const iron = paintedMetal("#3a3e4c", { rough: 0.45, metal: 0.3 });
    const cream = worldMat("#f2e4cc", { shine: 0.05 });

    const B = new Builder();
    // Boardwalk dock over night sea
    B.box(6.6, 0.5, 5.4, deckWood, 0, -0.25, 0.4, 0.03);
    for (let x = -2.8; x <= 2.8; x += 1.4) B.cyl(0.11, 1.3, stallWood, x, -0.65, -2.0, [0, 0, 0], 10);
    // Stall counter + back frame + brick hearth
    B.at([0.05, 0, -1.2], [0, -0.1, 0], 1, () => {
      B.box(2.4, 0.88, 0.78, stallWood, 0, 0.44, 0, 0.02);
      B.box(2.55, 0.08, 0.92, deckWood, 0, 0.9, 0, 0.02);
      for (const sx of [-1.12, 1.12]) {
        B.cyl(0.055, 2.3, stallWood, sx, 1.15, -0.32, [0, 0, 0], 10);
        B.cyl(0.055, 2.15, stallWood, sx, 1.08, 0.35, [0, 0, 0], 10);
      }
      B.box(2.5, 0.12, 0.12, stallWood, 0, 2.24, -0.32, 0.02);
      B.box(2.5, 0.12, 0.12, stallWood, 0, 2.08, 0.35, 0.02);
      // Brick stove & steaming copper broth pot on counter
      B.box(0.68, 0.42, 0.62, brick, -0.55, 1.1, 0, 0.03);
      B.cyl(0.28, 0.34, copper, -0.55, 1.44, 0, [0, 0, 0], 20, 0.32);
      // Stacked ceramic bowls on the right of the counter
      for (let i = 0; i < 4; i++) B.cyl(0.11, 0.06, cream, 0.65, 0.97 + i * 0.05, 0.08, [0, 0, 0], 16, 0.14);
    });
    // Foreground wooden crate & stool
    B.box(0.54, 0.42, 0.54, deckWood, -1.45, 0.21, 0.85, 0.02, [0, 0.4, 0]);
    B.cyl(0.2, 0.06, deckWood, 0.95, 0.46, 0.15, [0, 0, 0], 16);
    B.cyl(0.04, 0.46, iron, 0.85, 0.23, 0.1, [0, 0, 0], 8);
    B.cyl(0.04, 0.46, iron, 1.05, 0.23, 0.2, [0, 0, 0], 8);
    setG.add(B.done());

    // Striped cloth awning over the stall
    const awning = cloth({
      corners: [[-1.3, 0], [1.3, 0], [1.3, 0.95], [-1.3, 0.95]],
      drawing: (g, W, H) => {
        const stripes = 8;
        for (let i = 0; i < stripes; i++) {
          g.fillStyle = i % 2 === 0 ? "#de3c2b" : "#fff2da";
          g.fillRect((i * W) / stripes, 0, W / stripes + 2, H);
        }
      },
      belly: 0.08,
      wind: 0.2,
    });
    awning.position.set(0.05, 2.08, -0.85);
    awning.rotation.x = -1.25;
    awning.rotation.z = -0.1;
    cloths.push(awning);
    setG.add(awning);

    // Emissive street-food sign
    const sign = signBoard("HOT NOODLES", "#c82d22", "#ffe57f", "#ffbe44", 1.35, 0.36);
    sign.position.set(0.08, 2.38, -0.86);
    sign.rotation.y = -0.1;
    setG.add(sign);

    // Warm paper lanterns casting golden pools of light
    for (const [lx, ly, lz, col] of [
      [-1.05, 1.85, -0.82, "#ffaa3c"],
      [1.1, 1.82, -1.04, "#ff7838"],
    ] as const) {
      const lan = makeLantern(col, col, true);
      lan.g.position.set(lx, ly, lz);
      if (lan.light) lamps.push(lan.light);
      setG.add(lan.g);
    }

    // Soft glowing steam puffs above the broth pot
    const steamM = new THREE.MeshStandardMaterial({ color: "#e6efff", emissive: new THREE.Color("#9ab6ff"), emissiveIntensity: 0.2, transparent: true, opacity: 0.55, roughness: 1 });
    for (const [sx, sy, sz, sr] of [
      [-0.5, 1.72, -1.14, 0.11],
      [-0.55, 1.9, -1.18, 0.15],
      [-0.45, 2.1, -1.12, 0.18],
    ] as const) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(sr, 12, 10), steamM);
      puff.position.set(sx, sy, sz);
      puff.userData.noInk = true;
      setG.add(puff);
    }

    const R = new Ropes();
    R.coil([-1.85, 0.02, -0.2], 0.32, 5, 0.018);
    setG.add(R.mesh(ropeMat("#b58c56")));

    setG.position.y = 0.65;
  }

  root.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).receiveShadow = true;
  });
  inkOutline(setG, { width: 0.018, min: 2.2, max: 5.5 });
  scene.add(root);

  const chars = new THREE.Group();
  chars.scale.setScalar(D_SCALE);
  setG.add(chars);

  return {
    root,
    L,
    sea,
    chars,
    lamps,
    load: async () => {
      await L.load(skyUrls(staticFile));
      await texturesReady();
    },
    update: (F: number, cam: THREE.PerspectiveCamera) => {
      const t = 3 + F / 30;
      const e = L.blend(spec.hour, spec.hour, 0);
      L.light.fit(cam, 24, 14);
      scene.userData.camera = cam;
      sea.foam = [];
      sea.update(t, cam, { ...e.sea, sun: e.sun, sunCol: e.sunCol });
      cloths.forEach((c) => c.update(t, e.sun, e.sunCol, cam));
      ropeTime.value = t;
      INK.color.set(spec.hour === "night" ? "#0c1228" : "#24120a");
      return e;
    },
    siteLight: (group: THREE.Object3D, e: { character: { color: string; ambient: string } }) => {
      const charLamps: Lamp[] = lamps
        .map((pl) => {
          const p = group.worldToLocal(pl.getWorldPosition(new THREE.Vector3()));
          return {
            pos: [p.x, p.y, p.z] as [number, number, number],
            color: `#${pl.color.getHexString()}`,
            strength: pl.intensity * 0.65,
            reach: 5.5 / D_SCALE,
            d: p.length(),
          };
        })
        .sort((a, b) => a.d - b.d)
        .slice(0, 2)
        .map(({ d: _d, ...q }) => q);
      applySiteLight(group, { color: e.character.color, ambient: e.character.ambient, lamps: charLamps });
    },
  };
};
