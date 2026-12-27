"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { photo } from "@/config/photos";
import type { Chapter } from "@/content/story";

/** Shared with the popup, so both ask for the same file. The photo is mostly empty at the sides, hence less than its real width. */
export const modelPhoto = { quality: 70, sizes: "(min-aspect-ratio: 1/1) 90vh, 71vh" } as const;

/** The light tubes on the salon's wall: left edge and length on upright screens, then on wide ones. */
const tubes = [
  ["9%", "17%", "calc(50% + 2vh)", "9%"],
  ["19%", "30%", "calc(50% + 9vh)", "17%"],
  ["91%", "44%", "calc(50% + 74vh)", "58%"],
  ["99%", "26%", "calc(50% + 82vh)", "34%"],
] as const;

const smooth = (from: number, to: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - from) / (to - from)));
  return t * t * (3 - 2 * t);
};
/** How far the light has crossed for a chapter that is `enter` of the way in. */
const sweep = (enter: number) => smooth(0.3, 0.92, enter);
/** Opacity of a chapter's text: in as it arrives, out before the next one covers it. */
const textOpacity = (enter: readonly number[], i: number) =>
  (i ? smooth(0.5, 0.92, enter[i]!) : 1) * (i < enter.length - 1 ? 1 - smooth(0.12, 0.5, enter[i + 1]!) : 1);

/**
 * The models in front of the salon's wall. A light tube crosses with the scroll and the hair behind
 * it has changed. The first photo is complete before any script runs.
 */
export function Stage({ chapters }: { chapters: readonly Chapter[] }) {
  const root = useRef<HTMLDivElement>(null);
  // Photos load one chapter ahead: the first with the page, the second once the page has finished loading.
  const [loaded, setLoaded] = useState(1);

  useEffect(() => {
    const go = () => setLoaded((n) => Math.max(n, 2));
    if (document.readyState === "complete") go();
    else addEventListener("load", go, { once: true });
    return () => removeEventListener("load", go);
  }, []);

  useEffect(() => {
    let cancelled = false, undo = () => {};
    void (async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      const calm = matchMedia("(prefers-reduced-motion: reduce)");
      const articles = gsap.utils.toArray<HTMLElement>("#story [data-chapter]"), enter: number[] = articles.map((_, i) => (i ? 0 : 1));
      /** How far the section after the story has come over the last chapter. */
      let after = 0;
      /** How far a chapter's text has gone, 0 to 1. */
      const left = (i: number) => smooth(0, 0.4, enter[i + 1] ?? after);
      const lights = root.current!.querySelectorAll<HTMLElement>(".sweep"), layers = root.current!.querySelectorAll<HTMLElement>(".layer");
      const crossed = (i: number) => (i >= articles.length ? 0 : !i ? 1 : calm.matches ? Math.round(enter[i]!) : sweep(enter[i]!));
      /** Values go on the one element that uses them, so the browser never has to look at the rest of the stage. */
      const paintLayer = (i: number) => {
        const x = 1 - crossed(i) - crossed(i + 1);
        layers[i]!.style.setProperty("--x", String(x));
        // Only what moves gets its own layer. A photo that is gone, or not due yet, costs the phone nothing.
        layers[i]!.dataset.show = enter[i] === 0 || enter[i + 1]! >= 1 ? "no" : x ? "moving" : "still";
      };
      const paintText = (i: number) => {
        const opacity = textOpacity(enter, i), leave = left(i);
        gsap.set(articles[i]!.firstElementChild, {
          opacity,
          "--leave": leave,
          pointerEvents: opacity < 0.4 ? "none" : "auto",
          willChange: (opacity > 0 && opacity < 1) || (leave > 0 && leave < 1) ? "opacity, translate" : "auto",
        });
      };
      articles.forEach((a) => (a.dataset.leaves = ""));
      const context = gsap.context(() => {
        articles.forEach((trigger, i) => {
          if (!i) return;
          const update = ({ progress }: { progress: number }) => {
            enter[i] = progress;
            if (progress > 0) setLoaded((n) => Math.max(n, i + 2));
            const at = crossed(i), light = lights[i - 1]!;
            light.style.setProperty("--at", String(at));
            light.style.willChange = at > 0 && at < 1 ? "translate" : "";
            paintLayer(i - 1);
            paintLayer(i);
            root.current!.dataset.shown = String(enter.findLastIndex((v) => v > 0.6));
            paintText(i - 1);
            paintText(i);
          };
          ScrollTrigger.create({ trigger, start: "top bottom", end: "top top", onUpdate: update, onRefresh: update });
        });
        const last = ({ progress }: { progress: number }) => {
          after = progress;
          paintText(articles.length - 1);
        };
        ScrollTrigger.create({ trigger: "#story", start: "bottom bottom", end: "bottom top", onUpdate: last, onRefresh: last });
      });
      // A keyboard user can tab to a chapter that is not on screen yet: bring it fully into view.
      const story = document.getElementById("story");
      const onFocus = (e: FocusEvent) => {
        const i = articles.findIndex((a) => a.contains(e.target as Node));
        if (i >= 0 && (textOpacity(enter, i) < 0.9 || left(i) > 0.5)) articles[i]!.scrollIntoView({ block: "start" });
      };
      story?.addEventListener("focusin", onFocus);
      undo = () => {
        story?.removeEventListener("focusin", onFocus);
        context.revert();
      };
      ScrollTrigger.refresh();
    })();
    return () => {
      cancelled = true;
      undo();
    };
  }, []);

  return (
    <div ref={root} id="stage" className="wall ribs" data-shown="0" aria-hidden="true">
      {tubes.map(([left, drop, wide, wideDrop]) => (
        <i key={left} className="tube" style={{ "--left": left, "--drop": drop, "--wide": wide, "--wide-drop": wideDrop } as CSSProperties} />
      ))}
      {chapters.map(({ image }, i) => (
        <div key={image} className="layer" data-show={i ? "no" : "still"} style={{ "--x": i ? 1 : 0 } as CSSProperties}>
          <div>
            <div>{i < loaded && <Image src={photo(`models/${image}`)} alt="" width={1554} height={1281} {...modelPhoto} preload={!i} fetchPriority={i ? "low" : "high"} />}</div>
          </div>
        </div>
      ))}
      <div className="scrim" />
      {chapters.slice(1).map(({ image }) => (
        <div key={image} className="sweep" style={{ "--at": 0 } as CSSProperties}>
          <i className="tube" />
        </div>
      ))}
    </div>
  );
}
