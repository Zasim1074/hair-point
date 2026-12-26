"use client";

import { useEffect, useRef, useState } from "react";
import { idle, startRuntime, type StageMode } from "./runtime";

/** The fixed layer behind the story and the studio. The poster is complete before any script runs. */
export function StageLayer() {
  const root = useRef<HTMLDivElement>(null), host = useRef<HTMLDivElement>(null), still = useRef<HTMLImageElement>(null);
  const [mode, setMode] = useState<StageMode>("poster");

  useEffect(() => {
    const runtime = startRuntime({ root: root.current!, canvasHost: host.current!, still: still.current!, onMode: setMode });
    let gone = false;
    const begin = async () => {
      await idle();
      if (!gone) void runtime.goLive();
    };
    if (document.readyState === "complete") void begin();
    else addEventListener("load", begin, { once: true });
    return () => {
      gone = true;
      removeEventListener("load", begin);
      runtime.stop();
    };
  }, []);

  return (
    <div ref={root} id="stage" data-mode={mode} aria-hidden="true">
      <picture>
        <source media="(min-aspect-ratio: 1/1)" srcSet="/images/stills/hero-wide.webp" />
        { }
        <img className="poster" src="/images/stills/hero-tall.webp" alt="" fetchPriority="high" decoding="async" />
      </picture>
      {/* eslint-disable-next-line @next/next/no-img-element -- positioned by the runtime, only loads without WebGL */}
      <img ref={still} className="still" alt="" />
      <div ref={host} className="canvas" />
      <div className="scrim" />
    </div>
  );
}
