// The Tank That Crushed Itself · WORLD: mounts all 5 places, lights, ink & per-frame animation.
import * as THREE from "three";
import { staticFile } from "remotion";
import { INK } from "../../kit/ink";
import { texBase, texturesReady } from "../../kit/materials";
import { applySiteLight, type Lamp } from "../../kit/character/paint";
import { mountLights, skyUrls } from "./lights";
import { YARD_X, NIGHT_X, D_SCALE, placeAt, OFFICE_X, OFFICE, GATE, BEATS } from "./layout";
import { buildYard } from "./sets/yard";
import { buildOffice } from "./sets/office";
import { buildCutaway } from "./sets/cutaway";

export type TankWorld = ReturnType<typeof mountTankWorld>;

export const mountTankWorld = (scene: THREE.Scene, gl: THREE.WebGLRenderer) => {
  texBase(staticFile("tex/"));
  gl.toneMapping = THREE.NeutralToneMapping;
  gl.toneMappingExposure = 1.0;
  gl.localClippingEnabled = true;

  const root = new THREE.Group();
  const L = mountLights(scene, gl);
  const yardDay = buildYard(YARD_X, "day");
  const yardNight = buildYard(NIGHT_X, "night");
  const office = buildOffice();
  const cutaway = buildCutaway();

  root.add(yardDay.group, office.group, cutaway.group, yardNight.group);
  scene.add(root);

  const chars = new THREE.Group();
  chars.scale.setScalar(D_SCALE);
  root.add(chars);

  return {
    root,
    L,
    chars,
    load: async () => {
      await L.load(skyUrls(staticFile));
      await texturesReady();
    },
    update: (F: number, cam: THREE.PerspectiveCamera) => {
      const place = placeAt(F);
      const e = L.apply(place, F, cam);

      yardDay.update(F, place === "yard", 0);
      office.update(F, place === "office");
      cutaway.update(F, place === "cutaway");
      yardNight.update(F, place === "night", e.flash);

      INK.color.set(place === "night" || place === "cutaway" ? "#111622" : "#221814");
      return { ...e, place };
    },
    siteLight: (
      group: THREE.Object3D,
      e: { character: { color: string; ambient: string }; place: ReturnType<typeof placeAt>; flash: number },
      F: number,
    ) => {
      const lamps: Lamp[] = [];
      if (e.place === "office" && F < BEATS.lampDark) {
        const p = group.worldToLocal(new THREE.Vector3(OFFICE_X + OFFICE.lampAt[0] - 0.14, OFFICE.lampAt[1] + 0.32, OFFICE.lampAt[2] + 0.12));
        lamps.push({ pos: [p.x, p.y, p.z], color: "#ffc872", strength: 1.5, reach: 4.5 / D_SCALE });
      } else if (e.place === "night") {
        const pBooth = group.worldToLocal(new THREE.Vector3(NIGHT_X + GATE.boothAt[0], 1.9, GATE.boothAt[2]));
        const pFlood = group.worldToLocal(new THREE.Vector3(NIGHT_X + 6.4, 7.2, -4.8));
        lamps.push(
          { pos: [pBooth.x, pBooth.y, pBooth.z], color: "#ffca78", strength: 1.4, reach: 6 / D_SCALE },
          { pos: [pFlood.x, pFlood.y, pFlood.z], color: e.flash > 0.1 ? "#eef6ff" : "#ffe0a8", strength: 1.1 + e.flash * 1.4, reach: 16 / D_SCALE },
        );
      }
      applySiteLight(group, { color: e.character.color, ambient: e.character.ambient, lamps });
    },
  };
};
