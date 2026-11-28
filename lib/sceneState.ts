// Mutable, non-reactive state shared between the DOM (GSAP, Lenis, listeners)
// and the WebGL frame loop. Written every frame, so it must never trigger React renders.

export type Island = "hero" | "about" | "work" | "skills" | "journey" | "contact";

/** Order of the islands the camera flies through; each matches a [data-island] section. */
export const ISLANDS: Island[] = ["hero", "about", "work", "skills", "journey", "contact"];

export const scene = {
  /** continuous island coordinate: index of the section under the viewport centre + progress through it */
  c: 0.5,
  /** 0 → 1 the loader bloom (seed grows, iris opens) */
  intro: 0,
  /** pointer in normalised device coords (-1..1) */
  pointer: { x: 0, y: 0 },
  /** pointer velocity in NDC per frame, used by the ink trail */
  pointerVel: { x: 0, y: 0 },
  pointerActive: false,
  /** scroll velocity in px / frame from Lenis */
  velocity: 0,
  /** 0 day → 1 moonlight, tweened */
  theme: 0,
  /** clock time of the last click ripple */
  rippleAt: -100,
  /** clock time when the easter egg fired */
  burstAt: -100,
  /** pinned progress through the work ring and the helix, 0..1 */
  workProgress: 0,
  journeyProgress: 0,
  mode: "home" as "home" | "case",
  /** world-space viewport size at the camera's focus distance, written by the canvas */
  viewport: { width: 1, height: 1 },
  /** render clock time in seconds, written by the canvas */
  time: 0,
};
