"use client";

import { useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { AdditiveBlending, BufferAttribute, BufferGeometry, NormalBlending, ShaderMaterial, Vector3 } from "three";
import { useStore } from "@/lib/store";
import { scene } from "@/lib/sceneState";
import { camCurve } from "./world";
import { PASTEL, v3 } from "./palette";
import { OUTPUT } from "./world";

/** Floating pollen / bioluminescent motes along the whole flight path. */
export default function Pollen() {
  const tier = useStore((s) => s.tier);
  const count = tier === "low" ? 900 : 2600;

  const geo = useMemo(() => {
    const g = new BufferGeometry();
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const seed = new Float32Array(count);
    const cols = [PASTEL.blush, PASTEL.lilac, PASTEL.sky, PASTEL.mint, PASTEL.butter, "#FFFFFF"].map(v3);
    const p = new Vector3();
    for (let i = 0; i < count; i++) {
      camCurve.getPoint(Math.random(), p);
      const r = 2 + Math.random() * 9;
      const a = Math.random() * Math.PI * 2;
      pos.set([p.x + Math.cos(a) * r, p.y + Math.sin(a) * r * 0.7, p.z - 6 + (Math.random() - 0.5) * 10], i * 3);
      const c = cols[i % cols.length];
      col.set([c.x, c.y, c.z], i * 3);
      seed[i] = Math.random();
    }
    g.setAttribute("position", new BufferAttribute(pos, 3));
    g.setAttribute("aColor", new BufferAttribute(col, 3));
    g.setAttribute("aSeed", new BufferAttribute(seed, 1));
    return g;
  }, [count]);

  const mat = useMemo(
    () =>
      new ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { uTime: { value: 0 }, uPx: { value: 1 }, uTheme: { value: 0 } },
        vertexShader: /* glsl */ `
          uniform float uTime; uniform float uPx;
          attribute vec3 aColor; attribute float aSeed;
          varying vec3 vColor; varying float vTw;
          void main() {
            vec3 p = position;
            p.x += sin(uTime * 0.3 + aSeed * 40.0) * 0.35;
            p.y += sin(uTime * 0.22 + aSeed * 17.0) * 0.5 + mod(uTime * 0.05 + aSeed * 3.0, 3.0) - 1.5;
            vec4 mv = modelViewMatrix * vec4(p, 1.0);
            gl_Position = projectionMatrix * mv;
            vTw = 0.55 + 0.45 * sin(uTime * (1.0 + aSeed * 2.0) + aSeed * 60.0);
            gl_PointSize = (2.0 + aSeed * 5.0) * uPx * (10.0 / -mv.z);
            vColor = aColor;
          }`,
        fragmentShader: /* glsl */ `
          uniform float uTheme; varying vec3 vColor; varying float vTw;
          void main() {
            float d = length(gl_PointCoord - 0.5);
            float a = smoothstep(0.5, 0.0, d);
            float core = smoothstep(0.18, 0.0, d);
            gl_FragColor = vec4(mix(vColor, vec3(1.0), core * 0.8), a * vTw * mix(0.75, 1.0, uTheme));
            ${OUTPUT}
          }`,
      }),
    [],
  );

  useFrame((st) => {
    mat.uniforms.uTime.value = st.clock.elapsedTime;
    mat.uniforms.uPx.value = st.viewport.dpr;
    mat.uniforms.uTheme.value = scene.theme;
    mat.blending = scene.theme > 0.5 ? AdditiveBlending : NormalBlending;
  });

  return <points geometry={geo} material={mat} frustumCulled={false} renderOrder={5} />;
}
