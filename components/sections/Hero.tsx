"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { useStore } from "@/lib/store";
import { scrollToTarget } from "@/lib/lenis";
import { playTick } from "@/lib/sound";
import { scene } from "@/lib/sceneState";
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
    <section ref={root} id="top" data-island="hero" className="relative flex min-h-[100svh] flex-col pt-[92px] pb-6 wrap">
      {/* one horizontal line; each word is a [data-name-line] span the particle sampler reads */}
      <h1
        data-hero-name
        aria-label={site.heroName}
        className={`mx-auto select-none overflow-hidden whitespace-nowrap pb-[0.08em] text-center font-serif text-[clamp(40px,9.4vw,172px)] leading-[0.95] tracking-[-0.04em] ${nameLive ? "name-live" : ""}`}
      >
        <span data-name-line className="inline-block">
          {site.first}
        </span>{" "}
        <span data-name-line className="inline-block italic">
          {site.last} S
        </span>
      </h1>

      {/* the stage: kept clear so the 3D flower blooms here, fully visible; touching it sends a ripple */}
      <div data-iris-slot className="relative mx-auto my-2 w-full flex-1 min-h-[36vh]">
        <button
          type="button"
          aria-label="Touch the flower"
          data-cursor="Touch"
          className="absolute top-1/2 left-1/2 aspect-square h-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full"
          onClick={() => {
            scene.rippleAt = scene.time;
            playTick();
          }}
        />
      </div>

      <div className="grid items-end gap-6 text-center md:grid-cols-[1fr_auto_1fr] md:text-left">
        <p data-hero-in className="lead mx-auto max-w-[36ch] text-balance md:mx-0">
          <Roles />
          <br />
          <span className="muted">{site.positioning}</span>
        </p>

        <div data-hero-in className="mono hidden flex-col items-center gap-3 md:flex">
          <span className="muted">Scroll to fly</span>
          <span className="relative block h-12 w-px overflow-hidden" style={{ background: "var(--rule)" }}>
            <span className="absolute inset-0" style={{ background: "var(--text)", animation: "drip 2.4s var(--ease-pearl) infinite" }} />
          </span>
          <style>{`@keyframes drip { 0% { transform: translateY(-100%) } 60%, 100% { transform: translateY(100%) } }`}</style>
        </div>

        <div data-hero-in className="flex flex-wrap items-center justify-center gap-3 md:justify-end">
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
      </div>
    </section>
  );
}
