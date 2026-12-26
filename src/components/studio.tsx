"use client";

import { useEffect, useRef, useState } from "react";
import {
  defaultStudioLook,
  parseStudioLook,
  serviceForStudioLook,
  shades,
  studioLookId,
  styleNames,
  type StudioLook,
} from "@/content/studio";
import { SHADE_IDS, STYLE_IDS } from "@/engine/types";
import { BookLink } from "./booking/book-link";
import { requestFrame, setStudioLook, studio } from "./stage/runtime";
import { CopyIcon } from "./ui/icons";

/** The live 3D try-on. The head itself is drawn by the stage behind this section. */
export function Studio() {
  const section = useRef<HTMLElement>(null), styleRow = useRef<HTMLDivElement>(null);
  const [look, setLook] = useState<StudioLook>(defaultStudioLook), [notice, setNotice] = useState("");

  const choose = (next: StudioLook, instant = false) => {
    setLook(next);
    setNotice("");
    setStudioLook(next, instant);
  };

  // Restore a shared look such as /?look=waves-burgundy and go straight to it.
  useEffect(() => {
    const shared = parseStudioLook(new URLSearchParams(location.search).get("look"));
    if (shared) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- the address is only known in the browser
      setLook(shared);
      setStudioLook(shared, true);
      if (!location.hash) section.current?.scrollIntoView({ behavior: "instant" });
    }
  }, []);

  // Keep the chosen style visible in the phone rail, without moving the page.
  useEffect(() => {
    const row = styleRow.current, chip = row?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (row && chip) row.scrollLeft = chip.offsetLeft - (row.clientWidth - chip.offsetWidth) / 2;
  }, [look.style]);

  // touch-action: pan-y leaves vertical swipes to the browser, which then cancels the pointer.
  const drag = useRef<{ id: number; x: number } | null>(null);
  const end = () => {
    drag.current = null;
    studio.hold(false);
    requestFrame();
  };
  const turn = (amount: number) => {
    studio.turnBy(amount);
    requestFrame();
  };

  async function share() {
    const url = `${location.origin}/?look=${studioLookId(look)}`;
    try {
      await navigator.clipboard.writeText(url);
      setNotice("Link copied. Send it to a friend.");
    } catch {
      setNotice(url);
    }
  }

  const name = `${styleNames[look.style]}, ${shades[look.shade].name.toLowerCase()}`;
  return (
    <section
      ref={section}
      id="studio"
      aria-label="Try a look in 3D"
      data-nav="clear"
      data-bar="hide"
      className="relative z-[1] flex h-svh min-h-[560px] touch-pan-y flex-col justify-between px-gutter pt-[76px] pb-[max(20px,env(safe-area-inset-bottom))] select-none landscape-stage:min-h-[390px] landscape-stage:pt-[clamp(72px,14vh,120px)] landscape-stage:pb-[clamp(16px,6vh,50px)]"
    >
      <header className="pointer-events-none">
        <h2 className="text-[clamp(26px,8.9vw,76px)] landscape-stage:[@media(min-height:500px)]:max-w-[9ch] landscape-stage:text-[clamp(30px,min(5.6vw,10vh),76px)]">Try it before you sit.</h2>
        <p className="mt-1.5">Drag to turn the head.</p>
      </header>

      <div
        role="slider"
        tabIndex={0}
        aria-label="Turn the head"
        aria-valuemin={-100}
        aria-valuemax={100}
        aria-valuenow={0}
        aria-valuetext={`${name}. Use the left and right arrow keys to turn.`}
        data-testid="turntable"
        className="absolute inset-0 -z-[1] cursor-grab touch-pan-y -outline-offset-8 active:cursor-grabbing"
        onPointerDown={(e) => {
          drag.current = { id: e.pointerId, x: e.clientX };
          e.currentTarget.setPointerCapture(e.pointerId);
          studio.hold(true);
        }}
        onPointerMove={(e) => {
          if (drag.current?.id !== e.pointerId) return;
          turn((e.clientX - drag.current.x) * 0.009);
          drag.current.x = e.clientX;
        }}
        onPointerUp={end}
        onPointerCancel={end}
        onKeyDown={(e) => {
          const step = { ArrowLeft: -0.2, ArrowRight: 0.2 }[e.key];
          if (!step) return;
          e.preventDefault();
          turn(step);
        }}
      />

      <div className="grid grid-cols-[minmax(0,1fr)] gap-3 landscape-stage:max-w-[min(480px,44vw)] landscape-stage:gap-[clamp(8px,2.2vh,20px)]">
        <div
          ref={styleRow}
          role="group"
          aria-label="Style"
          className="no-scrollbar relative -mx-gutter flex gap-2 overflow-x-auto px-gutter py-1 landscape-stage:mx-0 landscape-stage:px-1 min-[900px]:landscape-stage:flex-wrap"
        >
          {STYLE_IDS.map((style) => (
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
