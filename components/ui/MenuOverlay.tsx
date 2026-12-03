"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { useStore } from "@/lib/store";
import { getLenis } from "@/lib/lenis";
import { go } from "@/lib/transition";
import { site } from "@/content/site";

const LINKS = [
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "work", label: "Personal projects" },
  { id: "freelance", label: "Freelance work" },
  { id: "skills", label: "Skills" },
  { id: "journey", label: "Journey" },
  { id: "contact", label: "Contact" },
];

export default function MenuOverlay() {
  const open = useStore((s) => s.menuOpen);
  const set = useStore((s) => s.set);
  const root = useRef<HTMLDivElement>(null);
  const first = useRef(true);

  useEffect(() => {
    const el = root.current!;
    const links = el.querySelectorAll("[data-menu-link]");
    const meta = el.querySelectorAll("[data-menu-meta]");
    if (first.current) {
      first.current = false;
      gsap.set(el, { autoAlpha: 0 });
      return;
    }
    if (open) {
      getLenis()?.stop();
      const tl = gsap.timeline();
      tl.set(el, { autoAlpha: 1 })
        .fromTo(el, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 0.9, ease: "pearl" })
        .fromTo(links, { yPercent: 110, rotate: 2 }, { yPercent: 0, rotate: 0, stagger: 0.07, duration: 1.1 }, 0.3)
        .fromTo(meta, { opacity: 0, y: 12 }, { opacity: 1, y: 0, stagger: 0.05, duration: 0.8 }, 0.6);
      (el.querySelector("a") as HTMLElement | null)?.focus({ preventScroll: true });
      const onKey = (e: KeyboardEvent) => e.key === "Escape" && set({ menuOpen: false });
      window.addEventListener("keydown", onKey);
      return () => window.removeEventListener("keydown", onKey);
    }
    getLenis()?.start();
    gsap
      .timeline()
      .to(links, { yPercent: -110, stagger: 0.04, duration: 0.5, ease: "pearl" })
      .to(el, { clipPath: "inset(100% 0 0% 0)", duration: 0.7, ease: "pearl" }, 0.15)
      .set(el, { autoAlpha: 0 });
  }, [open, set]);

  return (
    <div
      ref={root}
      id="site-menu"
      role="dialog"
      aria-modal="true"
      aria-label="Site menu"
      inert={!open}
      className="fixed inset-0 z-[64] flex flex-col justify-between overflow-hidden pt-[110px] pb-8 wrap backdrop-blur-2xl"
      style={{ background: "var(--glass)" }}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 opacity-80"
        style={{
          background:
            "radial-gradient(40% 50% at 80% 30%, color-mix(in oklab, var(--lavender) 70%, transparent), transparent 70%), radial-gradient(40% 40% at 15% 85%, color-mix(in oklab, var(--blush) 70%, transparent), transparent 70%)",
        }}
      />
      <ul className="flex flex-col">
        {LINKS.map((l, i) => (
          <li key={l.id} className="overflow-hidden border-b" style={{ borderColor: "var(--rule)" }}>
            <a
              href={`/#${l.id}`}
              data-menu-link
              className="group flex items-baseline gap-4 py-2 sm:gap-8"
              onClick={(e) => {
                e.preventDefault();
                set({ menuOpen: false });
                window.setTimeout(() => go(`/#${l.id}`), 350);
              }}
            >
              <span className="mono muted w-8">{String(i + 1).padStart(2, "0")}</span>
              <span className="display-2 transition-transform duration-700 ease-[var(--ease-silk)] group-hover:translate-x-4 group-hover:italic">
                {l.label}
              </span>
            </a>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div className="flex flex-col gap-2">
          <a data-menu-meta href={`mailto:${site.email}`} className="link-draw text-[15px]">
            {site.email}
          </a>
          <div data-menu-meta className="flex gap-5">
            <a href={site.phoneHref} className="link-draw text-[15px] tabular-nums">
              {site.phone}
            </a>
            <a href={site.whatsapp} target="_blank" rel="noreferrer" className="link-draw text-[15px]">
              WhatsApp
            </a>
          </div>
        </div>
        <div className="flex gap-6">
          {site.socials.map((s) => (
            <a data-menu-meta key={s.label} href={s.href} target="_blank" rel="noreferrer" className="link-draw text-[15px]">
              {s.label}
            </a>
          ))}
          <a data-menu-meta href={site.resume} target="_blank" className="link-draw text-[15px]">
            Résumé
          </a>
        </div>
      </div>
    </div>
  );
}
