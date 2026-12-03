"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { go } from "@/lib/transition";
import { playTick } from "@/lib/sound";
import type { Project } from "@/content/projects";
import Reveal from "@/components/ui/Reveal";
import Footer from "@/components/sections/Footer";

/** A screenshot in a floating glass frame that tilts toward the pointer. */
function Frame({ src, alt, ratio, sizes }: { src: string; alt: string; ratio: string; sizes: string }) {
  const el = useRef<HTMLDivElement>(null);
  return (
    <div
      className="[perspective:1400px]"
      onPointerMove={(e) => {
        const r = el.current!.getBoundingClientRect();
        gsap.to(el.current, { rotateY: ((e.clientX - r.left) / r.width - 0.5) * 8, rotateX: (0.5 - (e.clientY - r.top) / r.height) * 6, duration: 0.8, ease: "silk" });
      }}
      onPointerLeave={() => gsap.to(el.current, { rotateX: 0, rotateY: 0, duration: 1, ease: "silk" })}
    >
      <div ref={el} data-parallax className="glass holo-edge p-2 sm:p-3" style={{ borderRadius: 30 }}>
        <div className="relative w-full overflow-hidden rounded-[22px]" style={{ aspectRatio: ratio }}>
          <Image src={src} alt={alt} fill sizes={sizes} unoptimized={src.endsWith(".svg")} className="object-cover" />
        </div>
      </div>
    </div>
  );
}

export default function CaseStudy({ project: p, next }: { project: Project; next: Project }) {
  const root = useRef<HTMLDivElement>(null);
  const nextRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      gsap.from("[data-case-in]", { y: 40, opacity: 0, filter: "blur(10px)", stagger: 0.1, duration: 1.3, ease: "silk", delay: 0.3 });
      gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
        gsap.fromTo(el, { y: 50 }, { y: -50, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
      });
      let fired = false;
      const ring = nextRef.current?.querySelector<SVGCircleElement>("[data-next-ring]");
      ScrollTrigger.create({
        trigger: nextRef.current,
        start: "top bottom",
        end: "bottom bottom",
        onUpdate: (self) => {
          if (ring) ring.style.strokeDashoffset = String(1 - self.progress);
          if (self.progress > 0.995 && !fired) {
            fired = true;
            window.setTimeout(() => {
              if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) go(`/work/${next.slug}`);
              else fired = false;
            }, 700);
          }
        },
      });
    },
    { scope: root, dependencies: [p.slug] },
  );

  return (
    <div ref={root}>
      <main id="main">
        <section className="relative flex min-h-[100svh] flex-col justify-center pt-28 pb-16 wrap">
          <div className="grid-12 items-center gap-y-10">
            <div className="col-span-12 lg:col-span-5">
              <p data-case-in className="glass-sm mono mb-6 inline-flex px-4 py-2">
                {p.category === "freelance" ? `Client work · ${p.client}` : p.kind} · {p.year}
              </p>
              <Reveal as="h1" className="display-1" type="chars" blur on="scroll">
                {p.title}
              </Reveal>
              <p data-case-in className="lead mt-6 max-w-[42ch]">
                {p.summary}
              </p>
              <div data-case-in className="mt-8 flex flex-wrap gap-3">
                {p.live && (
                  <a href={p.live} target="_blank" rel="noreferrer" className="btn btn-primary" data-magnetic="0.25">
                    Visit live site
                  </a>
                )}
                <button type="button" className="btn glass-sm" onClick={() => go(p.category === "freelance" ? "/#freelance" : "/#work")}>
                  {p.category === "freelance" ? "All client work" : "All projects"}
                </button>
              </div>
            </div>
            <div data-case-in className="col-span-12 lg:col-span-7">
              <Frame src={p.cover} alt={`${p.title} screenshot`} ratio="16/10" sizes="(max-width: 1024px) 92vw, 56vw" />
            </div>
          </div>
        </section>

        <section className="pb-24 wrap">
          <dl className="glass grid grid-cols-2 gap-6 p-6 sm:p-8 md:grid-cols-4">
            <div>
              <dt className="mono muted">Role</dt>
              <dd className="mt-2">{p.role}</dd>
            </div>
            <div>
              <dt className="mono muted">Year</dt>
              <dd className="mt-2">{p.year}</dd>
            </div>
            <div className="col-span-2">
              <dt className="mono muted">Tools</dt>
              <dd className="mt-3 flex flex-wrap gap-2">
                {p.tools.map((t) => (
                  <span key={t} className="chip">
                    {t}
                  </span>
                ))}
              </dd>
            </div>
          </dl>

          <div className="mt-20 grid gap-6 md:grid-cols-3">
            <article className="glass p-7 md:col-span-1">
              <p className="mono muted">01 · Challenge</p>
              <Reveal as="p" className="lead mt-4">
                {p.challenge}
              </Reveal>
            </article>
            <article className="glass p-7 md:col-span-2">
              <p className="mono muted">02 · Process</p>
              <ol className="mt-4 grid gap-5">
                {p.process.map((step, i) => (
                  <li key={i} className="grid grid-cols-[34px_1fr] gap-3">
                    <span className="holo-text serif text-[26px] leading-none">{i + 1}</span>
                    <Reveal as="p">{step}</Reveal>
                  </li>
                ))}
              </ol>
            </article>
            <article className="glass holo-edge p-7 md:col-span-3">
              <p className="mono muted">03 · Outcome</p>
              <Reveal as="p" className="h3 mt-4 max-w-[48ch]">
                {p.outcome}
              </Reveal>
            </article>
          </div>
        </section>

        {(p.media.length > 0 || p.mobile) && (
          <section aria-label="Gallery" className="grid-12 gap-y-16 pb-28 wrap">
            {p.media.map((m, i) => (
              <div key={m} className={i % 2 ? "col-span-12 md:col-span-9 md:col-start-4" : "col-span-12 md:col-span-10"}>
                <Frame src={m} alt={`${p.title} detail ${i + 1}`} ratio="16/10" sizes="(max-width: 768px) 92vw, 75vw" />
              </div>
            ))}
            {p.mobile && (
              <div className="col-span-8 col-start-3 md:col-span-3 md:col-start-2">
                <Frame src={p.mobile} alt={`${p.title} on a phone`} ratio="390/844" sizes="(max-width: 768px) 66vw, 24vw" />
              </div>
            )}
          </section>
        )}

        <section ref={nextRef} aria-label="Next project" className="relative flex min-h-[90svh] flex-col justify-end pb-16 wrap">
          <a
            href={`/work/${next.slug}`}
            data-cursor="Next"
            onClick={(e) => {
              e.preventDefault();
              playTick();
              go(`/work/${next.slug}`);
            }}
            className="glass holo-edge group block p-6 sm:p-10"
          >
            <div className="mb-6 flex items-center gap-4">
              <svg viewBox="0 0 36 36" className="h-9 w-9 -rotate-90" aria-hidden>
                <circle cx="18" cy="18" r="16" fill="none" stroke="var(--rule)" strokeWidth="1.5" />
                <circle data-next-ring cx="18" cy="18" r="16" fill="none" stroke="var(--accent)" strokeWidth="1.5" pathLength={1} strokeDasharray="1" strokeDashoffset="1" />
              </svg>
              <span className="mono">Keep scrolling for the next project</span>
            </div>
            <p className="display-1">
              {next.title} <em className="muted">{next.kind.toLowerCase()}</em>
            </p>
          </a>
        </section>
      </main>
      <Footer />
    </div>
  );
}
