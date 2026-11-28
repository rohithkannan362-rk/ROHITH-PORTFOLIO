"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { Canvas, advance, useFrame, useThree } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import { EffectComposer, Bloom, ChromaticAberration } from "@react-three/postprocessing";
import { BlendFunction } from "postprocessing";
import { Material, Mesh, NoToneMapping, ShaderMaterial, Texture, Vector2, Vector3 } from "three";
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
  const night = useStore((s) => s.theme === "moon");
  return (
    <EffectComposer multisampling={0} enableNormalPass={false}>
      <Bloom
        // a bright pastel sky would bloom into haze, so daylight only lets true highlights glow
        key={night ? "night" : "day"}
        mipmapBlur
        resolutionScale={0.5}
        intensity={night ? (tier === "high" ? 0.4 : 0.28) : 0.18}
        luminanceThreshold={night ? 0.94 : 1.05}
        luminanceSmoothing={night ? 0.15 : 0.05}
        radius={0.6}
      />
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

/**
 * Compile every island's shaders and upload their textures up front. Three compiles a
 * material the first time it is drawn, which froze the page as each island scrolled into
 * view. Runs once, right after the far islands mount (before their frame loop hides them).
 */
function Precompile() {
  const { gl, scene: s, camera } = useThree();
  useEffect(() => {
    const textures = new Set<Texture>();
    s.traverse((o) => {
      const m = (o as Mesh).material as Material | Material[] | undefined;
      (Array.isArray(m) ? m : m ? [m] : []).forEach((mat) => {
        const u = (mat as ShaderMaterial).uniforms;
        if (u) Object.values(u).forEach((v) => v?.value instanceof Texture && textures.add(v.value));
        const map = (mat as Material & { map?: Texture | null }).map;
        if (map) textures.add(map);
      });
    });
    textures.forEach((t) => gl.initTexture(t));
    gl.compileAsync(s, camera).catch(() => gl.compile(s, camera));
  }, [gl, s, camera]);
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
  const dpr: [number, number] = degraded ? [1, 1] : tier === "high" ? [1, 1.5] : tier === "mid" ? [1, 1.25] : [1, 1.2];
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
        // the composer renders off-screen on the high tier, so native MSAA would only cost time there
        gl={{ antialias: tier === "mid", alpha: false, powerPreference: "high-performance", stencil: false, depth: true }}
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
          // one boundary so the project textures have loaded before Precompile runs
          <Suspense fallback={null}>
            <Membrane />
            <Garden />
            <Molecule />
            <Helix />
            <Portal />
            <Petals />
            <Precompile />
          </Suspense>
        )}
        {fx ? <Effects tier={tier === "high" ? "high" : "mid"} /> : <Render />}
      </Canvas>
    </div>
  );
}
