"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { photo } from "@/config/photos";
import { isMenStyle, shades, studioLookId, styleNames, type ShadeId, type StudioLook, type StyleId, type ToneId } from "@/content/studio";

const fit = { fill: true, quality: 80, sizes: "(min-aspect-ratio: 1/1) 50vw, (min-width: 600px) and (min-aspect-ratio: 19/25) 76vh, 100vw", className: "object-cover object-[50%_22%]" } as const;

/** How long the tools work on a new cut before the light brings it in. */
const WORK = 1900;
const tool = { quality: 80, sizes: "240px" } as const;

/** Where the hair starts and ends in the photos, in percent of their height. Long hair runs on under the caption, so its cut stops above it. */
const hair: Record<StyleId, readonly [top: number, end: number]> = {
  long: [15, 74],
  waves: [14, 72],
  lob: [15, 56],
  bun: [14, 45],
  crop: [22, 36],
  side: [22, 37],
  slick: [21, 41],
  tousled: [21, 41],
  quiff: [21, 37],
  flow: [21, 43],
  classic: [21, 37],
  undercut: [22, 36],
};
/** Strands that fall: how far down the cut, and on which side. */
const strands = [[0.12, 1], [0.24, -1], [0.38, 1], [0.52, -1], [0.66, 1], [0.8, -1], [0.92, 1]] as const;

/**
 * Scissors with a comb, or with a clipper for the men's cuts. They start at the crown and follow the hair that
 * is on show down to its ends, one on each side of the face, and go on until the new photo is ready.
 */
function Tools({ state, man, style, colour }: { state: "idle" | "work" | "done"; man: boolean; style: StyleId; colour: string }) {
  const [top, end] = hair[style], other = man ? "clipper" : "comb";
  return (
    <div className="tools" data-tools={state} aria-hidden="true">
      <div style={{ "--top": `${top}%`, "--drop": (end - top) / 75, "--side": isMenStyle(style) ? 0.12 : 0.155, "--hair": colour } as CSSProperties}>
        {strands.map(([at, side]) => (
          <i key={at} style={{ "--f": at, "--s": side } as CSSProperties} />
        ))}
        <div className={`tool ${other}`}>
          <div>
            <Image {...tool} alt="" src={`/images/cutouts/cutout-${other}.webp`} width={man ? 683 : 667} height={2000} />
          </div>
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
}

/** The model with the chosen hair. Dragging across the photo shows the hair before, behind a line of light that leaves with the finger. */
export function TryOn({ look, tone, children }: { look: StudioLook; tone: ToneId | null; children?: React.ReactNode }) {
  // The photos were taken with wheatish skin. The other two tones have their own files.
  const skin = tone && tone !== "wheatish" ? `-${tone}` : "", id = studioLookId(look) + skin, man = isMenStyle(look.style);
  const [at, setAt] = useState(0), [shown, setShown] = useState([id, id] as const);
  const [loaded, setLoaded] = useState(id), started = useRef(0);
  const [last, current] = shown, name = `${styleNames[look.style]}, ${shades[look.shade].name.toLowerCase()}`;
  // Going from the woman to the man, or back, is another person and not a haircut: no tools.
  // The look on show until the light has brought in the new one.
  const before = current === id ? last : current, [beforeStyle, beforeShade] = before.split("-") as [StyleId, ShadeId], newCut = beforeStyle !== look.style && isMenStyle(beforeStyle) === man;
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
    <div className="try-on" style={{ "--at": at / 100 } as CSSProperties} data-look={current.split("-", 2).join("-")} data-photo={current} data-testid="try-on">
      <Image {...fit} src={src((man ? "man" : "woman") + skin)} alt="" />
      <div className="after" style={at ? undefined : { clipPath: "none" }}>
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
      {at > 0 && (
        <div className="sweep">
          <i className="tube" />
        </div>
      )}
      <Tools state={!newCut ? "idle" : current === id ? "done" : "work"} man={man} style={beforeStyle} colour={shades[beforeShade].swatch} />
      {children}
      <input
        type="range"
        min={0}
        max={100}
        value={at}
        onChange={(e) => setAt(Number(e.target.value))}
        onPointerUp={() => setAt(0)}
        onPointerCancel={() => setAt(0)}
        onBlur={() => setAt(0)}
        aria-label="Compare with the hair before"
        aria-valuetext={`${at}% before, ${100 - at}% ${name}`}
      />
    </div>
  );
}
