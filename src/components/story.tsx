import { chapters } from "@/content/story";
import { BookLink } from "./booking/book-link";
import { Stage } from "./stage";

export function Story() {
  return (
    <section id="story" aria-label="What Hair Point does" data-nav="clear" data-bar="hide" className="relative z-[1]">
      <Stage />
      {chapters.map((c, i) => (
        <article key={c.title} data-chapter={i} className="relative" style={{ height: `${c.length}svh` }}>
          <div className="chapter">
            {i === 0 ? <h1>{c.title}</h1> : <h2>{c.title}</h2>}
            <p>{c.text}</p>
            {c.ask ? (
              <BookLink service={c.ask.service} look={c.ask.look} className="text-link">
                {c.ask.label}
              </BookLink>
            ) : (
              <>
                <div className="flex w-full gap-3 pt-1.5 landscape-stage:w-auto">
                  <BookLink className="btn flex-1 !px-3 whitespace-nowrap min-[480px]:flex-none min-[480px]:!px-[26px]">Book a chair</BookLink>
                  <a href="#services" className="btn btn-line flex-1 !px-3 whitespace-nowrap min-[480px]:flex-none min-[480px]:!px-[26px]">
                    See services
                  </a>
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
