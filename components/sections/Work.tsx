"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { useStore } from "@/lib/store";
import { scene } from "@/lib/sceneState";
import { go } from "@/lib/transition";
import { playTick } from "@/lib/sound";
import { scrollToTarget } from "@/lib/lenis";
import { projects } from "@/content/projects";
import Reveal from "@/components/ui/Reveal";

/**
 * Work island. The 3D ring of glass cards lives in the canvas; this pinned section drives
 * its rotation and shows the project facing the camera in a glass info panel.
 */
export default function Work() {
  const root = useRef<HTMLElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const info = useRef<HTMLDivElement>(null);
  const active = useStore((s) => s.activeProject);
  const webgl = useStore((s) => s.webgl);
  const p = projects[active];

  useGSAP(
    () => {
      gsap.timeline({
        scrollTrigger: {
          trigger: root.current,
          start: "top top",
          end: () => `+=${window.innerHeight * (projects.length - 1) * 0.9}`,
          pin: pin.current,
          scrub: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            scene.workProgress = self.progress;
            const bar = root.current?.querySelector<HTMLElement>("[data-work-progress]");
            if (bar) bar.style.transform = `scaleX(${self.progress})`;
          },
        },
      });
    },
    { scope: root },
  );

  // swap the info panel softly whenever a new card faces the camera
  useEffect(() => {
    if (!info.current) return;
    gsap.fromTo(info.current.querySelectorAll("[data-swap]"), { y: 18, opacity: 0, filter: "blur(6px)" }, { y: 0, opacity: 1, filter: "blur(0px)", stagger: 0.05, duration: 0.7, ease: "silk" });
  }, [active]);

  // jump the scroll so a given card comes to the front
  const focus = (i: number) => {
    const el = root.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const dist = window.innerHeight * (projects.length - 1) * 0.9;
    scrollToTarget(top + (i / (projects.length - 1)) * dist, { duration: 1.4 });
  };

  const show3D = webgl;

  return (
    <section ref={root} id="work" data-island="work" aria-labelledby="work-title" className="relative">
      <div ref={pin} className="relative flex h-[100svh] flex-col justify-between pt-24 pb-6 wrap">
        <div className="flex items-end justify-between gap-6">
          <div>
            <p className="mono muted mb-4">Selected work · {String(projects.length).padStart(2, "0")} products</p>
            <Reveal as="h2" id="work-title" className="display-1">
              Things I&rsquo;ve <em>grown</em>
            </Reveal>
          </div>
          <div className="mb-2 hidden w-[22vw] flex-col gap-3 md:flex">
            <span className="mono muted">Scroll to turn the garden</span>
            <span className="relative block h-px w-full" style={{ background: "var(--rule)" }}>
              <span data-work-progress className="absolute inset-0 origin-left" style={{ background: "var(--text)", transform: "scaleX(0)" }} />
            </span>
          </div>
        </div>

        {/* without WebGL the cover shows here instead of the 3D ring */}
        {!show3D && (
          <button type="button" onClick={() => go(`/work/${p.slug}`)} className="glass relative mx-auto my-6 block aspect-[16/10] w-full max-w-[720px] overflow-hidden p-2" aria-label={`Open ${p.title}`}>
            <div className="relative h-full w-full overflow-hidden rounded-[22px]">
              <Image key={p.slug} src={p.cover} alt={`${p.title} screenshot`} fill sizes="90vw" unoptimized={p.cover.endsWith(".svg")} className="object-cover" />
            </div>
          </button>
        )}

        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div ref={info} className="glass holo-edge w-full p-6 sm:p-7 md:max-w-[520px]">
            <div data-swap className="mono muted flex items-center justify-between">
              <span>
                {String(active + 1).padStart(2, "0")} / {String(projects.length).padStart(2, "0")} · {p.year}
              </span>
              <span>{p.role}</span>
            </div>
            <h3 data-swap className="display-2 mt-3">
              {p.title}
            </h3>
            <p data-swap className="muted mt-1">
              {p.kind}
            </p>
            <p data-swap className="mt-4 hidden sm:block">
              {p.summary}
            </p>
            <ul data-swap className="mt-4 hidden flex-wrap gap-2 sm:flex">
              {p.tools.slice(0, 4).map((t) => (
                <li key={t} className="chip">
                  {t}
                </li>
              ))}
            </ul>
            <div data-swap className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                data-magnetic="0.25"
                className="btn btn-primary"
                onClick={() => {
                  playTick();
                  go(`/work/${p.slug}`);
                }}
              >
                View case study
              </button>
              {p.live && (
                <a href={p.live} target="_blank" rel="noreferrer" className="btn glass-sm" data-magnetic="0.25">
                  Live site
                </a>
              )}
            </div>
          </div>

          <nav aria-label="Projects" className="flex gap-2 md:flex-col md:items-end">
            {projects.map((pr, i) => (
              <button
                key={pr.slug}
                type="button"
                onClick={() => focus(i)}
                aria-current={i === active}
                className={`mono rounded-full px-3 py-2 transition-all duration-500 ${i === active ? "glass-sm" : "opacity-75 hover:opacity-100"}`}
              >
                <span className="md:hidden">{String(i + 1).padStart(2, "0")}</span>
                <span className="hidden md:inline">
                  {String(i + 1).padStart(2, "0")} {pr.title}
                </span>
              </button>
            ))}
          </nav>
        </div>
      </div>
    </section>
  );
}
