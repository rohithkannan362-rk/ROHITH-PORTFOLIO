"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { useStore } from "@/lib/store";

export default function Toast() {
  const toast = useStore((s) => s.toast);
  const el = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!toast || !el.current) return;
    const tl = gsap
      .timeline()
      .fromTo(el.current, { yPercent: 120, opacity: 0, filter: "blur(8px)" }, { yPercent: 0, opacity: 1, filter: "blur(0px)", duration: 0.6 })
      .to(el.current, { yPercent: 120, opacity: 0, filter: "blur(8px)", duration: 0.5, ease: "pearl" }, "+=2.2");
    return () => {
      tl.kill();
    };
  }, [toast]);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-6 z-[70] flex justify-center px-4" role="status" aria-live="polite">
      <div
        ref={el}
        className="flex items-center gap-3 rounded-full border px-5 py-3 opacity-0 backdrop-blur-xl"
        style={{ borderColor: "var(--rule)", background: "var(--glass)", boxShadow: "var(--shadow-long)" }}
      >
        <span className="h-[6px] w-[6px] rounded-full" style={{ background: "var(--gold)" }} />
        <span className="text-[14px]">{toast?.text}</span>
      </div>
    </div>
  );
}
