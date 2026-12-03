"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { useStore } from "@/lib/store";
import { scene } from "@/lib/sceneState";
import { getLenis } from "@/lib/lenis";
import { site } from "@/content/site";

/**
 * Welcome loader: "Welcome to my portfolio" is written in a fine outline, then fills with a holographic
 * sheen from left to right as the site really loads (fonts, WebGL chunk and first frames,
 * first images). When ready, the words lift and blur away and the world blooms in behind.
 */
export default function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const fill = useRef<HTMLSpanElement>(null);
  const pct = useRef<HTMLSpanElement>(null);
  const line = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = root.current!;
    const start = performance.now();
    const shown = { v: 0 };
    const parts = { fonts: 0, canvas: 0, images: 0 };
    let finished = false;

    document.fonts?.ready.then(() => (parts.fonts = 1));
    Promise.all(
      ["/media/uyiriva-cover.jpg", "/media/elvara-1.jpg", "/media/portrait.png"].map(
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
      const v = shown.v;
      if (fill.current) fill.current.style.clipPath = `inset(0 ${100 - v}% 0 0)`;
      if (line.current) line.current.style.transform = `scaleX(${v / 100})`;
      if (pct.current) pct.current.textContent = `${String(Math.round(v)).padStart(2, "0")}%`;
    };

    // the outline draws itself in first
    gsap.fromTo(el.querySelector("[data-outline]"), { opacity: 0, letterSpacing: "0.04em", filter: "blur(8px)" }, { opacity: 1, letterSpacing: "-0.04em", filter: "blur(0px)", duration: 1.4, ease: "silk" });
    gsap.fromTo(el.querySelectorAll("[data-pre-meta]"), { opacity: 0, y: 10 }, { opacity: 1, y: 0, stagger: 0.1, duration: 0.9, delay: 0.4, ease: "silk" });

    const finish = () => {
      if (finished) return;
      finished = true;
      const st = useStore.getState();
      const done = () => {
        useStore.getState().set({ loaded: true, revealed: true });
        getLenis()?.start();
      };
      if (st.reduced || !st.webgl) {
        scene.intro = 1;
        done();
        gsap.to(el, { opacity: 0, duration: 0.5, onComplete: () => gsap.set(el, { display: "none" }) });
        return;
      }
      gsap
        .timeline()
        .to(shown, { v: 100, duration: 0.5, ease: "power2.out", onUpdate: paint })
        .to(el.querySelector("[data-name]"), { yPercent: -35, scale: 1.08, opacity: 0, filter: "blur(14px)", duration: 1.1, ease: "pearl" }, 0.55)
        .to(el.querySelectorAll("[data-pre-meta]"), { opacity: 0, y: -10, duration: 0.5, ease: "pearl" }, 0.55)
        .to(el.querySelector("[data-veil]"), { opacity: 0, duration: 1.3, ease: "silk" }, 0.75)
        .to(scene, { intro: 1, duration: 2.2, ease: "pearl" }, 0.7)
        .add(done, 1.4)
        .set(el, { display: "none" }, 2.1);
    };

    const tick = () => {
      const elapsed = (performance.now() - start) / 1000;
      const st = useStore.getState();
      const needCanvas = st.webgl && !st.reduced;
      const real = parts.fonts * 0.25 + parts.images * 0.3 + (needCanvas ? parts.canvas : 1) * 0.45;
      const target = Math.min(99, Math.max(real * 100, Math.min(elapsed / 2.6, 1) * 90));
      shown.v += (target - shown.v) * 0.08;
      paint();
      if ((real >= 0.999 && elapsed > 1.6) || elapsed > (needCanvas ? 4.5 : 1)) {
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
      <div data-veil className="absolute inset-0" style={{ background: "var(--bg)" }} />
      <div className="relative flex flex-col items-center px-5">
        <div data-name className="relative max-w-[92vw] text-center font-serif text-[clamp(30px,7.6vw,128px)] leading-[1.05] tracking-[-0.04em] text-balance sm:whitespace-nowrap">
          {/* fine outline */}
          <span data-outline aria-hidden className="block" style={{ color: "transparent", WebkitTextStroke: "1px color-mix(in oklab, var(--text) 55%, transparent)" }}>
            Welcome to my <em>portfolio</em>
          </span>
          {/* holographic fill, revealed left to right by load progress */}
          <span ref={fill} aria-hidden className="holo-text absolute inset-0 block" style={{ clipPath: "inset(0 100% 0 0)" }}>
            Welcome to my <em>portfolio</em>
          </span>
          <span className="sr-only">Welcome to the portfolio of {site.heroName}. Loading.</span>
        </div>
        <div className="mt-8 flex w-[min(320px,70vw)] items-center gap-4">
          <span data-pre-meta className="relative block h-px flex-1 overflow-hidden" style={{ background: "var(--rule)" }}>
            <span ref={line} className="absolute inset-0 origin-left" style={{ background: "var(--holo)", transform: "scaleX(0)" }} />
          </span>
          <span ref={pct} data-pre-meta className="mono muted w-10 text-right tabular-nums">
            00%
          </span>
        </div>
      </div>
    </div>
  );
}
