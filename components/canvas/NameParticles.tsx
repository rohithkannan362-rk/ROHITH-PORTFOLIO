"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { BufferAttribute, BufferGeometry, NormalBlending, AdditiveBlending, Plane, Points, Raycaster, ShaderMaterial, Vector2, Vector3 } from "three";
import { scene } from "@/lib/sceneState";
import { useStore } from "@/lib/store";
import { ANCHORS, OUTPUT } from "./world";
import { damp, near } from "./palette";

const PLANE_Z = 1.4; // the name floats in front of the iris

type Sample = { pos: Float32Array; n: number; aspect: number };

/**
 * Rasterise the real hero <h1> (each line span with its computed font, size and offset)
 * into an offscreen canvas and keep the filled pixels as particle targets. The DOM stays the
 * source of truth for layout, so the particle name is responsive for free.
 */
function sampleHeading(el: HTMLElement, budget: number): Sample | null {
  const r = el.getBoundingClientRect();
  if (r.width < 10) return null;
  const k = Math.min(2, 1400 / r.width);
  const W = Math.ceil(r.width * k);
  const H = Math.ceil(r.height * k);
  const cv = document.createElement("canvas");
  cv.width = W;
  cv.height = H;
  const ctx = cv.getContext("2d", { willReadFrequently: true })!;
  ctx.fillStyle = "#fff";
  ctx.textBaseline = "alphabetic";
  el.querySelectorAll<HTMLElement>("[data-name-line]").forEach((line) => {
    const cs = getComputedStyle(line);
    const lr = line.getBoundingClientRect();
    const size = parseFloat(cs.fontSize) * k;
    ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${size}px ${cs.fontFamily}`;
    ctx.letterSpacing = `${parseFloat(cs.letterSpacing || "0") * k || 0}px`;
    const m = ctx.measureText(line.textContent ?? "");
    // place the baseline where the browser put it
    const asc = m.fontBoundingBoxAscent ?? size * 0.8;
    const desc = m.fontBoundingBoxDescent ?? size * 0.2;
    const lineH = lr.height * k;
    const y = (lr.top - r.top) * k + (lineH - (asc + desc)) / 2 + asc;
    ctx.fillText(line.textContent ?? "", (lr.left - r.left) * k, y);
  });
  const data = ctx.getImageData(0, 0, W, H).data;
  let filled = 0;
  for (let i = 3; i < data.length; i += 4) if (data[i] > 128) filled++;
  const step = Math.max(1, Math.sqrt(filled / budget));
  const pts: number[] = [];
  for (let y = 0; y < H; y += step) {
    for (let x = 0; x < W; x += step) {
      const xi = Math.floor(x + (Math.random() - 0.5) * step * 0.6);
      const yi = Math.floor(y + (Math.random() - 0.5) * step * 0.6);
      if (xi < 0 || yi < 0 || xi >= W || yi >= H) continue;
      if (data[(yi * W + xi) * 4 + 3] > 128) pts.push(xi / W - 0.5, 0.5 - yi / H);
    }
  }
  return { pos: new Float32Array(pts), n: pts.length / 2, aspect: r.width / r.height };
}

export default function NameParticles() {
  const tier = useStore((s) => s.tier);
  const revealed = useStore((s) => s.revealed);
  const { camera } = useThree();
  const ref = useRef<Points>(null);
  const [sample, setSample] = useState<Sample | null>(null);
  const live = useRef({ form: 0, w: 1, px: 99, py: 99 });
  const ray = useMemo(() => new Raycaster(), []);
  const plane = useMemo(() => new Plane(new Vector3(0, 0, 1), -(ANCHORS[0].z + PLANE_Z)), []);
  const hit = useMemo(() => new Vector3(), []);
  const ndc = useMemo(() => new Vector2(), []);
  const rect = useRef({ cx: 0, cy: 0, w: 1, h: 1 });

  // sample the heading once fonts are ready, and again on resize
  useEffect(() => {
    let id = 0;
    const run = async () => {
      const el = document.querySelector<HTMLElement>("[data-hero-name]");
      if (!el) return;
      try {
        await document.fonts.ready;
      } catch {}
      const s = sampleHeading(el, tier === "low" ? 5200 : 14000);
      if (s) setSample(s);
    };
    run();
    const onResize = () => {
      window.clearTimeout(id);
      id = window.setTimeout(run, 250);
    };
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      window.clearTimeout(id);
    };
  }, [tier]);

  const geo = useMemo(() => {
    const g = new BufferGeometry();
    if (!sample) return g;
    const n = sample.n;
    const target = new Float32Array(n * 3);
    const start = new Float32Array(n * 3);
    const seed = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      target.set([sample.pos[i * 2], sample.pos[i * 2 + 1], 0], i * 3);
      const a = Math.random() * Math.PI * 2;
      const r = 1.2 + Math.random() * 2.5;
      start.set([Math.cos(a) * r, Math.sin(a) * r * 0.6, (Math.random() - 0.5) * 4], i * 3);
      seed[i] = Math.random();
    }
    g.setAttribute("position", new BufferAttribute(target, 3));
    g.setAttribute("aStart", new BufferAttribute(start, 3));
    g.setAttribute("aSeed", new BufferAttribute(seed, 1));
    return g;
  }, [sample]);
  useEffect(() => () => geo.dispose(), [geo]);

  const mat = useMemo(
    () =>
      new ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: {
          uTime: { value: 0 },
          uForm: { value: 0 },
          uScatter: { value: 0 },
          uSize: { value: new Vector2(1, 1) },
          uPointer: { value: new Vector2(99, 99) },
          uRadius: { value: 0.12 },
          uPx: { value: 1 },
          uDot: { value: 2.2 },
          uTheme: { value: 0 },
        },
        vertexShader: /* glsl */ `
          uniform float uTime; uniform float uForm; uniform float uScatter; uniform vec2 uSize; uniform vec2 uPointer;
          uniform float uRadius; uniform float uPx; uniform float uDot;
          attribute vec3 aStart; attribute float aSeed;
          varying float vSeed; varying float vX; varying float vPush;
          void main() {
            vec3 target = vec3(position.xy * uSize, 0.0);
            vec3 start = aStart * vec3(uSize.x * 0.6, uSize.y * 1.6, 1.0);
            float k = clamp((uForm - aSeed * 0.35) / 0.65, 0.0, 1.0);
            float e = 1.0 - pow(1.0 - k, 4.0);
            // arc in on a curved path rather than a straight line
            vec3 p = mix(start, target, e) + vec3(0.0, sin(e * 3.14159) * 0.4 * (aSeed - 0.5), sin(e * 3.14159) * 0.6);
            // shimmer
            p.xy += vec2(sin(uTime * 1.3 + aSeed * 60.0), cos(uTime * 1.1 + aSeed * 40.0)) * 0.0035 * uSize.y;
            // the cursor blows the pollen aside
            vec2 d = p.xy - uPointer;
            float dist = length(d);
            float push = smoothstep(uRadius, 0.0, dist);
            p.xy += normalize(d + 1e-5) * push * uRadius * 0.7;
            p.z += push * 0.5;
            // dissolve into the air as we leave the hero
            p += (aStart * 0.9 + vec3(0.0, 0.8, 0.0)) * uScatter * (0.5 + aSeed);
            vec4 mv = modelViewMatrix * vec4(p, 1.0);
            gl_Position = projectionMatrix * mv;
            gl_PointSize = uDot * uPx * (1.0 + push * 1.4) * (7.0 / -mv.z);
            vSeed = aSeed; vX = position.x + 0.5; vPush = push;
          }`,
        fragmentShader: /* glsl */ `
          uniform float uTime; uniform float uForm; uniform float uScatter; uniform float uTheme;
          varying float vSeed; varying float vX; varying float vPush;
          void main() {
            float d = length(gl_PointCoord - 0.5);
            float a = smoothstep(0.5, 0.1, d);
            // ink: aubergine → violet → rose, with a travelling shimmer
            vec3 ink = mix(vec3(0.165, 0.12, 0.24), vec3(0.38, 0.26, 0.62), smoothstep(0.0, 0.6, vX));
            ink = mix(ink, vec3(0.62, 0.3, 0.5), smoothstep(0.55, 1.0, vX));
            float wave = smoothstep(0.92, 1.0, sin(vX * 7.0 - uTime * 1.6 + vSeed * 0.6) * 0.5 + 0.5);
            ink += wave * vec3(0.35, 0.3, 0.45);
            vec3 glow = mix(vec3(1.0, 0.86, 0.94), vec3(0.85, 0.82, 1.0), vX) + wave * 0.3;
            vec3 col = mix(ink, glow, uTheme);
            col = mix(col, vec3(1.0, 0.8, 0.9), vPush * 0.6);
            gl_FragColor = vec4(col, a * min(1.0, uForm * 1.6) * (1.0 - uScatter * 0.9));
            ${OUTPUT}
          }`,
      }),
    [],
  );

  // once formed, let the DOM heading step back (it stays for screen readers and SEO)
  useEffect(() => {
    if (!sample || !revealed) return;
    const id = window.setTimeout(() => useStore.getState().set({ nameLive: true }), 400);
    return () => window.clearTimeout(id);
  }, [sample, revealed]);

  useFrame((st, delta) => {
    const p = ref.current;
    if (!p || !sample) return;
    const dt = Math.min(delta, 1 / 20);
    const L = live.current;
    const el = document.querySelector<HTMLElement>("[data-hero-name]");
    const home = scene.mode === "home";
    L.w = damp(L.w, home ? near(scene.c, 0.5, 1.1) : 0, 4, dt);
    p.visible = L.w > 0.01 && !!el;
    if (!p.visible || !el) return;

    // map the heading's screen rect onto the name plane
    const r = el.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const toPlane = (x: number, y: number) => {
      ndc.set((x / vw) * 2 - 1, -(y / vh) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      return ray.ray.intersectPlane(plane, hit) ? hit.clone() : null;
    };
    const a = toPlane(r.left, r.top);
    const b = toPlane(r.right, r.bottom);
    if (!a || !b) return;
    rect.current = { cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2, w: Math.abs(b.x - a.x), h: Math.abs(a.y - b.y) };
    const R = rect.current;
    p.position.set(R.cx, R.cy, plane.constant * -1);

    const target = useStore.getState().revealed ? 1 : 0;
    L.form = damp(L.form, target, 1.1, dt);
    const ptr = toPlane(((scene.pointer.x + 1) / 2) * vw, ((1 - scene.pointer.y) / 2) * vh);
    if (ptr) {
      L.px = damp(L.px, scene.pointerActive ? ptr.x - R.cx : 99, 10, dt);
      L.py = damp(L.py, scene.pointerActive ? ptr.y - R.cy : 99, 10, dt);
    }
    const u = mat.uniforms;
    u.uTime.value = st.clock.elapsedTime;
    u.uForm.value = L.form;
    u.uScatter.value = 1 - L.w;
    u.uSize.value.set(R.w, R.h);
    u.uPointer.value.set(L.px, L.py);
    u.uRadius.value = R.h * 0.2;
    u.uPx.value = st.viewport.dpr;
    // dot size scales with density so the letters read as solid but grainy
    const cam = camera as unknown as { fov: number };
    const dist = camera.position.distanceTo(p.position);
    const pxPerUnit = vh / (2 * Math.tan((cam.fov * Math.PI) / 360) * dist);
    const spacing = Math.sqrt((R.w * R.h * 0.42) / sample.n);
    // gl_PointSize is multiplied by 7/depth in the shader, so undo that here
    u.uDot.value = Math.max(1.4, spacing * pxPerUnit * 1.5 * (dist / 7));
    u.uTheme.value = scene.theme;
    mat.blending = scene.theme > 0.5 ? AdditiveBlending : NormalBlending;
  });

  if (!sample) return null;
  return <points ref={ref} geometry={geo} material={mat} frustumCulled={false} renderOrder={20} />;
}
