// Sherlock-style mystery ("tracks") · THE WORLD: Zone A (Misty Waterfall Gorge & Bridge), Zone B (3D Mud-Slab Diagram), Zone C (Manor Stables).
import * as THREE from "three";
import { staticFile } from "remotion";
import { contactShadow, fog, worldMat } from "../../kit/light";
import { texBase, texturesReady } from "../../kit/materials";
import { paintedWood } from "../../kit/painted_wood";
import { inkOutline, INK } from "../../kit/ink";
import { applySiteLight, type Lamp } from "../../kit/character/paint";
import {
  applyCornerAO,
  buildFractalTree,
  createMistParticles,
  createPlanarFlowPool,
  createVolumetricBeam,
  proceduralTextures,
} from "../../kit/atmosphere";
import { mountLights, skyUrls, type Lights } from "./lights";
import {
  brassMagnifier,
  buildDiagramDesk,
  buildManorStables,
  crackedCliff,
  fernCluster,
  hangingVines,
  postLantern,
  sampleBikeCurves,
  trackRibbon,
  vintageBicycle,
} from "./props";
import { BRIDGE_LEN, BRIDGE_W, D_SCALE, POOL_Y, STABLE_BIKE_AT, ZONES, placeAtFrame } from "./layout";

export type World = ReturnType<typeof mountWorld>;

export const mountWorld = (scene: THREE.Scene, gl: THREE.WebGLRenderer) => {
  texBase(staticFile("tex/"));
  gl.toneMapping = THREE.NeutralToneMapping;
  gl.toneMappingExposure = 1.0;

  const root = new THREE.Group();
  const L: Lights = mountLights(scene, gl);
  fog(scene, { horizon: new THREE.Color("#7e98b0") } as never, 14, 110);

  // ============================================================================
  // ZONE A: MISTY WATERFALL GORGE & TIMBER BRIDGE (x = 0)
  // ============================================================================
  const gorge = new THREE.Group();
  root.add(gorge);

  // 1. Planar reflection pool (55x45 m so pool edges never show) + GLSL Flow-map stream
  const pool = createPlanarFlowPool({
    width: 55,
    depth: 45,
    x: 0,
    y: POOL_Y,
    z: -2.0,
    flowDir: [1.0, 0.35],
    waterColor: "#234257",
    foamColor: "#dcecf5",
    textureSize: 512,
  });
  gorge.add(pool.group);

  // Animated waterfall sheet spilling down left-rear cliff into pool
  const fallMat = new THREE.ShaderMaterial({
    transparent: true,
    uniforms: { uT: { value: 0 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      uniform float uT; varying vec2 vUv;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
        return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
      void main(){
        float streak = ns(vec2(vUv.x * 16.0, vUv.y * 5.0 + uT * 2.8));
        float foam = smoothstep(0.45, 0.85, streak + (1.0 - vUv.y) * 0.35);
        vec3 col = mix(vec3(0.42, 0.65, 0.78), vec3(0.92, 0.96, 1.0), foam);
        float edge = smoothstep(0.0, 0.16, vUv.x) * smoothstep(1.0, 0.84, vUv.x) * smoothstep(1.0, 0.88, vUv.y);
        gl_FragColor = vec4(col, edge * 0.88);
      }`,
  });
  const waterfall = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 5.2, 8, 12), fallMat);
  waterfall.position.set(-3.4, 1.8, -5.2);
  waterfall.rotation.y = 0.25;
  gorge.add(waterfall);

  // 2. Displacement-mapped cracked cliff walls + jagged crest rocks framing the waterfall overhang
  const cliffLeft = crackedCliff(14, 9.2, 19);
  cliffLeft.position.set(-4.8, 3.4, -5.8);
  cliffLeft.rotation.y = 0.32;
  const cliffRight = crackedCliff(14, 8.8, 37);
  cliffRight.position.set(5.4, 3.1, -5.3);
  cliffRight.rotation.y = -0.42;
  gorge.add(cliffLeft, cliffRight);

  // Rocky stone boulders at water level & cliff base (craggy rock texture, anchored into ground/cliff — no floating ovals!)
  const rockTex = proceduralTextures("cliff", { seed: 43, repeat: [1.5, 1.5] });
  const rockMat = new THREE.MeshStandardMaterial({ map: rockTex.map, bumpMap: rockTex.bumpMap, bumpScale: 0.06, roughness: 0.94 });
  for (const [bx, by, bz, sx, sy, sz] of [
    [-5.8, -0.35, -3.5, 2.2, 1.1, 1.8],
    [5.6, -0.35, -3.2, 2.0, 1.0, 1.8],
    [-4.8, -0.25, 2.5, 1.6, 0.85, 1.5],
  ] as [number, number, number, number, number, number][]) {
    const rockGeo = new THREE.DodecahedronGeometry(0.85, 0);
    const rock = new THREE.Mesh(rockGeo, rockMat);
    rock.position.set(bx, by, bz);
    rock.scale.set(sx, sy, sz);
    rock.rotation.set(0.15, bx * 0.4, 0.1);
    rock.castShadow = rock.receiveShadow = true;
    gorge.add(rock);
  }
  const crestTree1 = buildFractalTree({ seed: 411, height: 1.5, trunkRadius: 0.16, depth: 3 });
  crestTree1.position.set(-5.2, 7.65, -5.9);
  const crestTree2 = buildFractalTree({ seed: 422, height: 1.4, trunkRadius: 0.15, depth: 3 });
  crestTree2.position.set(4.5, 7.35, -5.4);
  gorge.add(crestTree1, crestTree2);

  // 3. Procedural wooden bridge deck + PCSS railing + corner Ambient Occlusion piers
  const deckMat = paintedWood({ base: "#9b6c42", width: 0.26, metres: 2.2, grain: 1.5, seamWidth: 0.014, seed: 5 });
  const deck = new THREE.Mesh(new THREE.BoxGeometry(BRIDGE_LEN, 0.18, BRIDGE_W), deckMat);
  deck.position.set(0, -0.09, 0);
  deck.receiveShadow = deck.castShadow = true;
  gorge.add(deck);

  // Muddy road approaches & central damp mud coating on bridge (so bike tracks read crystal-clear!)
  const mudTex = proceduralTextures("mud", { seed: 108, repeat: [5, 1.6] });
  const mudMat = new THREE.MeshStandardMaterial({
    map: mudTex.map,
    bumpMap: mudTex.bumpMap,
    bumpScale: 0.03,
    roughnessMap: mudTex.roughnessMap,
    roughness: 0.78,
  });
  const mudStrip = new THREE.Mesh(new THREE.BoxGeometry(20, 0.02, 2.15), mudMat);
  mudStrip.position.set(0, 0.002, 0);
  mudStrip.receiveShadow = true;
  gorge.add(mudStrip);

  // Railing posts + top beams (PCSS casts angled shadows onto bridge deck!)
  const railMat = paintedWood({ base: "#6d482a", width: 0.16, metres: 1.6, grain: 1.2, seed: 9 });
  const aoPostMat = new THREE.MeshStandardMaterial({ color: "#5e3e24", map: railMat.map, roughness: 0.9, vertexColors: true });
  for (const rz of [-BRIDGE_W / 2 + 0.12, BRIDGE_W / 2 - 0.12]) {
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(BRIDGE_LEN, 0.1, 0.11), railMat);
    topBar.position.set(0, 0.88, rz);
    topBar.castShadow = topBar.receiveShadow = true;
    const midBar = new THREE.Mesh(new THREE.BoxGeometry(BRIDGE_LEN, 0.07, 0.08), railMat);
    midBar.position.set(0, 0.46, rz);
    midBar.castShadow = midBar.receiveShadow = true;
    gorge.add(topBar, midBar);

    for (let px = -5.4; px <= 5.4; px += 1.35) {
      const pGeo = applyCornerAO(new THREE.BoxGeometry(0.13, 0.96, 0.13), { baseY: -0.48, height: 0.35, minAO: 0.38 });
      const post = new THREE.Mesh(pGeo, aoPostMat);
      post.position.set(px, 0.48, rz);
      post.castShadow = post.receiveShadow = true;
      gorge.add(post);
    }
  }

  // Exact bicycle mud tracks along the bridge (Front wobble vs Rear smooth deeper groove)
  const { rear, front } = sampleBikeCurves(-5.2, 5.2, 60, 2.1, 0.12);
  gorge.add(
    trackRibbon(front, 0.013, 0.036, "#2c221a"),
    trackRibbon(rear, 0.017, 0.044, "#1e1610"),
  );

  // Readable world sign "HARBOR ->" on bridge post
  const signCv = document.createElement("canvas");
  signCv.width = 512;
  signCv.height = 140;
  const sctx = signCv.getContext("2d")!;
  sctx.fillStyle = "#d9be8c";
  sctx.fillRect(0, 0, 512, 140);
  sctx.strokeStyle = "#3b2818";
  sctx.lineWidth = 8;
  sctx.strokeRect(8, 8, 496, 124);
  sctx.fillStyle = "#26180f";
  sctx.font = "bold 46px Georgia, serif";
  sctx.textAlign = "center";
  sctx.fillText("HARBOR ROAD  ->", 256, 86);
  const signTex = new THREE.CanvasTexture(signCv);
  signTex.colorSpace = THREE.SRGBColorSpace;
  const signPost = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.5, 8), railMat);
  signPost.position.set(4.1, 0.75, -1.7);
  const signBoard = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.32, 0.05), new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.8 }));
  signBoard.position.set(4.1, 1.38, -1.66);
  gorge.add(signPost, signBoard);

  // 4. Fractal trees + alpha-masked ferns & hanging cliff vines
  const tree1 = buildFractalTree({ seed: 101, height: 1.95, trunkRadius: 0.22, depth: 3 });
  tree1.position.set(-4.9, -0.1, -2.1);
  const tree2 = buildFractalTree({ seed: 205, height: 1.85, trunkRadius: 0.2, depth: 3 });
  tree2.position.set(4.7, -0.1, -2.0);
  gorge.add(tree1, tree2);

  for (const [fx, fy, fz, sc, sd] of [
    [-3.1, 0.0, 1.3, 0.95, 13],
    [2.6, 0.0, 1.35, 1.0, 27],
    [-4.2, 0.0, -1.35, 1.15, 41],
    [3.8, 0.0, -1.35, 1.05, 53],
  ] as [number, number, number, number, number][]) {
    const fn = fernCluster(sd, sc);
    fn.position.set(fx, fy, fz);
    gorge.add(fn);
  }
  const vineL = hangingVines(2.2, 61);
  vineL.position.set(-3.2, 2.35, -3.5);
  const vineR = hangingVines(2.0, 73);
  vineR.position.set(3.4, 2.25, -3.4);
  gorge.add(vineL, vineR);

  // 5. Blooming Victorian bridge lanterns along far railing (clear view of bike on f0!)
  const bridgeLanterns: THREE.Group[] = [];
  for (const [lx, lz, hasLight] of [
    [-2.5, -1.52, true],
    [1.8, -1.52, true],
    [-0.4, -1.52, false],
  ] as [number, number, boolean][]) {
    const l = postLantern({ height: 2.2, beam: true, light: hasLight });
    l.position.set(lx, 0, lz);
    gorge.add(l);
    bridgeLanterns.push(l);
  }

  // 6. Particle system: delicate waterfall mist & spray drifting onto bridge deck
  const mist = createMistParticles({
    count: 200,
    origin: [-2.8, -0.35, -3.6],
    spread: [6.0, 1.8, 5.2],
    drift: [0.95, 0.95, 0.65],
    size: 0.68,
    color: "#e6f2fa",
    opacity: 0.16,
    seed: 99,
  });
  gorge.add(mist.points);

  // Detective's pocket brass lens visible near knee when inspecting pool (Shot 5: f435..538)
  const pocketLens = brassMagnifier(0.16);
  pocketLens.position.set(-0.22, 0.56, 0.42);
  pocketLens.rotation.set(0.35, 0.25, 0.2);
  gorge.add(pocketLens);

  // 7. Animated escaping bicycle (Shot 0: thief whips past bridge!)
  const escapingBike = vintageBicycle("#245a73");
  escapingBike.group.position.set(0, 0.01, 0);
  gorge.add(escapingBike.group);

  // ============================================================================
  // ZONE B: DETECTIVE'S ENCLOSED ILLUMINATED MUD-SLAB DIAGRAM (x = 200)
  // ============================================================================
  const deskZone = new THREE.Group();
  deskZone.position.set(ZONES.desk, 0, 0);
  const studyFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 14),
    new THREE.MeshStandardMaterial({ color: "#322b26", roughness: 0.9 }),
  );
  studyFloor.rotation.x = -Math.PI / 2;
  studyFloor.receiveShadow = true;
  const wallWood = paintedWood({ base: "#3d3530", width: 0.3, metres: 2.4, grain: 0.9, seed: 81 });
  const studyWallN = new THREE.Mesh(new THREE.BoxGeometry(10, 6.5, 0.3), wallWood);
  studyWallN.position.set(0, 3.25, -2.5);
  const studyWallS = new THREE.Mesh(new THREE.BoxGeometry(10, 6.5, 0.3), wallWood);
  studyWallS.position.set(0, 3.25, 3.8);
  const studyWallW = new THREE.Mesh(new THREE.BoxGeometry(0.3, 6.5, 8), wallWood);
  studyWallW.position.set(-4.5, 3.25, 0.5);
  const studyWallE = new THREE.Mesh(new THREE.BoxGeometry(0.3, 6.5, 8), wallWood);
  studyWallE.position.set(4.5, 3.25, 0.5);
  [studyWallN, studyWallS, studyWallW, studyWallE].forEach((w) => {
    w.receiveShadow = true;
  });
  const diagram = buildDiagramDesk();
  deskZone.add(studyFloor, studyWallN, studyWallS, studyWallW, studyWallE, diagram.group);
  root.add(deskZone);

  // ============================================================================
  // ZONE C: MANOR STABLES COURTYARD (x = 400)
  // ============================================================================
  const stableZone = new THREE.Group();
  stableZone.position.set(ZONES.stables, 0, 0);
  stableZone.add(buildManorStables());
  const caughtBike = vintageBicycle("#245a73");
  caughtBike.group.position.set(STABLE_BIKE_AT[0] - ZONES.stables, 0, STABLE_BIKE_AT[2]);
  caughtBike.group.rotation.y = -0.35;
  caughtBike.group.rotation.x = -0.14; // leaning against stable wall
  contactShadow(stableZone, STABLE_BIKE_AT[0] - ZONES.stables, 0, STABLE_BIKE_AT[2], 0.8, 0.3, 0.55);
  stableZone.add(caughtBike.group);
  root.add(stableZone);

  // Subtle world ink contour on solid architectural props (bridge deck + diagram slab + stables)
  inkOutline(deck, { width: 0.015, min: 3.0, max: 6.5 });
  scene.add(root);

  // Character group in metres scaled to D_SCALE (1 unit = 1 D)
  const chars = new THREE.Group();
  chars.scale.setScalar(D_SCALE);
  scene.add(chars);

  return {
    root,
    L,
    chars,
    escapingBike,
    load: async () => {
      await L.load(skyUrls(staticFile));
      await texturesReady();
    },
    update: (F: number, cam: THREE.PerspectiveCamera) => {
      const t = F / 30;
      const mode = placeAtFrame(F);
      const e = L.apply(mode, mode, 0);
      L.light.fit(cam, mode === "desk" ? 8 : 26, mode === "desk" ? 4 : 12);
      scene.userData.camera = cam;
      pocketLens.visible = F >= 435 && F < 539;

      // Update dynamic water flow, waterfall sheet, mist particles & diagram ruler
      pool.update(t);
      fallMat.uniforms.uT.value = t;
      mist.update(t);
      diagram.update(F);

      // Animate escaping bicycle riding WEST (-X) during Shot 0 (f0..54), hidden afterwards so it doesn't clutter Shots 1-5/13
      const bikeActive = F < 55;
      escapingBike.group.visible = bikeActive;
      if (bikeActive) {
        const bx = THREE.MathUtils.lerp(1.2, -3.4, F / 54);
        escapingBike.group.position.set(bx, 0.015, 0.12 * Math.sin(bx * 0.55));
        escapingBike.group.rotation.y = Math.PI; // facing WEST (-X)
        const spin = (1.2 - bx) / 0.32;
        escapingBike.frontW.rotation.z = spin;
        escapingBike.rearW.rotation.z = spin;
      }

      INK.color.set(mode === "gorge" ? "#1e1a24" : "#161822");
      return { ...e, mode };
    },
    siteLight: (group: THREE.Object3D, e: { character: { color: string; ambient: string }; mode: string }) => {
      const lamps: Lamp[] =
        e.mode === "gorge"
          ? bridgeLanterns.map((l) => {
              const p = group.worldToLocal(l.getWorldPosition(new THREE.Vector3(0, 2.2, 0)));
              return { pos: [p.x, p.y, p.z] as [number, number, number], color: "#ffba62", strength: 0.75, reach: 5 / D_SCALE };
            })
          : [];
      applySiteLight(group, { color: e.character.color, ambient: e.character.ambient, lamps });
    },
  };
};
