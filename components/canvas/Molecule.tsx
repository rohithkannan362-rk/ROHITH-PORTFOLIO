"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import {
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Group,
  IcosahedronGeometry,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  SRGBColorSpace,
  ShaderMaterial,
  Sprite,
  SpriteMaterial,
  Vector3,
} from "three";
import { scene } from "@/lib/sceneState";
import { useStore } from "@/lib/store";
import { skills } from "@/content/skills";
import { ANCHORS, GLASS_PRELUDE, OUTPUT, shared } from "./world";
import { damp, near } from "./palette";

export const CLUSTERS = [
  { id: "build", label: "Build", tint: "#C9B8FF", at: new Vector3(-2.3, 0.9, 0.2) },
  { id: "ai", label: "AI", tint: "#9FD2FF", at: new Vector3(2.2, 1.1, -0.6) },
  { id: "bio", label: "Bio", tint: "#8FE3C3", at: new Vector3(-1.1, -1.5, -0.4) },
  { id: "product", label: "Product", tint: "#FFB3C7", at: new Vector3(2.0, -1.4, 0.4) },
] as const;

const sphereVert = /* glsl */ `
  uniform float uTime; uniform float uSeed;
  varying vec3 vN; varying vec3 vView;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vView = mv.xyz;
    vN = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * mv;
  }
`;
const sphereFrag = /* glsl */ `
  ${GLASS_PRELUDE}
  uniform float uOpacity; uniform float uSeed; uniform vec3 uTint; uniform float uHot;
  varying vec3 vN; varying vec3 vView;
  void main() {
    vec3 N = normalize(vN); vec3 V = normalize(-vView);
    vec2 screen = gl_FragCoord.xy / uResolution.xy;
    vec3 col = glassShade(N, V, screen, uSeed + N.y * 0.3, 1.5);
    float NdV = clamp(dot(N, V), 0.0, 1.0);
    col = mix(col, col * 0.7 + uTint * 0.45, 0.55);
    col += uTint * pow(NdV, 4.0) * (0.25 + uHot * 0.6);
    gl_FragColor = vec4(col, uOpacity * (0.55 + 0.45 * pow(1.0 - NdV, 1.5)));
    ${OUTPUT}
  }
`;

function label(text: string, dusk: boolean, big = false) {
  const s = 3;
  const c = document.createElement("canvas");
  const ctx = c.getContext("2d")!;
  const font = `${big ? 600 : 500} ${(big ? 26 : 19) * s}px "General Sans", system-ui, sans-serif`;
  ctx.font = font;
  const w = Math.ceil(ctx.measureText(text).width + 30 * s);
  c.width = w;
  c.height = 44 * s;
  ctx.font = font;
  ctx.fillStyle = dusk ? "rgba(255,255,255,0.94)" : "rgba(42,31,61,0.92)";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, w / 2, c.height / 2);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return { t, aspect: w / c.height };
}

type Atom = { cluster: number; label: string; home: Vector3; pos: Vector3; vel: Vector3; r: number; hot: number; mesh?: Mesh | null; sprite?: Sprite | null };

/** Skills island: four molecules of glass atoms joined by light, which you can spin. */
export default function Molecule() {
  const theme = useStore((s) => s.theme);
  const group = useRef<Group>(null);
  const bonds = useRef<LineSegments>(null);
  const w = useRef(0);
  const spin = useRef({ x: 0, y: 0, vx: 0, vy: 0.08, dragging: false, lx: 0, ly: 0 });
  const hovered = useRef<number | null>(null);
  const clusterSprites = useRef<(Sprite | null)[]>([]);

  const nodes = useMemo<Atom[]>(() => {
    const out: Atom[] = [];
    CLUSTERS.forEach((cl, ci) => {
      const members = skills.filter((s) => s.group === cl.id);
      members.forEach((m, k) => {
        // members on a small sphere around the cluster nucleus (golden spiral)
        const n = members.length;
        const y = 1 - (2 * (k + 0.5)) / n;
        const rr = Math.sqrt(1 - y * y);
        const th = k * 2.39996;
        const R = 1.05 + n * 0.035;
        const home = new Vector3(Math.cos(th) * rr * R, y * R, Math.sin(th) * rr * R).add(cl.at);
        out.push({ cluster: ci, label: m.label, home, pos: home.clone(), vel: new Vector3(), r: 0.2 + Math.random() * 0.06, hot: 0 });
      });
    });
    return out;
  }, []);

  const sphereGeo = useMemo(() => new IcosahedronGeometry(1, 4), []);
  const mats = useMemo(
    () =>
      nodes.map(
        (n, i) =>
          new ShaderMaterial({
            uniforms: {
              ...shared,
              uTime: { value: 0 },
              uSeed: { value: i * 0.137 },
              uOpacity: { value: 0 },
              uHot: { value: 0 },
              uTint: { value: new Vector3(...hexToRgb(CLUSTERS[n.cluster].tint)) },
            },
            vertexShader: sphereVert,
            fragmentShader: sphereFrag,
            transparent: true,
            depthWrite: false,
          }),
      ),
    [nodes],
  );
  const nucleusMats = useMemo(
    () =>
      CLUSTERS.map(
        (c, i) =>
          new ShaderMaterial({
            uniforms: { ...shared, uTime: { value: 0 }, uSeed: { value: i * 0.5 }, uOpacity: { value: 0 }, uHot: { value: 0.6 }, uTint: { value: new Vector3(...hexToRgb(c.tint)) } },
            vertexShader: sphereVert,
            fragmentShader: sphereFrag,
            transparent: true,
            depthWrite: false,
          }),
      ),
    [],
  );
  const labels = useMemo(() => nodes.map((n) => label(n.label, theme === "moon")), [nodes, theme]);
  const clusterLabels = useMemo(() => CLUSTERS.map((c) => label(c.label, theme === "moon", true)), [theme]);
  useEffect(() => () => labels.concat(clusterLabels).forEach((l) => l.t.dispose()), [labels, clusterLabels]);
  useEffect(() => () => (sphereGeo.dispose(), mats.forEach((m) => m.dispose()), nucleusMats.forEach((m) => m.dispose())), [sphereGeo, mats, nucleusMats]);

  const bondGeo = useMemo(() => {
    const g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(new Float32Array((nodes.length + 4) * 6), 3));
    return g;
  }, [nodes]);
  const bondMat = useMemo(() => new LineBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.5, depthWrite: false }), []);

  // drag anywhere over the skills area to spin the molecule, with inertia
  useEffect(() => {
    const area = () => document.querySelector<HTMLElement>("[data-molecule-area]");
    const s = spin.current;
    const down = (e: PointerEvent) => {
      const a = area();
      if (!a || !a.contains(e.target as HTMLElement)) return;
      s.dragging = true;
      s.lx = e.clientX;
      s.ly = e.clientY;
    };
    const move = (e: PointerEvent) => {
      if (!s.dragging) return;
      s.vy = (e.clientX - s.lx) * 0.01;
      s.vx = (e.clientY - s.ly) * 0.01;
      s.lx = e.clientX;
      s.ly = e.clientY;
    };
    const up = () => (s.dragging = false);
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerup", up);
    return () => {
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
  }, []);

  const tmp = useMemo(() => new Vector3(), []);

  useFrame((st, delta) => {
    const g = group.current;
    if (!g) return;
    const dt = Math.min(delta, 0.05);
    w.current = damp(w.current, scene.mode === "home" ? near(scene.c, 3.5, 0.95) : 0, 4, dt);
    g.visible = w.current > 0.01;
    if (!g.visible) return;
    const t = st.clock.elapsedTime;
    const s = spin.current;
    if (!s.dragging) {
      s.vx *= 0.94;
      s.vy = s.vy * 0.96 + 0.0035;
    }
    s.x = Math.max(-0.8, Math.min(0.8, s.x + s.vx * dt * 6));
    s.y += s.vy * dt * 6;
    g.rotation.set(s.x + scene.pointer.y * -0.12, s.y + scene.pointer.x * 0.2, 0);
    // phones: a smaller molecule that fits the narrow frame
    g.scale.setScalar(scene.viewport.width < scene.viewport.height ? 0.62 : 1);

    const focus = useStore.getState().activeCluster;
    const fi = focus ? CLUSTERS.findIndex((c) => c.id === focus) : -1;
    const hv = hovered.current;

    nodes.forEach((n, i) => {
      // spring home + breathing, and the hovered atom nudges its neighbours away
      const spread = fi === n.cluster ? 1.35 : 1;
      tmp.copy(n.home).sub(CLUSTERS[n.cluster].at).multiplyScalar(spread).add(CLUSTERS[n.cluster].at);
      tmp.y += Math.sin(t * 0.8 + i) * 0.06;
      n.vel.addScaledVector(tmp.sub(n.pos), 6 * dt);
      if (hv !== null && hv !== i) {
        const d = n.pos.clone().sub(nodes[hv].pos);
        const l = d.length();
        if (l < 0.9) n.vel.addScaledVector(d.normalize(), (0.9 - l) * 9 * dt);
      }
      n.vel.multiplyScalar(0.9);
      n.pos.add(n.vel);
      n.hot = damp(n.hot, hv === i ? 1 : 0, 8, dt);
      const dim = fi >= 0 && fi !== n.cluster ? 0.35 : 1;
      if (n.mesh) {
        n.mesh.position.copy(n.pos);
        n.mesh.scale.setScalar(n.r * (1 + n.hot * 0.45) * (0.4 + 0.6 * w.current));
        const u = mats[i].uniforms;
        u.uOpacity.value = w.current * dim;
        u.uHot.value = n.hot;
      }
      if (n.sprite) {
        n.sprite.position.copy(n.pos).add(tmp.set(0, -n.r - 0.2, 0));
        const a = labels[i].aspect;
        const sc = 0.28 * (1 + n.hot * 0.25);
        n.sprite.scale.set(sc * a, sc, 1);
        (n.sprite.material as SpriteMaterial).opacity = w.current * dim * (0.75 + n.hot * 0.25);
      }
    });
    clusterSprites.current.forEach((s, i) => {
      if (s) (s.material as SpriteMaterial).opacity = w.current * (fi >= 0 && fi !== i ? 0.35 : 1);
    });
    nucleusMats.forEach((m, i) => {
      m.uniforms.uOpacity.value = w.current * (fi >= 0 && fi !== i ? 0.35 : 1);
      m.uniforms.uHot.value = 0.5 + 0.3 * Math.sin(t * 1.5 + i);
    });

    // bonds: nucleus → each atom, and a ring joining the four nuclei
    const arr = bondGeo.attributes.position.array as Float32Array;
    let k = 0;
    nodes.forEach((n) => {
      const c = CLUSTERS[n.cluster].at;
      arr.set([c.x, c.y, c.z, n.pos.x, n.pos.y, n.pos.z], k);
      k += 6;
    });
    for (let i = 0; i < 4; i++) {
      const a = CLUSTERS[i].at;
      const b = CLUSTERS[(i + 1) % 4].at;
      arr.set([a.x, a.y, a.z, b.x, b.y, b.z], k);
      k += 6;
    }
    bondGeo.attributes.position.needsUpdate = true;
    bondMat.opacity = 0.35 * w.current;
    bondMat.color.set(scene.theme > 0.5 ? "#E3D9FF" : "#ffffff");
  });

  return (
    <group position={ANCHORS[3]}>
      <group ref={group}>
        <lineSegments ref={bonds} geometry={bondGeo} material={bondMat} renderOrder={6} frustumCulled={false} />
        {CLUSTERS.map((c, i) => (
          <group key={c.id} position={c.at}>
            <mesh geometry={sphereGeo} material={nucleusMats[i]} scale={0.42} renderOrder={7} />
            <sprite
              ref={(s) => {
                clusterSprites.current[i] = s;
              }}
              position={[0, 0.72, 0]}
              scale={[0.4 * clusterLabels[i].aspect, 0.4, 1]}
              renderOrder={9}
            >
              <spriteMaterial map={clusterLabels[i].t} transparent depthWrite={false} />
            </sprite>
          </group>
        ))}
        {nodes.map((n, i) => (
          <group key={n.label}>
            <mesh
              ref={(m) => {
                n.mesh = m;
              }}
              geometry={sphereGeo}
              material={mats[i]}
              renderOrder={8}
              onPointerOver={(e: ThreeEvent<PointerEvent>) => {
                e.stopPropagation();
                hovered.current = i;
                useStore.getState().setCursor("label", "Spin");
              }}
              onPointerOut={() => {
                if (hovered.current === i) hovered.current = null;
                useStore.getState().setCursor("default");
              }}
            />
            <sprite
              ref={(s) => {
                n.sprite = s;
              }}
              renderOrder={9}
            >
              <spriteMaterial map={labels[i].t} transparent depthWrite={false} />
            </sprite>
          </group>
        ))}
      </group>
    </group>
  );
}

function hexToRgb(h: string): [number, number, number] {
  const c = parseInt(h.slice(1), 16);
  return [((c >> 16) & 255) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255];
}
