"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { childrenCard, LOOK_FILTERS, looks, looksIllustrative, type LookFilter } from "@/content/looks";
import { useAudience, type Audience } from "@/lib/audience";
import { BookLink } from "../booking/book-link";
import { pinRail } from "./pinned-rail";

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
  const { audience } = useAudience();
  return <Looks key={audience ?? "all"} audience={audience} />;
}

function Looks({ audience }: { audience: Audience }) {
  const pool = audience ? looks.filter((l) => l.tags.includes(audience)) : looks;
  // Only filters that still find something. "Women" is pointless once the page shows women's looks.
  const filters = LOOK_FILTERS.filter((f) => f === "All" || f === "Children" || (f !== audience && pool.some((l) => l.tags.includes(f))));
  const [filter, setFilter] = useState<LookFilter>("All"), [viewing, setViewing] = useState<string | null>(null), [used, setUsed] = useState(false);
  const pin = useRef<HTMLDivElement>(null), rail = useRef<HTMLUListElement>(null), pinned = useRef<ReturnType<typeof pinRail> | null>(null);
  const shown = filter === "All" ? pool : pool.filter((l) => l.tags.includes(filter));
  const frameOf = (id: string) => rail.current?.querySelector<HTMLElement>(`[data-look="${id}"]`) ?? null;

  useEffect(() => {
    pinned.current = pinRail(pin.current!, rail.current!);
    return () => pinned.current?.stop();
  }, []);

  return (
    <section id="looks" className="relative z-[2] overflow-clip bg-ink px-gutter py-section">
      <div className="mx-auto max-w-[1360px] min-[900px]:flex min-[900px]:flex-wrap min-[900px]:items-end min-[900px]:justify-between min-[900px]:gap-x-10">
        <h2 className="headline max-w-[13ch]">Point at one. We’ll take it from there.</h2>
        <div ref={pin} className="pin min-[900px]:contents" style={{ "--cards": shown.length || 1 } as CSSProperties}>
          <div className="pin-panel min-[900px]:contents">
            <div role="group" aria-label="Filter looks" className="pin-filters flex flex-wrap gap-2 max-[899px]:mt-6">
              {filters.map((f) => (
                <button
                  key={f}
                  type="button"
                  className="chip max-[389px]:!px-3.5"
                  aria-pressed={filter === f}
                  onClick={() => {
                    setFilter(f);
                    pinned.current?.toStart();
                  }}
                >
                  {f}
                </button>
              ))}
            </div>
            <p role="status" className="sr-only">
              {filter === "Children" ? childrenCard.title : `${shown.length} looks`}
            </p>

            <ul
              ref={rail}
              className="pin-rail no-scrollbar -mx-gutter mt-9 flex snap-x snap-mandatory scroll-px-gutter gap-3.5 overflow-x-auto overflow-y-hidden px-gutter min-[900px]:mx-0 min-[900px]:mt-16 min-[900px]:w-full min-[900px]:grid min-[900px]:grid-cols-12 min-[900px]:gap-x-6 min-[900px]:gap-y-14 min-[900px]:overflow-visible min-[900px]:px-0"
            >
              {filter === "Children" && (
                <li className="w-[76vw] max-w-[370px] flex-none min-[900px]:col-span-5 min-[900px]:w-auto min-[900px]:max-w-none">
                  <div className="ribs flex aspect-[4/5] flex-col justify-end gap-4 bg-panel p-6 min-[900px]:aspect-[5/4] min-[900px]:p-9">
                    <h3 className="text-[clamp(28px,3.2vw,46px)]">{childrenCard.title}</h3>
                    <p className="max-w-[32ch]">{childrenCard.text}</p>
                    <BookLink service="children" className="btn w-fit !px-5">
                      {childrenCard.ask}
                    </BookLink>
                  </div>
                </li>
              )}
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
                    <span data-look={l.id} className="relative block aspect-[3/4] overflow-hidden bg-well">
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
          </div>
        </div>
        {looksIllustrative && (
          <p className="mt-8 text-[14px] opacity-80">Illustrations made for this concept, not the salon’s own work. Real photos replace them at launch.</p>
        )}
      </div>
      {used && <Viewer looks={shown} id={viewing} onChange={setViewing} frameOf={frameOf} />}
    </section>
  );
}
