"use client";

import { useEffect, type ReactNode } from "react";
import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { getLenis, setLenis } from "@/lib/lenis";
import { useStore, type Theme, type Tier } from "@/lib/store";
import { scene } from "@/lib/sceneState";
import { storedSound } from "@/lib/sound";

function detectTier(): Tier {
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const small = window.innerWidth < 768;
  const cores = navigator.hardwareConcurrency ?? 4;
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  if (coarse || small || mem <= 4) return "low";
  if (cores >= 8) return "high";
  return "mid";
}

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

export default function Providers({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  // One-time environment setup: tier, motion preference, theme, sound, Lenis.
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const theme = (document.documentElement.dataset.theme as Theme) || "moon";
    scene.theme = theme === "moon" ? 1 : 0;
    useStore.getState().set({ reduced, tier: detectTier(), theme, sound: storedSound(), webgl: !reduced && hasWebGL() });

    if (process.env.NODE_ENV !== "production") {
      (window as unknown as { __pearl: unknown }).__pearl = { scene, store: useStore };
    }

    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      document.documentElement.classList.add("has-cursor");
    }

    const onPointer = (e: PointerEvent) => {
      const x = (e.clientX / window.innerWidth) * 2 - 1;
      const y = -(e.clientY / window.innerHeight) * 2 + 1;
      scene.pointerVel.x = x - scene.pointer.x;
      scene.pointerVel.y = y - scene.pointer.y;
      scene.pointer.x = x;
      scene.pointer.y = y;
      scene.pointerActive = true;
    };
    window.addEventListener("pointermove", onPointer, { passive: true });
    const onLeave = () => (scene.pointerActive = false);
    document.documentElement.addEventListener("pointerleave", onLeave);

    // Re-measure every ScrollTrigger when the page's height changes (fonts, images, swapped layouts).
    let lastH = 0;
    let rt = 0;
    const ro = new ResizeObserver(() => {
      const h = document.body.scrollHeight;
      if (Math.abs(h - lastH) < 2) return;
      lastH = h;
      window.clearTimeout(rt);
      rt = window.setTimeout(() => ScrollTrigger.refresh(), 200);
    });
    ro.observe(document.body);

    if (reduced) {
      return () => {
        window.removeEventListener("pointermove", onPointer);
        ro.disconnect();
      };
    }

    const lenis = new Lenis({ lerp: 0.09, smoothWheel: true, syncTouch: false });
    setLenis(lenis);
    lenis.on("scroll", (l: Lenis) => {
      scene.velocity = l.velocity;
      ScrollTrigger.update();
    });
    const raf = (time: number) => lenis.raf(time * 1000);
    // prioritise so Lenis moves the page before the WebGL frame reads DOM rects
    gsap.ticker.add(raf, false, true);
    gsap.ticker.lagSmoothing(0);
    lenis.stop(); // the preloader releases scrolling

    return () => {
      window.removeEventListener("pointermove", onPointer);
      ro.disconnect();
      gsap.ticker.remove(raf);
      lenis.destroy();
      setLenis(null);
    };
  }, []);

  // Reset scroll on route changes and let ScrollTrigger re-measure the new page.
  useEffect(() => {
    scene.mode = pathname === "/" ? "home" : "case";
    getLenis()?.scrollTo(0, { immediate: true, force: true });
    window.scrollTo(0, 0);
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 120);
    return () => window.clearTimeout(id);
  }, [pathname]);

  return <>{children}</>;
}
