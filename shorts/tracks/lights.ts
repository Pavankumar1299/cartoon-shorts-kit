// Sherlock-style mystery ("tracks") · LIGHTING PRESETS: misty dusk gorge, warm desk lamp, and stable lantern night.
// Balanced for look_and_light.md targets: dL >= 28-35 outdoors, desaturated world (C50 ~ 14-24), crisp warm-vs-cool contrast, L* 96-99 faces.
import * as THREE from "three";
import { palette, mountLight, skyBlend, paintedSky, type Light, type SkyBlend, type Preset } from "../../kit/light";
import { enablePCSS } from "../../kit/atmosphere";

export type PlaceMode = "gorge" | "desk" | "stables";

export type TrackPreset = Preset & {
  skyTint: string;
  skyCol: string;
  groundCol: string;
  expo: number;
  painted: { top: string; hor: string; paint: number; halo: number };
  character: { shadow: string; strength: number; length: number; color: string; ambient: string };
};

export const PRESETS: Record<PlaceMode, TrackPreset> = {
  /** Misty late-afternoon / twilight gorge: warm low golden-amber key slicing through slate-blue mist & glowing bridge lanterns. */
  gorge: {
    hdr: "sky/spruit_sunrise_2k.hdr",
    light: { sun: [-0.62, 0.44, 0.65], strength: 3.3, fill: 0.72, warm: "#ffd8a6", soft: 2.1 },
    env: 0.24,
    bg: 0.9,
    blur: 0,
    fog: [12, 95],
    fogColor: "#7e98b0",
    shadow: "#2b3b59",
    satur: 0.12,
    skyTint: "#e2eaf5",
    skyCol: "#8cb0de",
    groundCol: "#5a6370",
    expo: 1.0,
    character: { shadow: "#212e4a", strength: 0.52, length: 1.6, color: "#fff1df", ambient: "#96aac8" },
    painted: { top: "#2c5082", hor: "#a8bfd4", paint: 0.85, halo: 0.65 },
  },
  /** Detective's enclosed study table: strong warm brass desk lamp key from top-left, cool twilight shadows. */
  desk: {
    hdr: "sky/rogland_moonlit_night_2k.hdr",
    light: { sun: [-0.48, 0.78, 0.40], strength: 3.0, fill: 0.52, warm: "#ffe2b8", soft: 1.2 },
    env: 0.18,
    bg: 0.35,
    blur: 0,
    fog: [18, 120],
    fogColor: "#263348",
    shadow: "#1b2438",
    satur: 0.10,
    skyTint: "#b8c8e8",
    skyCol: "#4a66a6",
    groundCol: "#3c322b",
    expo: 1.0,
    character: { shadow: "#171f33", strength: 0.55, length: 1.1, color: "#ffeed6", ambient: "#7e90b8" },
    painted: { top: "#18284e", hor: "#3e5888", paint: 0.9, halo: 0 },
  },
  /** Manor stables courtyard: crisp twilight blue sky + strong warm key & lantern glow (`L90-L50 >= 28`). */
  stables: {
    hdr: "sky/rogland_moonlit_night_2k.hdr",
    light: { sun: [-0.42, 0.65, 0.64], strength: 3.6, fill: 0.48, warm: "#ffd49e", soft: 1.6 },
    env: 0.22,
    bg: 0.75,
    blur: 0,
    fog: [18, 120],
    fogColor: "#3d5582",
    shadow: "#151f36",
    satur: 0.12,
    skyTint: "#ccd8f0",
    skyCol: "#688cd4",
    groundCol: "#48423c",
    expo: 1.0,
    character: { shadow: "#151d33", strength: 0.55, length: 1.4, color: "#ffecd4", ambient: "#8da0c8" },
    painted: { top: "#223b72", hor: "#6588c2", paint: 0.9, halo: 0.2 },
  },
};

export type CharacterLight = {
  key: { dir: [number, number, number]; color: string; strength: number };
  lamps: { pos: [number, number, number]; color: string; strength: number; reach: number }[];
  shadow: string;
  shadowStrength: number;
  shadowLength: number;
  color: string;
  ambient: string;
};

const mixC = (a: string, b: string, k: number) => `#${new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString()}`;
const mixN = (a: number, b: number, k: number) => a + (b - a) * k;

export type Lights = {
  light: Light;
  sky: SkyBlend | null;
  load: (url: (h: PlaceMode) => string) => Promise<void>;
  apply: (mode: PlaceMode, next?: PlaceMode, k?: number) => { sun: THREE.Vector3; sunCol: THREE.Color; character: CharacterLight; expo: number };
};

export const skyUrls = (sf: (p: string) => string) => (h: PlaceMode) => sf(PRESETS[h].hdr);

export const mountLights = (scene: THREE.Scene, gl: THREE.WebGLRenderer): Lights => {
  enablePCSS(gl, { frustumRadius: 1.1 });
  const P = palette("#f3f6fa", "#56657a", "#c64b2c");
  const A0 = PRESETS.gorge;
  const light = mountLight(scene, gl, P, { ...A0.light, map: 2048, skyCol: A0.skyCol, groundCol: A0.groundCol });
  scene.fog = new THREE.Fog(new THREE.Color(A0.fogColor), A0.fog[0], A0.fog[1]);

  const PP = palette("#f3f6fa", "#56657a", "#c64b2c");
  PP.skyTop = new THREE.Color(A0.painted.top);
  PP.horizon = new THREE.Color(A0.painted.hor);
  const paint = paintedSky(scene, PP, light.sunDir, { halo: A0.painted.halo });
  paint.renderOrder = -9;

  let urlOf: (h: PlaceMode) => string = () => "";
  const L: Lights = {
    light,
    sky: null,
    load: async (url) => {
      urlOf = url;
      const modes: PlaceMode[] = ["gorge", "desk", "stables"];
      L.sky = await skyBlend(scene, gl, modes.map(url), { envCap: 3 });
    },
    apply: (a, b = a, k = 0) => {
      const A = PRESETS[a];
      const B = PRESETS[b];
      const sun = new THREE.Vector3(...A.light.sun).normalize().lerp(new THREE.Vector3(...B.light.sun).normalize(), k).normalize();
      light.move(sun);
      light.sun.color.set(mixC(A.light.warm, B.light.warm, k));
      light.sun.intensity = mixN(A.light.strength, B.light.strength, k);
      light.sky.color.set(mixC(A.skyCol, B.skyCol, k));
      light.sky.groundColor.set(mixC(A.groundCol, B.groundCol, k));
      light.sky.intensity = mixN(A.light.fill, B.light.fill, k);
      scene.environmentIntensity = mixN(A.env, B.env, k);
      const f = scene.fog as THREE.Fog;
      f.color.set(mixC(A.fogColor, B.fogColor, k));
      f.near = mixN(A.fog[0], B.fog[0], k);
      f.far = mixN(A.fog[1], B.fog[1], k);
      if (L.sky) {
        L.sky.set(
          { url: urlOf(a), sunDir: new THREE.Vector3(...A.light.sun), bg: A.bg, tint: new THREE.Color(A.skyTint) },
          { url: urlOf(b), sunDir: new THREE.Vector3(...B.light.sun), bg: B.bg, tint: new THREE.Color(B.skyTint) },
          k,
        );
      }
      PP.skyTop.set(mixC(A.painted.top, B.painted.top, k));
      PP.horizon.set(mixC(A.painted.hor, B.painted.hor, k));
      return {
        sun,
        sunCol: light.sun.color.clone(),
        expo: mixN(A.expo, B.expo, k),
        character: {
          key: { dir: [sun.x, sun.y, sun.z], color: mixC(A.light.warm, B.light.warm, k), strength: mixN(A.light.strength, B.light.strength, k) },
          lamps: [],
          shadow: mixC(A.character.shadow, B.character.shadow, k),
          shadowStrength: mixN(A.character.strength, B.character.strength, k),
          shadowLength: mixN(A.character.length, B.character.length, k),
          color: mixC(A.character.color, B.character.color, k),
          ambient: mixC(A.character.ambient, B.character.ambient, k),
        },
      };
    },
  };
  return L;
};
