"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { CylinderGeometry, Group, IcosahedronGeometry, InstancedBufferAttribute, InstancedMesh, Object3D, ShaderMaterial } from "three";
import { scene } from "@/lib/sceneState";
import { useStore } from "@/lib/store";
import { timeline } from "@/content/timeline";
import { ANCHORS, GLASS_PRELUDE, OUTPUT, shared } from "./world";
import { damp, near } from "./palette";

const STEPS = 84; // base pairs
const HEIGHT = 11;
const RADIUS = 1.15;
const TURNS = 3.2;

const vert = /* glsl */ `
  attribute float aT; attribute float aKind;
  varying vec3 vN; varying vec3 vView; varying float vT; varying float vKind;
  void main() {
    vT = aT; vKind = aKind;
    vec4 mv = modelViewMatrix * instanceMatrix * vec4(position, 1.0);
    vView = mv.xyz;
    vN = normalize(normalMatrix * mat3(instanceMatrix) * normal);
    gl_Position = projectionMatrix * mv;
  }
`;
const frag = /* glsl */ `
  ${GLASS_PRELUDE}
  uniform float uOpacity; uniform float uProgress; uniform float uTime;
  varying vec3 vN; varying vec3 vView; varying float vT; varying float vKind;
  void main() {
    vec3 N = normalize(vN); vec3 V = normalize(-vView);
    vec2 screen = gl_FragCoord.xy / uResolution.xy;
    vec3 col = glassShade(N, V, screen, vT * 2.0 + uTime * 0.05, 1.2);
    // the helix lights up as you climb it
    float lit = smoothstep(vT + 0.03, vT - 0.01, uProgress);
    vec3 hue = 0.55 + 0.45 * cos(6.2831 * (vT * 1.4 + vec3(0.0, 0.33, 0.67)));
    hue = mix(vec3(1.0), hue, mix(0.85, 0.6, uTheme));
    col = mix(col * 0.85, col * 0.6 + hue * 0.75, lit);
    // milestone rungs burn brightest
    col += hue * lit * vKind * 0.6;
    float NdV = clamp(dot(N, V), 0.0, 1.0);
    float a = uOpacity * mix(0.45, 1.0, lit) * (0.6 + 0.4 * (1.0 - NdV));
    gl_FragColor = vec4(col, a);
    ${OUTPUT}
  }
`;

/** Journey island: a double helix of glass that you climb; each milestone lights a rung. */
export default function Helix() {
  const tier = useStore((s) => s.tier);
  const group = useRef<Group>(null);
  const beads = useRef<InstancedMesh>(null);
  const rungs = useRef<InstancedMesh>(null);
  const w = useRef(0);
  const prog = useRef(0);
  const milestoneSteps = useMemo(() => timeline.map((_, i) => Math.round(((i + 0.5) / timeline.length) * (STEPS - 1))), []);

  const beadGeo = useMemo(() => {
    const g = new IcosahedronGeometry(1, tier === "low" ? 2 : 3);
    const t = new Float32Array(STEPS * 2);
    const k = new Float32Array(STEPS * 2);
    for (let i = 0; i < STEPS * 2; i++) {
      t[i] = Math.floor(i / 2) / (STEPS - 1);
      k[i] = milestoneSteps.includes(Math.floor(i / 2)) ? 1 : 0;
    }
    g.setAttribute("aT", new InstancedBufferAttribute(t, 1));
    g.setAttribute("aKind", new InstancedBufferAttribute(k, 1));
    return g;
  }, [tier, milestoneSteps]);
  const rungGeo = useMemo(() => {
    const g = new CylinderGeometry(1, 1, 1, 10, 1);
    const t = new Float32Array(STEPS);
    const k = new Float32Array(STEPS);
    for (let i = 0; i < STEPS; i++) {
      t[i] = i / (STEPS - 1);
      k[i] = milestoneSteps.includes(i) ? 1 : 0;
    }
    g.setAttribute("aT", new InstancedBufferAttribute(t, 1));
    g.setAttribute("aKind", new InstancedBufferAttribute(k, 1));
    return g;
  }, [milestoneSteps]);
  const uniforms = useMemo(() => ({ ...shared, uOpacity: { value: 0 }, uProgress: { value: 0 }, uTime: { value: 0 } }), []);
  const mat = useMemo(() => new ShaderMaterial({ uniforms, vertexShader: vert, fragmentShader: frag, transparent: true, depthWrite: false }), [uniforms]);
  useEffect(() => () => (beadGeo.dispose(), rungGeo.dispose(), mat.dispose()), [beadGeo, rungGeo, mat]);

  // static layout
  useEffect(() => {
    const b = beads.current;
    const r = rungs.current;
    if (!b || !r) return;
    const o = new Object3D();
    for (let i = 0; i < STEPS; i++) {
      const t = i / (STEPS - 1);
      const y = (t - 0.5) * HEIGHT;
      const a = t * Math.PI * 2 * TURNS;
      for (let s = 0; s < 2; s++) {
        const aa = a + s * Math.PI;
        o.position.set(Math.cos(aa) * RADIUS, y, Math.sin(aa) * RADIUS);
        o.rotation.set(0, 0, 0);
        o.scale.setScalar(milestoneSteps.includes(i) ? 0.16 : 0.095);
        o.updateMatrix();
        b.setMatrixAt(i * 2 + s, o.matrix);
      }
      const m = milestoneSteps.includes(i);
      o.position.set(0, y, 0);
      o.rotation.set(0, -a, Math.PI / 2);
      o.scale.set(m ? 0.05 : 0.022, RADIUS * 2, m ? 0.05 : 0.022);
      o.updateMatrix();
      r.setMatrixAt(i, o.matrix);
    }
    b.instanceMatrix.needsUpdate = true;
    r.instanceMatrix.needsUpdate = true;
  }, [milestoneSteps, beadGeo, rungGeo]);

  useFrame((st, delta) => {
    const g = group.current;
    if (!g) return;
    const dt = Math.min(delta, 0.05);
    w.current = damp(w.current, scene.mode === "home" ? near(scene.c, 4.5, 0.95) : 0, 4, dt);
    g.visible = w.current > 0.01;
    if (!g.visible) return;
    prog.current = damp(prog.current, scene.journeyProgress, 4, dt);
    const p = prog.current;
    uniforms.uOpacity.value = w.current;
    uniforms.uProgress.value = p * 1.02;
    uniforms.uTime.value = st.clock.elapsedTime;
    // climb: the lit point stays at the centre of the view
    g.position.set(ANCHORS[4].x, ANCHORS[4].y - (p - 0.5) * HEIGHT, ANCHORS[4].z);
    g.rotation.y = p * Math.PI * 2.2 + st.clock.elapsedTime * 0.08;
    const active = Math.min(timeline.length - 1, Math.floor(p * timeline.length));
    if (useStore.getState().activeMilestone !== active) useStore.getState().set({ activeMilestone: active });
  });

  return (
    <group ref={group} position={ANCHORS[4]}>
      <instancedMesh ref={beads} args={[beadGeo, mat, STEPS * 2]} frustumCulled={false} renderOrder={8} />
      <instancedMesh ref={rungs} args={[rungGeo, mat, STEPS]} frustumCulled={false} renderOrder={7} />
    </group>
  );
}
