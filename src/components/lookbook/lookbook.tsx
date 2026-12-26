"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useRef, useState } from "react";
import { LOOK_FILTERS, looks, looksIllustrative, type LookFilter } from "@/content/looks";

const loadViewer = () => import("./viewer");
const Viewer = dynamic(() => loadViewer().then((m) => m.Viewer), { ssr: false });

/** Desktop columns repeat over six photos, so any filter still lands on an uneven, balanced grid. */
const placement = [
  "min-[900px]:col-span-5",
  "min-[900px]:col-span-4 min-[900px]:mt-24",
  "min-[900px]:col-span-3 min-[900px]:mt-10",
  "min-[900px]:col-span-3 min-[900px]:mt-14",
  "min-[900px]:col-span-5",
  "min-[900px]:col-span-4 min-[900px]:mt-28",
];

export function Lookbook() {
  const [filter, setFilter] = useState<LookFilter>("All"), [viewing, setViewing] = useState<string | null>(null), [used, setUsed] = useState(false);
  const rail = useRef<HTMLUListElement>(null);
  const shown = filter === "All" ? looks : looks.filter((l) => l.tags.includes(filter));
  const frameOf = (id: string) => rail.current?.querySelector<HTMLElement>(`[data-look="${id}"]`) ?? null;

  return (
    <section id="looks" className="relative z-[2] overflow-hidden bg-ink px-gutter py-section">
      <div className="mx-auto max-w-[1360px]">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
          <h2 className="headline max-w-[13ch]">Point at one. We’ll take it from there.</h2>
          <div role="group" aria-label="Filter looks" className="flex flex-wrap gap-2">
            {LOOK_FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                className="chip max-[389px]:!px-3.5"
                aria-pressed={filter === f}
                onClick={() => {
                  setFilter(f);
                  rail.current?.scrollTo({ left: 0, behavior: "instant" });
                }}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
        <p role="status" className="sr-only">
          {shown.length} looks
        </p>

        <ul
          ref={rail}
          className="no-scrollbar -mx-gutter mt-9 flex snap-x snap-mandatory scroll-px-gutter gap-3.5 overflow-x-auto px-gutter min-[900px]:mx-0 min-[900px]:mt-16 min-[900px]:grid min-[900px]:grid-cols-12 min-[900px]:gap-x-6 min-[900px]:gap-y-14 min-[900px]:overflow-visible min-[900px]:px-0"
        >
          {shown.map((l, i) => (
            <li key={l.id} className={`w-[76vw] max-w-[370px] flex-none snap-start min-[900px]:w-auto min-[900px]:max-w-none ${i % 2 ? "max-[899px]:pt-11" : ""} ${placement[i % placement.length]}`}>
              <button
                type="button"
                aria-haspopup="dialog"
                className="group block w-full text-left"
                onPointerEnter={() => void loadViewer()}
                onTouchStart={() => void loadViewer()}
                onFocus={() => void loadViewer()}
                onClick={() => {
                  setUsed(true);
                  setViewing(l.id);
                }}
              >
                <span data-look={l.id} className="relative block aspect-[3/4] overflow-hidden bg-lac-deep">
                  <Image
                    src={l.image}
                    alt={l.alt}
                    fill
                    quality={70}
                    sizes="(min-width: 1360px) 560px, (min-width: 900px) 40vw, 76vw"
                    className="object-cover transition-[scale] duration-700 ease-soft group-hover:scale-[1.025]"
                  />
                </span>
                <span className="block pt-3.5 font-display text-[24px] leading-[1.1]">{l.name}</span>
              </button>
            </li>
          ))}
        </ul>
        {looksIllustrative && (
          <p className="mt-8 text-[14px] opacity-80">Illustrations made for this concept, not the salon’s own work. Real photos replace them at launch.</p>
        )}
      </div>
      {used && <Viewer looks={shown} id={viewing} onChange={setViewing} frameOf={frameOf} />}
    </section>
  );
}
