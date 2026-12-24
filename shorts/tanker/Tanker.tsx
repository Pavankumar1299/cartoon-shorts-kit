// The Tank That Crushed Itself · FULL SHORT Composition (60.56 s / 1817 f @ 30 fps, 1080x1920).
import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { buildCharacter, disposeCharacter, type Env } from "../../kit/character/build";
import { addSkeletonOverlay, skeletonDebugDefault } from "../../kit/character/debug";
import type { Joints } from "../../kit/character/skeleton";
import { mountTankWorld } from "./world";
import { POSES } from "./acting";
import { tankCam, WIDTH, HEIGHT, FPS, BEATS } from "./layout";
import { WORDS } from "./words";

export type TankerProps = { captions?: boolean; skeleton?: boolean };

/** Attach crisp industrial hard hat / bump cap / security peaked cap + hand-held tools right onto character joint positions */
function attachGearAndProps(charGroup: THREE.Group, id: string, F: number, headYaw: number, headTilt = 0) {
  const jt = charGroup.userData.joints as Joints | undefined;
  if (!jt) return;
  const ink = new THREE.MeshBasicMaterial({ color: "#281a1e", side: THREE.BackSide, toneMapped: false });

  // 1) Distinct Industrial Headgear fitted snugly over crown & aligned with head yaw/tilt
  const hatGrp = new THREE.Group();
  hatGrp.position.copy(jt.head).addScaledVector(jt.headAxis, 0.25);
  hatGrp.rotation.set(-headTilt * 0.7, headYaw, 0, "YXZ");
  const col = id === "foreman" ? "#f4f2ec" : id === "helper" ? "#f2c62a" : "#223866";
  const capMat = new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.14, roughness: 0.45, metalness: 0.05 });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.51, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.52), capMat);
  dome.scale.set(1, 0.72, 1.04);
  const domeInk = new THREE.Mesh(new THREE.SphereGeometry(0.55, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.52), ink);
  domeInk.scale.set(1, 0.74, 1.06);
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.51, 0.54, 0.04, 20, 1, false, -0.55, 1.1), capMat);
  brim.position.set(0, -0.02, 0.08);
  const brimInk = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.57, 0.055, 20, 1, false, -0.58, 1.16), ink);
  brimInk.position.set(0, -0.02, 0.08);
  hatGrp.add(dome, domeInk, brim, brimInk);
  charGroup.add(hatGrp);

  // 2) Held props in handR synchronized to active frames
  if (id === "foreman" && F >= 552 && F < BEATS.wrenchToss) {
    // Holding cast steel wrench while entering Shift Office before tossing onto desk
    const wr = new THREE.Group();
    wr.position.copy(jt.handR);
    wr.rotation.set(0.3, 0.4, -0.5);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.09, 0.11), new THREE.MeshStandardMaterial({ color: "#c82e24", roughness: 0.4 }));
    bar.position.x = 0.28;
    wr.add(bar);
    charGroup.add(wr);
  } else if (id === "foreman" && F >= 1616 && F < BEATS.mugShatter - 4) {
    // Holding white coffee mug at gate before dropping it
    const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.13, 0.28, 14), new THREE.MeshStandardMaterial({ color: "#f6f2e8", roughness: 0.35 }));
    mug.position.copy(jt.handR).add(new THREE.Vector3(0.06, 0.08, 0.06));
    charGroup.add(mug);
  } else if (id === "watchman" && F >= 924 && F < BEATS.watchmanDrop) {
    // Holding metallic flashlight before drop
    const fl = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.48, 12).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#2d343e", roughness: 0.4 }));
    fl.position.copy(jt.handR).add(new THREE.Vector3(0, 0, 0.16));
    charGroup.add(fl);
  }
}

const Inner: React.FC<{ skeleton: boolean }> = ({ skeleton }) => {
  const F = useCurrentFrame();
  const { camera, scene, gl, advance, invalidate } = useThree();
  const cam = camera as THREE.PerspectiveCamera;
  const W = useMemo(() => mountTankWorld(scene, gl), [scene, gl]);
  const [handle] = useState(() => delayRender("tanker assets"));

  useEffect(() => {
    (async () => {
      try {
        await W.load();
      } catch (err) {
        console.error(err);
      }
      advance(performance.now());
      requestAnimationFrame(() => {
        advance(performance.now());
        continueRender(handle);
      });
    })();
  }, [W, handle, advance]);

  W.root.updateMatrixWorld(true);
  const s = tankCam(F);
  const cp = new THREE.Vector3(...s.pos);
  const tp = new THREE.Vector3(...s.target);
  const fwd = tp.clone().sub(cp).normalize();
  const up = new THREE.Vector3(0, 1, 0).applyAxisAngle(fwd, THREE.MathUtils.degToRad(s.roll));
  cam.position.copy(cp);
  cam.up.copy(up);
  cam.lookAt(tp);
  cam.fov = s.fov;
  cam.near = 0.05;
  cam.far = 1600;
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();

  const e = W.update(F, cam);
  const camD = W.chars.worldToLocal(cam.position.clone());
  const qInv = W.chars.getWorldQuaternion(new THREE.Quaternion()).invert();
  const keyD = new THREE.Vector3(...e.character.key.dir).applyQuaternion(qInv);
  const env: Env = {
    cam: [camD.x, camD.y, camD.z],
    light: [keyD.x, keyD.y, keyD.z],
    shadow: e.character.shadow,
    shadowStrength: e.character.shadowStrength,
    shadowLength: e.character.shadowLength,
  };

  useLayoutEffect(() => {
    const gs = POSES.map((c) => {
      const p = c.pose(F);
      const g = buildCharacter(p, c.style(), env);
      const headYaw = p.turn + (p.head?.turn ?? 0);
      attachGearAndProps(g, c.id, F, headYaw, p.head?.tilt ?? 0);
      if (skeleton) addSkeletonOverlay(g);
      return g;
    });
    gs.forEach((g) => W.chars.add(g));
    W.siteLight(W.chars, e, F);
    invalidate();
    return () => gs.forEach((g) => { W.chars.remove(g); disposeCharacter(g); });
  });

  return null;
};

/** Compact word-by-word subtitles (~60 px at 1080p) */
const Subtitles: React.FC = () => {
  const F = useCurrentFrame();
  const t = F / FPS;
  let active = WORDS[0]?.w ?? "";
  for (let i = 0; i < WORDS.length; i++) {
    if (t >= WORDS[i].a) active = WORDS[i].w;
    else break;
  }
  if (!active || t > (WORDS[WORDS.length - 1]?.b ?? 0) + 0.15) return null;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          top: 1275,
          left: 0,
          right: 0,
          textAlign: "center",
          fontFamily: "'Montserrat', 'Arial Black', Arial, sans-serif",
          fontSize: 60,
          fontWeight: 900,
          color: "#ffffff",
          WebkitTextStroke: "8px #140e12",
          textShadow: "0 4px 12px rgba(0,0,0,0.45)",
          paintOrder: "stroke",
          lineHeight: 1.05,
        }}
      >
        {active}
      </div>
    </AbsoluteFill>
  );
};

export const Tanker: React.FC<TankerProps> = ({ captions = true, skeleton }) => (
  <AbsoluteFill style={{ backgroundColor: "#202b3c" }}>
    <ThreeCanvas
      width={WIDTH}
      height={HEIGHT}
      shadows
      gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }}
      camera={{ fov: 87.7, near: 0.05, far: 1600 }}
    >
      <Inner skeleton={skeleton ?? skeletonDebugDefault()} />
    </ThreeCanvas>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 70% at 50% 48%, rgba(0,0,0,0) 62%, rgba(16,18,26,0.24) 100%)", pointerEvents: "none" }} />
    {captions && <Subtitles />}
  </AbsoluteFill>
);
