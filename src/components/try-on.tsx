"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { photo } from "@/config/photos";
import { isMenStyle, shades, studioLookId, styleNames, type StudioLook } from "@/content/studio";

const fit = { fill: true, quality: 80, sizes: "(min-aspect-ratio: 1/1) 50vw, 100vw", className: "object-cover object-[50%_22%]" } as const;

/** How long the tools work on a new cut before the light brings it in. */
const WORK = 1300;
const tool = { quality: 80, sizes: "240px" } as const;

/** Scissors with a comb, or with a clipper for the men's cuts. They work until the new photo is ready. */
const Tools = ({ state, man }: { state: "idle" | "work" | "done"; man: boolean }) => (
  <div className="tools" data-tools={state} aria-hidden="true">
    <div>
      <div className={`tool ${man ? "clipper" : "comb"}`}>
        <Image {...tool} alt="" src={`/images/cutouts/cutout-${man ? "clipper" : "comb"}.webp`} width={man ? 683 : 667} height={2000} />
      </div>
      {/* One photo twice, each showing one blade, so the scissors can close. */}
      <div className="tool scissors">
        <div>
          <Image {...tool} alt="" src="/images/cutouts/cutout-scissors.webp" width={1333} height={2000} />
          <Image {...tool} alt="" src="/images/cutouts/cutout-scissors.webp" width={1333} height={2000} />
        </div>
      </div>
    </div>
  </div>
);

/** The model with the chosen hair. Dragging the light across shows the hair before. */
export function TryOn({ look, children }: { look: StudioLook; children?: React.ReactNode }) {
  const id = studioLookId(look), man = isMenStyle(look.style);
  const [at, setAt] = useState(6), [shown, setShown] = useState([id, id] as const);
  const [loaded, setLoaded] = useState(id), started = useRef(0);
  const [last, current] = shown, name = `${styleNames[look.style]}, ${shades[look.shade].name.toLowerCase()}`;
  // The look on show until the light has brought in the new one.
  const before = current === id ? last : current, newCut = before.split("-")[0] !== look.style;
  const src = (file: string) => photo(`models/studio-${file}`);

  useEffect(() => {
    started.current = performance.now();
  }, [id]);
  useEffect(() => {
    if (loaded !== id || current === id) return;
    const work = newCut && !matchMedia("(prefers-reduced-motion: reduce)").matches ? started.current + WORK - performance.now() : 0;
    const timer = setTimeout(() => setShown([current, id]), work);
    return () => clearTimeout(timer);
  }, [loaded, id, current, newCut]);

  return (
    <div className="try-on" style={{ "--at": at / 100 } as CSSProperties} data-look={current} data-testid="try-on">
      <Image {...fit} src={src(man ? "man" : "woman")} alt="" />
      <div className="after">
        {before !== id && <Image {...fit} key={before} src={src(before)} alt="" />}
        {/* Stays hidden until it has loaded, then the light brings it in over the last look. */}
        <div key={id} className="absolute inset-0" data-arrive={current !== id ? "waiting" : last !== id ? "sweep" : undefined}>
          <Image {...fit} src={src(id)} alt={`The model with this hair: ${name}.`} onLoad={() => setLoaded(id)} />
        </div>
      </div>
      {current === id && last !== id && (
        // Once it has crossed, the old photo and the tools are put away.
        <div key={id} className="sweep arriving" onAnimationEnd={() => setShown([id, id])}>
          <i className="tube" />
        </div>
      )}
      <div className="sweep">
        <i className="tube" />
      </div>
      <Tools state={!newCut ? "idle" : current === id ? "done" : "work"} man={man} />
      {children}
      <input
        type="range"
        min={0}
        max={100}
        value={at}
        onChange={(e) => setAt(Number(e.target.value))}
        aria-label="Compare with the hair before"
        aria-valuetext={`${at}% before, ${100 - at}% ${name}`}
      />
    </div>
  );
}
