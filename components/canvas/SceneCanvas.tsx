"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { Canvas, advance, useFrame, useThree } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import { EffectComposer, Bloom, ChromaticAberration } from "@react-three/postprocessing";
import { BlendFunction } from "postprocessing";
import { NoToneMapping, Vector2, Vector3 } from "three";
import { gsap } from "@/lib/gsap";
import { useStore } from "@/lib/store";
import { scene } from "@/lib/sceneState";
import { ANCHORS } from "./world";
import Sky from "./Sky";
import CameraRig from "./CameraRig";
import Pollen from "./Pollen";
import Iris from "./Iris";
import NameParticles from "./NameParticles";
import Membrane from "./Membrane";
import Garden from "./Garden";
import Molecule from "./Molecule";
import Helix from "./Helix";
import Portal from "./Portal";
import Petals from "./Petals";

/** Clock, viewport reset and the "ready" signal for the loader. */
function Sync() {
  const frames = useMemo(() => ({ n: 0 }), []);
  useFrame((state) => {
    state.gl.setViewport(0, 0, state.size.width, state.size.height);
    state.gl.setScissorTest(false);
    scene.time = state.clock.elapsedTime;
    if (++frames.n === 4) useStore.getState().set({ canvasReady: true });
  }, -4);
  return null;
}

/** Plain render pass when post-processing is off. */
function Render() {
  useFrame(({ gl, scene: s, camera }) => {
    gl.setRenderTarget(null);
    gl.autoClear = true;
    gl.render(s, camera);
  }, 1);
  return null;
}

function Effects({ tier }: { tier: "high" | "mid" }) {
  const offset = useMemo(() => new Vector2(0.0006, 0.0005), []);
  return (
    <EffectComposer multisampling={0} enableNormalPass={false}>
      <Bloom mipmapBlur intensity={tier === "high" ? 0.4 : 0.28} luminanceThreshold={0.94} luminanceSmoothing={0.15} radius={0.6} />
      <ChromaticAberration offset={offset} radialModulation modulationOffset={0.4} blendFunction={BlendFunction.NORMAL} />
    </EffectComposer>
  );
}

/** Drive R3F from the GSAP ticker so Lenis, ScrollTrigger and WebGL share one frame. */
function TickerDriver() {
  const state = useThree();
  useEffect(() => {
    const tick = () => {
      // advance() expects seconds when frameloop is "never"
      if (!document.hidden) advance(performance.now() / 1000, true, state);
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, [state]);
  return null;
}

/** Mount the far islands once the intro has played and the browser is idle. */
function useLater() {
  const revealed = useStore((s) => s.revealed);
  const [later, setLater] = useState(false);
  useEffect(() => {
    if (!revealed) return;
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(() => setLater(true), { timeout: 1500 });
      return () => window.cancelIdleCallback(id);
    }
    const t = globalThis.setTimeout(() => setLater(true), 600);
    return () => globalThis.clearTimeout(t);
  }, [revealed]);
  return later;
}

export default function SceneCanvas() {
  const tier = useStore((s) => s.tier);
  const later = useLater();
  const degraded = useStore((s) => s.degraded);
  const dpr: [number, number] = degraded ? [1, 1] : tier === "high" ? [1, 1.75] : tier === "mid" ? [1, 1.5] : [1, 1.35];
  const heroAt = useMemo(() => new Vector3().copy(ANCHORS[0]), []);
  const fx = !degraded && tier !== "low";

  return (
    <div aria-hidden className="fixed inset-0 z-0" style={{ pointerEvents: "none" }}>
      <Canvas
        frameloop="never"
        dpr={dpr}
        eventSource={document.getElementById("app") ?? undefined}
        eventPrefix="client"
        camera={{ fov: 38, position: [0, 0, 8.5], near: 0.1, far: 80 }}
        gl={{ antialias: tier !== "low", alpha: false, powerPreference: "high-performance", stencil: false }}
        onCreated={({ gl }) => {
          gl.toneMapping = NoToneMapping;
        }}
      >
        <TickerDriver />
        <Sync />
        <CameraRig />
        <PerformanceMonitor onDecline={() => useStore.getState().set({ degraded: true })} flipflops={2} />
        <Sky />
        <Pollen />
        <Iris island={0} kind="hero" position={heroAt} scale={1.18} />
        <NameParticles />
        {later && (
          <>
            <Membrane />
            <Suspense fallback={null}>
              <Garden />
            </Suspense>
            <Molecule />
            <Helix />
            <Portal />
            <Petals />
          </>
        )}
        {fx ? <Effects tier={tier === "high" ? "high" : "mid"} /> : <Render />}
      </Canvas>
    </div>
  );
}
