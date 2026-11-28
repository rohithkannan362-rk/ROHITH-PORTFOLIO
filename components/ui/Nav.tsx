"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useStore } from "@/lib/store";
import { go } from "@/lib/transition";
import { playTick } from "@/lib/sound";
import { site } from "@/content/site";
import ThemeToggle from "./ThemeToggle";
import SoundToggle from "./SoundToggle";
import MenuOverlay from "./MenuOverlay";

export default function Nav() {
  const bar = useRef<HTMLElement>(null);
  const open = useStore((s) => s.menuOpen);
  const set = useStore((s) => s.set);
  const revealed = useStore((s) => s.revealed);
  const pathname = usePathname();

  // Hide on scroll down, return on scroll up.
  useEffect(() => {
    const el = bar.current!;
    const st = ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (self) => {
        if (useStore.getState().menuOpen) return;
        const hide = self.direction === 1 && self.scroll() > 160;
        gsap.to(el, { yPercent: hide ? -120 : 0, duration: 0.6, ease: "silk", overwrite: "auto" });
      },
    });
    return () => st.kill();
  }, []);

  useEffect(() => {
    if (!revealed || !bar.current) return;
    gsap.fromTo(bar.current.querySelectorAll("[data-nav-item]"), { yPercent: -120, opacity: 0 }, { yPercent: 0, opacity: 1, stagger: 0.06, duration: 1, delay: 0.5 });
  }, [revealed]);

  return (
    <>
      <header ref={bar} className="fixed inset-x-0 top-0 z-[65] wrap">
        <nav aria-label="Primary" className="flex h-[76px] items-center justify-between">
          <a
            href="/"
            data-nav-item
            className="serif text-[22px] leading-none opacity-0"
            onClick={(e) => {
              e.preventDefault();
              if (pathname === "/") go("/#top");
              else go("/");
            }}
          >
            {site.first} <em>{site.last}</em>
          </a>
          <div className="flex items-center gap-5 sm:gap-8">
            <div data-nav-item className="hidden opacity-0 sm:block">
              <SoundToggle />
            </div>
            <div data-nav-item className="opacity-0">
              <ThemeToggle />
            </div>
            <button
              type="button"
              data-nav-item
              data-magnetic="0.35"
              aria-expanded={open}
              aria-controls="site-menu"
              className="group flex h-10 items-center gap-3 opacity-0"
              onClick={() => {
                playTick();
                set({ menuOpen: !open });
              }}
            >
              <span className="mono">{open ? "Close" : "Menu"}</span>
              <span aria-hidden className="relative block h-[9px] w-[26px]">
                <span
                  className="absolute left-0 top-0 h-px w-full bg-current transition-transform duration-500 ease-[var(--ease-silk)]"
                  style={{ transform: open ? "translateY(4px) rotate(18deg)" : "none" }}
                />
                <span
                  className="absolute bottom-0 left-0 h-px w-full bg-current transition-transform duration-500 ease-[var(--ease-silk)]"
                  style={{ transform: open ? "translateY(-4px) rotate(-18deg)" : "scaleX(.6)", transformOrigin: "right" }}
                />
              </span>
            </button>
          </div>
        </nav>
      </header>
      <MenuOverlay />
    </>
  );
}
