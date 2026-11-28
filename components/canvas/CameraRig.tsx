"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { PerspectiveCamera, Vector3 } from "three";
import { scene, ISLANDS } from "@/lib/sceneState";
import { camCurve, targetCurve } from "./world";
import { damp } from "./palette";

let els: (HTMLElement | null)[] = [];

/**
 * Flight parameter, read live from section rects: the camera dwells at island i while its
 * section fills the screen and crosses to the next island within one viewport height of the
 * boundary, however tall the section is (pinned or not).
 */
function flight() {
  if (!els.length || !els[0]?.isConnected) els = ISLANDS.map((id) => document.querySelector<HTMLElement>(`[data-island="${id}"]`));
  const H = window.innerHeight;
  const mid = H * 0.5;
  let f = 0;
  for (let b = 1; b < els.length; b++) {
    const el = els[b];
    if (!el) continue;
    const x = (mid - el.getBoundingClientRect().top) / H + 0.5; // 0..1 across the boundary
    const t = Math.min(1, Math.max(0, x));
    f += t * t * (3 - 2 * t);
  }
  return f;
}

export default function CameraRig() {
  const { camera, size } = useThree();
  const cam = camera as PerspectiveCamera;
  const pos = useMemo(() => new Vector3(), []);
  const tgt = useMemo(() => new Vector3(), []);
  const live = useRef({ f: -1, px: 0, py: 0 });

  // portrait screens need a wider lens to keep islands framed
  useEffect(() => {
    cam.fov = size.width < size.height ? 52 : 38;
    cam.updateProjectionMatrix();
  }, [cam, size]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 1 / 20);
    const L = live.current;
    const target = scene.mode === "home" ? flight() : 0;
    // island i is "centred" at c = i + 0.5
    scene.c = target + 0.5;
    L.f = L.f < 0 ? target : damp(L.f, target, 3.2, dt);
    const u = L.f / (ISLANDS.length - 1);
    camCurve.getPoint(u, pos);
    targetCurve.getPoint(u, tgt);
    if (scene.mode === "case") {
      pos.set(0, 0, 9);
      tgt.set(0, 0, 0);
    }
    // gentle parallax from the pointer, a breath of drift
    L.px = damp(L.px, scene.pointer.x, 2.5, dt);
    L.py = damp(L.py, scene.pointer.y, 2.5, dt);
    pos.x += L.px * 0.45 + Math.sin(scene.time * 0.21) * 0.08;
    pos.y += L.py * 0.3 + Math.cos(scene.time * 0.17) * 0.06;
    cam.position.copy(pos);
    cam.lookAt(tgt);

    // world-space size of the view at the island focus distance
    const dist = pos.distanceTo(tgt);
    const h = 2 * Math.tan((cam.fov * Math.PI) / 360) * dist;
    scene.viewport.height = h;
    scene.viewport.width = h * cam.aspect;
  }, -3);

  return null;
}
