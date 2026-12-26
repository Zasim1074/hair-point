"use client";

import { AnimatePresence, domAnimation, LazyMotion, MotionConfig } from "motion/react";
import * as m from "motion/react-m";
import { Dialog } from "radix-ui";
import { useSyncExternalStore } from "react";
import { CloseIcon } from "@/components/ui/icons";
import { returnFocus } from "@/components/ui/return-focus";
import { BookingForm } from "./booking-form";

const query = "(min-width: 900px)";
const useDesktop = () =>
  useSyncExternalStore(
    (changed) => {
      const media = matchMedia(query);
      media.addEventListener("change", changed);
      return () => media.removeEventListener("change", changed);
    },
    () => matchMedia(query).matches,
    () => false,
  );

/** Bottom sheet on phones, side panel on larger screens. */
export function BookingSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const away = useDesktop() ? { x: "100%", y: 0 } : { x: 0, y: "100%" };
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <LazyMotion features={domAnimation} strict>
        <MotionConfig reducedMotion="user" transition={{ duration: 0.42, ease: [0.22, 0.8, 0.3, 1] }}>
          <AnimatePresence>
            {open && (
              <Dialog.Portal forceMount>
                <Dialog.Overlay forceMount asChild>
                  <m.div className="fixed inset-0 z-40 bg-ink/70" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
                </Dialog.Overlay>
                <Dialog.Content
                  forceMount
                  asChild
                  // Focus the panel itself, so phones do not open the keyboard straight away.
                  onCloseAutoFocus={returnFocus.onCloseAutoFocus}
                  onOpenAutoFocus={(e) => {
                    returnFocus.onOpenAutoFocus();
                    e.preventDefault();
                    (e.currentTarget as HTMLElement).focus();
                  }}
                >
                  <m.div
                    tabIndex={-1}
                    data-testid="booking-sheet"
                    className="fixed inset-x-0 bottom-0 z-50 flex max-h-[92svh] flex-col bg-panel outline-none min-[900px]:inset-y-0 min-[900px]:left-auto min-[900px]:max-h-none min-[900px]:w-[min(600px,60vw)]"
                    initial={away}
                    animate={{ x: 0, y: 0 }}
                    exit={away}
                  >
                    <div className="flex items-start justify-between gap-4 px-5 pt-4 pb-3 min-[900px]:px-9 min-[900px]:pt-8">
                      <div>
                        <Dialog.Title className="text-[clamp(24px,7.4vw,34px)] min-[900px]:text-[46px]">Your chair, your time.</Dialog.Title>
                        <Dialog.Description className="mt-1.5 text-[15px] opacity-90">It is a request. The salon replies to confirm.</Dialog.Description>
                      </div>
                      <Dialog.Close className="-mt-1 -mr-2 grid size-12 flex-none place-items-center" aria-label="Close booking">
                        <CloseIcon />
                      </Dialog.Close>
                    </div>
                    <div className="overflow-y-auto overscroll-contain px-5 pt-3 pb-[max(28px,env(safe-area-inset-bottom))] min-[900px]:px-9">
                      <BookingForm stacked />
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
