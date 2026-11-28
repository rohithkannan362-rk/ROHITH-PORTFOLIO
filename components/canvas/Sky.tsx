"use client";

import { useEffect, useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import {
  HalfFloatType,
  LinearFilter,
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  RGBAFormat,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  WebGLRenderTarget,
} from "three";
import { scene } from "@/lib/sceneState";
import { useStore } from "@/lib/store";
import { AURORA_SRC, NOISE, OUTPUT, shared } from "./world";
import { islandColors, nightColors, v3 } from "./palette";

const INKS = ["#FF9EC0", "#A99BFF", "#7FD3FF", "#86E6C4", "#FFC48F"].map(v3);

/**
 * Ink trail: a ping-pong buffer where the pointer splats saturated pastel ink that is
 * carried by curl noise and slowly fades, like dye in water.
 */
function useInkTrail(scale: number) {
  const { gl, size } = useThree();
  const res = useMemo(() => new Vector2(), []);
  const [a, b, quad, cam, mat] = useMemo(() => {
    const opts = { type: HalfFloatType, format: RGBAFormat, minFilter: LinearFilter, magFilter: LinearFilter, depthBuffer: false };
    const rtA = new WebGLRenderTarget(4, 4, opts);
    const rtB = new WebGLRenderTarget(4, 4, opts);
    const m = new ShaderMaterial({
      uniforms: {
        uPrev: { value: null },
        uPointer: { value: new Vector2(0.5, 0.5) },
        uVel: { value: new Vector2() },
        uAspect: { value: 1 },
        uTime: { value: 0 },
        uInk: { value: new Vector3(1, 0.6, 0.75) },
        uStrength: { value: 0 },
      },
      vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
      fragmentShader: /* glsl */ `
        ${NOISE}
        uniform sampler2D uPrev; uniform vec2 uPointer; uniform vec2 uVel; uniform float uAspect; uniform float uTime; uniform vec3 uInk; uniform float uStrength;
        varying vec2 vUv;
        vec2 curl(vec2 p) {
          float e = 0.02;
          float n1 = snoise(vec3(p.x, p.y + e, uTime * 0.08));
          float n2 = snoise(vec3(p.x, p.y - e, uTime * 0.08));
          float n3 = snoise(vec3(p.x + e, p.y, uTime * 0.08));
          float n4 = snoise(vec3(p.x - e, p.y, uTime * 0.08));
          return vec2(n1 - n2, -(n3 - n4)) / (2.0 * e);
        }
        void main() {
          vec2 flow = curl(vUv * vec2(uAspect, 1.0) * 2.2) * 0.0011;
          vec2 d = vUv - uPointer; d.x *= uAspect;
          float near = exp(-dot(d, d) / 0.02);
          vec4 prev = texture2D(uPrev, vUv - flow - uVel * near * 0.35);
          prev *= 0.982;
          float splat = exp(-dot(d, d) / 0.0016) * uStrength;
          vec4 ink = vec4(uInk * splat, splat);
          gl_FragColor = min(prev + ink, vec4(2.0));
        }`,
      depthTest: false,
      depthWrite: false,
    });
    const s = new Scene();
    s.add(new Mesh(new PlaneGeometry(2, 2), m));
    return [rtA, rtB, s, new OrthographicCamera(-1, 1, 1, -1, 0, 1), m];
  }, []);

  useEffect(() => {
    const w = Math.max(64, Math.round(size.width * scale));
    const h = Math.max(64, Math.round(size.height * scale));
    a.setSize(w, h);
    b.setSize(w, h);
    res.set(w, h);
  }, [size, scale, a, b, res]);

  useEffect(
    () => () => {
      a.dispose();
      b.dispose();
      mat.dispose();
    },
    [a, b, mat],
  );

  const state = useMemo(() => ({ read: a, write: b, last: new Vector2(0.5, 0.5), hue: 0 }), [a, b]);

  useFrame((st, delta) => {
    const u = mat.uniforms;
    const px = scene.pointer.x * 0.5 + 0.5;
    const py = scene.pointer.y * 0.5 + 0.5;
    const vx = px - state.last.x;
    const vy = py - state.last.y;
    state.last.set(px, py);
    const speed = Math.min(1, Math.hypot(vx, vy) * 40);
    state.hue = (state.hue + delta * 0.18) % INKS.length;
    const i = Math.floor(state.hue);
    const f = state.hue - i;
    u.uInk.value.copy(INKS[i]).lerp(INKS[(i + 1) % INKS.length], f);
    u.uPointer.value.set(px, py);
    u.uVel.value.set(vx, vy);
    u.uStrength.value = scene.pointerActive ? speed * 0.85 : 0;
    u.uAspect.value = st.size.width / st.size.height;
    u.uTime.value = st.clock.elapsedTime;
    u.uPrev.value = state.read.texture;
    st.gl.setRenderTarget(state.write);
    st.gl.render(quad, cam);
    st.gl.setRenderTarget(null);
    const t = state.read;
    state.read = state.write;
    state.write = t;
    shared.uTrail.value = state.read.texture;
  }, -2);
}

/** Full-screen pastel aurora behind everything, with the ink trail mixed in. */
export default function Sky() {
  const tier = useStore((s) => s.tier);
  const { size } = useThree();
  useInkTrail(tier === "low" ? 0.18 : 0.3);

  // the aurora is smooth, so a quarter-resolution pass looks identical and costs ~1/16th
  const [auroraRT, auroraScene, auroraCam] = useMemo(() => {
    const rt = new WebGLRenderTarget(4, 4, { type: HalfFloatType, format: RGBAFormat, minFilter: LinearFilter, magFilter: LinearFilter, depthBuffer: false });
    const m = new ShaderMaterial({
      uniforms: { ...shared },
      vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
      fragmentShader: /* glsl */ `
        ${AURORA_SRC}
        uniform vec3 uResolution;
        varying vec2 vUv;
        void main() {
          vec2 p = (vUv - 0.5) * vec2(uResolution.x / uResolution.y, 1.0) * 2.0;
          gl_FragColor = vec4(aurora(p), 1.0);
        }`,
      depthTest: false,
      depthWrite: false,
    });
    const s = new Scene();
    s.add(new Mesh(new PlaneGeometry(2, 2), m));
    return [rt, s, new OrthographicCamera(-1, 1, 1, -1, 0, 1)];
  }, []);
  useEffect(() => {
    const k = tier === "low" ? 0.18 : 0.25;
    auroraRT.setSize(Math.max(64, Math.round(size.width * k)), Math.max(64, Math.round(size.height * k)));
  }, [size, tier, auroraRT]);
  useEffect(() => () => auroraRT.dispose(), [auroraRT]);

  const mat = useMemo(
    () =>
      new ShaderMaterial({
        uniforms: { ...shared },
        vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.9999, 1.0); }`,
        fragmentShader: /* glsl */ `
          uniform sampler2D uTrail; uniform sampler2D uAuroraTex; uniform vec3 uResolution; uniform float uTheme;
          varying vec2 vUv;
          void main() {
            vec2 p = (vUv - 0.5) * vec2(uResolution.x / uResolution.y, 1.0) * 2.0;
            vec3 col = texture2D(uAuroraTex, vUv).rgb;
            // ink: saturated pastel dye, laid over the sky like silk in water
            vec4 ink = texture2D(uTrail, vUv);
            float a = clamp(ink.a, 0.0, 1.0);
            vec3 inkCol = ink.rgb / max(ink.a, 0.0001);
            col = mix(col, inkCol, a * mix(0.55, 0.8, uTheme));
            col += inkCol * a * 0.12 * uTheme;
            // gentle vignette toward the corners
            // vignette: deeper in daylight so the centre glows and the edges hold the frame
            float v = smoothstep(1.6, 0.3, length(p * vec2(0.62, 0.9)));
            col *= mix(mix(0.78, 0.9, uTheme), 1.0, v);
            col = mix(col * 0.95, col, uTheme);
            gl_FragColor = vec4(col, 1.0);
            ${OUTPUT}
          }`,
        depthTest: false,
        depthWrite: false,
      }),
    [],
  );
  const geo = useMemo(() => new PlaneGeometry(2, 2), []);

  useFrame((st) => {
    const C = Math.max(0, Math.min(islandColors.length - 1.001, scene.c - 0.5));
    const i = Math.floor(C);
    const f = C - i;
    const s = f * f * (3 - 2 * f);
    const keys = ["uSkyA", "uSkyB", "uSkyC", "uSkyD"] as const;
    keys.forEach((k, j) => {
      shared[k].value
        .copy(islandColors[i][j])
        .lerp(islandColors[Math.min(i + 1, islandColors.length - 1)][j], s)
        .lerp(nightColors[j], scene.theme);
    });
    shared.uAuroraTime.value = st.clock.elapsedTime;
    shared.uTheme.value = scene.theme;
    shared.uResolution.value.set(st.size.width, st.size.height, 1);
    st.gl.setRenderTarget(auroraRT);
    st.gl.render(auroraScene, auroraCam);
    st.gl.setRenderTarget(null);
    shared.uAuroraTex.value = auroraRT.texture;
  }, -1);

  return <mesh geometry={geo} material={mat} frustumCulled={false} renderOrder={-100} />;
}
