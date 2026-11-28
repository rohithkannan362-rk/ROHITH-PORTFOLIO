"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { useStore } from "@/lib/store";
import { site } from "@/content/site";
import Reveal, { rich } from "@/components/ui/Reveal";

/** The portrait, shown as it is, in a soft glass frame that tilts gently toward the pointer. */
function Portrait() {
  const card = useRef<HTMLDivElement>(null);
  const reduced = useStore((s) => s.reduced);

  const move = (e: React.PointerEvent) => {
    const el = card.current;
    if (!el || reduced) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    gsap.to(el, { rotateY: x * 8, rotateX: -y * 6, duration: 0.8, ease: "silk" });
  };
  const leave = () => card.current && gsap.to(card.current, { rotateY: 0, rotateX: 0, duration: 1, ease: "silk" });

  return (
    <div className="[perspective:1200px]" onPointerMove={move} onPointerLeave={leave}>
      <div ref={card} className="glass p-2.5" style={{ borderRadius: 30 }}>
        <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[22px]">
          <Image src="/media/portrait.png" alt={`Portrait of ${site.fullName}`} fill sizes="(max-width: 768px) 80vw, 30vw" className="object-cover" />
        </div>
      </div>
    </div>
  );
}

export default function About() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      gsap.utils.toArray<HTMLElement>("[data-count]").forEach((el) => {
        const to = Number(el.dataset.count);
        const o = { v: 0 };
        gsap.to(o, {
          v: to,
          duration: 2,
          ease: "pearl",
          scrollTrigger: { trigger: el, start: "top 92%", once: true },
          onUpdate: () => (el.textContent = String(Math.round(o.v)).padStart(2, "0")),
        });
      });
      gsap.from("[data-about-card]", { y: 60, opacity: 0, stagger: 0.12, duration: 1.3, ease: "silk", scrollTrigger: { trigger: root.current, start: "top 70%", once: true } });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="about" data-island="about" aria-labelledby="about-title" className="relative flex min-h-[100svh] items-center py-28 wrap">
      <div className="grid-12 w-full items-center gap-y-12">
        <div data-about-card className="col-span-12 mx-auto w-full max-w-[420px] md:col-span-5 lg:col-span-4">
          <Portrait />
        </div>

        <div className="col-span-12 md:col-span-7 lg:col-span-7 lg:col-start-6">
          <p className="mono muted mb-5">About</p>
          <Reveal as="h2" id="about-title" className="display-1 mb-8">
            {rich(site.about.heading)}
          </Reveal>
          <div data-about-card className="glass p-7 sm:p-9">
            <p className="lead">{site.about.intro}</p>
            <div className="mt-5 grid gap-4 md:grid-cols-2 md:gap-6">
              {site.about.body.map((p, i) => (
                <p key={i} className="muted">
                  {p}
                </p>
              ))}
            </div>
            <ul className="mt-6 flex flex-wrap gap-2">
              {site.about.focus.map((f) => (
                <li key={f} className="chip">
                  {f}
                </li>
              ))}
            </ul>
          </div>
          <dl data-about-card className="mt-5 grid grid-cols-3 gap-3 sm:gap-5">
            {site.stats.map((s) => (
              <div key={s.label} className="glass px-4 py-5 text-center sm:px-6" style={{ borderRadius: 22 }}>
                <dt className="sr-only">{s.label}</dt>
                <dd className="display-2 holo-text tabular-nums" data-count={s.value}>
                  {String(s.value).padStart(2, "0")}
                </dd>
                <dd aria-hidden className="mono muted mt-2">
                  {s.label}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
