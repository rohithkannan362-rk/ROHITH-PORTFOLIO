"use client";

import type { Howl as HowlType } from "howler";

let tick: HowlType | null = null;
let ambient: HowlType | null = null;
let enabled = false;

async function ensure() {
  if (tick) return;
  const { Howl } = await import("howler");
  tick = new Howl({ src: ["/sounds/tick.wav"], volume: 0.25, preload: true });
  ambient = new Howl({ src: ["/sounds/ambient.wav"], volume: 0, loop: true, preload: true });
}

export async function setSound(on: boolean) {
  enabled = on;
  try {
    localStorage.setItem("pearl-sound", on ? "1" : "0");
  } catch {}
  if (!on) {
    ambient?.fade(ambient.volume(), 0, 600);
    window.setTimeout(() => !enabled && ambient?.pause(), 650);
    return;
  }
  await ensure();
  if (!ambient?.playing()) ambient?.play();
  ambient?.fade(0, 0.32, 1400);
}

export function playTick() {
  if (enabled) tick?.play();
}

export function storedSound() {
  try {
    return localStorage.getItem("pearl-sound") === "1";
  } catch {
    return false;
  }
}
