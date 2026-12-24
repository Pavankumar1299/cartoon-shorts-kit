// Pink Prison Cell Experiment · First 20.17s (605 f @ 30 fps, 1080x1920) exact remake.
import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { buildCharacter, disposeCharacter, type Env } from "../../kit/character/build";
import { addSkeletonOverlay, skeletonDebugDefault } from "../../kit/character/debug";
import type { Joints } from "../../kit/character/skeleton";
import { mountPinkWorld } from "./world";
import { POSES } from "./acting";
import { pinkCam, WIDTH, HEIGHT, FPS } from "./layout";
import { WORDS } from "./words";
import { p618SwatchTex, stopwatchDialTex, tieTex } from "./sets/textures";

export type PinkCellProps = { captions?: boolean; skeleton?: boolean };

function attachPoliceCapAndProps(charGroup: THREE.Group, id: string, F: number, headYaw: number, headTilt = 0) {
  const jt = charGroup.userData.joints as Joints | undefined;
  if (!jt) return;

  // 1) Peaked Navy Police Cap + Gold Shield on Guards
  if (id === "guard1" || id === "guard2") {
    const cap = new THREE.Group();
    cap.position.copy(jt.head).addScaledVector(jt.headAxis, 0.23);
    cap.rotation.set(-headTilt * 0.65, headYaw, 0, "YXZ");
    const navy = new THREE.MeshStandardMaterial({ color: "#1f3250", emissive: "#16243a", emissiveIntensity: 0.16, roughness: 0.45 });
    const visorMat = new THREE.MeshStandardMaterial({ color: "#11161e", roughness: 0.25 });
    const goldMat = new THREE.MeshStandardMaterial({ color: "#ecc434", emissive: "#a07e18", emissiveIntensity: 0.2, roughness: 0.3 });
    const ink = new THREE.MeshBasicMaterial({ color: "#1c1e24", side: THREE.BackSide, toneMapped: false });

    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.51, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.54), navy);
    dome.scale.set(1, 0.68, 1.04);
    dome.position.y = 0.04;
    const domeInk = new THREE.Mesh(new THREE.SphereGeometry(0.55, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.54), ink);
    domeInk.scale.set(1, 0.70, 1.06);
    domeInk.position.y = 0.04;
    const visor = new THREE.Mesh(new THREE.CylinderGeometry(0.49, 0.55, 0.045, 20, 1, false, -0.58, 1.16), visorMat);
    visor.position.set(0, -0.01, 0.08);
    const badge = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.04, 6).rotateX(Math.PI / 2), goldMat);
    badge.position.set(0, 0.16, 0.49);
    cap.add(dome, domeInk, visor, badge);
    charGroup.add(cap);
  }

  // 2) Long Paint Roller Pole + Pink Roller Head in Guard hands (`f0..111` & `f246..339`)
  const holdingRoller = (id === "guard1" && (F < 112 || (F >= 246 && F < 340))) || (id === "guard2" && F >= 246 && F < 340);
  if (holdingRoller) {
    const roller = new THREE.Group();
    const handPos = id === "guard2" ? jt.handL : jt.handR;
    roller.position.copy(handPos);
    const strokeTilt = F < 112 ? 0.35 + 0.32 * Math.sin((F / 30) * Math.PI * 1.8) : 0.12;
    roller.rotation.set(0.1, 0, id === "guard1" && F < 112 ? strokeTilt : -0.15);

    const poleMat = new THREE.MeshStandardMaterial({ color: "#8c96a2", roughness: 0.35 });
    const pinkMat = new THREE.MeshStandardMaterial({ color: "#f452a2", emissive: "#b8246e", emissiveIntensity: 0.18, roughness: 0.5 });
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 2.35, 8), poleMat);
    pole.position.y = 0.65;
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.24, 6).rotateZ(Math.PI / 2), poleMat);
    arm.position.set(0.12, 1.82, 0);
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.42, 14).rotateZ(Math.PI / 2), pinkMat);
    pad.position.set(0.24, 1.82, 0);
    roller.add(pole, arm, pad);
    charGroup.add(roller);
  }

  // 2.5) Scientist crisp slim striped ochre tie right on front of clean white shirt!
  if (id === "scientist") {
    const tie = new THREE.Mesh(
      new THREE.PlaneGeometry(0.36, 0.86),
      new THREE.MeshBasicMaterial({ map: tieTex(), transparent: true, toneMapped: false, side: THREE.DoubleSide }),
    );
    const midSpine = jt.spine(0.58);
    tie.position.copy(midSpine.p).add(new THREE.Vector3(0, 0.04, 0.42));
    charGroup.add(tie);
  }

  // 3) Scientist "P-618" Pink Swatch Card (`f246..339`) held cleanly high at viewer-left cheek!
  if (id === "scientist" && F >= 246 && F < 340) {
    const card = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, 0.86, 0.04),
      new THREE.MeshBasicMaterial({ map: p618SwatchTex(), toneMapped: false }),
    );
    card.position.copy(jt.handR).add(new THREE.Vector3(0.05, 0.42, 0.16));
    card.rotation.set(0, -0.04, 0);
    charGroup.add(card);
  }

  // 4) Scientist Gleaming Chrome "15" Minute Stopwatch (`f432..605`)
  if (id === "scientist" && F >= 432) {
    const watch = new THREE.Group();
    watch.position.copy(jt.handL).add(new THREE.Vector3(-0.04, 0.34, 0.16));
    const chrome = new THREE.MeshStandardMaterial({ color: "#e0e6ee", roughness: 0.22, metalness: 0.65 });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.11, 24).rotateX(Math.PI / 2), chrome);
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.12, 12), chrome);
    crown.position.set(0, 0.36, 0);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.02, 8, 16), chrome);
    ring.position.set(0, 0.44, 0);
    const dial = new THREE.Mesh(
      new THREE.CircleGeometry(0.28, 24),
      new THREE.MeshBasicMaterial({ map: stopwatchDialTex(), toneMapped: false }),
    );
    dial.position.set(0, 0, 0.058);
    watch.add(body, crown, ring, dial);
    charGroup.add(watch);
  }
}

const Inner: React.FC<{ skeleton: boolean }> = ({ skeleton }) => {
  const F = useCurrentFrame();
  const { camera, scene, gl, advance, invalidate } = useThree();
  const cam = camera as THREE.PerspectiveCamera;
  const W = useMemo(() => mountPinkWorld(scene, gl), [scene, gl]);
  const [handle] = useState(() => delayRender("pink cell assets"));

  useEffect(() => {
    (async () => {
      try { await W.load(); } catch (err) { console.error(err); }
      advance(performance.now());
      requestAnimationFrame(() => { advance(performance.now()); continueRender(handle); });
    })();
  }, [W, handle, advance]);

  W.root.updateMatrixWorld(true);
  const s = pinkCam(F);
  const cp = new THREE.Vector3(...s.pos);
  const tp = new THREE.Vector3(...s.target);
  const fwd = tp.clone().sub(cp).normalize();
  const up = new THREE.Vector3(0, 1, 0).applyAxisAngle(fwd, THREE.MathUtils.degToRad(s.roll));
  cam.position.copy(cp);
  cam.up.copy(up);
  cam.lookAt(tp);
  cam.fov = s.fov;
  cam.near = 0.05;
  cam.far = 800;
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
      attachPoliceCapAndProps(g, c.id, F, headYaw, p.head?.tilt ?? 0);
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
          top: 1410,
          left: 0,
          right: 0,
          textAlign: "center",
          fontFamily: "'Montserrat', 'Arial Black', Arial, sans-serif",
          fontSize: 52,
          fontWeight: 900,
          color: "#ffffff",
          WebkitTextStroke: "8px #141418",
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

export const PinkCell: React.FC<PinkCellProps> = ({ captions = true, skeleton }) => (
  <AbsoluteFill style={{ backgroundColor: "#2e5a6b" }}>
    <ThreeCanvas
      width={WIDTH}
      height={HEIGHT}
      shadows
      gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }}
      camera={{ fov: 84, near: 0.05, far: 800 }}
    >
      <Inner skeleton={skeleton ?? skeletonDebugDefault()} />
    </ThreeCanvas>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 70% at 50% 48%, rgba(0,0,0,0) 65%, rgba(12,18,26,0.20) 100%)", pointerEvents: "none" }} />
    {captions && <Subtitles />}
  </AbsoluteFill>
);
