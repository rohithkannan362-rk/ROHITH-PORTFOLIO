"use client";

import { useEffect } from "react";
import { useStore } from "@/lib/store";
import { setSound, playTick } from "@/lib/sound";

export default function SoundToggle() {
  const sound = useStore((s) => s.sound);
  const set = useStore((s) => s.set);

  // A stored "on" preference only resumes after a user gesture (autoplay policy).
  useEffect(() => {
    if (!sound) return;
    const resume = () => setSound(true);
    window.addEventListener("pointerdown", resume, { once: true });
    return () => window.removeEventListener("pointerdown", resume);
  }, [sound]);

  return (
    <button
      type="button"
      data-magnetic="0.4"
      aria-pressed={sound}
      aria-label={sound ? "Sound on, turn off" : "Sound off, turn on"}
      className="flex h-10 items-center gap-2"
      onClick={() => {
        const on = !sound;
        set({ sound: on });
        setSound(on).then(() => on && playTick());
      }}
    >
      <span aria-hidden className="flex h-3 items-end gap-[2px]">
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className="w-[2px] rounded-full bg-current"
            style={{
              height: sound ? undefined : 2,
              animation: sound ? `eq 1.${2 + i}s ${i * 0.15}s var(--ease-pearl) infinite alternate` : "none",
            }}
          />
        ))}
      </span>
      <span className="mono">{sound ? "Sound on" : "Sound off"}</span>
      <style>{`@keyframes eq { from { height: 2px } to { height: 12px } }`}</style>
    </button>
  );
}
