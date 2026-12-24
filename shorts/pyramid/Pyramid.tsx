// The Pyramid That Was Already Ancient · FULL SHORT (62.27 s / 1868 f at 30 fps, 1080x1920).
import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { buildCharacter, disposeCharacter, type Env } from "../../kit/character/build";
import { addSkeletonOverlay, skeletonDebugDefault } from "../../kit/character/debug";
import { mountPyramidWorld } from "./world";
import { POSES } from "./acting";
import { setCam, WIDTH, HEIGHT, FPS } from "./layout";
import { WORDS } from "./words";

export type PyramidProps = { captions?: boolean; skeleton?: boolean };

const Inner: React.FC<{ skeleton: boolean }> = ({ skeleton }) => {
  const F = useCurrentFrame();
  const { camera, scene, gl, advance, invalidate } = useThree();
  const cam = camera as THREE.PerspectiveCamera;
  const W = useMemo(() => mountPyramidWorld(scene, gl), [scene, gl]);
  const [handle] = useState(() => delayRender("skies and textures"));

  useEffect(() => {
    (async () => {
      try { await W.load(); } catch (e) { console.error(e); }
      advance(performance.now());
      requestAnimationFrame(() => { advance(performance.now()); continueRender(handle); });
    })();
  }, [W, handle, advance]);

  W.root.updateMatrixWorld(true);
  const s = setCam(F);
  const cp = new THREE.Vector3(...s.pos);
  const tp = new THREE.Vector3(...s.target);
  const fwd = tp.clone().sub(cp).normalize();
  const up = new THREE.Vector3(0, 1, 0).applyAxisAngle(fwd, THREE.MathUtils.degToRad(s.roll));
  cam.position.copy(cp);
  cam.up.copy(up);
  cam.lookAt(tp);
  cam.fov = s.fov;
  cam.near = 0.05;
  cam.far = 2500;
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
      const g = buildCharacter(c.pose(F), c.style(F), env);
      if (skeleton) addSkeletonOverlay(g);
      return g;
    });
    gs.forEach((g) => W.chars.add(g));
    W.siteLight(W.chars, e);
    invalidate();
    return () => gs.forEach((g) => { W.chars.remove(g); disposeCharacter(g); });
  });

  return null;
};

/** Single-word subtitle card centred at y = 1344 (70 % of 1920), white with black outline, hard change per word (sound_and_subtitles.md §5). */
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

export const Pyramid: React.FC<PyramidProps> = ({ captions = true, skeleton }) => (
  <AbsoluteFill style={{ backgroundColor: "#ddeaf4" }}>
    <ThreeCanvas
      width={WIDTH}
      height={HEIGHT}
      shadows
      gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }}
      camera={{ fov: 84, near: 0.05, far: 2500 }}
    >
      <Inner skeleton={skeleton ?? skeletonDebugDefault()} />
    </ThreeCanvas>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 70% at 50% 48%, rgba(0,0,0,0) 62%, rgba(40,20,10,0.22) 100%)", pointerEvents: "none" }} />
    {captions && <Subtitles />}
  </AbsoluteFill>
);
