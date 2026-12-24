// Pink Prison Cell Experiment · WORLD: mounts the 4 sets, lights & D-scaled characters.
import * as THREE from "three";
import { staticFile } from "remotion";
import { INK } from "../../kit/ink";
import { texBase, texturesReady } from "../../kit/materials";
import { applySiteLight } from "../../kit/character/paint";
import { D_SCALE, placeAt } from "./layout";
import { mountPinkLights } from "./lights";
import { buildPinkSets } from "./sets/environments";

export type PinkWorld = ReturnType<typeof mountPinkWorld>;

export const mountPinkWorld = (scene: THREE.Scene, gl: THREE.WebGLRenderer) => {
  texBase(staticFile("tex/"));
  gl.toneMapping = THREE.NeutralToneMapping;
  gl.toneMappingExposure = 1.0;

  const root = new THREE.Group();
  const L = mountPinkLights(scene, gl);
  const sets = buildPinkSets();
  root.add(sets.group);
  scene.add(root);

  const chars = new THREE.Group();
  chars.scale.setScalar(D_SCALE);
  root.add(chars);

  return {
    root,
    chars,
    load: async () => {
      await texturesReady();
    },
    update: (F: number, cam: THREE.PerspectiveCamera) => {
      const place = placeAt(F);
      const e = L.apply(place, cam);
      sets.update(F);
      INK.color.set("#1c222a");
      return { ...e, place };
    },
    siteLight: (group: THREE.Object3D, e: { character: { color: string; ambient: string } }) => {
      applySiteLight(group, { color: e.character.color, ambient: e.character.ambient, lamps: [] });
    },
  };
};
