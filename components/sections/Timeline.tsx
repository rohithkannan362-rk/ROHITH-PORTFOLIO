"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { scene } from "@/lib/sceneState";
import { useStore } from "@/lib/store";
import { timeline } from "@/content/timeline";
import Reveal from "@/components/ui/Reveal";

/** Journey island: milestones climb past the glowing helix in the canvas. */
export default function Timeline() {
  const root = useRef<HTMLElement>(null);
  const active = useStore((s) => s.activeMilestone);

  useGSAP(
    () => {
      ScrollTrigger.create({
        trigger: "[data-journey-track]",
        start: "top 60%",
        end: "bottom 60%",
        onUpdate: (self) => (scene.journeyProgress = self.progress),
      });
      gsap.utils.toArray<HTMLElement>("[data-milestone]").forEach((el, i) => {
        gsap.fromTo(
          el,
          { opacity: 0, x: i % 2 ? 60 : -60, rotateY: i % 2 ? -12 : 12, filter: "blur(8px)" },
          { opacity: 1, x: 0, rotateY: 0, filter: "blur(0px)", duration: 1.3, ease: "silk", scrollTrigger: { trigger: el, start: "top 82%", once: true } },
        );
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="journey" data-island="journey" aria-labelledby="journey-title" className="relative py-28 wrap">
      <div className="mx-auto mb-16 max-w-[760px] text-center">
        <p className="mono muted mb-4">Journey</p>
        <Reveal as="h2" id="journey-title" className="display-1">
          The <em>helix</em> so far
        </Reveal>
        <p className="muted mx-auto mt-5 max-w-[48ch]">Every step from the lab bench to founding two companies and running AI-driven outbound, one rung at a time.</p>
      </div>

      <ol data-journey-track className="relative mx-auto grid max-w-[1180px] gap-[28vh] pb-[10vh] [perspective:1200px]">
        {timeline.map((m, i) => (
          <li key={m.title} data-milestone className={`relative w-full md:w-[44%] ${i % 2 ? "md:ml-auto" : ""}`}>
            <article className={`glass p-6 transition-shadow duration-700 sm:p-8 ${active === i ? "holo-edge" : ""}`}>
              <div className="flex items-center justify-between gap-4">
                <span className="mono glass-sm px-3 py-1">{m.when}</span>
                <span className="mono muted">
                  {String(i + 1).padStart(2, "0")} / {String(timeline.length).padStart(2, "0")}
                </span>
              </div>
              <h3 className="h3 mt-5">{m.title}</h3>
              <p className="mono muted mt-2">{m.place}</p>
              <p className="mt-4">{m.text}</p>
            </article>
          </li>
        ))}
      </ol>
    </section>
  );
}
