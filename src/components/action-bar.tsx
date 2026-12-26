"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { salon } from "@/config/salon";
import { BookLink } from "./booking/book-link";

/** Call and Book on phones. Hidden over any section marked data-bar="hide", dialogs and the keyboard. */
export function ActionBar() {
  const path = usePathname(), [covered, setCovered] = useState(true);

  useEffect(() => {
    const over = new Set<Element>();
    const watcher = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) over.add(e.target); else over.delete(e.target);
        setCovered(over.size > 0);
      },
      // A section counts once it reaches the lower part of the screen, where the bar sits.
      { rootMargin: "-20% 0px -58px 0px" },
    );
    document.querySelectorAll('[data-bar="hide"]').forEach((el) => watcher.observe(el));
    return () => watcher.disconnect();
  }, [path]);

  return (
    <div
      data-testid="action-bar"
      data-hidden={covered}
      className="action-bar fixed inset-x-0 bottom-0 z-[15] grid grid-cols-[1fr_2fr] bg-ink pb-[env(safe-area-inset-bottom)] transition-[translate,visibility] duration-300 data-[hidden=true]:invisible data-[hidden=true]:translate-y-[110%] min-[900px]:hidden"
    >
      <a href={`tel:${salon.phones[0].tel}`} className="grid min-h-[58px] place-items-center pt-[3px] font-semibold">
        Call
      </a>
      <BookLink className="grid min-h-[58px] place-items-center bg-jasmine pt-[3px] font-semibold text-ink">Book a chair</BookLink>
    </div>
  );
}
