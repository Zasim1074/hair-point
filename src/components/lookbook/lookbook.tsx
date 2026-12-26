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

export function Lookbook() {
  const { audience } = useAudience();
  return <Looks key={audience ?? "all"} audience={audience} />;
}

function Looks({ audience }: { audience: Audience }) {
  const pool = audience ? looks.filter((l) => l.tags.includes(audience)) : looks;
  // Only filters that still find something. "Women" is pointless once the page shows women's looks.
  const filters = LOOK_FILTERS.filter((f) => f === "All" || f === "Children" || (f !== audience && pool.some((l) => l.tags.includes(f))));
  const [filter, setFilter] = useState<LookFilter>("All"), [viewing, setViewing] = useState<string | null>(null), [used, setUsed] = useState(false);
  // Laptops: the photo that stands open in the row. A filter that hides it opens the first one.
  const [picked, setPicked] = useState<string | null>(null);
  const pin = useRef<HTMLDivElement>(null), rail = useRef<HTMLUListElement>(null), pinned = useRef<ReturnType<typeof pinRail> | null>(null);
  const shown = filter === "All" ? pool : pool.filter((l) => l.tags.includes(filter));
  const active = shown.find((l) => l.id === picked) ?? shown[0];
  const frameOf = (id: string) => rail.current?.querySelector<HTMLElement>(`[data-look="${id}"]`) ?? null;

  useEffect(() => {
    pinned.current = pinRail(pin.current!, rail.current!);
    return () => pinned.current?.stop();
  }, []);

  return (
    <section id="looks" className="looks relative z-[2] overflow-clip bg-ink px-gutter text-jasmine">
      <div className="mx-auto max-w-[1360px]">
        <div ref={pin} className="pin" style={{ "--cards": shown.length || 1 } as CSSProperties}>
          <div className="pin-panel">
            <div className="grid gap-4 min-[900px]:flex min-[900px]:items-end min-[900px]:justify-between min-[900px]:gap-10">
              <h2 className="max-w-[17ch] text-[clamp(28px,8.6vw,52px)] min-[900px]:text-[clamp(36px,min(3.9vw,8svh),64px)]">Point at one. We’ll take it from there.</h2>
              <div role="group" aria-label="Filter looks" className="pin-filters flex flex-wrap gap-2 min-[900px]:flex-none">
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
            </div>
            <p role="status" className="sr-only">
              {filter === "Children" ? childrenCard.title : `${shown.length} looks`}
            </p>

            <ul ref={rail} className="pin-rail no-scrollbar">
              {filter === "Children" && (
                <li className="look-card is-text ribs bg-panel">
                  <i className="tube" style={{ "--left": "82%", "--drop": "58%" } as CSSProperties} />
                  <i className="tube" style={{ "--left": "93%", "--drop": "34%" } as CSSProperties} />
                  <h3 className="text-[clamp(28px,3.2vw,46px)]">{childrenCard.title}</h3>
                  <p className="max-w-[32ch]">{childrenCard.text}</p>
                  <BookLink service="children" className="btn w-fit !px-5">
                    {childrenCard.ask}
                  </BookLink>
                </li>
              )}
              {shown.map((l) => (
                <li key={l.id} className="look-card" data-look={l.id} data-active={l === active} onPointerEnter={(e) => e.pointerType === "mouse" && setPicked(l.id)}>
                  <button
                    type="button"
                    aria-haspopup="dialog"
                    className="absolute inset-0 w-full text-left"
                    onPointerEnter={() => void loadViewer()}
                    onTouchStart={() => void loadViewer()}
                    onFocus={(e) => {
                      void loadViewer();
                      if (e.currentTarget.matches(":focus-visible")) setPicked(l.id);
                    }}
                    onClick={() => {
                      // In the laptop row, a tap on a narrow photo opens it up first.
                      if (l !== active && matchMedia("(min-width: 900px)").matches) return setPicked(l.id);
                      setUsed(true);
                      setViewing(l.id);
                    }}
                  >
                    <span className="look-photo">
                      <Image src={l.image} alt={l.alt} fill quality={70} sizes="(min-width: 1360px) 560px, (min-width: 900px) 40vw, 76vw" className="object-cover" />
                    </span>
                    <span className="look-name">{l.name}</span>
                  </button>
                  <BookLink service={l.service} look={l.id} className="look-ask btn">
                    Ask for this look<span className="sr-only">: {l.name}</span>
                  </BookLink>
                </li>
              ))}
            </ul>
            <div className="pin-progress" aria-hidden="true" />
          </div>
        </div>
        {looksIllustrative && (
          <p className="mt-5 text-[14px] opacity-80">Illustrations made for this concept, not the salon’s own work. Real photos replace them at launch.</p>
        )}
      </div>
      {used && <Viewer looks={shown} id={viewing} onChange={setViewing} frameOf={frameOf} />}
    </section>
  );
}
