"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { gsap } from "@/lib/gsap";
import { registerTransition, type GoOptions } from "@/lib/transition";
import { scrollToTarget, getLenis } from "@/lib/lenis";
import { useStore } from "@/lib/store";

/**
 * Two page transitions:
 *  - shared element: a project's image grows from its card into the case-study hero
 *  - silk curtain: a pastel sheet with a soft wave edge sweeps over the page
 */
/** A 7-point polygon: a wavy top edge (5 points, % from top) and a bottom edge. */
function poly(top: number[], bottomLeft: number, bottomRight = bottomLeft) {
  const xs = [0, 25, 50, 75, 100];
  return `polygon(${xs.map((x, i) => `${x}% ${top[i]}%`).join(", ")}, 100% ${bottomRight}%, 0% ${bottomLeft}%)`;
}

export default function TransitionLayer() {
  const router = useRouter();
  const pathname = usePathname();
  const curtain = useRef<HTMLDivElement>(null);
  const shared = useRef<HTMLDivElement>(null);
  const pending = useRef<{ resolve: () => void; target: string } | null>(null);
  const busy = useRef(false);

  // resolve the in-flight transition once the new route has rendered
  useEffect(() => {
    const p = pending.current;
    if (p && pathname === p.target) {
      pending.current = null;
      requestAnimationFrame(() => requestAnimationFrame(p.resolve));
    }
  }, [pathname]);

  useEffect(() => {
    const waitForRoute = (target: string) =>
      new Promise<void>((resolve) => {
        pending.current = { resolve, target };
        window.setTimeout(() => {
          if (pending.current?.target === target) {
            pending.current = null;
            resolve();
          }
        }, 2500);
      });

    registerTransition(async (href: string, opts?: GoOptions) => {
      const [path, hashPart] = href.split("#");
      const target = path || "/";
      const hash = opts?.hash ?? hashPart;
      if (busy.current) return;
      if (target === window.location.pathname) {
        if (hash) scrollToTarget(`#${hash}`, { duration: 1.8 });
        return;
      }
      busy.current = true;
      const reduced = useStore.getState().reduced;
      getLenis()?.stop();

      if (opts?.from && opts.image && shared.current && !reduced) {
        // Shared-element transition
        const r = opts.from.getBoundingClientRect();
        const el = shared.current;
        const img = el.querySelector("img")!;
        img.src = opts.image;
        gsap.set(el, { display: "block", top: r.top, left: r.left, width: r.width, height: r.height, borderRadius: 0, opacity: 1 });
        gsap.set(img, { scale: 1.08 });
        await gsap
          .timeline()
          .to(el, { top: 0, left: 0, width: window.innerWidth, height: window.innerHeight, duration: 1.1, ease: "pearl" })
          .to(img, { scale: 1, duration: 1.1, ease: "pearl" }, 0);
        router.push(target, { scroll: false });
        await waitForRoute(target);
        getLenis()?.start();
        await gsap.to(el, { opacity: 0, duration: 0.6, delay: 0.25, ease: "silk" });
        gsap.set(el, { display: "none" });
        busy.current = false;
        return;
      }

      // Silk curtain transition
      const c = curtain.current!;
      gsap.set(c, { display: "block" });
      if (!reduced) {
        gsap.set(c, { opacity: 1, clipPath: poly([100, 100, 100, 100, 100], 100) });
        await gsap.to(c, {
          keyframes: [
            { clipPath: poly([48, 38, 44, 34, 42], 100), duration: 0.45, ease: "power2.in" },
            { clipPath: poly([0, 0, 0, 0, 0], 100), duration: 0.45, ease: "power2.out" },
          ],
        });
      } else {
        await gsap.fromTo(c, { opacity: 0, clipPath: "none" }, { opacity: 1, duration: 0.25 });
      }
      router.push(target, { scroll: false });
      await waitForRoute(target);
      getLenis()?.start();
      if (hash) {
        await new Promise((r) => window.setTimeout(r, 150));
        const el = document.getElementById(hash);
        if (el) {
          getLenis()?.scrollTo(el, { immediate: true, force: true });
          if (!getLenis()) el.scrollIntoView();
        }
      }
      if (!reduced) {
        await gsap.to(c, {
          keyframes: [
            { clipPath: poly([0, 0, 0, 0, 0], 62, 58), duration: 0.45, ease: "power2.in" },
            { clipPath: poly([0, 0, 0, 0, 0], 0), duration: 0.45, ease: "power2.out" },
          ],
        });
      } else {
        await gsap.to(c, { opacity: 0, duration: 0.25 });
      }
      gsap.set(c, { display: "none" });
      busy.current = false;
    });
    return () => registerTransition(null);
  }, [router]);

  return (
    <>
      <div
        ref={curtain}
        aria-hidden
        className="fixed inset-0 z-[75] hidden"
        style={{
          background:
            "radial-gradient(80% 60% at 20% 30%, var(--blush), transparent 60%), radial-gradient(70% 60% at 85% 70%, var(--lavender), transparent 60%), radial-gradient(60% 50% at 60% 20%, var(--sky), transparent 60%), var(--bg)",
        }}
      />
      <div ref={shared} aria-hidden className="fixed z-[74] hidden overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img alt="" className="h-full w-full object-cover" />
      </div>
    </>
  );
}
