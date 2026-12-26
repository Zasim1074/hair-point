"use client";

import { AnimatePresence, domAnimation, LazyMotion, MotionConfig, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import Image from "next/image";
import { Dialog } from "radix-ui";
import { useRef } from "react";
import { BookLink } from "@/components/booking/book-link";
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon } from "@/components/ui/icons";
import { returnFocus } from "@/components/ui/return-focus";
import type { Look } from "@/content/looks";

interface Props {
  looks: readonly Look[];
  id: string | null;
  onChange: (id: string | null) => void;
  /** The photo on the page, so the viewer can grow out of it and shrink back into it. */
  frameOf: (id: string) => HTMLElement | null;
}

/** Upright screens: name and buttons under the photo, close button above it. */
const FOOT = 148, HEAD = 64;
/** Wide screens: a panel beside a full-height photo. */
const PANEL = 0.36, EDGE = 24;

/** Where the photo rests. The class names and `--photo` below lay it out the same way. */
function fitted() {
  const { innerWidth: vw, innerHeight: vh } = window;
  if (vw >= vh) {
    const height = vh - EDGE * 2;
    return { width: height * 0.75, x: (vw * (1 - PANEL)) / 2, y: vh / 2 };
  }
  const height = Math.min(vh - FOOT - HEAD, ((vw - EDGE) * 4) / 3);
  return { width: height * 0.75, x: vw / 2, y: HEAD + (vh - FOOT - HEAD) / 2 };
}

/** Transform that makes the fitted photo sit exactly over the one on the page. */
function overPage(frame: HTMLElement | null) {
  const from = frame?.getBoundingClientRect(), to = fitted();
  if (!from || !from.width || from.right < 0 || from.left > innerWidth || from.bottom < 0 || from.top > innerHeight) return { opacity: 0, scale: 0.96 };
  return {
    x: from.left + from.width / 2 - to.x,
    y: from.top + from.height / 2 - to.y,
    scale: from.width / to.width,
  };
}

export function Viewer({ looks, id, onChange, frameOf }: Props) {
  const index = looks.findIndex((l) => l.id === id), look = looks[index];
  const still = useReducedMotion(), touch = useRef<{ x: number; y: number } | null>(null);
  const step = (by: number) => {
    const next = looks[(index + by + looks.length) % looks.length];
    if (next) onChange(next.id);
  };

  return (
    <Dialog.Root open={!!look} onOpenChange={(open) => !open && onChange(null)}>
      <LazyMotion features={domAnimation} strict>
        <MotionConfig transition={{ duration: still ? 0 : 0.45, ease: [0.22, 0.8, 0.3, 1] }}>
          <AnimatePresence>
            {look && (
              <Dialog.Portal forceMount>
                <Dialog.Overlay forceMount asChild>
                  <m.div className="fixed inset-0 z-40 bg-[#0e0506]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
                </Dialog.Overlay>
                <Dialog.Content
                  forceMount
                  aria-describedby={undefined}
                  data-testid="viewer"
                  className="fixed inset-0 z-50 grid touch-pan-y grid-rows-[64px_1fr_148px] outline-none [--photo:min(100svh-212px,(100vw-24px)*4/3)] landscape-stage:grid-cols-[64%_36%] landscape-stage:grid-rows-[64px_1fr] landscape-stage:[--photo:calc(100svh-48px)]"
                  {...returnFocus}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowRight") step(1);
                    if (e.key === "ArrowLeft") step(-1);
                  }}
                  onTouchStart={(e) => {
                    const t = e.touches[0]!;
                    touch.current = e.touches.length === 1 ? { x: t.clientX, y: t.clientY } : null;
                  }}
                  onTouchEnd={(e) => {
                    const from = touch.current, t = e.changedTouches[0]!;
                    touch.current = null;
                    if (!from) return;
                    const dx = t.clientX - from.x, dy = t.clientY - from.y;
                    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) step(dx < 0 ? 1 : -1);
                  }}
                >
                  <m.div className="flex items-center justify-end px-3 landscape-stage:col-start-2 landscape-stage:row-start-1" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <Dialog.Close className="grid size-12 place-items-center" aria-label="Close photo">
                      <CloseIcon />
                    </Dialog.Close>
                  </m.div>
                  <div className="grid min-h-0 place-items-center landscape-stage:col-start-1 landscape-stage:row-span-2 landscape-stage:row-start-1">
                    <m.div
                      className="relative aspect-[3/4] overflow-hidden"
                      style={{ height: "var(--photo)" }}
                      initial={still ? false : overPage(frameOf(look.id))}
                      animate={{ x: 0, y: 0, scale: 1, opacity: 1 }}
                      exit={still ? { opacity: 0 } : overPage(frameOf(look.id))}
                    >
                      {/* The page copy is already loaded, so it fills the frame while the large one arrives. */}
                      <Image key={`${look.id}-page`} src={look.image} alt="" fill quality={70} sizes="(min-width: 1360px) 560px, (min-width: 900px) 40vw, 76vw" className="object-cover" />
                      <Image key={look.id} src={look.image} alt={look.alt} fill quality={80} loading="eager" sizes="(min-width: 900px) 900px, 100vw" className="object-cover" />
                    </m.div>
                  </div>
                  <m.div
                    className="mx-auto flex w-full max-w-[900px] flex-col justify-center gap-3 px-5 pb-[env(safe-area-inset-bottom)] landscape-stage:col-start-2 landscape-stage:mx-0 landscape-stage:max-w-[460px] landscape-stage:gap-6 landscape-stage:pr-gutter landscape-stage:pb-16 landscape-stage:pl-0"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <div className="flex items-baseline justify-between gap-4 landscape-stage:flex-col landscape-stage:gap-2">
                      <Dialog.Title className="text-[26px] landscape-stage:text-[clamp(26px,4vw,60px)]" aria-live="polite">
                        {look.name}
                      </Dialog.Title>
                      <span className="flex-none text-[14px] opacity-80">
                        {index + 1} of {looks.length}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2.5">
                      <button type="button" className="chip !min-h-[52px] !px-3.5" aria-label="Previous look" onClick={() => step(-1)}>
                        <ChevronLeftIcon />
                      </button>
                      <button type="button" className="chip !min-h-[52px] !px-3.5" aria-label="Next look" onClick={() => step(1)}>
                        <ChevronRightIcon />
                      </button>
                      <BookLink service={look.service} look={look.id} before={() => onChange(null)} className="btn min-w-[170px] flex-1 !px-3">
                        Ask for this look
                      </BookLink>
                    </div>
                  </m.div>
                </Dialog.Content>
              </Dialog.Portal>
            )}
          </AnimatePresence>
        </MotionConfig>
      </LazyMotion>
    </Dialog.Root>
  );
}
