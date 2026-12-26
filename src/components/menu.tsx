"use client";

import { AnimatePresence, domAnimation, LazyMotion, MotionConfig } from "motion/react";
import * as m from "motion/react-m";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Dialog } from "radix-ui";
import { salon } from "@/config/salon";
import { AudienceButton } from "./audience-dialog";
import { BookLink } from "./booking/book-link";
import { navLinks } from "./nav";
import { HpMark } from "./ui/hp-mark";
import { CloseIcon } from "./ui/icons";
import { returnFocus } from "./ui/return-focus";

const big = "block py-1 font-display text-[clamp(38px,12.5vw,72px)] leading-[1.12]";

/** Full-screen menu for phones. */
export function Menu({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const close = () => onOpenChange(false), path = usePathname();
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <LazyMotion features={domAnimation} strict>
        <MotionConfig reducedMotion="user" transition={{ duration: 0.32, ease: [0.22, 0.8, 0.3, 1] }}>
          <AnimatePresence>
            {open && (
              <Dialog.Portal forceMount>
                <Dialog.Content forceMount asChild aria-describedby={undefined} {...returnFocus}>
                  <m.div
                    className="fixed inset-0 z-50 flex flex-col ribs overflow-y-auto bg-panel px-gutter pb-[max(24px,env(safe-area-inset-bottom))] text-jasmine"
                    initial={{ y: "-100%" }}
                    animate={{ y: 0 }}
                    exit={{ y: "-100%" }}
                  >
                    <div className="flex h-16 flex-none items-center justify-between">
                      <Dialog.Title className="flex items-center gap-2.5 text-[25px] leading-none">
                        <HpMark className="h-7 text-gold" />
                        {salon.name}
                      </Dialog.Title>
                      <Dialog.Close className="-mr-2.5 grid size-11 place-items-center" aria-label="Close menu">
                        <CloseIcon />
                      </Dialog.Close>
                    </div>
                    <nav aria-label="Menu" className="my-auto py-6">
                      {navLinks.map((l) => (
                        <Link key={l.href} href={l.href} onClick={close} className={big}>
                          {l.label}
                        </Link>
                      ))}
                      <BookLink before={close} className={big}>
                        Book
                      </BookLink>
                    </nav>
                    <div className="flex flex-wrap gap-x-7">
                      {path === "/" && <AudienceButton before={close} className="text-link" />}
                      <a href={`tel:${salon.phones[0].tel}`} className="text-link">
                        Call {salon.phones[0].label}
                      </a>
                      <a href={salon.links.directions} target="_blank" rel="noopener" className="text-link">
                        Directions
                      </a>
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
