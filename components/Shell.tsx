"use client";

import dynamic from "next/dynamic";
import { useEffect, useState, type ReactNode } from "react";
import { useStore } from "@/lib/store";
import Providers from "./Providers";
import Cursor from "./ui/Cursor";
import Nav from "./ui/Nav";
import Toast from "./ui/Toast";
import EasterEgg from "./ui/EasterEgg";
import Preloader from "./ui/Preloader";
import TransitionLayer from "./ui/TransitionLayer";

// three.js lives in its own chunk and is requested only after the first paint.
const SceneCanvas = dynamic(() => import("./canvas/SceneCanvas"), { ssr: false });

function Canvas() {
  const webgl = useStore((s) => s.webgl);
  const reduced = useStore((s) => s.reduced);
  const [go, setGo] = useState(false);
  useEffect(() => {
    if (!webgl) return;
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setGo(true)));
    return () => cancelAnimationFrame(id);
  }, [webgl]);
  if (!webgl || reduced) return <div aria-hidden className="static-sky" />;
  return go ? <SceneCanvas /> : null;
}

export default function Shell({ children }: { children: ReactNode }) {
  return (
    <Providers>
      <div id="app" className="relative">
        <Canvas />
        <Nav />
        <div className="relative z-[2]">{children}</div>
      </div>
      <div aria-hidden className="grain" />
      <Cursor />
      <Toast />
      <EasterEgg />
      <TransitionLayer />
      <Preloader />
    </Providers>
  );
}
