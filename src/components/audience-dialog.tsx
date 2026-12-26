"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { photo } from "@/config/photos";
import { askAudience, chooseAudience, recallAudience, skipAudience, useAudience, type Audience } from "@/lib/audience";
import { modelPhoto } from "./stage";

const tiles = [
  { audience: "Women", image: "story-long-black", colour: "bg-[#ecdcc6]" },
  { audience: "Men", image: "story-natural-black", colour: "bg-[#cfdadb]" },
] as const;

/** A refresh starts clean: from the top, not from where the visitor was. */
function startAtTop() {
  const [visit] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
  if (visit?.type !== "reload") return;
  history.scrollRestoration = "manual";
  toTop();
}
const toTop = () => scrollTo({ top: 0, behavior: "instant" });
function closed() {
  history.scrollRestoration = "auto";
  skipAudience();
}

/** Asks who the visit is for on the first visit only. The browser's own dialog, so the first load needs no dialog code. */
export function AudienceDialog() {
  const { asking, answered, audience } = useAudience(), dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (answered) return;
    startAtTop();
    if (!recallAudience()) return askAudience();
    // Nothing to close, so hand scrolling back once the browser can no longer restore the old place.
    const restore = () => void (history.scrollRestoration = "auto");
    if (document.readyState === "complete") restore();
    else addEventListener("load", restore, { once: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when the page opens
  }, []);

  useEffect(() => {
    if (!asking) return dialog.current!.close();
    if (dialog.current!.open) return;
    dialog.current!.showModal();
    // The panel, not the first photo: nobody is preselected.
    dialog.current!.focus();
  }, [asking]);

  const choose = (next: Audience) => {
    chooseAudience(next);
    // The story above changes length, so a change starts again from the top.
    if (next !== audience) requestAnimationFrame(toTop);
  };

  return (
    <dialog
      ref={dialog}
      tabIndex={-1}
      aria-labelledby="audience-title"
      onClose={closed}
      // The content fills the dialog, so a click on the dialog itself is a click outside.
      onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      data-answered={answered}
      className="audience on-light"
    >
      <div className="px-[clamp(18px,5vw,32px)] pt-[clamp(14px,min(5vw,4svh),32px)] pb-2">
        <h2 id="audience-title" className="text-[clamp(26px,min(8vw,8svh),44px)]">
          Who is the haircut for?
        </h2>
        <p className="mt-2">Tap Women or Men to see only those styles and services.</p>
        <div className="mt-5 grid grid-cols-2 gap-3">
          {tiles.map((t) => (
            <button key={t.audience} type="button" aria-pressed={answered && audience === t.audience} onClick={() => choose(t.audience)} className={`tile group ${t.colour}`}>
              {/* The same files as the first screen, so the choice shows at once. */}
              <Image {...modelPhoto} src={photo(`models/${t.image}`)} alt="" fill className="object-cover object-top transition-[scale] duration-500 ease-soft group-hover:scale-105" />
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink to-transparent px-4 pt-12 pb-3 text-left font-display text-[26px] leading-none text-jasmine">{t.audience}</span>
            </button>
          ))}
        </div>
        <button type="button" onClick={() => choose(null)} className="btn btn-line mt-3 w-full">
          Unisex (show both)
        </button>
        <button type="button" onClick={skipAudience} className="text-link mx-auto mt-1.5 !flex">
          {answered ? "Close" : "Skip"}
        </button>
      </div>
    </dialog>
  );
}

/** Opens the question again. */
export function AudienceButton({ className, children, before }: { className?: string; children?: React.ReactNode; before?: () => void }) {
  const { audience } = useAudience(), label = audience ?? "Unisex";
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      className={className}
      onClick={() => {
        before?.();
        askAudience();
      }}
    >
      <span className="sr-only">Showing: </span>
      {label}
      {children}
      <span className="sr-only">. Change</span>
    </button>
  );
}
