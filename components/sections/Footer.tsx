"use client";

import { scrollToTarget } from "@/lib/lenis";
import { playTick } from "@/lib/sound";
import { site } from "@/content/site";

export default function Footer() {
  return (
    <footer className="relative overflow-hidden pt-6 pb-8 wrap">
      <p aria-hidden className="serif holo-text select-none whitespace-nowrap text-center text-[17.5vw] leading-[0.85] tracking-[-0.05em]">
        {site.first} <em>{site.last}</em>
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <p className="mono muted">
          &copy; {new Date().getFullYear()} {site.fullName}
        </p>
        <p className="mono muted max-md:order-3 max-md:w-full">Designed &amp; built in {site.city}</p>
        <button
          type="button"
          data-magnetic="0.4"
          className="btn glass-sm py-3"
          onClick={() => {
            playTick();
            scrollToTarget(0, { duration: 3.2 });
          }}
        >
          <span className="mono">Fly back to the start</span>
        </button>
      </div>
    </footer>
  );
}
