"use client";

import { useEffect } from "react";
import { scene } from "@/lib/sceneState";
import { useStore } from "@/lib/store";
import { playTick } from "@/lib/sound";

const KONAMI = ["arrowup", "arrowup", "arrowdown", "arrowdown", "arrowleft", "arrowright", "arrowleft", "arrowright", "b", "a"];

/** Typing "bloom" or the Konami code makes petals rain through the world. */
export default function EasterEgg() {
  useEffect(() => {
    let typed = "";
    let seq: string[] = [];
    const fire = () => {
      scene.burstAt = scene.time;
      playTick();
      useStore.getState().showToast("You made it bloom.");
    };
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.matches("input, textarea, [contenteditable]")) return;
      const k = e.key.toLowerCase();
      typed = (typed + k).slice(-5);
      seq = [...seq, k].slice(-KONAMI.length);
      if (typed === "bloom" || seq.join() === KONAMI.join()) {
        typed = "";
        seq = [];
        fire();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  return null;
}
