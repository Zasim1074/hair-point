"use client";

import Image from "next/image";
import { useState } from "react";
import { servicesConfirmed, servicesFor, type ServiceId } from "@/content/services";
import { useAudience, type Audience } from "@/lib/audience";
import { BookLink } from "./booking/book-link";
import { ChevronDownIcon } from "./ui/icons";

const headline = { Women: "Everything your hair asks for", Men: "Cuts, fades and a clean beard" };

export function Services() {
  const { audience } = useAudience();
  return <Menu key={audience ?? "all"} audience={audience} />;
}

function Menu({ audience }: { audience: Audience }) {
  const services = servicesFor(audience), first = services[0]!.id;
  const main = services.flatMap((s) => (s.image ? [{ ...s, image: s.image, alt: s.alt ?? "" }] : [])), small = services.filter((s) => !s.image);
  // `shown` drives the large image on desktop, `open` the expanded row on phones.
  const [shown, setShown] = useState<ServiceId>(first), [open, setOpen] = useState<ServiceId | null>(first);
  // The other photos load on the first hover. Until one is ready, the previous photo stays up.
  const [loadAll, setLoadAll] = useState(false), [ready, setReady] = useState<readonly ServiceId[]>([]);
  const [visible, setVisible] = useState<ServiceId>(first);
  if (visible !== shown && ready.includes(shown)) setVisible(shown);
  const show = (id: ServiceId) => {
    setLoadAll(true);
    setShown(id);
  };
  const loaded = (id: ServiceId) => setReady((r) => [...r, id]);

  return (
    <section id="services" className="on-light relative z-[2] bg-talc px-gutter py-section text-ink">
      <div className="mx-auto max-w-[1360px]">
        <header className="grid gap-5 min-[900px]:grid-cols-[7fr_5fr] min-[900px]:items-end min-[900px]:gap-[6vw]">
          <h2 className="headline">{audience ? headline[audience] : "One salon for the whole family"}</h2>
          <div>
            <p className="max-w-[38ch] text-[18px]">Pick a service and ask for the price on WhatsApp before you come in.</p>
            {!servicesConfirmed && <p className="mt-2 text-[14px] text-bark">Sample menu. The salon confirms services and prices before launch.</p>}
          </div>
        </header>

        <div className="mt-10 grid gap-[6vw] min-[900px]:mt-12 min-[900px]:grid-cols-[7fr_5fr]">
          <ul className="border-t-[1.5px] border-ink">
            {main.map((s) => {
              const expanded = open === s.id;
              return (
                <li key={s.id} className="group border-b border-ink/20" data-active={shown === s.id} onPointerEnter={() => show(s.id)} onFocus={() => show(s.id)}>
                  <h3 className="text-[27px] min-[900px]:hidden">
                    <button
                      type="button"
                      aria-expanded={expanded}
                      aria-controls={`service-${s.id}`}
                      onClick={() => setOpen(expanded ? null : s.id)}
                      className="flex min-h-[72px] w-full items-center justify-between gap-4 pt-1 text-left"
                    >
                      {s.name}
                      <ChevronDownIcon className={`flex-none transition-transform duration-300 ${expanded ? "rotate-180" : ""}`} />
                    </button>
                  </h3>
                  <div
                    id={`service-${s.id}`}
                    className={`grid transition-[grid-template-rows,visibility] duration-400 ease-soft min-[900px]:visible min-[900px]:grid-rows-[1fr] ${expanded ? "grid-rows-[1fr]" : "invisible grid-rows-[0fr]"}`}
                  >
                    <div className="min-h-0 overflow-hidden min-[900px]:overflow-visible">
                      <div className="pb-6 min-[900px]:grid min-[900px]:grid-cols-[1fr_auto] min-[900px]:items-center min-[900px]:gap-8 min-[900px]:py-7">
                        <div className="relative mb-4 aspect-[4/3] overflow-hidden bg-panel min-[900px]:hidden">
                          <Image src={s.image} alt={s.alt} fill sizes="(min-width: 900px) 1px, 90vw" quality={70} className="object-cover" />
                        </div>
                        <div>
                          <h3 className="hidden text-[clamp(34px,3.7vw,54px)] transition-colors duration-200 group-data-[active=true]:text-gold-deep min-[900px]:block">{s.name}</h3>
                          <p className="max-w-[46ch] text-bark min-[900px]:mt-2">{s.detail}</p>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-5 min-[900px]:flex-col min-[900px]:items-end">
                          {s.price && <span className="font-semibold">{s.price}</span>}
                          <BookLink service={s.id} className="text-link text-gold-deep">
                            Ask the price<span className="sr-only"> of {s.name.toLowerCase()}</span>
                          </BookLink>
                        </div>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
            {small.map((s) => (
              <li key={s.id} className="flex flex-wrap items-center justify-between gap-x-6 border-b border-ink/20 py-3">
                <h3 className="text-[21px]">{s.name}</h3>
                <BookLink service={s.id} className="text-link text-gold-deep">
                  {s.price ?? "Ask the price"}
                  <span className="sr-only"> of {s.name.toLowerCase()}</span>
                </BookLink>
              </li>
            ))}
          </ul>

          <div className="hidden min-[900px]:block" aria-hidden="true">
            <div className="sticky top-[104px] aspect-[4/5] max-h-[calc(100vh-130px)] w-full overflow-hidden bg-panel">
              {main.map(
                (s) =>
                  (loadAll || s.id === first) && (
                    <Image
                      key={s.id}
                      src={s.image}
                      alt=""
                      fill
                      sizes="(min-width: 900px) 40vw, 1px"
                      quality={80}
                      onLoad={() => loaded(s.id)}
                      data-visible={visible === s.id}
                      className={`object-cover transition-[opacity,scale] duration-500 ease-soft ${visible === s.id ? "z-[1] scale-100 opacity-100" : "scale-[1.04] opacity-0"}`}
                    />
                  ),
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
