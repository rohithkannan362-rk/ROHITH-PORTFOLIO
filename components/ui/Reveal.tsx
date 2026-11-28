"use client";

import { createElement, Fragment, useRef, type ElementType, type ReactNode } from "react";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";
import { useStore } from "@/lib/store";

/** Turns "*word*" into <em>word</em> so content files stay plain strings. */
export function rich(text: string): ReactNode {
  return text.split(/(\*[^*]+\*)/g).map((part, i) =>
    part.startsWith("*") && part.endsWith("*") ? <em key={i}>{part.slice(1, -1)}</em> : <Fragment key={i}>{part}</Fragment>,
  );
}

type Props = {
  as?: ElementType;
  children: ReactNode;
  className?: string;
  /** "lines" for paragraphs and headings, "chars" only for the hero name */
  type?: "lines" | "chars";
  /** "scroll" reveals on enter, "load" waits for the preloader */
  on?: "scroll" | "load";
  delay?: number;
  stagger?: number;
  blur?: boolean;
  id?: string;
};

export default function Reveal({ as = "div", children, className, type = "lines", on = "scroll", delay = 0, stagger, blur = false, id }: Props) {
  const ref = useRef<HTMLElement>(null);
  const revealed = useStore((s) => s.revealed);
  const reduced = useStore((s) => s.reduced);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      if (on === "load" && !revealed) {
        gsap.set(el, { autoAlpha: 0 });
        return;
      }
      gsap.set(el, { autoAlpha: 1 });
      if (reduced) {
        gsap.from(el, { opacity: 0, duration: 0.4, delay: on === "load" ? delay : 0, scrollTrigger: on === "scroll" ? { trigger: el, start: "top 92%", once: true } : undefined });
        return;
      }
      const split = SplitText.create(el, {
        type: type === "chars" ? "lines,chars" : "lines",
        mask: "lines",
        linesClass: "split-line",
        autoSplit: true,
        onSplit(self) {
          const targets = type === "chars" ? self.chars : self.lines;
          return gsap.from(targets, {
            yPercent: 115,
            rotate: type === "chars" ? 4 : 1.2,
            filter: blur ? "blur(10px)" : "none",
            duration: type === "chars" ? 1.4 : 1.2,
            stagger: stagger ?? (type === "chars" ? 0.035 : 0.08),
            delay,
            ease: "silk",
            scrollTrigger: on === "scroll" ? { trigger: el, start: "top 88%", once: true } : undefined,
          });
        },
      });
      return () => split.revert();
    },
    { dependencies: [revealed, reduced], scope: ref, revertOnUpdate: true },
  );

  return createElement(as, { ref, className, id, style: on === "load" ? { visibility: "hidden" } : undefined }, children);
}
