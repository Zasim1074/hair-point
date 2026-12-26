import { AnimatePresence, domAnimation, LazyMotion, MotionConfig } from "motion/react";
import * as m from "motion/react-m";
import { Dialog } from "radix-ui";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Seconds the panel takes to arrive or leave. */
  duration: number;
  /** Colour of the shade over the page. Without it there is none. */
  shade?: string;
  children: React.ReactNode;
}

/** The moving parts every dialog shares. The children are its Dialog.Content, and stay until they have animated out. */
export function Sheet({ open, onOpenChange, duration, shade, children }: Props) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <LazyMotion features={domAnimation} strict>
        <MotionConfig reducedMotion="user" transition={{ duration, ease: [0.22, 0.8, 0.3, 1] }}>
          <AnimatePresence>
            {open && (
              <Dialog.Portal forceMount>
                {shade && (
                  <Dialog.Overlay forceMount asChild>
                    <m.div className={`fixed inset-0 z-40 ${shade}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
                  </Dialog.Overlay>
                )}
                {children}
              </Dialog.Portal>
            )}
          </AnimatePresence>
        </MotionConfig>
      </LazyMotion>
    </Dialog.Root>
  );
}
