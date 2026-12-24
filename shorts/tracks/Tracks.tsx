// Sherlock-style mystery ("tracks") · MAIN COMPOSITION: Three.js 3D sets + HDR Bloom pipeline + synced word-by-word captions.
import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { buildCharacter, disposeCharacter, type Env } from "../../kit/character/build";
import { addSkeletonOverlay, skeletonDebugDefault } from "../../kit/character/debug";
import { createBloomPipeline } from "../../kit/atmosphere";
import { mountWorld } from "./world";
import { POSES } from "./acting";
import { trackCam, WIDTH, HEIGHT, FPS, D_SCALE } from "./layout";
import { WORDS_RAW } from "./words";

const WORDS: { t: string; f0: number; f1: number }[] = WORDS_RAW.map((x) => ({
  t: x.w,
  f0: Math.round(x.a * FPS),
  f1: Math.round(x.b * FPS),
}));

export type TracksProps = { skeleton?: boolean; captions?: boolean; audio?: boolean };

const Inner: React.FC<{ skeleton: boolean }> = ({ skeleton }) => {
  const F = useCurrentFrame();
  const { camera, scene, gl, size, advance, invalidate } = useThree();
  const cam = camera as THREE.PerspectiveCamera;
  const W = useMemo(() => mountWorld(scene, gl), [scene, gl]);

  // Thresholded HDR Bloom pipeline (threshold 1.05 so HDR lanterns glow cleanly while L* 96-99 faces stay crisp!)
  const bloom = useMemo(
    () =>
      createBloomPipeline(gl, scene, cam, {
        width: size.width,
        height: size.height,
        strength: 0.42,
        radius: 0.45,
        threshold: 1.05,
      }),
    [gl, scene, cam, size.width, size.height],
  );
  useEffect(() => () => bloom.dispose(), [bloom]);

  const [handle] = useState(() => delayRender("skies, textures and audio"));
  useEffect(() => {
    (async () => {
      try {
        await W.load();
      } catch (e) {
        console.error(e);
      }
      advance(performance.now());
      requestAnimationFrame(() => {
        advance(performance.now());
        continueRender(handle);
      });
    })();
  }, [W, handle, advance]);

  // Place camera from pure frame function
  const s = trackCam(F);
  const cp = new THREE.Vector3(...s.pos);
  const tp = new THREE.Vector3(...s.target);
  const fwd = tp.clone().sub(cp).normalize();
  const up = new THREE.Vector3(0, 1, 0).applyAxisAngle(fwd, THREE.MathUtils.degToRad(s.roll));
  cam.position.copy(cp);
  cam.up.copy(up);
  cam.lookAt(tp);
  cam.fov = s.fov;
  cam.near = 0.05;
  cam.far = 1500;
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();

  const e = W.update(F, cam);

  const camD = W.chars.worldToLocal(cam.position.clone());
  const keyD = new THREE.Vector3(...e.character.key.dir);
  const env: Env = {
    cam: [camD.x, camD.y, camD.z],
    light: [keyD.x, keyD.y, keyD.z],
    shadow: e.character.shadow,
    shadowStrength: e.character.shadowStrength,
    shadowLength: e.character.shadowLength,
  };

  useLayoutEffect(() => {
    const gs = POSES.map((c) => {
      const g = buildCharacter(c.pose(F), c.style, env);
      if (skeleton) addSkeletonOverlay(g);
      return g;
    });
    gs.forEach((g) => W.chars.add(g));
    W.siteLight(W.chars, e);
    invalidate();
    return () =>
      gs.forEach((g) => {
        W.chars.remove(g);
        disposeCharacter(g);
      });
  });

  // Render scene through HDR Bloom EffectComposer
  useFrame(() => {
    bloom.render();
  }, 1);

  return null;
};

/** Compact 1-3 word centered lower-third captions (58 px at 1080p, matching 3-ref target style). */
const Captions: React.FC = () => {
  const F = useCurrentFrame();
  // Group words into compact 2-word chunks
  const idx = WORDS.findIndex((w, i) => F >= w.f0 && F <= (WORDS[i + 1]?.f0 ?? w.f1 + 12));
  if (idx < 0) return null;
  const chunkStart = Math.floor(idx / 2) * 2;
  const chunk = WORDS.slice(chunkStart, chunkStart + 2);
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 380, pointerEvents: "none" }}>
      <div
        style={{
          maxWidth: 880,
          textAlign: "center",
          fontFamily: "Arial Black, Impact, Arial, sans-serif",
          fontSize: 60,
          lineHeight: 1.12,
          fontWeight: 900,
          letterSpacing: "0.02em",
        }}
      >
        {chunk.map((w, k) => {
          const globalI = chunkStart + k;
          const active = globalI === idx;
          return (
            <span
              key={globalI}
              style={{
                color: active ? "#ffe054" : "#ffffff",
                WebkitTextStroke: "9px #141218",
                paintOrder: "stroke",
                marginRight: k === chunk.length - 1 ? 0 : 18,
                display: "inline-block",
                transform: `scale(${active ? 1.07 : 1})`,
              }}
            >
              {w.t}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export const Tracks: React.FC<TracksProps> = ({ skeleton, captions = true, audio = true }) => (
  <AbsoluteFill style={{ backgroundColor: "#2c3d55" }}>
    {audio && <Audio src={staticFile("tracks/mix_en.wav")} />}
    <ThreeCanvas
      width={WIDTH}
      height={HEIGHT}
      shadows
      gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }}
      camera={{ fov: 84, near: 0.05, far: 1500 }}
    >
      <Inner skeleton={skeleton ?? skeletonDebugDefault()} />
    </ThreeCanvas>
    <AbsoluteFill
      style={{
        background: "radial-gradient(ellipse 85% 75% at 50% 48%, rgba(0,0,0,0) 64%, rgba(16,20,28,0.22) 100%)",
        pointerEvents: "none",
      }}
    />
    {captions && <Captions />}
  </AbsoluteFill>
);
