"use client";

import type { CSSProperties } from "react";
import { chaptersFor } from "@/content/story";
import { useAudience } from "@/lib/audience";
import { BookLink } from "./booking/book-link";
import { Stage } from "./stage";

export function Story() {
  const { audience } = useAudience(), chapters = chaptersFor(audience), key = audience ?? "all";
  return (
    <section id="story" aria-label="What Hair Point does" data-nav="clear" data-bar="hide" className="relative z-1 flow-root">
      {/* The section itself stays: the nav and the phone bar watch it. */}
      <Stage key={key} chapters={chapters} />
      {chapters.map((c, i) => (
        <article key={`${key} ${c.title}`} data-chapter={i} className="relative" style={{ "--length": `${c.length}svh` } as CSSProperties}>
          <div className="chapter">
            {i === 0 ? <h1>{c.title}</h1> : <h2>{c.title}</h2>}
            {c.ask ? (
              <>
                <p>{c.text}</p>
                <BookLink service={c.ask.service} look={c.ask.look} className="text-link">
                  {c.ask.label}
                </BookLink>
              </>
            ) : (
              <>
                <div className="address">
                  <p>{c.text}</p>
                  <div className="flex w-full gap-3 pt-1.5 min-[600px]:w-auto landscape-stage:w-auto">
                    <BookLink className="btn flex-1 px-3! whitespace-nowrap min-[480px]:flex-none min-[480px]:px-6.5!">Book a chair</BookLink>
                    <a href="#services" className="btn btn-line flex-1 px-3! whitespace-nowrap min-[480px]:flex-none min-[480px]:px-6.5!">
                      See services
                    </a>
                  </div>
                </div>
                <span className="text-[14px] opacity-85">Scroll and watch the hair change</span>
              </>
            )}
          </div>
        </article>
      ))}
    </section>
  );
}
