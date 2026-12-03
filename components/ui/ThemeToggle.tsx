"use client";

import { gsap } from "@/lib/gsap";
import { useStore, type Theme } from "@/lib/store";
import { scene } from "@/lib/sceneState";
import { playTick } from "@/lib/sound";

export function applyTheme(next: Theme, origin?: { x: number; y: number }) {
  const root = document.documentElement;
  const commit = () => {
    root.dataset.theme = next;
    useStore.getState().set({ theme: next });
    try {
      localStorage.setItem("iris-theme-v2", next);
    } catch {}
  };
  gsap.to(scene, { theme: next === "moon" ? 1 : 0, duration: 1.1, ease: "pearl" });

  const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } };
  const reduced = useStore.getState().reduced;
  if (!doc.startViewTransition || reduced) {
    root.style.transition = "opacity .25s";
    commit();
    return;
  }
  const x = origin?.x ?? window.innerWidth - 40;
  const y = origin?.y ?? 40;
  const r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  const t = doc.startViewTransition(commit);
  t.ready.then(() => {
    root.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
      { duration: 900, easing: "cubic-bezier(0.65, 0, 0.35, 1)", pseudoElement: "::view-transition-new(root)" },
    );
  });
}

export default function ThemeToggle() {
  const theme = useStore((s) => s.theme);
  const next: Theme = theme === "day" ? "moon" : "day";
  return (
    <button
      type="button"
      data-magnetic="0.4"
      aria-label={theme === "day" ? "Day theme, switch to moonlight" : "Moonlight theme, switch to day"}
      className="group flex h-10 items-center gap-2"
      onClick={(e) => {
        playTick();
        applyTheme(next, { x: e.clientX, y: e.clientY });
      }}
    >
      <span className="relative block h-[14px] w-[14px] overflow-hidden rounded-full border border-current">
        <span
          className="absolute inset-0 rounded-full bg-current transition-transform duration-700 ease-[var(--ease-pearl)]"
          style={{ transform: theme === "moon" ? "translateX(35%)" : "translateX(100%)" }}
        />
      </span>
      <span className="mono">{theme === "day" ? "Day" : "Moonlight"}</span>
    </button>
  );
}
