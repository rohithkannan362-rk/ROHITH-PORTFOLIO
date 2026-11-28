"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { useStore } from "@/lib/store";

/**
 * Ring + dot cursor with lerp easing. Elements opt in to behaviours with data attributes:
 *   data-cursor="View"   → ring grows into a labelled disc
 *   data-magnetic        → element is pulled toward the pointer
 */
export default function Cursor() {
  const ring = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const variant = useStore((s) => s.cursor);

  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const r = ring.current!;
    const d = dot.current!;
    const pos = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const ringPos = { ...pos };
    let visible = false;

    const move = (e: PointerEvent) => {
      pos.x = e.clientX;
      pos.y = e.clientY;
      if (!visible) {
        visible = true;
        ringPos.x = pos.x;
        ringPos.y = pos.y;
        gsap.to([r, d], { opacity: 1, duration: 0.3 });
      }
    };
    const leave = () => {
      visible = false;
      gsap.to([r, d], { opacity: 0, duration: 0.3 });
    };
    const tick = () => {
      ringPos.x += (pos.x - ringPos.x) * 0.16;
      ringPos.y += (pos.y - ringPos.y) * 0.16;
      r.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0)`;
      d.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
    };

    // Labels by delegation, so any element can declare data-cursor.
    const over = (e: PointerEvent) => {
      const t = (e.target as HTMLElement).closest<HTMLElement>("[data-cursor], a, button, [role=button], input, textarea");
      const set = useStore.getState().setCursor;
      if (!t) return set("default");
      const lbl = t.dataset.cursor;
      if (lbl) set("label", lbl);
      else if (t.matches("input, textarea")) set("text");
      else set("hidden");
    };

    // Magnetic pull
    const magnets = new Map<HTMLElement, { x: (v: number) => void; y: (v: number) => void }>();
    const magMove = (e: PointerEvent) => {
      const t = (e.target as HTMLElement).closest<HTMLElement>("[data-magnetic]");
      magnets.forEach((q, el) => {
        if (el !== t) {
          q.x(0);
          q.y(0);
          magnets.delete(el);
        }
      });
      if (!t) return;
      let q = magnets.get(t);
      if (!q) {
        q = { x: gsap.quickTo(t, "x", { duration: 0.6, ease: "silk" }), y: gsap.quickTo(t, "y", { duration: 0.6, ease: "silk" }) };
        magnets.set(t, q);
      }
      const b = t.getBoundingClientRect();
      const strength = Number(t.dataset.magnetic) || 0.35;
      q.x((e.clientX - (b.left + b.width / 2)) * strength);
      q.y((e.clientY - (b.top + b.height / 2)) * strength);
    };

    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointermove", magMove, { passive: true });
    window.addEventListener("pointerover", over, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    gsap.ticker.add(tick);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointermove", magMove);
      window.removeEventListener("pointerover", over);
      document.documentElement.removeEventListener("pointerleave", leave);
      gsap.ticker.remove(tick);
    };
  }, []);

  useEffect(() => {
    const r = ring.current;
    if (!r) return;
    const v = variant.variant;
    gsap.to(r.firstElementChild, {
      width: v === "label" ? 92 : v === "hidden" ? 56 : v === "text" ? 4 : 34,
      height: v === "label" ? 92 : v === "hidden" ? 56 : v === "text" ? 28 : 34,
      borderRadius: v === "text" ? 2 : 999,
      backgroundColor: v === "label" ? "var(--text)" : "rgba(0,0,0,0)",
      borderColor: v === "label" ? "var(--text)" : "currentColor",
      duration: 0.45,
      ease: "silk",
    });
    if (label.current) {
      label.current.textContent = variant.label;
      gsap.to(label.current, { opacity: v === "label" ? 1 : 0, scale: v === "label" ? 1 : 0.6, duration: 0.35, ease: "silk" });
    }
    gsap.to(dot.current, { scale: v === "label" || v === "text" ? 0 : 1, duration: 0.25 });
  }, [variant]);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[80] hidden [@media(hover:hover)_and_(pointer:fine)]:block">
      <div ref={ring} className="absolute left-0 top-0 opacity-0" style={{ mixBlendMode: variant.variant === "label" ? "normal" : "difference", color: "#fff" }}>
        <div className="flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border" style={{ width: 34, height: 34 }}>
          <span ref={label} className="mono opacity-0" style={{ color: "var(--bg)" }} />
        </div>
      </div>
      <div ref={dot} className="absolute left-0 top-0 opacity-0" style={{ mixBlendMode: "difference" }}>
        <div className="h-[5px] w-[5px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white" />
      </div>
    </div>
  );
}
