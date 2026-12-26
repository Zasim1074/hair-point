"use client";

import { useEffect } from "react";
import { chapterOpacity } from "@/engine/director";
import { idle, progress, requestFrame } from "./runtime";

/** Connects native scrolling to the story. Renders nothing. */
export function StoryMotion() {
  useEffect(() => {
    let cancelled = false, undo = () => {};
    void (async () => {
      await idle(600);
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      const articles = gsap.utils.toArray<HTMLElement>("#story [data-chapter]");
      const texts = articles.map((a) => a.firstElementChild as HTMLElement);
      const paint = (i: number) => {
        const text = texts[i];
        if (!text) return;
        const opacity = chapterOpacity(progress.enter, i);
        gsap.set(text, { opacity, pointerEvents: opacity < 0.4 ? "none" : "auto" });
      };
      const context = gsap.context(() => {
        articles.forEach((trigger, i) => {
          if (i)
            ScrollTrigger.create({
              trigger,
              start: "top bottom",
              end: "top top",
              onUpdate: ({ progress: p }) => {
                progress.enter[i] = p;
                paint(i - 1);
                paint(i);
                requestFrame();
              },
              onRefresh: ({ progress: p }) => {
                progress.enter[i] = p;
                paint(i - 1);
                paint(i);
                requestFrame();
              },
            });
          const stay = ({ progress: p }: { progress: number }) => {
            progress.stay[i] = p;
            requestFrame();
          };
          ScrollTrigger.create({ trigger, start: "top top", end: "bottom bottom", onUpdate: stay, onRefresh: stay });
        });
      });
      // A keyboard user can tab to a chapter that is not on screen yet: bring it fully into view.
      const onFocus = (e: FocusEvent) => {
        const i = articles.findIndex((a) => a.contains(e.target as Node));
        if (i > 0 && chapterOpacity(progress.enter, i) < 0.9) articles[i]!.scrollIntoView({ block: "start" });
      };
      const story = document.getElementById("story");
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
      progress.enter = [1, 0, 0, 0, 0, 0];
      progress.stay = [0, 0, 0, 0, 0, 0];
    };
  }, []);
  return null;
}
