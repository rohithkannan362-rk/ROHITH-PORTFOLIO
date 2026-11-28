"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { Flip } from "gsap/Flip";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { CustomEase } from "gsap/CustomEase";
import { useGSAP } from "@gsap/react";

let registered = false;

export function registerGsap() {
  if (registered || typeof window === "undefined") return;
  gsap.registerPlugin(ScrollTrigger, SplitText, Flip, DrawSVGPlugin, CustomEase, useGSAP);
  // The two eases of the motion language. Defined once, used everywhere by name.
  CustomEase.create("silk", "0.22, 1, 0.36, 1");
  CustomEase.create("pearl", "0.65, 0, 0.35, 1");
  gsap.defaults({ ease: "silk", duration: 1.1 });
  ScrollTrigger.config({ ignoreMobileResize: true });
  registered = true;
}

registerGsap();

export const DUR = { micro: 0.2, ui: 0.5, reveal: 1.2, page: 1.1 } as const;

export { gsap, ScrollTrigger, SplitText, Flip, DrawSVGPlugin, CustomEase, useGSAP };
