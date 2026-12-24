// KIT · ATMOSPHERE & ENVIRONMENT CRAFT (additive helper module for cartoon-shorts-kit).
// Implements the 11 deterministic Three.js techniques for rich painted 3D sets:
//   1. Displacement mapping (cracked cliffs & sculpted earth)
//   2. Fractal trees (recursive tapered branches)
//   3. Alpha masking (crisp cutout leaf, fern & vine cards)
//   4. Procedural textures (bark, moss, cobble, mud, wood grain from code)
//   5. Soft shadows / PCSS-style penumbra (railings & branches shade decks cleanly)
//   6. Ambient occlusion (darker contact creases where geometry meets)
//   7. Planar reflection (pool/puddle Reflector mirroring cliffs & lanterns)
//   8. Flow map water (GLSL ripples & foam advected along stream current)
//   9. Particle system (deterministic t-driven waterfall mist & spray)
//  10. Volumetric lighting (soft Fresnel light cones & haze shafts)
//  11. Bloom (thresholded HDR UnrealBloomPass so lanterns glow without burning faces)
import * as THREE from "three";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";

const makeRng = (seed: number) => {
  let s = ((seed | 0) * 7919) % 2147483647 || 1;
  if (s < 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
};

const hash2 = (x: number, y: number, seed = 1) => {
  const v = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453;
  return v - Math.floor(v);
};

const smoothNoise = (x: number, y: number, period: number, seed = 1) => {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const mod = (n: number) => ((n % period) + period) % period;
  const a = hash2(mod(xi), mod(yi), seed);
  const b = hash2(mod(xi + 1), mod(yi), seed);
  const c = hash2(mod(xi), mod(yi + 1), seed);
  const d = hash2(mod(xi + 1), mod(yi + 1), seed);
  return a * (1 - u) * (1 - v) + b * u * (1 - v) + c * (1 - u) * v + d * u * v;
};

const fbmTile = (u: number, v: number, freq: number, octaves = 4, seed = 1) => {
  let sum = 0;
  let amp = 0.5;
  let f = freq;
  for (let i = 0; i < octaves; i++) {
    sum += amp * smoothNoise(u * f, v * f, Math.max(2, Math.round(f)), seed + i * 13);
    f *= 2;
    amp *= 0.5;
  }
  return sum;
};

// ============================================================================
// 1 & 4. PROCEDURAL TEXTURES + DISPLACEMENT MAPPING
// ============================================================================
export type ProceduralKind = "cliff" | "bark" | "moss" | "mud" | "cobble";

export type ProceduralTexSet = {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  displacementMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
};

const texCache = new Map<string, ProceduralTexSet>();

/** Generates deterministic seamless CanvasTextures (albedo, bump, displacement, roughness). */
export const proceduralTextures = (
  kind: ProceduralKind,
  o: { size?: number; seed?: number; repeat?: [number, number]; tint?: string } = {},
): ProceduralTexSet => {
  const key = JSON.stringify({ kind, ...o });
  const cached = texCache.get(key);
  if (cached) return cached;

  const S = o.size ?? 512;
  const seed = o.seed ?? 17;
  const cCol = document.createElement("canvas");
  const cHgt = document.createElement("canvas");
  const cRgh = document.createElement("canvas");
  cCol.width = cCol.height = cHgt.width = cHgt.height = cRgh.width = cRgh.height = S;

  const gCol = cCol.getContext("2d")!;
  const gHgt = cHgt.getContext("2d")!;
  const gRgh = cRgh.getContext("2d")!;
  const iCol = gCol.createImageData(S, S);
  const iHgt = gHgt.createImageData(S, S);
  const iRgh = gRgh.createImageData(S, S);

  const tint = o.tint ? new THREE.Color(o.tint) : null;

  for (let y = 0; y < S; y++) {
    const v = y / S;
    for (let x = 0; x < S; x++) {
      const u = x / S;
      const idx = (y * S + x) * 4;
      let r = 128;
      let g = 128;
      let b = 128;
      let h = 0.5;
      let rough = 0.88;

      if (kind === "cliff") {
        // Vertical carved fissures + stratified rock ledges for displacement mapping
        const macro = fbmTile(u, v, 4, 4, seed);
        const strata = Math.sin((v * 8 + macro * 1.4) * Math.PI * 2) * 0.5 + 0.5;
        const crackWave = Math.abs(Math.sin((u * 6 + fbmTile(u, v, 6, 3, seed + 5) * 1.8) * Math.PI));
        const crack = Math.pow(Math.min(1, crackWave * 1.45), 0.35);
        h = THREE.MathUtils.clamp(0.18 + 0.45 * macro + 0.18 * strata - (1 - crack) * 0.42, 0, 1);
        const mossPatch = THREE.MathUtils.smoothstep(fbmTile(u, v, 5, 3, seed + 31), 0.56, 0.72) * (1 - Math.abs(v - 0.15));
        r = THREE.MathUtils.lerp(72 + h * 58, 70, mossPatch * 0.5);
        g = THREE.MathUtils.lerp(78 + h * 58, 108, mossPatch * 0.5);
        b = THREE.MathUtils.lerp(88 + h * 56, 62, mossPatch * 0.5);
        rough = 0.82 + (1 - h) * 0.15;
      } else if (kind === "bark") {
        const ridge = fbmTile(u * 2.5, v * 0.5, 8, 4, seed);
        const furrow = Math.abs(Math.sin((u * 14 + ridge * 1.9) * Math.PI));
        h = THREE.MathUtils.clamp(0.25 + 0.55 * furrow + 0.2 * ridge, 0, 1);
        r = 66 + h * 52;
        g = 48 + h * 40;
        b = 36 + h * 28;
        rough = 0.9 - h * 0.12;
      } else if (kind === "moss") {
        const tuft = fbmTile(u, v, 10, 4, seed);
        const clump = fbmTile(u, v, 4, 3, seed + 19);
        h = THREE.MathUtils.clamp(tuft * 0.65 + clump * 0.35, 0, 1);
        r = 58 + h * 44;
        g = 94 + h * 64;
        b = 48 + h * 30;
        rough = 0.94;
      } else if (kind === "mud") {
        const warp = fbmTile(u, v, 4, 4, seed);
        const puddle = THREE.MathUtils.smoothstep(fbmTile(u, v, 3, 3, seed + 9), 0.55, 0.72);
        h = THREE.MathUtils.clamp(warp * 0.75 + 0.12, 0, 1);
        r = THREE.MathUtils.lerp(96 + h * 36, 54, puddle * 0.5);
        g = THREE.MathUtils.lerp(76 + h * 28, 46, puddle * 0.5);
        b = THREE.MathUtils.lerp(58 + h * 22, 38, puddle * 0.5);
        rough = THREE.MathUtils.lerp(0.86, 0.24, puddle);
      } else {
        // cobble: rounded pavers with dark mortar joints
        const gx = u * 6;
        const gy = v * 8;
        const row = Math.floor(gy);
        const ox = (row % 2) * 0.5;
        const fx = ((gx + ox) % 1 + 1) % 1 - 0.5;
        const fy = ((gy % 1 + 1) % 1) - 0.5;
        const dist = Math.max(Math.abs(fx), Math.abs(fy)) * 2;
        const stoneEdge = 1 - THREE.MathUtils.smoothstep(dist, 0.72, 0.94);
        const grain = fbmTile(u, v, 8, 3, seed);
        const tone = 0.85 + 0.25 * hash2(Math.floor(gx + ox), row, seed);
        h = THREE.MathUtils.clamp(stoneEdge * (0.65 + 0.35 * grain), 0, 1);
        r = (52 + stoneEdge * 74 * tone) * (0.9 + 0.15 * grain);
        g = (56 + stoneEdge * 76 * tone) * (0.9 + 0.15 * grain);
        b = (64 + stoneEdge * 80 * tone) * (0.9 + 0.15 * grain);
        rough = THREE.MathUtils.lerp(0.95, 0.68, stoneEdge);
      }

      if (tint) {
        r *= tint.r;
        g *= tint.g;
        b *= tint.b;
      }

      iCol.data[idx] = Math.min(255, Math.max(0, Math.round(r)));
      iCol.data[idx + 1] = Math.min(255, Math.max(0, Math.round(g)));
      iCol.data[idx + 2] = Math.min(255, Math.max(0, Math.round(b)));
      iCol.data[idx + 3] = 255;

      const hv = Math.min(255, Math.max(0, Math.round(h * 255)));
      iHgt.data[idx] = iHgt.data[idx + 1] = iHgt.data[idx + 2] = hv;
      iHgt.data[idx + 3] = 255;

      const rv = Math.min(255, Math.max(0, Math.round(rough * 255)));
      iRgh.data[idx] = iRgh.data[idx + 1] = iRgh.data[idx + 2] = rv;
      iRgh.data[idx + 3] = 255;
    }
  }

  gCol.putImageData(iCol, 0, 0);
  gHgt.putImageData(iHgt, 0, 0);
  gRgh.putImageData(iRgh, 0, 0);

  const rep = o.repeat ?? [1, 1];
  const wrap = (cv: HTMLCanvasElement, srgb: boolean) => {
    const t = new THREE.CanvasTexture(cv);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(rep[0], rep[1]);
    t.anisotropy = 8;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    t.needsUpdate = true;
    return t;
  };

  const out: ProceduralTexSet = {
    map: wrap(cCol, true),
    bumpMap: wrap(cHgt, false),
    displacementMap: wrap(cHgt, false),
    roughnessMap: wrap(cRgh, false),
  };
  texCache.set(key, out);
  return out;
};

/** Cracked cliff material driven by displacement mapping + subtle relief bump. */
export const displacedCliffMat = (o: {
  displacementScale?: number;
  repeat?: [number, number];
  seed?: number;
  tint?: string;
} = {}) => {
  const tex = proceduralTextures("cliff", { repeat: o.repeat ?? [2, 2], seed: o.seed ?? 23, tint: o.tint });
  return new THREE.MeshStandardMaterial({
    map: tex.map,
    bumpMap: tex.bumpMap,
    bumpScale: 0.08,
    displacementMap: tex.displacementMap,
    displacementScale: o.displacementScale ?? 0.65,
    displacementBias: -(o.displacementScale ?? 0.65) * 0.35,
    roughnessMap: tex.roughnessMap,
    roughness: 0.94,
    metalness: 0.04,
  });
};

// ============================================================================
// 2 & 3. ALPHA MASKING (LEAVES / FERNS / VINES) + FRACTAL TREES
// ============================================================================
export type FoliageKind = "leaf" | "fern" | "vine";
const foliageCache = new Map<string, { map: THREE.CanvasTexture; alphaMap: THREE.CanvasTexture }>();

/** Procedural crisp cutout leaf/fern/vine cards via alphaMap + alphaTest (no blurry cutouts). */
export const foliageTextures = (kind: FoliageKind, seed = 11) => {
  const key = `${kind}:${seed}`;
  const hit = foliageCache.get(key);
  if (hit) return hit;

  const W = 256;
  const cCol = document.createElement("canvas");
  const cAlp = document.createElement("canvas");
  cCol.width = cCol.height = cAlp.width = cAlp.height = W;
  const gCol = cCol.getContext("2d")!;
  const gAlp = cAlp.getContext("2d")!;
  gCol.fillStyle = "#2d5a27";
  gCol.fillRect(0, 0, W, W);
  gAlp.fillStyle = "#000";
  gAlp.fillRect(0, 0, W, W);

  const rng = makeRng(seed);
  const drawLeafBlade = (
    cx: number,
    cy: number,
    len: number,
    wid: number,
    ang: number,
    fill: string,
  ) => {
    for (const [ctx, col] of [
      [gCol, fill],
      [gAlp, "#fff"],
    ] as const) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(ang);
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(wid, -len * 0.45, 0, -len);
      ctx.quadraticCurveTo(-wid, -len * 0.45, 0, 0);
      ctx.fill();
      if (ctx === gCol) {
        ctx.strokeStyle = "rgba(180,220,120,0.45)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -4);
        ctx.lineTo(0, -len * 0.85);
        ctx.stroke();
      }
      ctx.restore();
    }
  };

  if (kind === "leaf") {
    const tones = ["#3a7531", "#4b8c3b", "#2f6428", "#5ea347"];
    for (let i = 0; i < 9; i++) {
      const a = -Math.PI * 0.45 + (i / 8) * Math.PI * 0.9 + (rng() - 0.5) * 0.2;
      drawLeafBlade(128 + (rng() - 0.5) * 28, 195 - rng() * 55, 78 + rng() * 44, 24 + rng() * 14, a, tones[i % tones.length]);
    }
  } else if (kind === "fern") {
    // Central frond stem + paired leaflets
    gCol.strokeStyle = "#487c35";
    gCol.lineWidth = 5;
    gAlp.strokeStyle = "#fff";
    gAlp.lineWidth = 5;
    for (const g of [gCol, gAlp]) {
      g.beginPath();
      g.moveTo(128, 244);
      g.quadraticCurveTo(132, 130, 128, 20);
      g.stroke();
    }
    for (let i = 0; i < 11; i++) {
      const t = i / 10;
      const y = 225 - t * 185;
      const span = (1 - t * 0.72) * 78;
      for (const sgn of [-1, 1]) {
        drawLeafBlade(128, y, span, 11 * (1 - t * 0.5) + 4, sgn * (1.12 - t * 0.28), i % 2 ? "#3f7d32" : "#53943f");
      }
    }
  } else {
    // Hanging vine tendrils
    for (let v = 0; v < 3; v++) {
      const x0 = 52 + v * 76 + (rng() - 0.5) * 14;
      for (const [g, col] of [
        [gCol, "#355d29"],
        [gAlp, "#fff"],
      ] as const) {
        g.strokeStyle = col;
        g.lineWidth = 4;
        g.beginPath();
        g.moveTo(x0, 0);
        g.bezierCurveTo(x0 + 18, 85, x0 - 16, 170, x0 + 8, 245);
        g.stroke();
      }
      for (let i = 0; i < 7; i++) {
        const y = 26 + i * 33;
        const sgn = i % 2 === 0 ? 1 : -1;
        drawLeafBlade(x0 + Math.sin(i) * 8, y, 30 + rng() * 14, 14, sgn * 1.1 + Math.PI, i % 2 ? "#4a8739" : "#356c2a");
      }
    }
  }

  const map = new THREE.CanvasTexture(cCol);
  map.colorSpace = THREE.SRGBColorSpace;
  const alphaMap = new THREE.CanvasTexture(cAlp);
  const res = { map, alphaMap };
  foliageCache.set(key, res);
  return res;
};

/** Alpha-masked foliage card material (cuts clean leaf/fern/vine silhouettes + casts leaf shadows). */
export const alphaFoliageMat = (kind: FoliageKind, seed = 11) => {
  const { map, alphaMap } = foliageTextures(kind, seed);
  return new THREE.MeshStandardMaterial({
    map,
    alphaMap,
    alphaTest: 0.45,
    side: THREE.DoubleSide,
    roughness: 0.82,
    metalness: 0.02,
  });
};

/** Builds a seeded fractal tree whose trunk splits recursively into branches with alpha-masked leaf cards. */
export const buildFractalTree = (o: {
  seed?: number;
  height?: number;
  trunkRadius?: number;
  depth?: number;
  leafMat?: THREE.Material;
  barkMat?: THREE.Material;
} = {}): THREE.Group => {
  const rng = makeRng(o.seed ?? 42);
  const depth = o.depth ?? 3;
  const root = new THREE.Group();
  const barkTex = proceduralTextures("bark", { seed: (o.seed ?? 42) + 7, repeat: [1, 3] });
  const barkMat =
    o.barkMat ??
    new THREE.MeshStandardMaterial({
      map: barkTex.map,
      bumpMap: barkTex.bumpMap,
      bumpScale: 0.04,
      roughness: 0.92,
      metalness: 0.02,
    });
  const leafMat = o.leafMat ?? alphaFoliageMat("leaf", (o.seed ?? 42) + 3);
  const cardGeo = new THREE.PlaneGeometry(0.95, 0.95);

  const grow = (parent: THREE.Object3D, len: number, rad: number, lvl: number) => {
    const geom = new THREE.CylinderGeometry(rad * 0.68, rad, len, lvl === depth ? 8 : 6);
    geom.translate(0, len * 0.5, 0);
    const branch = new THREE.Mesh(geom, barkMat);
    branch.castShadow = true;
    branch.receiveShadow = true;
    parent.add(branch);

    if (lvl <= 0) {
      // Crossed alpha-masked leaf cards at terminal twigs
      for (let c = 0; c < 3; c++) {
        const card = new THREE.Mesh(cardGeo, leafMat);
        card.position.set((rng() - 0.5) * 0.35, len + (rng() - 0.3) * 0.25, (rng() - 0.5) * 0.35);
        card.rotation.set((rng() - 0.5) * 0.9, rng() * Math.PI * 2, (rng() - 0.5) * 0.7);
        const sc = 0.8 + rng() * 0.55;
        card.scale.setScalar(sc);
        card.castShadow = true;
        branch.add(card);
      }
      return;
    }

    const kids = lvl === depth ? 3 : 2;
    for (let k = 0; k < kids; k++) {
      const joint = new THREE.Group();
      joint.position.y = len * (0.78 + 0.18 * (k / Math.max(1, kids - 1)));
      const yaw = (k / kids) * Math.PI * 2 + (rng() - 0.5) * 0.8;
      const spread = 0.42 + rng() * 0.28;
      joint.rotation.set(Math.cos(yaw) * spread, yaw, Math.sin(yaw) * spread);
      branch.add(joint);
      grow(joint, len * (0.66 + rng() * 0.1), rad * 0.64, lvl - 1);
    }
  };

  grow(root, o.height ?? 1.9, o.trunkRadius ?? 0.22, depth);
  return root;
};

// ============================================================================
// 5 & 6. SOFT SHADOWS (PCSS) + AMBIENT OCCLUSION (CORNER CREASE DARKENING)
// ============================================================================
let pcssPatched = false;

/** Enables Poisson-disk / PCSS-style soft shadow penumbra across Three.js directional shadows.
 *  Call once per renderer creation before compiling materials. */
export const enablePCSS = (gl: THREE.WebGLRenderer, o: { frustumRadius?: number } = {}) => {
  gl.shadowMap.enabled = true;
  gl.shadowMap.type = THREE.PCFSoftShadowMap;
  if (pcssPatched) return;
  pcssPatched = true;
  const r = (o.frustumRadius ?? 1.15).toFixed(2);
  let chunk = THREE.ShaderChunk.shadowmap_pars_fragment;
  if (!chunk.includes("PCSS_POISSON")) {
    chunk = chunk.replace(
      "shadow += texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx, dy ), shadowCoord.z );",
      `/* PCSS_POISSON */
       float pcssSpread = ${r};
       shadow += texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx, dy ) * pcssSpread, shadowCoord.z );`,
    );
    THREE.ShaderChunk.shadowmap_pars_fragment = chunk;
  }
};

/** Applies subtle baked vertical corner Ambient Occlusion into mesh vertex colors (darker where geometry meets baseY). */
export const applyCornerAO = (
  geom: THREE.BufferGeometry,
  o: { baseY?: number; height?: number; minAO?: number } = {},
) => {
  const pos = geom.getAttribute("position");
  if (!pos) return geom;
  const baseY = o.baseY ?? 0;
  const h = Math.max(0.05, o.height ?? 0.55);
  const minAO = o.minAO ?? 0.42;
  const cols = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const dy = Math.max(0, pos.getY(i) - baseY);
    const t = THREE.MathUtils.clamp(dy / h, 0, 1);
    const ao = THREE.MathUtils.lerp(minAO, 1.0, Math.pow(t, 0.65));
    cols[i * 3] = cols[i * 3 + 1] = cols[i * 3 + 2] = ao;
  }
  geom.setAttribute("color", new THREE.BufferAttribute(cols, 3));
  return geom;
};

// ============================================================================
// 7 & 8. PLANAR REFLECTION + FLOW MAP WATER
// ============================================================================
export type PlanarFlowPool = {
  group: THREE.Group;
  reflector: Reflector;
  surface: THREE.Mesh;
  update: (t: number) => void;
};

/** Builds a pool/puddle combining real Planar Reflection (Reflector) with an animated GLSL Flow-Map surface. */
export const createPlanarFlowPool = (o: {
  width: number;
  depth: number;
  y?: number;
  x?: number;
  z?: number;
  flowDir?: [number, number];
  waterColor?: string;
  foamColor?: string;
  textureSize?: number;
}): PlanarFlowPool => {
  const group = new THREE.Group();
  group.position.set(o.x ?? 0, o.y ?? 0, o.z ?? 0);

  const geo = new THREE.PlaneGeometry(o.width, o.depth, 24, 24);
  const reflector = new Reflector(geo, {
    clipBias: 0.003,
    textureWidth: o.textureSize ?? 512,
    textureHeight: o.textureSize ?? 512,
    color: 0x6f8496,
  });
  reflector.rotation.x = -Math.PI / 2;
  group.add(reflector);

  const flowMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uT: { value: 0 },
      uFlow: { value: new THREE.Vector2(...(o.flowDir ?? [1.0, 0.25])).normalize() },
      uWater: { value: new THREE.Color(o.waterColor ?? "#26485e") },
      uFoam: { value: new THREE.Color(o.foamColor ?? "#e2f0f6") },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      uniform float uT;
      uniform vec2 uFlow;
      uniform vec3 uWater;
      uniform vec3 uFoam;
      varying vec2 vUv;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p){
        vec2 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1,0)), f.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y);
      }
      void main() {
        // Dual-phase flow-map advection along current vector
        float p0 = fract(uT * 0.45);
        float p1 = fract(uT * 0.45 + 0.5);
        float blend = abs(2.0 * p0 - 1.0);
        vec2 curl = vec2(noise(vUv * 6.0) - 0.5, noise(vUv * 6.0 + 4.3) - 0.5) * 0.28;
        vec2 flow = normalize(uFlow + curl);
        float n0 = noise(vUv * 14.0 - flow * p0 * 3.5);
        float n1 = noise(vUv * 14.0 - flow * p1 * 3.5 + 3.1);
        float ripple = mix(n0, n1, blend);
        float streak = smoothstep(0.66, 0.86, ripple);
        float edge = smoothstep(0.42, 0.5, max(abs(vUv.x - 0.5), abs(vUv.y - 0.5)));
        vec3 col = mix(uWater, uFoam, clamp(streak * 0.72 + edge * 0.55, 0.0, 1.0));
        float alpha = mix(0.28, 0.78, clamp(streak * 0.7 + edge * 0.5, 0.0, 1.0));
        gl_FragColor = vec4(col, alpha);
      }`,
  });

  const surface = new THREE.Mesh(new THREE.PlaneGeometry(o.width, o.depth), flowMat);
  surface.rotation.x = -Math.PI / 2;
  surface.position.y = 0.012;
  group.add(surface);

  return {
    group,
    reflector,
    surface,
    update: (t: number) => {
      flowMat.uniforms.uT.value = t;
    },
  };
};

// ============================================================================
// 9. PARTICLE SYSTEM (DETERMINISTIC WATERFALL MIST & SPRAY)
// ============================================================================
export type MistSystem = {
  points: THREE.Points;
  update: (t: number) => void;
};

const softDiscTex = (() => {
  let t: THREE.CanvasTexture | null = null;
  return () => {
    if (t) return t;
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const g = c.getContext("2d")!;
    const gr = g.createRadialGradient(32, 32, 2, 32, 32, 30);
    gr.addColorStop(0, "rgba(255,255,255,0.95)");
    gr.addColorStop(0.5, "rgba(235,245,255,0.45)");
    gr.addColorStop(1, "rgba(220,235,255,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 64, 64);
    t = new THREE.CanvasTexture(c);
    return t;
  };
})();

/** Pure time-function particle system (safe across parallel Remotion workers) for waterfall mist/spray. */
export const createMistParticles = (o: {
  count?: number;
  origin?: [number, number, number];
  spread?: [number, number, number];
  drift?: [number, number, number];
  size?: number;
  color?: string;
  opacity?: number;
  seed?: number;
} = {}): MistSystem => {
  const N = o.count ?? 180;
  const rng = makeRng(o.seed ?? 99);
  const org = o.origin ?? [0, 0.2, 0];
  const spr = o.spread ?? [2.4, 1.8, 2.0];
  const drf = o.drift ?? [0.6, 0.85, 0.25];

  const seeds = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) {
    seeds[i * 4] = (rng() - 0.5) * spr[0];
    seeds[i * 4 + 1] = rng() * spr[1];
    seeds[i * 4 + 2] = (rng() - 0.5) * spr[2];
    seeds[i * 4 + 3] = rng(); // cycle phase
  }

  const positions = new Float32Array(N * 3);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));

  const mat = new THREE.PointsMaterial({
    map: softDiscTex(),
    color: new THREE.Color(o.color ?? "#e6f2fa"),
    size: o.size ?? 0.55,
    transparent: true,
    opacity: o.opacity ?? 0.34,
    depthWrite: false,
    blending: THREE.NormalBlending,
  });

  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;

  const update = (t: number) => {
    const attr = geo.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < N; i++) {
      const life = ((t * 0.38 + seeds[i * 4 + 3]) % 1 + 1) % 1;
      attr.setXYZ(
        i,
        org[0] + seeds[i * 4] + drf[0] * life + Math.sin(t * 1.4 + i) * 0.14,
        org[1] + seeds[i * 4 + 1] * 0.4 + drf[1] * life,
        org[2] + seeds[i * 4 + 2] + drf[2] * life + Math.cos(t * 1.1 + i) * 0.12,
      );
    }
    attr.needsUpdate = true;
  };
  update(0);
  return { points, update };
};

// ============================================================================
// 10. VOLUMETRIC LIGHTING (SOFT EDGE-FADED LIGHT SHAFTS & HAZE)
// ============================================================================
/** Soft additive volumetric light beam catching mist/haze from visible lanterns or sky openings. */
export const createVolumetricBeam = (o: {
  topRadius?: number;
  bottomRadius?: number;
  length?: number;
  color?: string;
  opacity?: number;
} = {}) => {
  const tr = o.topRadius ?? 0.18;
  const br = o.bottomRadius ?? 1.45;
  const len = o.length ?? 4.8;
  const geo = new THREE.CylinderGeometry(tr, br, len, 24, 1, true);
  geo.translate(0, -len * 0.5, 0);

  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
    uniforms: {
      uColor: { value: new THREE.Color(o.color ?? "#ffdca8") },
      uOpacity: { value: o.opacity ?? 0.18 },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNorm;
      varying vec3 vView;
      void main() {
        vUv = uv;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vNorm = normalize(normalMatrix * normal);
        vView = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uOpacity;
      varying vec2 vUv;
      varying vec3 vNorm;
      varying vec3 vView;
      void main() {
        float edge = pow(abs(dot(normalize(vNorm), normalize(vView))), 1.7);
        float lenFade = smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.18, vUv.y);
        gl_FragColor = vec4(uColor, edge * lenFade * uOpacity);
      }`,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.renderOrder = 4;
  return mesh;
};

// ============================================================================
// 11. BLOOM (THRESHOLDED HDR COMPOSER SO LANTERNS GLOW, FACES STAY CLEAN)
// ============================================================================
export type BloomPipeline = {
  composer: EffectComposer;
  bloomPass: UnrealBloomPass;
  render: () => void;
  dispose: () => void;
};

/** Creates a thresholded UnrealBloomPass composer: threshold > 1.0 blooms HDR lanterns cleanly without blowing out L* 96-99 character faces. */
export const createBloomPipeline = (
  gl: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.Camera,
  o: { width: number; height: number; strength?: number; radius?: number; threshold?: number },
): BloomPipeline => {
  const composer = new EffectComposer(gl);
  composer.setSize(o.width, o.height);
  composer.addPass(new RenderPass(scene, camera));
  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(o.width, o.height),
    o.strength ?? 0.42,
    o.radius ?? 0.45,
    o.threshold ?? 1.05,
  );
  composer.addPass(bloomPass);
  composer.addPass(new OutputPass());

  return {
    composer,
    bloomPass,
    render: () => composer.render(),
    dispose: () => {
      bloomPass.dispose();
      composer.dispose();
    },
  };
};

/** HDR emissive lantern core material (use with createBloomPipeline so lanterns actually glow). */
export const hdrLanternMat = (color = "#ffbe55", intensity = 3.2) =>
  new THREE.MeshBasicMaterial({
    color: new THREE.Color(color).multiplyScalar(intensity),
    toneMapped: false,
  });
