"use client";

import Image from "next/image";
import { useState, type CSSProperties } from "react";
import { photo } from "@/config/photos";
import { isMenStyle, shades, studioLookId, styleNames, type StudioLook } from "@/content/studio";

const fit = { fill: true, quality: 80, sizes: "(min-aspect-ratio: 1/1) 50vw, 100vw", className: "object-cover object-[50%_22%]" } as const;

/** The model with the chosen hair. Dragging the light across shows the hair before. */
export function TryOn({ look, children }: { look: StudioLook; children?: React.ReactNode }) {
  const id = studioLookId(look), man = isMenStyle(look.style);
  const [at, setAt] = useState(6), [shown, setShown] = useState([id, id] as const);
  const [last, current] = shown, name = `${styleNames[look.style]}, ${shades[look.shade].name.toLowerCase()}`;
  const src = (file: string) => photo(`models/studio-${file}`);

  return (
    <div className="try-on" style={{ "--at": at / 100 } as CSSProperties} data-look={current} data-testid="try-on">
      <Image {...fit} src={src(man ? "man" : "woman")} alt="" />
      <div className="after">
        {last !== id && <Image {...fit} key={last} src={src(last)} alt="" />}
        {/* Stays hidden until it has loaded, then the light brings it in over the last look. */}
        <div key={id} className="absolute inset-0" data-arrive={current !== id ? "waiting" : last !== id ? "sweep" : undefined}>
          <Image {...fit} src={src(id)} alt={`The model with this hair: ${name}.`} onLoad={() => setShown(([, now]) => [now, id])} />
        </div>
      </div>
      {current === id && last !== id && (
        <div key={id} className="sweep arriving">
          <i className="tube" />
        </div>
      )}
      <div className="sweep">
        <i className="tube" />
      </div>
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
