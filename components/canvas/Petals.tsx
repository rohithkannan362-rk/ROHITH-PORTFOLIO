"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { DoubleSide, InstancedBufferAttribute, InstancedMesh, Object3D, PlaneGeometry, ShaderMaterial, Vector3 } from "three";
import { scene } from "@/lib/sceneState";
import { PASTEL, v3 } from "./palette";
import { OUTPUT } from "./world";

const COUNT = 160;

/** Easter egg: typing "bloom" makes pastel petals rain through the view. */
export default function Petals() {
  const ref = useRef<InstancedMesh>(null);
  const { camera } = useThree();
  const dummy = useMemo(() => new Object3D(), []);
  const fwd = useMemo(() => new Vector3(), []);
  const seeds = useMemo(
    () => Array.from({ length: COUNT }, () => ({ x: (Math.random() - 0.5) * 9, z: (Math.random() - 0.5) * 4, d: Math.random() * 1.2, sp: 1.2 + Math.random() * 1.6, spin: (Math.random() - 0.5) * 5, s: 0.08 + Math.random() * 0.1 })),
    [],
  );
  const geo = useMemo(() => {
    const g = new PlaneGeometry(1, 0.62);
    const cols = [PASTEL.blush, PASTEL.lavender, PASTEL.mint, PASTEL.sky, PASTEL.butter, PASTEL.peach].map(v3);
    const arr = new Float32Array(COUNT * 3);
    for (let i = 0; i < COUNT; i++) arr.set([cols[i % 6].x, cols[i % 6].y, cols[i % 6].z], i * 3);
    g.setAttribute("aColor", new InstancedBufferAttribute(arr, 3));
    return g;
  }, []);
  const mat = useMemo(
    () =>
      new ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: DoubleSide,
        uniforms: { uFade: { value: 0 } },
        vertexShader: /* glsl */ `
          attribute vec3 aColor; varying vec3 vColor; varying vec2 vUv;
          void main() { vUv = uv; vColor = aColor; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }`,
        fragmentShader: /* glsl */ `
          uniform float uFade; varying vec3 vColor; varying vec2 vUv;
          void main() {
            vec2 p = vUv - 0.5; p.x *= 0.8;
            float petal = smoothstep(0.5, 0.42, length(p * vec2(1.0, 1.0 + p.x * 1.4)));
            gl_FragColor = vec4(vColor * (0.95 + (0.5 - vUv.y) * 0.15), petal * uFade);
            ${OUTPUT}
          }`,
      }),
    [],
  );

  useFrame(() => {
    const m = ref.current;
    if (!m) return;
    const t = scene.time - scene.burstAt;
    m.visible = t > 0 && t < 6;
    if (!m.visible) return;
    mat.uniforms.uFade.value = Math.min(1, t * 3) * (1 - Math.max(0, (t - 4.6) / 1.4));
    camera.getWorldDirection(fwd);
    const base = camera.position.clone().addScaledVector(fwd, 5);
    seeds.forEach((s, i) => {
      const tt = Math.max(0, t - s.d);
      dummy.position.set(base.x + s.x + Math.sin(tt * 1.3 + i) * 0.4, base.y + 3.2 - tt * s.sp, base.z + s.z);
      dummy.rotation.set(tt * s.spin, tt * s.spin * 0.6, tt);
      dummy.scale.setScalar(tt > 0 ? s.s * 3 : 0.0001);
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  });

  return <instancedMesh ref={ref} args={[geo, mat, COUNT]} frustumCulled={false} renderOrder={40} />;
}
