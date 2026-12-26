"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { salon } from "@/config/salon";
import { BookLink } from "./booking/book-link";
import { HpMark } from "./ui/hp-mark";

const loadMenu = () => import("./menu");
const Menu = dynamic(() => loadMenu().then((m) => m.Menu), { ssr: false });

export const navLinks = [
  { href: "/#services", label: "Services" },
  { href: "/#studio", label: "Try a look" },
  { href: "/#looks", label: "Lookbook" },
  { href: "/#visit", label: "Visit" },
] as const;

/** Clear while a section marked data-nav="clear" is under it, solid everywhere else. */
export function Nav() {
  const path = usePathname();
  const [solid, setSolid] = useState(path !== "/"), [menu, setMenu] = useState(false), [used, setUsed] = useState(false);

  useEffect(() => {
    // The section has to be under the nav and still reach well below it. Otherwise its last
    // buttons would slide past behind the links.
    let watchers: IntersectionObserver[] = [], height = 0;
    const watch = () => {
      // The phone address bar changes the height a little. Only a rotation or a real resize matters.
      if (Math.abs(innerHeight - height) < 140) return;
      height = innerHeight;
      watchers.forEach((w) => w.disconnect());
      const sections = document.querySelectorAll('[data-nav="clear"]');
      const lines = [40, 260].map((y) => ({ y, crossing: new Set<Element>() }));
      watchers = lines.map(({ y, crossing }) => {
        const watcher = new IntersectionObserver(
          (entries) => {
            for (const e of entries) if (e.isIntersecting) crossing.add(e.target); else crossing.delete(e.target);
            setSolid(![...lines[0]!.crossing].some((el) => lines[1]!.crossing.has(el)));
          },
          { rootMargin: `-${y}px 0px ${y + 1 - height}px 0px` },
        );
        sections.forEach((el) => watcher.observe(el));
        return watcher;
      });
    };
    watch();
    addEventListener("resize", watch);
    return () => {
      removeEventListener("resize", watch);
      watchers.forEach((w) => w.disconnect());
    };
  }, [path]);

  return (
    <header
      data-solid={solid || path !== "/"}
      className="fixed inset-x-0 top-0 z-20 text-jasmine transition-colors duration-300 data-[solid=true]:bg-ink"
    >
      <nav aria-label="Main" className="flex h-16 items-center gap-3 px-gutter min-[360px]:gap-4 min-[900px]:gap-7 min-[900px]:h-[76px]">
        <Link href="/" className="mr-auto flex items-center gap-2.5 py-3 font-display text-[21px] leading-none whitespace-nowrap min-[360px]:text-[25px] min-[900px]:text-[30px]">
          <HpMark className="h-6 text-gold min-[360px]:h-7 min-[900px]:h-[34px]" />
          {salon.name}
        </Link>
        {navLinks.map((l) => (
          <Link key={l.href} href={l.href} className="hidden min-w-11 py-3 text-center font-medium underline-offset-8 hover:underline min-[900px]:block">
            {l.label}
          </Link>
        ))}
        <BookLink className="btn !min-h-11 !px-[18px]">Book</BookLink>
        <button
          type="button"
          aria-label="Open menu"
          aria-haspopup="dialog"
          aria-expanded={menu}
          className="-mr-2.5 grid size-11 place-content-center gap-[7px] min-[900px]:hidden"
          onTouchStart={() => void loadMenu()}
          onFocus={() => void loadMenu()}
          onClick={() => {
            setUsed(true);
            setMenu(true);
          }}
        >
          <i className="h-0.5 w-6 bg-current" />
          <i className="h-0.5 w-6 bg-current" />
        </button>
      </nav>
      {used && <Menu open={menu} onOpenChange={setMenu} />}
    </header>
  );
}
