// The Pyramid That Was Already Ancient · LIGHTS: high-contrast afternoon + golden sunset shift (L90-L50 >= 28).
import * as THREE from "three";
import { palette, mountLight, skyBlend, paintedSky, type Light, type SkyBlend, type Preset } from "../../kit/light";

export type Hour = "afternoon" | "sunset";
export type DesertPreset = Preset & {
  skyTint: string;
  skyCol: string;
  groundCol: string;
  expo: number;
  painted: { top: string; hor: string; paint: number; halo: number };
  character: { shadow: string; strength: number; length: number; color: string; ambient: string };
};

export const PRESETS: Record<Hour, DesertPreset> = {
  afternoon: {
    hdr: "sky/kloppenheim_06_puresky_2k.hdr",
    light: { sun: [0.68, 0.52, 0.52], strength: 3.9, fill: 0.72, warm: "#fff0d2", soft: 1.4 },
    env: 0.18,
    bg: 1.0,
    blur: 0,
    fog: [70, 520],
    fogColor: "#d6e6f2",
    shadow: "#364b94",
    satur: 0.12,
    skyTint: "#ffffff",
    skyCol: "#9ec2f5",
    groundCol: "#c8b99e",
    expo: 1.0,
    painted: { top: "#2e7ed9", hor: "#fae4c8", paint: 1, halo: 0.85 },
    character: { shadow: "#34284a", strength: 0.55, length: 1.55, color: "#fff3e2", ambient: "#7e8eb8" },
  },
  sunset: {
    hdr: "sky/spruit_sunrise_2k.hdr",
    light: { sun: [-0.46, 0.25, 0.85], strength: 3.7, fill: 0.58, warm: "#ffc88c", soft: 1.7 },
    env: 0.16,
    bg: 1.0,
    blur: 0,
    fog: [60, 480],
    fogColor: "#e8cfbe",
    shadow: "#3b3a6c",
    satur: 0.2,
    skyTint: "#ffe6d4",
    skyCol: "#96a8de",
    groundCol: "#c8a484",
    expo: 1.0,
    painted: { top: "#2c5fb8", hor: "#ffbe92", paint: 1, halo: 0.95 },
    character: { shadow: "#2a2042", strength: 0.6, length: 2.0, color: "#ffd8b4", ambient: "#6a74a2" },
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

const haloTex = (() => {
  let t: THREE.CanvasTexture | null = null;
  return () => {
    if (t) return t;
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const g = c.getContext("2d")!;
    const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    gr.addColorStop(0, "rgba(255,255,255,1)");
    gr.addColorStop(0.12, "rgba(255,255,255,0.6)");
    gr.addColorStop(0.35, "rgba(255,255,255,0.22)");
    gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 256, 256);
    t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
})();

const mixC = (a: string, b: string, k: number) => `#${new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString()}`;
const mixN = (a: number, b: number, k: number) => a + (b - a) * k;

export type Lights = {
  light: Light;
  sky: SkyBlend | null;
  halo: THREE.Sprite;
  load: (url: (h: Hour) => string) => Promise<void>;
  update: (cam?: THREE.Camera, kSunset?: number) => { sun: THREE.Vector3; sunCol: THREE.Color; character: CharacterLight };
};

export const mountLights = (scene: THREE.Scene, gl: THREE.WebGLRenderer): Lights => {
  const P = palette("#ebe2d0", "#546b8e", "#e8b438");
  const A0 = PRESETS.afternoon;
  const light = mountLight(scene, gl, P, { ...A0.light, map: 4096, skyCol: A0.skyCol, groundCol: A0.groundCol });
  scene.fog = new THREE.Fog(new THREE.Color(A0.fogColor), A0.fog[0], A0.fog[1]);

  const PP = palette("#ebe2d0", "#546b8e", "#e8b438");
  PP.skyTop = new THREE.Color(A0.painted.top);
  PP.horizon = new THREE.Color(A0.painted.hor);
  const paint = paintedSky(scene, PP, light.sunDir, { halo: A0.painted.halo });
  paint.renderOrder = -9;

  const pm = paint.material as THREE.ShaderMaterial;
  pm.fragmentShader = pm.fragmentShader
    .replace(
      "vec3 c = mix(uH, uA, pow(h, 0.45));",
      "vec3 cr = vec3(1.0, 0.95, 0.84), az = vec3(0.50, 0.77, 0.99); vec3 c = h < 0.03 ? mix(uH, cr, h / 0.03) : (h < 0.13 ? mix(cr, az, smoothstep(0.03, 0.13, h)) : mix(az, uA, pow((h - 0.13) / 0.87, 0.75)));",
    )
    .replace("vec3(0.62, 0.68, 0.82)", "vec3(0.98, 0.84, 0.74)")
    .replace("vec3(1.05, 1.02, 0.98)", "vec3(1.0, 0.99, 0.96)");
  pm.needsUpdate = true;

  const envs: Partial<Record<Hour, { env: THREE.Texture; az: number }>> = {};
  let urlOf: (h: Hour) => string = () => "";

  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: haloTex(), color: "#ffbe6b", blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false, transparent: true }),
  );
  halo.renderOrder = -8;
  halo.frustumCulled = false;
  scene.add(halo);

  const L: Lights = {
    light,
    sky: null,
    halo,
    load: async (url) => {
      urlOf = url;
      const hs: Hour[] = ["afternoon", "sunset"];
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
        const pmr = new THREE.PMREMGenerator(gl);
        envs[h] = { env: pmr.fromEquirectangular(noSun).texture, az: (((bi % img.width) + 0.5) / img.width - 0.5) * 2 * Math.PI };
        pmr.dispose();
        noSun.dispose();
        t.dispose();
      }
    },
    update: (cam, kSunset = 0) => {
      const k = Math.min(1, Math.max(0, kSunset));
      const A = PRESETS.afternoon, B = PRESETS.sunset;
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
          { url: urlOf("afternoon"), sunDir: new THREE.Vector3(...A.light.sun), bg: A.bg, tint: new THREE.Color(A.skyTint) },
          { url: urlOf("sunset"), sunDir: new THREE.Vector3(...B.light.sun), bg: B.bg, tint: new THREE.Color(B.skyTint) },
          k,
        );
      }
      {
        const h: Hour = k < 0.5 ? "afternoon" : "sunset", E = envs[h];
        if (E) {
          scene.environment = E.env;
          const Ps = PRESETS[h].light.sun;
          scene.environmentRotation.set(0, E.az - Math.atan2(Ps[2], Ps[0]), 0);
        }
      }
      PP.skyTop.set(mixC(A.painted.top, B.painted.top, k));
      PP.horizon.set(mixC(A.painted.hor, B.painted.hor, k));
      pm.uniforms.uK.value = mixN(A.painted.halo, B.painted.halo, k);
      halo.visible = !!cam;
      if (cam) {
        halo.position.copy(cam.position).addScaledVector(sun, 700);
        halo.scale.setScalar(700 * 0.22);
      }
      (halo.material as THREE.SpriteMaterial).opacity = mixN(0.24, 0.34, k);
      (halo.material as THREE.SpriteMaterial).color.set(mixC(A.light.warm, B.light.warm, k));
      const sunCol = light.sun.color.clone();
      const character: CharacterLight = {
        key: { dir: [sun.x, sun.y, sun.z], color: `#${sunCol.getHexString()}`, strength: light.sun.intensity },
        shadow: mixC(A.character.shadow, B.character.shadow, k),
        shadowStrength: mixN(A.character.strength, B.character.strength, k),
        shadowLength: mixN(A.character.length, B.character.length, k),
        color: mixC(A.character.color, B.character.color, k),
        ambient: mixC(A.character.ambient, B.character.ambient, k),
      };
      return { sun, sunCol, character };
    },
  };
  return L;
};

export const skyUrls = (sf: (p: string) => string) => (h: Hour) => sf(PRESETS[h].hdr);
