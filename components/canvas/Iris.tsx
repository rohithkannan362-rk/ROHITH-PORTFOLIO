"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  DoubleSide,
  Group,
  InstancedBufferAttribute,
  InstancedMesh,
  PlaneGeometry,
  Plane,
  Raycaster,
  ShaderMaterial,
  SphereGeometry,
  Vector2,
  Vector3,
} from "three";
import { scene } from "@/lib/sceneState";
import { useStore } from "@/lib/store";
import { GLASS_PRELUDE, OUTPUT, shared } from "./world";
import { damp, near } from "./palette";

type Props = {
  /** island index this flower belongs to */
  island: number;
  position: Vector3;
  scale?: number;
  /** "hero" opens with the loader; "portal" opens as the camera arrives */
  kind: "hero" | "portal";
};

/** diameter of the fully open flower at scale 1 (outer petals + curl), in world units */
const FLOWER_D = 3.7;

const RINGS = [
  { count: 7, len: 1.0 },
  { count: 9, len: 1.32 },
  { count: 12, len: 1.62 },
];

const petalVert = /* glsl */ `
  uniform float uTime;
  uniform float uOpen;
  uniform float uRipple;
  uniform float uBurst;
  attribute vec4 aPetal; // angle, ring, seed, length
  varying vec3 vN;
  varying vec3 vView;
  varying vec2 vUv;
  varying float vRing;
  varying float vSeed;

  vec3 petal(vec2 st) {
    float u = st.x - 0.5;
    float v = st.y;
    float ring = aPetal.y;
    float len = aPetal.w;
    float w = pow(sin(3.14159265 * clamp(v * 1.04, 0.0, 1.0)), 0.7) * (0.58 - 0.12 * ring) * (1.0 - 0.28 * v) * len;
    vec3 p = vec3(u * 2.0 * w, v * len, 0.0);
    // cup across the width and a soft curl toward the tip
    p.z -= u * u * 2.2 * w;
    p.z += v * v * 0.42 * len * (1.0 - 0.35 * ring);
    // a living ripple through the petal
    p.z += sin(v * 6.0 - uTime * 1.4 + aPetal.z * 6.2831) * 0.035 * len * v;
    p.z += uRipple * sin(v * 10.0 - uTime * 9.0) * 0.12 * v;

    float breath = sin(uTime * 0.55 + aPetal.z * 6.2831) * 0.05;
    float open = clamp(uOpen * 1.15 - ring * 0.08, 0.0, 1.0);
    float tilt = mix(0.08, 1.38 - ring * 0.22, open) + breath + uBurst * 0.9;
    float a = 1.5707963 - tilt;
    // tilt the petal out of the bud (+z) toward the open plane
    p = vec3(p.x, p.y * cos(a) - p.z * sin(a), p.y * sin(a) + p.z * cos(a));
    // place it around the axis
    float ang = aPetal.x + uTime * (0.03 + ring * 0.012);
    float c = cos(ang), s = sin(ang);
    p.xy = vec2(c * p.x - s * p.y, s * p.x + c * p.y);
    // easter egg: petals drift outward
    p += normalize(vec3(p.xy, 0.4) + 1e-4) * uBurst * (1.5 + aPetal.z * 2.0);
    return p;
  }

  void main() {
    vUv = uv;
    vRing = aPetal.y;
    vSeed = aPetal.z;
    vec3 p = petal(uv);
    float e = 0.004;
    vec3 du = petal(uv + vec2(e, 0.0)) - p;
    vec3 dv = petal(uv + vec2(0.0, e)) - p;
    vec3 n = cross(du, dv);
    n = length(n) > 1e-9 ? normalize(n) : vec3(0.0, 0.0, 1.0);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vView = mv.xyz;
    vN = normalize(normalMatrix * n);
    gl_Position = projectionMatrix * mv;
  }
`;

const petalFrag = /* glsl */ `
  ${GLASS_PRELUDE}
 
  uniform float uOpacity;
  uniform float uTime;
  varying vec3 vN;
  varying vec3 vView;
  varying vec2 vUv;
  varying float vRing;
  varying float vSeed;
  void main() {
    vec3 N = normalize(vN);
    if (!gl_FrontFacing) N = -N;
    vec3 V = normalize(-vView);
    vec2 screen = gl_FragCoord.xy / uResolution.xy;
    vec3 col = glassShade(N, V, screen, vUv.y * 0.9 + vSeed * 0.6 + vRing * 0.15, 1.0);
    // luminous edges and fine veins
    float edge = smoothstep(0.36, 0.5, abs(vUv.x - 0.5)) + smoothstep(0.86, 1.0, vUv.y);
    float vein = smoothstep(0.92, 1.0, sin((vUv.x - 0.5) * 48.0 / (0.3 + vUv.y)) * 0.5 + 0.5) * (1.0 - vUv.y) * 0.25;
    col += vec3(1.0, 0.97, 1.0) * edge * 0.18 + vein;
    // warmer, denser toward the heart
    col = mix(col, col * vec3(1.05, 0.96, 1.02) + 0.04, smoothstep(0.35, 0.0, vUv.y));
    float fres = pow(1.0 - abs(dot(N, V)), 2.0);
    float a = mix(0.42, 0.9, fres) + edge * 0.2;
    a *= smoothstep(0.0, 0.08, vUv.y) * uOpacity;
    gl_FragColor = vec4(col, clamp(a, 0.0, 1.0));
    ${OUTPUT}
  }
`;

const coreFrag = /* glsl */ `
  ${GLASS_PRELUDE}
 
  uniform float uOpacity;
  uniform float uGlow;
  varying vec3 vN;
  varying vec3 vView;
  void main() {
    vec3 N = normalize(vN);
    vec3 V = normalize(-vView);
    vec2 screen = gl_FragCoord.xy / uResolution.xy;
    vec3 col = glassShade(N, V, screen, 0.4 + N.y * 0.3, 1.6);
    float inner = pow(clamp(dot(N, V), 0.0, 1.0), 3.0);
    col += vec3(1.0, 0.92, 0.97) * inner * (0.15 + uGlow * 0.6);
    gl_FragColor = vec4(col, uOpacity);
    ${OUTPUT}
  }
`;

const coreVert = /* glsl */ `
  varying vec3 vN; varying vec3 vView;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vView = mv.xyz;
    vN = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * mv;
  }
`;

export default function Iris({ island, position, scale = 1, kind }: Props) {
  const tier = useStore((s) => s.tier);
  const group = useRef<Group>(null);
  const petals = useRef<InstancedMesh>(null);
  const live = useRef({ open: 0, w: 0, lx: 0, ly: 0 });
  const { camera } = useThree();
  const slot = useRef<HTMLElement | null>(null);
  const fit = useMemo(() => ({ ray: new Raycaster(), ndc: new Vector2(), plane: new Plane(new Vector3(0, 0, 1), -position.z), a: new Vector3(), b: new Vector3(), base: scale }), [position.z, scale]);

  /** hero: centre the flower on the DOM stage and size it to fit, so layout stays in CSS */
  const fitToSlot = (g: Group) => {
    if (!slot.current?.isConnected) slot.current = document.querySelector<HTMLElement>("[data-iris-slot]");
    const el = slot.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const hit = (x: number, y: number, out: Vector3) => {
      fit.ndc.set((x / vw) * 2 - 1, -(y / vh) * 2 + 1);
      fit.ray.setFromCamera(fit.ndc, camera);
      return fit.ray.ray.intersectPlane(fit.plane, out);
    };
    if (!hit(r.left, r.top, fit.a) || !hit(r.right, r.bottom, fit.b)) return;
    g.position.set((fit.a.x + fit.b.x) / 2, (fit.a.y + fit.b.y) / 2, position.z);
    const size = Math.min(Math.abs(fit.a.y - fit.b.y), Math.abs(fit.b.x - fit.a.x));
    fit.base = (size * 1.14) / FLOWER_D;
  };

  const count = RINGS.reduce((n, r) => n + r.count, 0);
  const geo = useMemo(() => {
    const seg = tier === "low" ? [8, 14] : [12, 22];
    const g = new PlaneGeometry(1, 1, seg[0], seg[1]);
    g.translate(0, 0.5, 0);
    const data = new Float32Array(count * 4);
    let k = 0;
    RINGS.forEach((r, ri) => {
      for (let i = 0; i < r.count; i++) {
        const angle = (i / r.count) * Math.PI * 2 + ri * 0.37;
        data.set([angle, ri, Math.random(), r.len * (0.92 + Math.random() * 0.16)], k * 4);
        k++;
      }
    });
    g.setAttribute("aPetal", new InstancedBufferAttribute(data, 4));
    return g;
  }, [count, tier]);

  const uniforms = useMemo(
    () => ({
      ...shared,
      uTime: { value: 0 },
      uOpen: { value: 0 },
      uRipple: { value: 0 },
      uBurst: { value: 0 },
      uOpacity: { value: 0 },
      uGlow: { value: 0 },
    }),
    [],
  );

  const mat = useMemo(
    () => new ShaderMaterial({ uniforms, vertexShader: petalVert, fragmentShader: petalFrag, transparent: true, depthWrite: false, side: DoubleSide }),
    [uniforms],
  );
  const coreMat = useMemo(() => new ShaderMaterial({ uniforms, vertexShader: coreVert, fragmentShader: coreFrag, transparent: true }), [uniforms]);
  const coreGeo = useMemo(() => new SphereGeometry(0.34, 48, 32), []);

  // stamen: a halo of glowing seeds around the heart
  const stamen = useMemo(() => {
    const g = new BufferGeometry();
    const n = 90;
    const p = new Float32Array(n * 3);
    const s = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 0.38 + Math.random() * 0.32;
      p.set([Math.cos(a) * r, Math.sin(a) * r, 0.2 + Math.random() * 0.45], i * 3);
      s[i] = Math.random();
    }
    g.setAttribute("position", new BufferAttribute(p, 3));
    g.setAttribute("aSeed", new BufferAttribute(s, 1));
    return g;
  }, []);
  const stamenMat = useMemo(
    () =>
      new ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        uniforms: { uTime: uniforms.uTime, uOpacity: uniforms.uOpacity, uPx: { value: 1 } },
        vertexShader: /* glsl */ `
          uniform float uTime; uniform float uPx; attribute float aSeed; varying float vA;
          void main() {
            vec3 p = position; p.z += sin(uTime * 1.2 + aSeed * 30.0) * 0.06;
            vec4 mv = modelViewMatrix * vec4(p, 1.0);
            gl_Position = projectionMatrix * mv;
            gl_PointSize = (4.0 + aSeed * 7.0) * uPx * (8.0 / -mv.z);
            vA = 0.5 + 0.5 * sin(uTime * 2.0 + aSeed * 50.0);
          }`,
        fragmentShader: /* glsl */ `
          uniform float uOpacity; varying float vA;
          void main() {
            float d = length(gl_PointCoord - 0.5);
            gl_FragColor = vec4(vec3(1.0, 0.93, 0.85), smoothstep(0.5, 0.0, d) * vA * uOpacity * 0.8);
          }`,
      }),
    [uniforms],
  );

  useEffect(
    () => () => {
      geo.dispose();
      mat.dispose();
      coreMat.dispose();
      coreGeo.dispose();
      stamen.dispose();
      stamenMat.dispose();
    },
    [geo, mat, coreMat, coreGeo, stamen, stamenMat],
  );

  useFrame((st, delta) => {
    const g = group.current;
    if (!g) return;
    const dt = Math.min(delta, 1 / 20);
    const t = st.clock.elapsedTime;
    const L = live.current;
    const home = scene.mode === "home";
    const w = home ? near(scene.c, island + 0.5, 1.1) : 0;
    L.w = damp(L.w, w, 4, dt);
    g.visible = L.w > 0.01;
    if (!g.visible) return;

    const openTarget = kind === "hero" ? Math.min(1, scene.intro * 1.1) * (0.55 + 0.45 * L.w) : Math.pow(L.w, 1.5);
    L.open = damp(L.open, openTarget, 3, dt);
    L.lx = damp(L.lx, scene.pointer.x, 2.2, dt);
    L.ly = damp(L.ly, scene.pointer.y, 2.2, dt);

    const rt = t - scene.rippleAt;
    const ripple = rt > 0 && rt < 2.4 ? Math.exp(-rt * 1.8) : 0;
    const bt = t - scene.burstAt;
    const burst = bt > 0 && bt < 4 ? Math.sin(Math.min(bt / 0.7, 1) * Math.PI * 0.5) * Math.exp(-bt * 0.9) : 0;

    uniforms.uTime.value = t;
    uniforms.uOpen.value = L.open;
    uniforms.uRipple.value = ripple;
    uniforms.uBurst.value = burst;
    uniforms.uOpacity.value = Math.min(1, L.w * 1.3) * Math.min(1, (kind === "hero" ? scene.intro : 1) * 2);
    uniforms.uGlow.value = 0.2 + ripple * 1.5 + (kind === "portal" ? 0.4 : 0);
    stamenMat.uniforms.uPx.value = st.viewport.dpr;

    if (kind === "hero") fitToSlot(g);
    const seed = kind === "hero" ? Math.max(0.12, scene.intro) : 1;
    g.scale.setScalar((kind === "hero" ? fit.base : scale) * seed * (0.85 + 0.15 * L.w) * (1 + ripple * 0.04));
    // the flower turns its face toward the visitor
    g.rotation.set(-L.ly * 0.32, L.lx * 0.42, 0);
  });

  return (
    <group ref={group} position={position}>
      <instancedMesh ref={petals} args={[geo, mat, count]} frustumCulled={false} renderOrder={10} />
      <mesh geometry={coreGeo} material={coreMat} position={[0, 0, 0.15]} renderOrder={11} />
      <points geometry={stamen} material={stamenMat} renderOrder={12} frustumCulled={false} />
    </group>
  );
}

