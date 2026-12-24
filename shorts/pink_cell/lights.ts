// Pink Prison Cell Experiment · LIGHTS matching each interior mood cleanly (steel-blue prison, warm paint shop, bright pink cell, pod cafe).
import * as THREE from "three";
import { palette, mountLight, type Light } from "../../kit/light";
import type { PinkPlace } from "./layout";

export type CharacterLight = {
  key: { dir: [number, number, number]; color: string; strength: number };
  shadow: string;
  shadowStrength: number;
  shadowLength: number;
  color: string;
  ambient: string;
};

export type PinkLights = {
  light: Light;
  apply: (place: PinkPlace, cam: THREE.PerspectiveCamera) => { character: CharacterLight };
};

export const mountPinkLights = (scene: THREE.Scene, gl: THREE.WebGLRenderer): PinkLights => {
  const P = palette("#f4f6f8", "#3a566a", "#f545a5");
  const light = mountLight(scene, gl, P, {
    sun: [0.42, 0.78, 0.48],
    strength: 2.5,
    fill: 0.95,
    warm: "#e6f2ff",
    soft: 1.5,
    map: 2048,
    skyCol: "#9bc4e8",
    groundCol: "#567084",
  });
  scene.background = new THREE.Color("#2e5a6b");
  scene.fog = new THREE.Fog("#2e5a6b", 18, 65);

  return {
    light,
    apply: (place, cam) => {
      if (place === "cellblock") {
        scene.background = new THREE.Color("#244858");
        (scene.fog as THREE.Fog).color.set("#285060");
        light.move(new THREE.Vector3(0.45, 0.76, 0.48));
        light.sun.color.set("#dcf0ff");
        light.sun.intensity = 2.6;
        light.sky.color.set("#8ab8d4");
        light.sky.groundColor.set("#4c6876");
        light.sky.intensity = 1.05;
        light.fit(cam, 14, 6);
        return {
          character: {
            key: { dir: [0.45, 0.76, 0.48], color: "#ffffff", strength: 2.6 },
            shadow: "#1e3a48",
            shadowStrength: 0.40,
            shadowLength: 1.2,
            color: "#ffffff",
            ambient: "#e2e9ef",
          },
        };
      }
      if (place === "shop") {
        scene.background = new THREE.Color("#687870");
        (scene.fog as THREE.Fog).color.set("#6c7c75");
        light.move(new THREE.Vector3(0.58, 0.68, 0.45));
        light.sun.color.set("#fffaf2");
        light.sun.intensity = 2.9;
        light.sky.color.set("#e6efe9");
        light.sky.groundColor.set("#9a8874");
        light.sky.intensity = 1.25;
        light.fit(cam, 12, 5);
        return {
          character: {
            key: { dir: [0.58, 0.68, 0.45], color: "#ffffff", strength: 2.9 },
            shadow: "#3e4842",
            shadowStrength: 0.34,
            shadowLength: 1.15,
            color: "#ffffff",
            ambient: "#eaece9",
          },
        };
      }
      if (place === "cellin") {
        scene.background = new THREE.Color("#df3e96");
        (scene.fog as THREE.Fog).color.set("#e8469e");
        light.move(new THREE.Vector3(0.1, 0.88, 0.46));
        light.sun.color.set("#ffffff");
        light.sun.intensity = 2.8;
        light.sky.color.set("#ffc6e2");
        light.sky.groundColor.set("#e866aa");
        light.sky.intensity = 1.35;
        light.fit(cam, 10, 5);
        return {
          character: {
            key: { dir: [0.1, 0.88, 0.46], color: "#ffffff", strength: 2.8 },
            shadow: "#7c1c54",
            shadowStrength: 0.34,
            shadowLength: 1.15,
            color: "#ffffff",
            ambient: "#f2e6ee",
          },
        };
      }
      // cafe ("POD C")
      scene.background = new THREE.Color("#5c82aa");
      (scene.fog as THREE.Fog).color.set("#6586a7");
      light.move(new THREE.Vector3(-0.35, 0.78, 0.52));
      light.sun.color.set("#ffffff");
      light.sun.intensity = 2.7;
      light.sky.color.set("#c2dcf4");
      light.sky.groundColor.set("#5c7ea4");
      light.sky.intensity = 1.25;
      light.fit(cam, 14, 6);
      return {
        character: {
          key: { dir: [-0.35, 0.78, 0.52], color: "#ffffff", strength: 2.7 },
          shadow: "#284060",
          shadowStrength: 0.36,
          shadowLength: 1.15,
          color: "#ffffff",
          ambient: "#e4ecf4",
        },
      };
    },
  };
};
