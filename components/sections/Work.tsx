"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { useStore } from "@/lib/store";
import { scene } from "@/lib/sceneState";
import { go } from "@/lib/transition";
import { playTick } from "@/lib/sound";
import { scrollToTarget } from "@/lib/lenis";
import { personalProjects as projects } from "@/content/projects";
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
      <div ref={pin} className="relative flex h-[100svh] flex-col justify-between pt-20 pb-4 wrap sm:pt-24 sm:pb-6">
        <div className="flex items-end justify-between gap-6">
          <div>
            <p className="mono muted mb-4">Personal projects · {String(projects.length).padStart(2, "0")} products</p>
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

        <div className="flex flex-col gap-3 sm:gap-4 md:flex-row md:items-end md:justify-between">
          <div ref={info} className="glass holo-edge w-full p-4 sm:p-7 md:max-w-[520px]">
            <div data-swap className="mono muted flex items-center justify-between">
              <span>
                {String(active + 1).padStart(2, "0")} / {String(projects.length).padStart(2, "0")} · {p.year}
              </span>
              <span className="hidden sm:inline">{p.role}</span>
            </div>
            <div data-swap className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1 sm:mt-3 sm:block">
              <h3 className="display-2 text-[clamp(28px,8vw,40px)] sm:text-[length:var(--fs-d2)]">{p.title}</h3>
              <p className="muted text-[14px] sm:mt-1 sm:text-[length:inherit]">{p.kind}</p>
            </div>
            <p data-swap className="mt-4 hidden sm:line-clamp-3 [@media(max-height:820px)]:!hidden">
              {p.summary}
            </p>
            <ul data-swap className="mt-4 hidden flex-wrap gap-2 sm:flex [@media(max-height:960px)]:!hidden">
              {p.tools.slice(0, 3).map((t) => (
                <li key={t} className="chip">
                  {t}
                </li>
              ))}
            </ul>
            <div data-swap className="mt-3 flex flex-wrap gap-2 sm:mt-6 sm:gap-3">
              <button
                type="button"
                data-magnetic="0.25"
                className="btn btn-primary max-sm:px-[18px] max-sm:py-[10px] max-sm:text-[14px]"
                onClick={() => {
                  playTick();
                  go(`/work/${p.slug}`);
                }}
              >
                View case study
              </button>
              {p.live && (
                <a href={p.live} target="_blank" rel="noreferrer" className="btn glass-sm max-sm:px-[18px] max-sm:py-[10px] max-sm:text-[14px]" data-magnetic="0.25">
                  Live site
                </a>
              )}
            </div>
          </div>

          <nav aria-label="Projects" className="flex justify-between gap-1 sm:justify-start sm:gap-2 md:flex-col md:items-end">
            {projects.map((pr, i) => (
              <button
                key={pr.slug}
                type="button"
                onClick={() => focus(i)}
                aria-current={i === active}
                className={`mono min-h-[40px] min-w-[40px] rounded-full px-3 py-2 transition-all duration-500 ${i === active ? "glass-sm" : "opacity-75 hover:opacity-100"}`}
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
