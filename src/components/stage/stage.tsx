"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { idle, startRuntime, type StageMode } from "./runtime";

/** The light tubes on the salon's wall: left edge and length on upright screens, then on wide ones. */
const tubes = [
  ["9%", "17%", "calc(50% + 5vh)", "8%"],
  ["19%", "30%", "calc(50% + 12vh)", "15%"],
  ["91%", "44%", "calc(50% + 64vh)", "58%"],
  ["99%", "26%", "calc(50% + 72vh)", "34%"],
] as const;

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
    <div ref={root} id="stage" className="ribs" data-mode={mode} aria-hidden="true">
      {tubes.map(([left, drop, wide, wideDrop]) => (
        <i key={left} className="tube" style={{ "--left": left, "--drop": drop, "--wide": wide, "--wide-drop": wideDrop } as CSSProperties} />
      ))}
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
