"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { useStore } from "@/lib/store";
import { scene } from "@/lib/sceneState";
import { playTick } from "@/lib/sound";
import { site } from "@/content/site";

function Marquee() {
  const track = useRef<HTMLDivElement>(null);
  const reduced = useStore((s) => s.reduced);
  useGSAP(
    () => {
      if (reduced) return;
      const el = track.current!;
      let x = 0;
      let speed = 0;
      const tick = (_: number, dt: number) => {
        const half = el.scrollWidth / 2;
        speed += (1.2 + Math.min(Math.abs(scene.velocity) * 0.5, 14) - speed) * 0.08;
        x -= speed * (dt / 16.67) * (scene.velocity < -0.5 ? -1 : 1);
        if (x <= -half) x += half;
        if (x > 0) x -= half;
        el.style.transform = `translate3d(${x}px,0,0)`;
      };
      gsap.ticker.add(tick);
      return () => gsap.ticker.remove(tick);
    },
    { dependencies: [reduced] },
  );
  const phrase = (
    <span className="flex shrink-0 items-center gap-[0.3em] pr-[0.3em]">
      Let&rsquo;s build something <em className="holo-text">beautiful</em>
      <span aria-hidden className="inline-block h-[0.16em] w-[0.16em] rounded-full" style={{ background: "var(--holo)" }} />
    </span>
  );
  return (
    <div className="overflow-hidden py-4" aria-hidden>
      <div ref={track} className="display-hero flex w-max whitespace-nowrap will-change-transform">
        {phrase}
        {phrase}
        {phrase}
        {phrase}
      </div>
    </div>
  );
}

/** a burst of petals from a point on screen */
function burst(x: number, y: number) {
  const cols = ["#FFD6E0", "#E3D9FF", "#CDE7FF", "#CFF5E7", "#FFF4C9"];
  for (let i = 0; i < 18; i++) {
    const d = document.createElement("span");
    Object.assign(d.style, {
      position: "fixed",
      left: `${x}px`,
      top: `${y}px`,
      width: "12px",
      height: "8px",
      borderRadius: "60% 40% 60% 40%",
      background: cols[i % cols.length],
      zIndex: "70",
      pointerEvents: "none",
      boxShadow: "0 2px 8px rgb(74 48 120 / .2)",
    });
    document.body.appendChild(d);
    const a = (i / 18) * Math.PI * 2;
    gsap.to(d, {
      x: Math.cos(a) * (80 + Math.random() * 90),
      y: Math.sin(a) * (80 + Math.random() * 90) + 60,
      rotate: Math.random() * 540,
      opacity: 0,
      duration: 1.4,
      ease: "silk",
      onComplete: () => d.remove(),
    });
  }
}

export default function Contact() {
  const showToast = useStore((s) => s.showToast);

  const copy = async (e: React.MouseEvent) => {
    playTick();
    burst(e.clientX, e.clientY);
    try {
      await navigator.clipboard.writeText(site.email);
      showToast("Email copied. Talk soon.");
    } catch {
      window.location.href = `mailto:${site.email}`;
    }
  };

  return (
    <section id="contact" data-island="contact" aria-labelledby="contact-title" className="relative flex min-h-[100svh] flex-col justify-between pt-28 pb-10">
      <Marquee />

      <div className="relative mx-auto my-8 flex aspect-square w-[min(60vw,380px)] items-center justify-center">
        <button
          type="button"
          aria-label="Touch the bloom"
          data-cursor="Touch"
          className="absolute inset-[10%] rounded-full"
          onClick={() => {
            scene.rippleAt = scene.time;
            playTick();
          }}
        />
      </div>

      <div className="wrap">
        <div className="glass holo-edge mx-auto flex max-w-[980px] flex-col items-center gap-6 p-7 text-center sm:p-10">
          <h2 id="contact-title" className="display-2">
            Have a product worth <em>building?</em>
          </h2>
          <p className="muted max-w-[52ch]">
            I&rsquo;m open to internships, freelance builds and early-stage collaborations in health-tech, AI and consumer products. I reply within a day.
          </p>
          <button type="button" data-magnetic="0.2" data-cursor="Copy" onClick={copy} className="btn btn-primary max-w-full text-[clamp(15px,2.2vw,22px)]">
            <span className="truncate">{site.email}</span>
            <span aria-hidden className="mono opacity-70">
              Copy
            </span>
          </button>
          <ul className="flex flex-wrap items-center justify-center gap-x-7 gap-y-3">
            <li>
              <a href={`mailto:${site.email}`} className="link-draw">
                Write an email
              </a>
            </li>
            {site.socials.map((s) => (
              <li key={s.label}>
                <a href={s.href} target="_blank" rel="noreferrer" className="link-draw">
                  {s.label}
                </a>
              </li>
            ))}
            <li>
              <a href={site.resume} target="_blank" className="link-draw">
                Résumé (PDF)
              </a>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
