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
        <div className="glass holo-edge mx-auto flex max-w-[980px] flex-col items-center gap-6 px-5 py-8 text-center sm:p-10">
          <h2 id="contact-title" className="display-2">
            Have a product worth <em>building?</em>
          </h2>
          <p className="muted max-w-[52ch]">
            I&rsquo;m open to internships, freelance builds and early-stage collaborations in health-tech, AI and consumer products. I reply within a day.
          </p>
          <button type="button" data-magnetic="0.2" data-cursor="Copy" onClick={copy} className="btn btn-primary w-full max-w-full justify-center px-5 text-[clamp(14px,4vw,22px)] sm:w-auto sm:px-6 sm:text-[clamp(15px,2.2vw,22px)]">
            <span className="truncate">{site.email}</span>
            <span aria-hidden className="mono hidden opacity-70 min-[400px]:inline">
              Copy
            </span>
          </button>
          <div className="flex w-full flex-col items-stretch gap-3 sm:w-auto sm:flex-row sm:justify-center">
            <a href={site.phoneHref} className="btn glass-sm justify-center" data-magnetic="0.2" aria-label={`Call ${site.phone}`}>
              <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" />
              </svg>
              <span className="tabular-nums">{site.phone}</span>
            </a>
            <a href={site.whatsapp} target="_blank" rel="noreferrer" className="btn glass-sm justify-center" data-magnetic="0.2" aria-label={`Message ${site.phone} on WhatsApp`}>
              <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M17.5 14.4c-.3-.1-1.7-.8-2-.9-.3-.1-.5-.1-.7.1-.2.3-.8.9-.9 1.1-.2.2-.3.2-.6.1-.3-.1-1.2-.5-2.3-1.4-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.5.1-.6l.4-.5c.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.1c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 2 3.1 4.9 4.3.7.3 1.2.5 1.6.6.7.2 1.3.2 1.8.1.6-.1 1.7-.7 1.9-1.4.2-.7.2-1.3.2-1.4-.1-.1-.3-.2-.6-.3zM12 21.8c-1.8 0-3.5-.5-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4a9.8 9.8 0 1 1 8.3 4.6zm8.4-18.2A11.8 11.8 0 0 0 1.7 17.9L0 24l6.3-1.6A11.8 11.8 0 0 0 24 12c0-3.2-1.2-6.1-3.5-8.4z" />
              </svg>
              <span>WhatsApp</span>
            </a>
          </div>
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
