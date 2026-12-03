"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { experience } from "@/content/experience";
import Reveal from "@/components/ui/Reveal";

/** Professional experience: the current role up top, then its case study laid out as challenge, build and impact. */
export default function Experience() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      gsap.utils.toArray<HTMLElement>("[data-exp-card]").forEach((el) => {
        gsap.from(el, { y: 48, opacity: 0, duration: 1.2, ease: "silk", scrollTrigger: { trigger: el, start: "top 88%", once: true } });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="experience" aria-labelledby="experience-title" className="relative py-24 wrap sm:py-28">
      <div className="mx-auto max-w-[1180px]">
        <header className="mb-12 max-w-[760px] sm:mb-16">
          <p className="mono muted mb-4">Experience</p>
          <Reveal as="h2" id="experience-title" className="display-1">
            Work that <em>ships</em>
          </Reveal>
          <p className="muted mt-5 max-w-[52ch]">
            AI-native outbound at ThoughtSeed, and cinematic client websites as a freelance developer.
          </p>
        </header>

        <div className="grid gap-16 sm:gap-20">
        {experience.map((r) => (
          <article key={r.id} aria-labelledby={`${r.id}-role`} className="grid gap-5">
            {/* Role summary */}
            <div data-exp-card className="glass holo-edge p-6 sm:p-9 lg:p-10">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="mono glass-sm px-3 py-1">{r.period}</span>
                <span className="mono muted">{r.location}</span>
              </div>
              <h3 id={`${r.id}-role`} className="display-2 mt-6">
                {r.role}
              </h3>
              <p className="mono mt-3" style={{ color: "var(--accent)" }}>
                {r.company}
              </p>
              <p className="lead mt-6 max-w-[62ch]">{r.summary}</p>
              <ul className="mt-6 flex flex-wrap gap-2" aria-label="Focus areas">
                {r.tags.map((t) => (
                  <li key={t} className="chip">
                    {t}
                  </li>
                ))}
              </ul>
              {r.link && (
                <a href={r.link.href} className="btn glass-sm mt-7 px-[18px] py-[10px] text-[14px]">
                  {r.link.label}
                  <span aria-hidden>↓</span>
                </a>
              )}
            </div>

            {/* Impact */}
            {r.impact && (
            <dl data-exp-card className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
              {r.impact.map((m) => (
                <div key={m.label} className="glass flex flex-col justify-between gap-3 p-5 sm:p-6" style={{ borderRadius: 22 }}>
                  <dd className="display-2 holo-text tabular-nums">{m.value}</dd>
                  <dt className="muted text-[13px] leading-snug sm:text-[14px]">{m.label}</dt>
                </div>
              ))}
            </dl>
            )}

            {/* Case study */}
            {r.built.length > 0 && (
            <div data-exp-card className="glass p-6 sm:p-9 lg:p-10">
              <p className="mono muted">{r.caseTitle ? "Case study" : "Client work"}</p>
              {r.caseTitle && <h4 className="h3 mt-3 max-w-[30ch]">{r.caseTitle}</h4>}

              <div className={`grid gap-8 lg:grid-cols-12 lg:gap-10 ${r.caseTitle ? "mt-8" : "mt-5"}`}>
                {r.challenge && (
                  <div className="lg:col-span-4">
                    <p className="mono mb-3" style={{ color: "var(--accent)" }}>
                      The challenge
                    </p>
                    <p>{r.challenge}</p>
                  </div>
                )}

                <div className={r.challenge ? "lg:col-span-8" : "lg:col-span-12"}>
                  {r.caseTitle && (
                    <p className="mono mb-3" style={{ color: "var(--accent)" }}>
                      What I built
                    </p>
                  )}
                  <ol className="grid gap-0">
                    {r.built.map((b, i) => (
                      <li key={b.title} className="grid grid-cols-[2.25rem_1fr] gap-x-3 border-t py-4 first:border-t-0 first:pt-0 sm:grid-cols-[3rem_1fr]" style={{ borderColor: "var(--rule)" }}>
                        <span className="mono muted pt-1">{String(i + 1).padStart(2, "0")}</span>
                        <div>
                          <h5 className="font-medium">{b.title}</h5>
                          <p className="muted mt-1">{b.text}</p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>

              <div className="mt-8 border-t pt-6" style={{ borderColor: "var(--rule)" }}>
                <p className="mono muted mb-3">Stack</p>
                <ul className="flex flex-wrap gap-2">
                  {r.stack.map((s) => (
                    <li key={s} className="chip">
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            )}
          </article>
        ))}
        </div>
      </div>
    </section>
  );
}
