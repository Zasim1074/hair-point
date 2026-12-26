"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { salon } from "@/config/salon";
import { BookLink } from "./booking/book-link";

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
    const clear = document.querySelectorAll('[data-nav="clear"]'), under = new Set<Element>();
    const watcher = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) under.add(e.target); else under.delete(e.target);
        setSolid(!under.size);
      },
      { rootMargin: "-40px 0px -95% 0px" },
    );
    clear.forEach((el) => watcher.observe(el));
    return () => watcher.disconnect();
  }, [path]);

  return (
    <header
      data-solid={solid || path !== "/"}
      className="fixed inset-x-0 top-0 z-20 text-jasmine transition-colors duration-300 data-[solid=true]:bg-ink"
    >
      <nav aria-label="Main" className="flex h-16 items-center gap-7 px-gutter min-[900px]:h-[76px]">
        <Link href="/" className="mr-auto py-3 font-display text-[25px] leading-none whitespace-nowrap min-[900px]:text-[30px]">
          {salon.name}
        </Link>
        {navLinks.map((l) => (
          <Link key={l.href} href={l.href} className="hidden py-3 font-medium underline-offset-8 hover:underline min-[900px]:block">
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
