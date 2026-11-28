"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { useStore } from "@/lib/store";
import { scene } from "@/lib/sceneState";
import { getLenis } from "@/lib/lenis";

/**
 * "Germination": a seed of light in the middle of the screen, a counter tied to real
 * readiness (fonts, the WebGL chunk and first frames, the first project images). When the
 * world is ready the veil lifts, the seed grows and the glass iris blooms open.
 */
export default function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const counter = useRef<HTMLSpanElement>(null);
  const ring = useRef<SVGCircleElement>(null);

  useEffect(() => {
    const el = root.current!;
    const start = performance.now();
    const shown = { v: 0 };
    const parts = { fonts: 0, canvas: 0, images: 0 };
    let finished = false;

    document.fonts?.ready.then(() => (parts.fonts = 1));
    Promise.all(
      ["/media/elvara-1.jpg", "/media/nutritamil-1.jpg", "/media/portrait.png"].map(
        (src) =>
          new Promise<void>((res) => {
            const i = new Image();
            i.onload = i.onerror = () => res();
            i.src = src;
          }),
      ),
    ).then(() => (parts.images = 1));
    const unsub = useStore.subscribe((s) => {
      if (s.canvasReady) parts.canvas = 1;
    });

    const paint = () => {
      if (counter.current) counter.current.textContent = String(Math.round(shown.v)).padStart(3, "0");
      if (ring.current) ring.current.style.strokeDashoffset = String(1 - shown.v / 100);
    };

    const finish = () => {
      if (finished) return;
      finished = true;
      const st = useStore.getState();
      if (st.reduced || !st.webgl) {
        scene.intro = 1;
        st.set({ loaded: true, revealed: true });
        getLenis()?.start();
        gsap.to(el, { opacity: 0, duration: 0.5, onComplete: () => gsap.set(el, { display: "none" }) });
        return;
      }
      gsap
        .timeline()
        .to(shown, { v: 100, duration: 0.45, ease: "power2.out", onUpdate: paint })
        .to(el.querySelector("[data-veil]"), { opacity: 0, duration: 1.1, ease: "silk" }, 0.1)
        .to(el.querySelectorAll("[data-pre-ui]"), { opacity: 0, scale: 0.9, filter: "blur(10px)", duration: 0.7, ease: "pearl" }, 0.35)
        .to(scene, { intro: 1, duration: 2.2, ease: "pearl" }, 0.2)
        .add(() => {
          useStore.getState().set({ loaded: true, revealed: true });
          getLenis()?.start();
        }, 1.1)
        .set(el, { display: "none" }, 1.4);
    };

    const tick = () => {
      const elapsed = (performance.now() - start) / 1000;
      const st = useStore.getState();
      const needCanvas = st.webgl && !st.reduced;
      const real = parts.fonts * 0.25 + parts.images * 0.3 + (needCanvas ? parts.canvas : 1) * 0.45;
      const target = Math.min(99, Math.max(real * 100, Math.min(elapsed / 2.4, 1) * 90));
      shown.v += (target - shown.v) * 0.1;
      paint();
      // the seed starts to grow as soon as the canvas exists
      if (needCanvas && parts.canvas) scene.intro = Math.min(scene.intro + 0.003, 0.14);
      if ((real >= 0.999 && elapsed > 1.1) || elapsed > (needCanvas ? 4 : 0.8)) {
        gsap.ticker.remove(tick);
        finish();
      }
    };
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      unsub();
    };
  }, []);

  return (
    <div ref={root} className="fixed inset-0 z-[90] flex items-center justify-center" aria-live="polite" aria-label="Loading">
      <div data-veil className="absolute inset-0" style={{ background: "radial-gradient(60% 60% at 50% 50%, color-mix(in oklab, var(--bg) 70%, transparent), var(--bg))" }} />
      <div data-pre-ui className="relative flex flex-col items-center gap-6">
        <div className="relative h-[150px] w-[150px]">
          <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90">
            <circle cx="50" cy="50" r="46" fill="none" stroke="var(--rule)" strokeWidth="0.6" />
            <circle ref={ring} cx="50" cy="50" r="46" fill="none" stroke="url(#holo)" strokeWidth="1.2" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset="1" />
            <defs>
              <linearGradient id="holo" x1="0" x2="1" y1="0" y2="1">
                <stop offset="0" stopColor="#E47AA6" />
                <stop offset="0.5" stopColor="#7B61C9" />
                <stop offset="1" stopColor="#58C3A0" />
              </linearGradient>
            </defs>
          </svg>
          <div
            className="absolute inset-[38%] rounded-full"
            style={{ background: "radial-gradient(circle at 35% 30%, #fff, #ffd6e0 40%, #c9b8ff 75%, #cde7ff)", boxShadow: "0 0 40px 10px rgb(201 184 255 / .6)", animation: "seed 2.4s var(--ease-pearl) infinite alternate" }}
          />
          <style>{`@keyframes seed { from { transform: scale(.82) } to { transform: scale(1.12) } }`}</style>
        </div>
        <span className="serif text-[44px] leading-none tabular-nums">
          <span ref={counter}>000</span>
        </span>
        <span className="mono muted">Growing the garden</span>
      </div>
    </div>
  );
}
