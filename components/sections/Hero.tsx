"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { useStore } from "@/lib/store";
import { useLocalTime } from "@/hooks/useLocalTime";
import { scrollToTarget } from "@/lib/lenis";
import { playTick } from "@/lib/sound";
import { site } from "@/content/site";

function Roles() {
  const [i, setI] = useState(0);
  const el = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const id = window.setInterval(() => {
      if (!el.current) return;
      gsap.to(el.current, {
        yPercent: -100,
        opacity: 0,
        filter: "blur(6px)",
        duration: 0.45,
        ease: "pearl",
        onComplete: () => {
          setI((v) => (v + 1) % site.roles.length);
          gsap.fromTo(el.current, { yPercent: 100, opacity: 0, filter: "blur(6px)" }, { yPercent: 0, opacity: 1, filter: "blur(0px)", duration: 0.6, ease: "silk" });
        },
      });
    }, 2600);
    return () => window.clearInterval(id);
  }, []);
  return (
    <span className="relative inline-block overflow-hidden align-bottom">
      <span ref={el} className="holo-text inline-block font-medium">
        {site.roles[i]}
      </span>
    </span>
  );
}

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const time = useLocalTime(site.timeZone);
  const revealed = useStore((s) => s.revealed);
  const nameLive = useStore((s) => s.nameLive);
  const webgl = useStore((s) => s.webgl);

  useGSAP(
    () => {
      // with WebGL the particle name does the reveal, so the DOM lines stay in place
      if (webgl) gsap.set("[data-name-line]", { clearProps: "transform" });
      if (!revealed) {
        gsap.set("[data-hero-in]", { opacity: 0, y: 24 });
        if (!webgl) gsap.set("[data-name-line]", { yPercent: 110 });
        return;
      }
      gsap.to("[data-hero-in]", { opacity: 1, y: 0, stagger: 0.09, duration: 1.2, delay: 0.9, ease: "silk" });
      if (!webgl) gsap.to("[data-name-line]", { yPercent: 0, stagger: 0.12, duration: 1.4, ease: "silk" });
    },
    { scope: root, dependencies: [revealed, webgl] },
  );

  return (
    <section ref={root} id="top" data-island="hero" className="relative flex min-h-[100svh] flex-col items-center justify-center overflow-hidden pt-24 pb-28 text-center wrap">
      <p data-hero-in className="glass-sm mono mb-8 inline-flex items-center gap-3 px-4 py-2">
        <span className="dot-live" aria-hidden />
        {site.available ? "Available for work and collaborations" : site.title}
      </p>

      <h1 data-hero-name aria-label={site.name} className={`display-hero select-none ${nameLive ? "name-live" : ""}`}>
        <span className="block overflow-hidden pb-[0.04em]">
          <span data-name-line className="block">
            {site.first}
          </span>
        </span>
        <span className="block overflow-hidden pb-[0.06em]">
          <span data-name-line className="block italic">
            {site.last}
          </span>
        </span>
      </h1>

      <p data-hero-in className="lead mt-8 max-w-[34ch] text-balance [text-shadow:0_0_18px_var(--bg),0_0_36px_var(--bg)]">
        <Roles /> <span className="muted">based in {site.city}.</span>
        <br />
        {site.positioning}
      </p>

      <div data-hero-in className="mt-10 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          data-magnetic="0.3"
          className="btn btn-primary"
          onClick={() => {
            playTick();
            scrollToTarget("#work", { duration: 2.2 });
          }}
        >
          Explore my work
        </button>
        <a href={site.resume} target="_blank" data-magnetic="0.3" className="btn glass-sm">
          Download résumé
        </a>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between pb-6 wrap">
        <div data-hero-in className="mono flex flex-col items-start gap-1 text-left">
          <span className="muted">{site.city}, IN</span>
          <span className="tabular-nums">
            {time || "--:--:--"} {site.tzLabel}
          </span>
        </div>
        <div data-hero-in className="mono flex flex-col items-center gap-3">
          <span className="muted">Scroll to fly</span>
          <span className="relative block h-12 w-px overflow-hidden" style={{ background: "var(--rule)" }}>
            <span className="absolute inset-0" style={{ background: "var(--text)", animation: "drip 2.4s var(--ease-pearl) infinite" }} />
          </span>
          <style>{`@keyframes drip { 0% { transform: translateY(-100%) } 60%, 100% { transform: translateY(100%) } }`}</style>
        </div>
        <div data-hero-in className="mono hidden flex-col items-end gap-1 text-right sm:flex">
          <span className="muted">Portfolio</span>
          <span>© {new Date().getFullYear()}</span>
        </div>
      </div>
    </section>
  );
}
