"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { go } from "@/lib/transition";
import { playTick } from "@/lib/sound";
import { freelanceProjects } from "@/content/projects";
import Reveal from "@/components/ui/Reveal";

/** Client work, kept apart from the personal products in the 3D garden. */
export default function Freelance() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      gsap.utils.toArray<HTMLElement>("[data-client-card]").forEach((el, i) => {
        gsap.from(el, { y: 56, opacity: 0, duration: 1.2, delay: (i % 3) * 0.08, ease: "silk", scrollTrigger: { trigger: el, start: "top 90%", once: true } });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="freelance" aria-labelledby="freelance-title" className="relative py-24 wrap sm:py-28">
      <div className="mx-auto max-w-[1180px]">
        <header className="mb-12 flex flex-col gap-5 sm:mb-16 md:flex-row md:items-end md:justify-between">
          <div className="max-w-[720px]">
            <p className="mono muted mb-4">Freelance work · {String(freelanceProjects.length).padStart(2, "0")} client builds</p>
            <Reveal as="h2" id="freelance-title" className="display-1">
              Built for <em>clients</em>
            </Reveal>
          </div>
          <p className="muted max-w-[40ch] md:text-right">
            Cinematic, scroll-driven websites designed, built and shipped for clients as an independent developer.
          </p>
        </header>

        <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {freelanceProjects.map((p) => (
            <li key={p.slug} data-client-card className="h-full">
              <article className="glass group flex h-full flex-col p-2.5" style={{ borderRadius: 28 }}>
                <button
                  type="button"
                  onClick={() => {
                    playTick();
                    go(`/work/${p.slug}`);
                  }}
                  aria-label={`Open the ${p.title} case study`}
                  className="relative block aspect-[16/10] w-full overflow-hidden rounded-[20px]"
                >
                  <Image
                    src={p.cover}
                    alt={`${p.title} website`}
                    fill
                    sizes="(max-width: 768px) 92vw, (max-width: 1024px) 46vw, 380px"
                    className="object-cover transition-transform duration-700 ease-[var(--ease-silk)] group-hover:scale-[1.04]"
                  />
                </button>

                <div className="flex flex-1 flex-col px-3.5 pt-5 pb-4 sm:px-4">
                  <p className="mono muted flex items-center justify-between gap-3">
                    <span className="truncate">{p.client}</span>
                    <span className="shrink-0">{p.year}</span>
                  </p>
                  <h3 className="h3 mt-3">{p.title}</h3>
                  <p className="mono mt-2" style={{ color: "var(--accent)" }}>
                    {p.kind}
                  </p>
                  <p className="muted mt-4 flex-1">{p.summary}</p>
                  <div className="mt-6 flex flex-wrap gap-2">
                    <button
                      type="button"
                      className="btn btn-primary px-[18px] py-[10px] text-[14px]"
                      onClick={() => {
                        playTick();
                        go(`/work/${p.slug}`);
                      }}
                    >
                      Case study
                    </button>
                    {p.live && (
                      <a href={p.live} target="_blank" rel="noreferrer" className="btn glass-sm px-[18px] py-[10px] text-[14px]">
                        Live site
                        <span aria-hidden>↗</span>
                      </a>
                    )}
                  </div>
                </div>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
