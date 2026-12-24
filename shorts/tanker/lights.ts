// The Tank That Crushed Itself · LIGHTS: high-contrast afternoon yard, warm-to-dark office dusk, dark slate cutaway, and rain-lit night storm.
import * as THREE from "three";
import { palette, mountLight, skyBlend, paintedSky, type Light, type SkyBlend, type Preset } from "../../kit/light";
import type { ActivePlace } from "./layout";

export type Hour = "afternoon" | "dusk" | "night";
export type TankPreset = Preset & {
  skyTint: string;
  skyCol: string;
  groundCol: string;
  expo: number;
  painted: { top: string; hor: string; paint: number; halo: number };
  character: { shadow: string; strength: number; length: number; color: string; ambient: string };
};

export const PRESETS: Record<Hour, TankPreset> = {
  // Crisp late afternoon industrial yard: low warm-white key + desaturated matte blue shadows (L90-L50 >= 28)
  afternoon: {
    hdr: "sky/kloppenheim_06_puresky_2k.hdr",
    light: { sun: [0.62, 0.55, 0.56], strength: 4.3, fill: 0.48, warm: "#fff0d6", soft: 1.4 },
    env: 0.16,
    bg: 1.0,
    blur: 0,
    fog: [60, 420],
    fogColor: "#d6e4ee",
    shadow: "#2c3d68",
    satur: 0.14,
    skyTint: "#ffffff",
    skyCol: "#8cb4ea",
    groundCol: "#969086",
    expo: 1.0,
    painted: { top: "#3878c8", hor: "#ede2d2", paint: 1, halo: 0.8 },
    character: { shadow: "#242c4a", strength: 0.55, length: 1.45, color: "#fff4e4", ambient: "#8090b2" },
  },
  // Dusk transition for Shift Office exterior & storm approach
  dusk: {
    hdr: "sky/spruit_sunrise_2k.hdr",
    light: { sun: [-0.45, 0.26, 0.85], strength: 2.2, fill: 0.65, warm: "#d6e2f8", soft: 1.8 },
    env: 0.18,
    bg: 0.7,
    blur: 0,
    fog: [35, 280],
    fogColor: "#506282",
    shadow: "#1e2a48",
    satur: 0.12,
    skyTint: "#b8c8e0",
    skyCol: "#5670a0",
    groundCol: "#445066",
    expo: 1.0,
    painted: { top: "#20345a", hor: "#6e809e", paint: 1, halo: 0.2 },
    character: { shadow: "#182038", strength: 0.5, length: 1.5, color: "#ffe2bc", ambient: "#6a7ca4" },
  },
  // Night storm yard: rich indigo-blue fill, sharp moonlight & floodlight contrast (never muddy black)
  night: {
    hdr: "sky/rogland_moonlit_night_2k.hdr",
    light: { sun: [-0.62, 0.66, 0.42], strength: 1.45, fill: 0.85, warm: "#9cb6f8", soft: 2.0 },
    env: 0.22,
    bg: 0.65,
    blur: 0,
    fog: [28, 180],
    fogColor: "#142442",
    shadow: "#0c1428",
    satur: 0.1,
    skyTint: "#a8c0f0",
    skyCol: "#34569e",
    groundCol: "#1a2848",
    expo: 1.0,
    painted: { top: "#0d1a38", hor: "#2e487a", paint: 1, halo: 0 },
    character: { shadow: "#0a1024", strength: 0.55, length: 1.2, color: "#d6e4ff", ambient: "#5c70a8" },
  },
};

export type CharacterLight = {
  key: { dir: [number, number, number]; color: string; strength: number };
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
  paint: THREE.Mesh;
  load: (url: (h: Hour) => string) => Promise<void>;
  apply: (place: ActivePlace, F: number, cam: THREE.PerspectiveCamera) => { sun: THREE.Vector3; sunCol: THREE.Color; character: CharacterLight; flash: number };
};

export const mountLights = (scene: THREE.Scene, gl: THREE.WebGLRenderer): Lights => {
  const P = palette("#ebe8e2", "#4e5c70", "#f2b82a");
  const A0 = PRESETS.afternoon;
  const light = mountLight(scene, gl, P, { ...A0.light, map: 2048, skyCol: A0.skyCol, groundCol: A0.groundCol });
  scene.fog = new THREE.Fog(new THREE.Color(A0.fogColor), A0.fog[0], A0.fog[1]);

  const PP = palette("#ebe8e2", "#4e5c70", "#f2b82a");
  PP.skyTop = new THREE.Color(A0.painted.top);
  PP.horizon = new THREE.Color(A0.painted.hor);
  const paint = paintedSky(scene, PP, light.sunDir, { halo: A0.painted.halo });
  paint.renderOrder = -9;

  const pm = paint.material as THREE.ShaderMaterial;
  pm.transparent = true;
  pm.fragmentShader = pm.fragmentShader
    .replace("gl_FragColor = vec4(c, 1.0); }", "gl_FragColor = vec4(c, uPaint); }")
    .replace("uniform float uK;", "uniform float uK; uniform float uPaint; uniform float uNight;");
  pm.uniforms.uPaint = { value: 1 };
  pm.uniforms.uNight = { value: 0 };
  pm.needsUpdate = true;

  let urlOf: (h: Hour) => string = () => "";
  const envs: Partial<Record<Hour, { env: THREE.Texture; az: number }>> = {};

  const L: Lights = {
    light,
    sky: null,
    paint,
    load: async (url) => {
      urlOf = url;
      const hs: Hour[] = ["afternoon", "dusk", "night"];
      L.sky = await skyBlend(scene, gl, hs.map(url), { envCap: 3 });
      const { RGBELoader } = await import("three/examples/jsm/loaders/RGBELoader.js");
      for (const h of hs) {
        const t = await new RGBELoader().setDataType(THREE.FloatType).loadAsync(url(h));
        const img = t.image as unknown as { data: Float32Array; width: number; height: number };
        let best = -1, bi = 0;
        for (let i = 0; i < img.width * img.height; i++) {
          const l = img.data[i * 4] + img.data[i * 4 + 1] + img.data[i * 4 + 2];
          if (l > best) { best = l; bi = i; }
        }
        const d2 = new Float32Array(img.data.length);
        for (let i = 0; i < d2.length; i++) d2[i] = Math.min(img.data[i], 3);
        const noSun = new THREE.DataTexture(d2, img.width, img.height, THREE.RGBAFormat, THREE.FloatType);
        noSun.mapping = THREE.EquirectangularReflectionMapping;
        noSun.flipY = t.flipY;
        noSun.minFilter = noSun.magFilter = THREE.LinearFilter;
        noSun.needsUpdate = true;
        const pmg = new THREE.PMREMGenerator(gl);
        envs[h] = { env: pmg.fromEquirectangular(noSun).texture, az: (((bi % img.width) + 0.5) / img.width - 0.5) * 2 * Math.PI };
        pmg.dispose();
        noSun.dispose();
        t.dispose();
      }
    },
    apply: (place, F, cam) => {
      // Lighting preset per place + strobe/floodlight flash at f1514..f1537 & f1563..f1578
      let a: Hour = "afternoon", b: Hour = "afternoon", k = 0;
      if (place === "night") { a = "night"; b = "night"; k = 0; }
      else if (place === "office") {
        a = "dusk"; b = "night";
        k = F < 659 ? 0.15 : Math.min(1, 0.35 + (F - 659) / 100);
      } else if (place === "cutaway") {
        a = "night"; b = "night"; k = 0;
      }

      const A = PRESETS[a], B = PRESETS[b];
      const flashA = F >= 1514 && F <= 1534 ? Math.max(0, 1 - Math.abs(F - 1520) / 10) : 0;
      const flashB = F >= 1563 && F <= 1579 ? Math.max(0, 1 - (F - 1563) / 16) : 0;
      const flash = Math.max(flashA, flashB);

      const sun = new THREE.Vector3(...A.light.sun).normalize().lerp(new THREE.Vector3(...B.light.sun).normalize(), k).normalize();
      light.move(sun);
      light.sun.color.set(mixC(A.light.warm, B.light.warm, k));
      if (flash > 0.05) light.sun.color.lerp(new THREE.Color("#e8f4ff"), flash * 0.85);
      light.sun.intensity = mixN(A.light.strength, B.light.strength, k) + flash * 3.8;
      if (place === "cutaway") light.sun.intensity = 2.6;

      light.sky.color.set(mixC(A.skyCol, B.skyCol, k));
      light.sky.groundColor.set(mixC(A.groundCol, B.groundCol, k));
      light.sky.intensity = (place === "cutaway" ? 1.15 : mixN(A.light.fill, B.light.fill, k)) + flash * 0.6;
      scene.environmentIntensity = place === "cutaway" ? 0.35 : mixN(A.env, B.env, k);

      const fog = scene.fog as THREE.Fog;
      if (place === "cutaway") {
        fog.color.set("#0d1522"); fog.near = 25; fog.far = 90;
      } else {
        fog.color.set(mixC(A.fogColor, B.fogColor, k));
        if (flash > 0.05) fog.color.lerp(new THREE.Color("#2b426a"), flash * 0.45);
        fog.near = mixN(A.fog[0], B.fog[0], k);
        fog.far = mixN(A.fog[1], B.fog[1], k);
      }

      if (L.sky) {
        L.sky.set(
          { url: urlOf(a), sunDir: new THREE.Vector3(...A.light.sun), bg: A.bg, tint: new THREE.Color(A.skyTint) },
          { url: urlOf(b), sunDir: new THREE.Vector3(...B.light.sun), bg: B.bg, tint: new THREE.Color(B.skyTint) },
          k,
        );
      }
      const hEnv = k < 0.5 ? a : b;
      const E = envs[hEnv];
      if (E) {
        scene.environment = E.env;
        const Ps = PRESETS[hEnv].light.sun;
        scene.environmentRotation.set(0, E.az - Math.atan2(Ps[2], Ps[0]), 0);
      }

      PP.skyTop.set(mixC(A.painted.top, B.painted.top, k));
      PP.horizon.set(mixC(A.painted.hor, B.painted.hor, k));
      pm.uniforms.uK.value = mixN(A.painted.halo, B.painted.halo, k);
      pm.uniforms.uPaint.value = place === "cutaway" ? 0 : mixN(A.painted.paint, B.painted.paint, k);
      pm.uniforms.uNight.value = mixN(a === "night" ? 1 : 0, b === "night" ? 1 : 0, k);
      paint.visible = place !== "cutaway";

      light.fit(cam, place === "office" ? 16 : 32, place === "office" ? 5 : 14);
      scene.userData.camera = cam;

      const character: CharacterLight = {
        key: { dir: [sun.x, sun.y, sun.z], color: `#${light.sun.color.getHexString()}`, strength: light.sun.intensity },
        shadow: mixC(A.character.shadow, B.character.shadow, k),
        shadowStrength: mixN(A.character.strength, B.character.strength, k),
        shadowLength: mixN(A.character.length, B.character.length, k),
        color: place === "office" && F < 659 ? "#ffe4ba" : mixC(A.character.color, B.character.color, k),
        ambient: place === "office" && F >= 659 ? "#465884" : mixC(A.character.ambient, B.character.ambient, k),
      };
      return { sun, sunCol: light.sun.color.clone(), character, flash };
    },
  };
  return L;
};

export const skyUrls = (sf: (p: string) => string) => (h: Hour) => sf(PRESETS[h].hdr);
