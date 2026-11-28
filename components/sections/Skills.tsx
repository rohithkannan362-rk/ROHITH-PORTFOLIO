"use client";

import { useStore } from "@/lib/store";
import { skills } from "@/content/skills";
import Reveal from "@/components/ui/Reveal";

const GROUPS = [
  { id: "build", label: "Build", note: "React, TypeScript, Firebase, Supabase, Postgres", tint: "var(--lilac)" },
  { id: "ai", label: "AI", note: "Gemini, Groq, prompt design", tint: "var(--sky)" },
  { id: "bio", label: "Bio", note: "Clinical diagnostics, nutrition, bioconversion", tint: "var(--mint)" },
  { id: "product", label: "Product", note: "Strategy and go-to-market", tint: "var(--blush)" },
] as const;

/** Skills island: the molecule lives in the canvas; this section frames it and adds a legend. */
export default function Skills() {
  const webgl = useStore((s) => s.webgl);
  const active = useStore((s) => s.activeCluster);
  const set = useStore((s) => s.set);

  return (
    <section id="skills" data-island="skills" aria-labelledby="skills-title" className="relative flex min-h-[130svh] flex-col justify-between py-24 wrap">
      <div className="grid-12 items-end gap-y-6">
        <div className="col-span-12 md:col-span-7">
          <p className="mono muted mb-4">Toolkit</p>
          <Reveal as="h2" id="skills-title" className="display-1">
            A molecule of <em>skills</em>
          </Reveal>
        </div>
        <p className="muted col-span-12 max-w-[36ch] md:col-span-4 md:col-start-9 md:justify-self-end">
          Engineering, AI, life science and business, bonded together. {webgl ? "Drag to spin it, hover an atom, or focus a group." : ""}
        </p>
      </div>

      {webgl ? (
        <div data-molecule-area data-cursor="Spin" className="relative my-6 flex-1 touch-pan-y select-none" aria-hidden />
      ) : (
        <ul className="my-10 flex flex-wrap gap-3">
          {skills.map((s) => (
            <li key={s.label} className="glass-sm px-5 py-3 text-[15px]">
              {s.label}
            </li>
          ))}
        </ul>
      )}
      <ul className="sr-only">
        {skills.map((s) => (
          <li key={s.label}>{s.label}</li>
        ))}
      </ul>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {GROUPS.map((g) => {
          const on = active === g.id;
          return (
            <button
              key={g.id}
              type="button"
              aria-pressed={on}
              onMouseEnter={() => set({ activeCluster: g.id })}
              onMouseLeave={() => set({ activeCluster: null })}
              onFocus={() => set({ activeCluster: g.id })}
              onBlur={() => set({ activeCluster: null })}
              onClick={() => set({ activeCluster: on ? null : g.id })}
              className={`glass p-4 text-left transition-transform duration-500 sm:p-5 ${on ? "-translate-y-1" : ""}`}
              style={{ borderRadius: 22 }}
            >
              <span className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full" style={{ background: g.tint, boxShadow: `0 0 16px ${g.tint}` }} />
                <span className="h3">{g.label}</span>
              </span>
              <span className="muted mt-2 block text-[13px] leading-snug">{g.note}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
