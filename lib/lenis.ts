"use client";

import type Lenis from "lenis";

let instance: Lenis | null = null;

export const setLenis = (l: Lenis | null) => {
  instance = l;
};
export const getLenis = () => instance;

/** Smooth-scroll to a target, falling back to native scrolling when Lenis is off. */
export function scrollToTarget(target: string | number | HTMLElement, opts: { duration?: number; offset?: number } = {}) {
  if (instance) {
    instance.scrollTo(target, { duration: opts.duration ?? 1.6, offset: opts.offset ?? 0, easing: (t) => 1 - Math.pow(1 - t, 4) });
    return;
  }
  const y =
    typeof target === "number"
      ? target
      : (typeof target === "string" ? document.querySelector<HTMLElement>(target) : target)?.getBoundingClientRect().top ?? 0;
  window.scrollTo({ top: typeof target === "number" ? y : y + window.scrollY + (opts.offset ?? 0), behavior: "smooth" });
}
