"use client";

import { create } from "zustand";

export type Theme = "day" | "moon";
export type Tier = "high" | "mid" | "low";
export type CursorVariant = "default" | "label" | "hidden" | "text";

type State = {
  progress: number;
  loaded: boolean;
  revealed: boolean;
  theme: Theme;
  sound: boolean;
  menuOpen: boolean;
  tier: Tier;
  degraded: boolean; // set by the performance monitor: drop post-processing and DPR
  webgl: boolean; // the shared canvas should run
  canvasReady: boolean; // first frames rendered
  reduced: boolean;
  /** the particle name has formed in WebGL, so the DOM heading can step back */
  nameLive: boolean;
  /** project currently facing the camera in the work ring */
  activeProject: number;
  /** skill cluster the visitor is focusing, or null */
  activeCluster: string | null;
  /** milestone currently lit on the helix */
  activeMilestone: number;
  cursor: { variant: CursorVariant; label: string };
  toast: { id: number; text: string } | null;
  set: (s: Partial<State>) => void;
  setCursor: (variant: CursorVariant, label?: string) => void;
  showToast: (text: string) => void;
};

export const useStore = create<State>((set) => ({
  progress: 0,
  loaded: false,
  revealed: false,
  theme: "moon",
  sound: false,
  menuOpen: false,
  tier: "high",
  degraded: false,
  webgl: false,
  canvasReady: false,
  reduced: false,
  nameLive: false,
  activeProject: 0,
  activeCluster: null,
  activeMilestone: 0,
  cursor: { variant: "default", label: "" },
  toast: null,
  set: (s) => set(s),
  setCursor: (variant, label = "") => set({ cursor: { variant, label } }),
  showToast: (text) => set({ toast: { id: Date.now(), text } }),
}));
