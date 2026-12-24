// Sample scenes · SCENE RENDERER: 3D world + 2D card characters + hand props + vignette + word-by-word captions.
import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { buildCharacter, disposeCharacter, type Env } from "../../kit/character/build";
import { solvePose } from "../../kit/character/skeleton";
import { mug, spyglass, pan, spoon } from "../../kit/character/props3";
import { mountSampleWorld } from "./world";
import { getCast } from "./cast";
import { TOPICS, WIDTH, HEIGHT, type TopicId } from "./layout";

export type SampleProps = { topic: TopicId };

const Inner: React.FC<{ topic: TopicId }> = ({ topic }) => {
  const F = useCurrentFrame();
  const { camera, scene, gl, advance, invalidate } = useThree();
  const cam = camera as THREE.PerspectiveCamera;
  const W = useMemo(() => mountSampleWorld(scene, gl, topic), [scene, gl, topic]);
  const [handle] = useState(() => delayRender("skies and textures"));

  useEffect(() => {
    (async () => {
      try { await W.load(); } catch (e) { console.error(e); }
      advance(performance.now());
      requestAnimationFrame(() => { advance(performance.now()); continueRender(handle); });
    })();
  }, [W, handle, advance]);

  const spec = TOPICS[topic];
  W.root.updateMatrixWorld(true);
  const M = W.chars.parent!.matrixWorld;
  const cp = new THREE.Vector3(...spec.camPos).applyMatrix4(M);
  const tp = new THREE.Vector3(...spec.camTarget).applyMatrix4(M);
  const fwd = tp.clone().sub(cp).normalize();
  const up = new THREE.Vector3(0, 1, 0).applyAxisAngle(fwd, THREE.MathUtils.degToRad(spec.roll));
  cam.position.copy(cp);
  cam.up.copy(up);
  cam.lookAt(tp);
  cam.fov = spec.fov;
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
    const cast = getCast(topic);
    const gs = cast.map((c) => {
      const g = buildCharacter(c.pose, c.style, env);
      if (c.handProp) {
        const jt = solvePose(c.pose, camD.clone().sub(new THREE.Vector3(...c.pose.hips)).normalize());
        const hp = c.handProp.side === "R" ? jt.handR : jt.handL;
        let obj: THREE.Object3D;
        if (c.handProp.kind === "mug") { obj = mug(env.light); obj.rotation.y = 0.4; }
        else if (c.handProp.kind === "spyglass") { obj = spyglass(env.light); obj.rotation.set(0.65, 0.2, -0.5); }
        else if (c.handProp.kind === "pan") { obj = pan(env.light); }
        else { obj = spoon(env.light); obj.rotation.set(0.4, 0, -0.35); }
        obj.position.copy(hp);
        g.add(obj);
      }
      return g;
    });
    gs.forEach((g) => W.chars.add(g));
    W.siteLight(W.chars, e);
    invalidate();
    return () => gs.forEach((g) => { W.chars.remove(g); disposeCharacter(g); });
  });

  return null;
};

const Captions: React.FC<{ topic: TopicId }> = ({ topic }) => {
  const words = TOPICS[topic].caption;
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 260, pointerEvents: "none" }}>
      <div style={{ maxWidth: 920, textAlign: "center", fontFamily: "Arial Black, Arial, sans-serif", fontSize: 72, lineHeight: 1.15, fontWeight: 900, textTransform: "uppercase" }}>
        {words.map((w, i) => (
          <span
            key={i}
            style={{
              color: w.active ? "#ffd23a" : "#ffffff",
              WebkitTextStroke: "10px #1a1010",
              paintOrder: "stroke",
              marginRight: 22,
              display: "inline-block",
              transform: `scale(${w.active ? 1.08 : 1})`,
            }}
          >
            {w.t}
          </span>
        ))}
      </div>
    </AbsoluteFill>
  );
};

export const SampleScene: React.FC<SampleProps> = ({ topic }) => (
  <AbsoluteFill style={{ backgroundColor: "#cfe3f2" }}>
    <ThreeCanvas
      width={WIDTH}
      height={HEIGHT}
      shadows
      gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }}
      camera={{ fov: 50, near: 0.05, far: 2500 }}
    >
      <Inner topic={topic} />
    </ThreeCanvas>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 70% at 50% 48%, rgba(0,0,0,0) 62%, rgba(40,20,10,0.28) 100%)", pointerEvents: "none" }} />
    <Captions topic={topic} />
  </AbsoluteFill>
);
