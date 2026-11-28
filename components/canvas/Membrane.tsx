"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Group, IcosahedronGeometry, InstancedBufferAttribute, InstancedMesh, Object3D, ShaderMaterial } from "three";
import { scene } from "@/lib/sceneState";
import { useStore } from "@/lib/store";
import { ANCHORS, GLASS_PRELUDE, OUTPUT, shared } from "./world";
import { damp, near } from "./palette";

/** Soap-film cell shader, shared by the membrane bubbles. */
export const bubbleVert = /* glsl */ `
  attribute float aSeed;
  uniform float uTime;
  varying vec3 vN; varying vec3 vView; varying float vSeed;
  void main() {
    vSeed = aSeed;
    vec3 p = position;
    // wobbling membrane
    p *= 1.0 + 0.05 * sin(uTime * 1.3 + aSeed * 20.0 + position.y * 4.0) + 0.03 * sin(uTime * 0.9 + position.x * 5.0);
    vec4 mv = modelViewMatrix * instanceMatrix * vec4(p, 1.0);
    vView = mv.xyz;
    vN = normalize(normalMatrix * mat3(instanceMatrix) * normal);
    gl_Position = projectionMatrix * mv;
  }
`;

export const bubbleFrag = /* glsl */ `
  ${GLASS_PRELUDE}
  uniform float uOpacity; uniform float uTime;
  varying vec3 vN; varying vec3 vView; varying float vSeed;
  void main() {
    vec3 N = normalize(vN);
    vec3 V = normalize(-vView);
    vec2 screen = gl_FragCoord.xy / uResolution.xy;
    float NdV = abs(dot(N, V));
    float fres = pow(1.0 - NdV, 2.2);
    vec3 col = glassShade(N, V, screen, vSeed + NdV * 0.4 + uTime * 0.03, 1.4);
    // nucleus glow deep inside each cell
    col += vec3(1.0, 0.9, 0.96) * pow(NdV, 6.0) * 0.18;
    float a = (0.12 + 0.85 * fres) * uOpacity;
    gl_FragColor = vec4(col, a);
    ${OUTPUT}
  }
`;

/** About island: a drifting cluster of iridescent cells around the portrait card. */
export default function Membrane() {
  const tier = useStore((s) => s.tier);
  const group = useRef<Group>(null);
  const mesh = useRef<InstancedMesh>(null);
  const n = tier === "low" ? 16 : 30;
  const w = useRef(0);

  const cells = useMemo(
    () =>
      Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2 + Math.random();
        const r = 2.2 + Math.random() * 3.8;
        return { x: Math.cos(a) * r * 1.4, y: Math.sin(a) * r * 0.8, z: -1 - Math.random() * 4, s: 0.18 + Math.random() * Math.random() * 0.9, seed: Math.random(), sp: 0.2 + Math.random() * 0.4 };
      }),
    [n],
  );
  const geo = useMemo(() => {
    const g = new IcosahedronGeometry(1, tier === "low" ? 3 : 5);
    g.setAttribute("aSeed", new InstancedBufferAttribute(new Float32Array(cells.map((c) => c.seed)), 1));
    return g;
  }, [cells, tier]);
  const uniforms = useMemo(() => ({ ...shared, uTime: { value: 0 }, uOpacity: { value: 0 } }), []);
  const mat = useMemo(() => new ShaderMaterial({ uniforms, vertexShader: bubbleVert, fragmentShader: bubbleFrag, transparent: true, depthWrite: false }), [uniforms]);
  useEffect(() => () => (geo.dispose(), mat.dispose()), [geo, mat]);
  const dummy = useMemo(() => new Object3D(), []);

  useFrame((st, delta) => {
    const g = group.current;
    const m = mesh.current;
    if (!g || !m) return;
    w.current = damp(w.current, scene.mode === "home" ? near(scene.c, 1.5, 1.0) : 0, 4, Math.min(delta, 0.05));
    g.visible = w.current > 0.01;
    if (!g.visible) return;
    const t = st.clock.elapsedTime;
    uniforms.uTime.value = t;
    uniforms.uOpacity.value = w.current;
    cells.forEach((c, i) => {
      dummy.position.set(c.x + Math.sin(t * c.sp + i) * 0.35, c.y + Math.cos(t * c.sp * 0.8 + i) * 0.45, c.z);
      dummy.scale.setScalar(c.s * (0.6 + 0.4 * w.current));
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
    g.rotation.z = Math.sin(t * 0.05) * 0.1;
  });

  return (
    <group ref={group} position={ANCHORS[1]}>
      <instancedMesh ref={mesh} args={[geo, mat, n]} frustumCulled={false} renderOrder={8} />
    </group>
  );
}
