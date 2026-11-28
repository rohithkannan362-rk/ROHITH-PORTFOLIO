"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { AdditiveBlending, BufferAttribute, BufferGeometry, Group, ShaderMaterial, TorusGeometry, Vector3 } from "three";
import { scene } from "@/lib/sceneState";
import { useStore } from "@/lib/store";
import { ANCHORS } from "./world";
import { damp, near } from "./palette";
import Iris from "./Iris";

/** Contact island: a blooming flower inside a ring of light, with motes spiralling in. */
export default function Portal() {
  const tier = useStore((s) => s.tier);
  const group = useRef<Group>(null);
  const w = useRef(0);
  const n = tier === "low" ? 500 : 1400;

  const ringMat = useMemo(
    () =>
      new ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        uniforms: { uTime: { value: 0 }, uOpacity: { value: 0 }, uPulse: { value: 0 } },
        vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: /* glsl */ `
          uniform float uTime; uniform float uOpacity; uniform float uPulse; varying vec2 vUv;
          void main() {
            vec3 c = 0.55 + 0.45 * cos(6.2831 * (vUv.x * 3.0 - uTime * 0.08 + vec3(0.0, 0.33, 0.67)));
            c = mix(vec3(1.0), c, 0.55);
            float glow = pow(0.5 + 0.5 * cos(vUv.y * 6.2831), 2.0);
            gl_FragColor = vec4(c * (1.0 + uPulse), glow * uOpacity * (0.55 + uPulse));
          }`,
      }),
    [],
  );
  const ringGeo = useMemo(() => new TorusGeometry(2.9, 0.035, 16, 220), []);

  const motes = useMemo(() => {
    const g = new BufferGeometry();
    const seed = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) seed.set([Math.random(), Math.random(), Math.random()], i * 3);
    g.setAttribute("position", new BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute("aSeed", new BufferAttribute(seed, 3));
    return g;
  }, [n]);
  const moteMat = useMemo(
    () =>
      new ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        uniforms: { uTime: { value: 0 }, uOpacity: { value: 0 }, uPx: { value: 1 } },
        vertexShader: /* glsl */ `
          uniform float uTime; uniform float uPx; attribute vec3 aSeed; varying float vA; varying vec3 vC;
          void main() {
            float life = fract(aSeed.x + uTime * (0.05 + aSeed.y * 0.05));
            float r = mix(6.0, 0.4, life);
            float a = aSeed.z * 6.2831 + life * 5.0;
            vec3 p = vec3(cos(a) * r, sin(a) * r * 0.85, (aSeed.y - 0.5) * 2.0 * (1.0 - life));
            vec4 mv = modelViewMatrix * vec4(p, 1.0);
            gl_Position = projectionMatrix * mv;
            gl_PointSize = (2.0 + aSeed.y * 4.0) * uPx * (9.0 / -mv.z);
            vA = sin(life * 3.14159);
            vC = 0.6 + 0.4 * cos(6.2831 * (aSeed.z + vec3(0.0, 0.33, 0.67)));
          }`,
        fragmentShader: /* glsl */ `
          uniform float uOpacity; varying float vA; varying vec3 vC;
          void main() {
            float d = length(gl_PointCoord - 0.5);
            gl_FragColor = vec4(mix(vC, vec3(1.0), 0.4), smoothstep(0.5, 0.0, d) * vA * uOpacity);
          }`,
      }),
    [],
  );
  useEffect(() => () => (ringMat.dispose(), ringGeo.dispose(), motes.dispose(), moteMat.dispose()), [ringMat, ringGeo, motes, moteMat]);

  useFrame((st, delta) => {
    const g = group.current;
    if (!g) return;
    w.current = damp(w.current, scene.mode === "home" ? near(scene.c, 5.5, 0.95) : 0, 4, Math.min(delta, 0.05));
    g.visible = w.current > 0.01;
    if (!g.visible) return;
    const t = st.clock.elapsedTime;
    const rt = t - scene.rippleAt;
    const pulse = rt > 0 && rt < 2 ? Math.exp(-rt * 2.5) : 0;
    ringMat.uniforms.uTime.value = t;
    ringMat.uniforms.uOpacity.value = w.current;
    ringMat.uniforms.uPulse.value = pulse;
    moteMat.uniforms.uTime.value = t;
    moteMat.uniforms.uOpacity.value = w.current;
    moteMat.uniforms.uPx.value = st.viewport.dpr;
    g.rotation.z = t * 0.04;
    const s = 1 + pulse * 0.08;
    g.children[0]?.scale.setScalar(s);
  });

  return (
    <>
      <group ref={group} position={ANCHORS[5]}>
        <mesh geometry={ringGeo} material={ringMat} renderOrder={14} />
        <points geometry={motes} material={moteMat} frustumCulled={false} renderOrder={15} />
      </group>
      <Iris island={5} kind="portal" position={new Vector3().copy(ANCHORS[5])} scale={1.25} />
    </>
  );
}
