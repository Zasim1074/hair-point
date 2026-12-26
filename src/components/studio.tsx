"use client";

import { useEffect, useRef, useState } from "react";
import {
  defaultStudioLook,
  parseStudioLook,
  SHADE_IDS,
  serviceForStudioLook,
  shades,
  studioLookId,
  styleNames,
  stylesFor,
  type StudioLook,
} from "@/content/studio";
import { looksIllustrative } from "@/content/looks";
import { useAudience } from "@/lib/audience";
import { BookLink } from "./booking/book-link";
import { TryOn } from "./try-on";
import { CopyIcon } from "./ui/icons";

/** Pick a cut and a colour and see it on the model. */
export function Studio() {
  const section = useRef<HTMLElement>(null), styleRow = useRef<HTMLDivElement>(null);
  const { audience } = useAudience(), styles = stylesFor(audience);
  const [picked, setLook] = useState<StudioLook>(() => defaultStudioLook(null)), [notice, setNotice] = useState("");

  // A look that does not suit the chosen audience gives way to one that does.
  const look = styles.includes(picked.style) ? picked : defaultStudioLook(audience);

  const choose = (next: StudioLook) => {
    setLook(next);
    setNotice("");
  };

  // Restore a shared look such as /?look=waves-burgundy and go straight to it.
  useEffect(() => {
    const shared = parseStudioLook(new URLSearchParams(location.search).get("look"));
    if (shared) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- the address is only known in the browser
      setLook(shared);
      if (!location.hash) section.current?.scrollIntoView({ behavior: "instant" });
    }
  }, []);

  // Keep the chosen style visible in the phone rail, without moving the page.
  useEffect(() => {
    const row = styleRow.current, chip = row?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (row && chip) row.scrollLeft = chip.offsetLeft - (row.clientWidth - chip.offsetWidth) / 2;
  }, [look.style]);

  async function share() {
    const url = `${location.origin}/?look=${studioLookId(look)}`;
    try {
      await navigator.clipboard.writeText(url);
      setNotice("Link copied. Send it to a friend.");
    } catch {
      setNotice(url);
    }
  }

  return (
    <section
      ref={section}
      id="studio"
      aria-label="Try a look"
      data-bar="hide"
      className="ribs relative z-[2] grid h-svh min-h-[600px] grid-rows-[auto_minmax(0,1fr)_auto] bg-panel pt-[78px] landscape-stage:min-h-[390px] landscape-stage:grid-cols-2 landscape-stage:grid-rows-[1fr_auto] landscape-stage:pt-0"
    >
      <header className="px-gutter pb-4 landscape-stage:self-end landscape-stage:pt-[84px]">
        <h2 className="text-[clamp(26px,8.9vw,76px)] landscape-stage:text-[clamp(28px,min(5.6vw,10vh),88px)]">Try it before you sit.</h2>
        <p className="mt-1.5">Pick a look, then drag the light to compare.</p>
        {looksIllustrative && <p className="text-[14px] opacity-80">AI-made models. Your result may differ.</p>}
      </header>

      {/* A new audience starts fresh, instead of sweeping from a woman to a man. */}
      <TryOn key={audience ?? "all"} look={look} />

      <div className="grid grid-cols-[minmax(0,1fr)] gap-3 px-gutter pt-3 pb-[max(18px,env(safe-area-inset-bottom))] landscape-stage:max-w-[600px] landscape-stage:gap-[clamp(8px,2.2vh,20px)] landscape-stage:pr-6 landscape-stage:pb-[clamp(16px,9vh,90px)]">
        <div
          ref={styleRow}
          role="group"
          aria-label="Style"
          className="no-scrollbar relative -mx-gutter flex gap-2 overflow-x-auto px-gutter py-1 landscape-stage:mx-0 landscape-stage:px-1 min-[900px]:landscape-stage:flex-wrap"
        >
          {styles.map((style) => (
            <button key={style} type="button" className="chip" aria-pressed={look.style === style} onClick={() => choose({ ...look, style })}>
              {styleNames[style]}
            </button>
          ))}
        </div>
        <div role="group" aria-label="Colour" className="flex items-center gap-[clamp(4px,1.3vw,8px)]">
          {SHADE_IDS.map((shade) => (
            <button
              key={shade}
              type="button"
              aria-label={shades[shade].name}
              aria-pressed={look.shade === shade}
              onClick={() => choose({ ...look, shade })}
              style={{ backgroundColor: shades[shade].swatch }}
              className="size-11 flex-none rounded-full shadow-[inset_0_0_0_2px_rgb(255_248_241/0.75)] aria-pressed:shadow-[inset_0_0_0_2px_rgb(255_248_241/0.75),0_0_0_3px_#fff8f1]"
            />
          ))}
          <span className="ml-1 truncate font-medium max-[389px]:text-[15px] max-[339px]:sr-only">{shades[look.shade].name}</span>
        </div>
        <div className="flex gap-2.5">
          <BookLink service={serviceForStudioLook(look)} look={studioLookId(look)} className="btn flex-1 !px-3">
            Ask for this look
          </BookLink>
          <button type="button" onClick={share} className="btn btn-line flex-none !px-4" aria-label="Share this look">
            <CopyIcon width={20} height={20} />
            <span className="max-[359px]:hidden">Share</span>
          </button>
        </div>
        <p role="status" className="text-[15px] break-all empty:hidden">
          {notice}
        </p>
      </div>
    </section>
  );
}
