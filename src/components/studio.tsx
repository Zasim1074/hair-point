"use client";

import { useEffect, useRef, useState } from "react";
import {
  defaultStudioLook,
  occasions,
  parseStudioLook,
  serviceForStudioLook,
  shades,
  shadesFor,
  studioLookId,
  styleNames,
  stylesFor,
  TONE_IDS,
  tones,
  type StudioLook,
  type ToneId,
} from "@/content/studio";
import { looksIllustrative } from "@/content/looks";
import { useAudience } from "@/lib/audience";
import { BookLink } from "./booking/book-link";
import { TryOn } from "./try-on";
import { CopyIcon } from "./ui/icons";

/** Pick a cut and a colour and see it on the model. */
export function Studio() {
  const section = useRef<HTMLElement>(null), styleRow = useRef<HTMLDivElement>(null);
  const { audience } = useAudience();
  const [picked, setLook] = useState<StudioLook>(defaultStudioLook), [notice, setNotice] = useState("");
  // The Unisex row is a short mix. A shared look that is not in it, such as a side part, joins at the end.
  const styles = audience ? stylesFor(audience) : [...new Set([...stylesFor(null), picked.style])];

  const [tone, setTone] = useState<ToneId | null>("wheatish");
  // A style or shade that is not on offer for this visitor gives way to the first one that is.
  const style = styles.includes(picked.style) ? picked.style : styles[0]!, offered = shadesFor(style, tone);
  const look: StudioLook = { style, shade: offered.includes(picked.shade) ? picked.shade : offered[0]! };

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
      if (!shadesFor(shared.style, "wheatish").includes(shared.shade)) setTone(null);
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
      className="ribs relative z-2 grid h-svh min-h-172.5 grid-rows-[auto_minmax(0,1fr)_auto] bg-panel pt-19.5 landscape-stage:min-h-fit landscape-stage:grid-cols-2 landscape-stage:grid-rows-[1fr_auto] landscape-stage:pt-0"
    >
      <header className="px-gutter pb-4 landscape-stage:self-end landscape-stage:pt-21">
        <h2 className="text-[clamp(26px,8.9vw,76px)] landscape-stage:text-[clamp(28px,min(5.6vw,10vh),88px)]">Try it before you sit.</h2>
        <p className="mt-1.5">Pick a look, then drag the photo to compare.</p>
      </header>

      {/* A new audience starts fresh, instead of sweeping from a woman to a man. */}
      <TryOn key={audience ?? "all"} look={look} tone={tone}>
        <p className="pointer-events-none absolute inset-x-0 bottom-0 bg-linear-to-t from-ink/90 to-transparent px-gutter pt-16 pb-3 landscape-stage:px-8 landscape-stage:pb-6">
          <span className="block font-display text-[clamp(24px,3vw,40px)] leading-tight">{shades[look.shade].name}</span>
          <span className="text-[14px]">
            {occasions[look.style]}.{" "}
            {tone && `Suits ${tones[tone].name.toLowerCase()} skin. `}
            {looksIllustrative && "AI-made model, your result may differ."}
          </span>
        </p>
      </TryOn>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-3 px-gutter pt-3 pb-[max(18px,env(safe-area-inset-bottom))] landscape-stage:max-w-160 landscape-stage:gap-[clamp(8px,2.2vh,20px)] landscape-stage:pr-6 landscape-stage:pb-[clamp(16px,9vh,90px)]">
        <div
          ref={styleRow}
          role="group"
          aria-label="Style"
          className="no-scrollbar relative -mx-gutter flex gap-2 overflow-x-auto px-gutter py-1 landscape-stage:mx-0 landscape-stage:px-1 min-[900px]:landscape-stage:flex-wrap min-[900px]:landscape-stage:gap-1.5"
        >
          {styles.map((style) => (
            <button key={style} type="button" className="chip" aria-pressed={look.style === style} onClick={() => choose({ ...look, style })}>
              {styleNames[style]}
            </button>
          ))}
        </div>
        <div role="group" aria-label="Your skin tone" className="flex flex-wrap items-center gap-x-[clamp(12px,3.6vw,20px)]">
          <span className="text-[15px] opacity-85 max-[359px]:sr-only">
            Skin<span className="max-[899px]:hidden"> tone</span>
          </span>
          {([...TONE_IDS, null] as const).map((t) => (
            <button
              key={t ?? "all"}
              type="button"
              aria-pressed={tone === t}
              onClick={() => {
                // Keep the shade on show when it suits the new skin tone too.
                choose(look);
                setTone(t);
              }}
              className="flex min-h-11 items-center gap-2 border-b-2 border-transparent pt-0.5 text-[15px] font-medium aria-pressed:border-gold min-[390px]:text-[16px]"
            >
              {t && <i style={{ backgroundColor: tones[t].swatch }} className="size-5 rounded-full" />}
              {t ? tones[t].name : "All"}
            </button>
          ))}
        </div>
        <div role="group" aria-label="Colour" className="flex flex-wrap items-center gap-[clamp(3px,1.3vw,8px)]">
          {offered.map((shade) => (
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
        </div>
        <div className="flex gap-2.5">
          <BookLink service={serviceForStudioLook(look)} look={studioLookId(look)} className="btn flex-1 px-3!">
            Ask for this look
          </BookLink>
          <button type="button" onClick={share} className="btn btn-line flex-none px-4!" aria-label="Share this look">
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
