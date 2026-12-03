"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import { AdditiveBlending, DoubleSide, Group, Mesh, PlaneGeometry, SRGBColorSpace, ShaderMaterial, Texture, TorusGeometry, Vector2 } from "three";
import { scene } from "@/lib/sceneState";
import { useStore } from "@/lib/store";
import { go } from "@/lib/transition";
import { playTick } from "@/lib/sound";
import { personalProjects as projects } from "@/content/projects";
import { ANCHORS, GLASS_PRELUDE, OUTPUT, shared } from "./world";
import { damp, near, v3 } from "./palette";

const N = projects.length;
const STEP = (Math.PI * 2) / N;

const cardVert = /* glsl */ `
  uniform float uTime; uniform float uHover; uniform vec2 uMouse; uniform float uBend;
  varying vec2 vUv; varying vec3 vN; varying vec3 vView;
  void main() {
    vUv = uv;
    vec3 p = position;
    // the card bows like a sheet of glass, and ripples under the cursor
    p.z -= (uv.x - 0.5) * (uv.x - 0.5) * uBend;
    float d = distance(uv, uMouse);
    p.z += sin(d * 24.0 - uTime * 5.0) * 0.025 * uHover * smoothstep(0.55, 0.0, d);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vView = mv.xyz;
    vN = normalize(normalMatrix * vec3((uv.x - 0.5) * uBend * 2.0, 0.0, 1.0));
    gl_Position = projectionMatrix * mv;
  }
`;

const cardFrag = /* glsl */ `
  ${GLASS_PRELUDE}
  uniform sampler2D uMap; uniform vec2 uImage; uniform vec2 uSize; uniform float uHover; uniform vec2 uMouse;
  uniform float uTime; uniform float uOpacity; uniform float uFace; uniform vec3 uTint;
  varying vec2 vUv; varying vec3 vN; varying vec3 vView;

  float roundRect(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }

  void main() {
    vec2 p = (vUv - 0.5) * uSize;
    float dist = roundRect(p, uSize * 0.5, 0.12);
    float mask = smoothstep(0.01, -0.005, dist);
    if (mask < 0.001) discard;

    // image inset inside a glass frame
    float frame = 0.07;
    vec2 inner = uSize - frame * 2.0;
    vec2 iuv = (p / inner) + 0.5;
    float ri = uImage.x / uImage.y, rp = inner.x / inner.y;
    vec2 s = rp < ri ? vec2(rp / ri, 1.0) : vec2(1.0, ri / rp);
    vec2 cuv = (iuv - 0.5) * s * (1.0 - 0.05 * uHover) + 0.5;
    float dm = distance(vUv, uMouse);
    cuv += normalize(vUv - uMouse + 1e-5) * sin(dm * 30.0 - uTime * 4.0) * 0.006 * uHover * smoothstep(0.5, 0.0, dm);
    float shift = 0.004 * uHover;
    vec3 img = vec3(texture2D(uMap, cuv + vec2(shift, 0.0)).r, texture2D(uMap, cuv).g, texture2D(uMap, cuv - vec2(shift, 0.0)).b);
    img = pow(img, vec3(1.0 / 2.2));
    float imgMask = smoothstep(0.004, -0.004, roundRect(p, inner * 0.5, 0.07));

    vec3 N = normalize(vN);
    vec3 V = normalize(-vView);
    vec2 screen = gl_FragCoord.xy / uResolution.xy;
    vec3 glass = glassShade(N, V, screen, vUv.x * 0.6 + vUv.y * 0.3 + uTime * 0.02, 1.0);
    glass = mix(glass, glass * 0.85 + uTint * 0.25, 0.5);

    vec3 col = mix(glass, img, imgMask);
    // diagonal sheen sweeps across on hover
    float sweep = smoothstep(0.08, 0.0, abs(vUv.x + vUv.y * 0.6 - mod(uTime * 0.35, 2.4) + 0.4));
    col += sweep * 0.12 * (0.3 + uHover);
    // rim light
    float rim = smoothstep(-0.02, 0.0, dist) * 1.0;
    col += rim * 0.6;
    // back cards sit in the haze
    col = mix(mix(col, glass, 0.55), col, uFace);
    gl_FragColor = vec4(col, mask * uOpacity * mix(0.55, 1.0, uFace));
    ${OUTPUT}
  }
`;

function Card({ i, tex, ring }: { i: number; tex: Texture; ring: React.MutableRefObject<{ rot: number }> }) {
  const mesh = useRef<Mesh>(null);
  const p = projects[i];
  const state = useRef({ hover: 0, hoverT: 0, mouse: new Vector2(0.5, 0.5) });
  const W = 3.2;
  const H = 2.05;
  const mat = useMemo(() => {
    tex.colorSpace = SRGBColorSpace;
    tex.anisotropy = 8;
    const img = tex.image as { width: number; height: number };
    return new ShaderMaterial({
      uniforms: {
        ...shared,
        uMap: { value: tex },
        uImage: { value: new Vector2(img.width || 16, img.height || 10) },
        uSize: { value: new Vector2(W, H) },
        uHover: { value: 0 },
        uMouse: { value: new Vector2(0.5, 0.5) },
        uTime: { value: 0 },
        uOpacity: { value: 0 },
        uFace: { value: 1 },
        uBend: { value: 0.25 },
        uTint: { value: v3(p.tint) },
      },
      vertexShader: cardVert,
      fragmentShader: cardFrag,
      transparent: true,
      side: DoubleSide,
      depthWrite: false,
    });
  }, [tex, p.tint]);
  const geo = useMemo(() => new PlaneGeometry(W, H, 32, 8), []);
  useEffect(() => () => (geo.dispose(), mat.dispose()), [geo, mat]);

  useFrame((st, delta) => {
    const m = mesh.current;
    if (!m) return;
    const dt = Math.min(delta, 0.05);
    const s = state.current;
    const R = 3.6;
    const th = i * STEP + ring.current.rot;
    const face = Math.cos(th);
    m.position.set(Math.sin(th) * R, Math.sin(st.clock.elapsedTime * 0.6 + i) * 0.08, face * R - R);
    m.rotation.y = th;
    s.hover = damp(s.hover, s.hoverT, 7, dt);
    // hovered card leans toward the pointer
    m.rotation.x = (s.mouse.y - 0.5) * -0.25 * s.hover;
    m.rotation.y += (s.mouse.x - 0.5) * 0.3 * s.hover;
    const f = Math.max(0, face);
    m.scale.setScalar(0.82 + 0.18 * f + s.hover * 0.04);
    const u = mat.uniforms;
    u.uTime.value = st.clock.elapsedTime;
    u.uHover.value = s.hover;
    u.uMouse.value.lerp(s.mouse, 1 - Math.exp(-10 * dt));
    u.uFace.value = Math.pow(f, 1.5);
    m.renderOrder = 30 + Math.round(f * 10);
  });

  const frontish = () => Math.cos(i * STEP + ring.current.rot) > 0.6;

  return (
    <mesh
      ref={mesh}
      geometry={geo}
      material={mat}
      onPointerMove={(e: ThreeEvent<PointerEvent>) => {
        if (!frontish() || !e.uv) return;
        state.current.hoverT = 1;
        state.current.mouse.set(e.uv.x, e.uv.y);
        useStore.getState().setCursor("label", "Open");
      }}
      onPointerOut={() => {
        state.current.hoverT = 0;
        useStore.getState().setCursor("default");
      }}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        if (!frontish()) return;
        e.stopPropagation();
        playTick();
        useStore.getState().setCursor("default");
        go(`/work/${p.slug}`);
      }}
    />
  );
}

/** Work island: six glass cards on a slowly turning ring; scrolling turns it. */
export default function Garden() {
  const group = useRef<Group>(null);
  const textures = useTexture(projects.map((p) => p.cover));
  const ring = useRef({ rot: 0 });
  const after = useRef<HTMLElement | null>(null);
  const w = useRef(0);
  const halo = useMemo(
    () =>
      new ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        uniforms: { uTime: { value: 0 }, uOpacity: { value: 0 } },
        vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: /* glsl */ `
          uniform float uTime; uniform float uOpacity; varying vec2 vUv;
          void main() {
            float glow = pow(1.0 - abs(vUv.y - 0.5) * 2.0, 3.0);
            vec3 c = 0.5 + 0.5 * cos(6.2831 * (vUv.x * 2.0 + uTime * 0.05 + vec3(0.0, 0.33, 0.67)));
            c = mix(vec3(1.0), c, 0.5);
            gl_FragColor = vec4(c * glow, glow * 0.6 * uOpacity);
          }`,
      }),
    [],
  );
  const haloGeo = useMemo(() => new TorusGeometry(3.6, 0.05, 12, 160), []);
  useEffect(() => () => (halo.dispose(), haloGeo.dispose()), [halo, haloGeo]);

  useFrame((st, delta) => {
    const g = group.current;
    if (!g) return;
    const dt = Math.min(delta, 0.05);
    // the client-work section follows the garden in the page: let the ring bow out as it scrolls in
    if (!after.current?.isConnected) after.current = document.getElementById("freelance");
    let leave = 1;
    if (after.current) {
      const H = window.innerHeight;
      leave = Math.min(1, Math.max(0, (after.current.getBoundingClientRect().top - H * 0.25) / (H * 0.55)));
    }
    w.current = damp(w.current, scene.mode === "home" ? near(scene.c, 2.5, 0.95) * leave : 0, 4, dt);
    g.visible = w.current > 0.01;
    if (!g.visible) return;
    const target = -scene.workProgress * STEP * (N - 1);
    ring.current.rot = damp(ring.current.rot, target, 5, dt);
    const active = ((Math.round(-ring.current.rot / STEP) % N) + N) % N;
    if (useStore.getState().activeProject !== active) useStore.getState().set({ activeProject: active });
    g.children.forEach((c) => {
      const m = (c as Mesh).material as ShaderMaterial;
      if (m.uniforms?.uOpacity) m.uniforms.uOpacity.value = w.current;
    });
    halo.uniforms.uTime.value = st.clock.elapsedTime;
    // sit the ring in the upper part of the frame, clear of the info panel
    const portrait = scene.viewport.width < scene.viewport.height;
    g.position.y = ANCHORS[2].y + (portrait ? 1.3 : 0.75) + (1 - w.current) * -1.5;
  });

  return (
    <group ref={group} position={ANCHORS[2]}>
      {textures.map((t, i) => (
        <Card key={projects[i].slug} i={i} tex={t} ring={ring} />
      ))}
      <mesh geometry={haloGeo} material={halo} position={[0, -1.45, -3.6]} rotation={[Math.PI / 2, 0, 0]} renderOrder={29} />
    </group>
  );
}
