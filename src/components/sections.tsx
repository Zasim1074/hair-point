import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { salon } from "@/config/salon";
import { faq } from "@/content/faq";
import { stylists } from "@/content/stylists";
import { BookLink } from "./booking/book-link";
import { BookingForm } from "./booking/booking-form";
import { HpSign } from "./ui/hp-mark";
import { ChevronDownIcon } from "./ui/icons";
import { GiantWordmark } from "./ui/wordmark";

const wrap = "mx-auto max-w-[1360px]";

export function Craft() {
  return (
    <section id="craft" className="relative z-[2] on-light overflow-clip bg-gold text-ink">
      <div className="grid min-[900px]:grid-cols-2">
        <div className="relative aspect-[4/3] min-[900px]:aspect-auto min-[900px]:min-h-[760px]">
          <Image
            src="/images/craft/craft-consultation.webp"
            alt="A stylist lifts a lock of hair beside a mirror."
            fill
            quality={70}
            sizes="(min-width: 900px) 50vw, 100vw"
            className="object-cover object-[40%_50%]"
          />
        </div>
        <div className="relative px-gutter py-section min-[900px]:pr-gutter min-[900px]:pl-[5vw]">
          <h2 className="text-[clamp(38px,5.2vw,76px)]">
            <span className="block">First we talk. </span>
            <span className="block">Then we cut.</span>
          </h2>
          <p className="mt-6 max-w-[40ch] text-[19px]">
            A good cut starts before the scissors. Sit down, show us the photo and tell us the truth about your mornings.
          </p>
          <dl className="mt-10 grid max-w-[42ch] gap-6 border-t border-ink/30 pt-8">
            {[
              ["Your last colour", "Box dye, henna or a salon shade. It changes what the next colour can do."],
              ["Your daily time", "Two minutes or twenty. The cut should suit the one you really have."],
              ["What went wrong before", "Too short, too thin, too orange. Say it, so it does not happen again."],
            ].map(([title, text]) => (
              <div key={title}>
                <dt className="font-display text-[24px] leading-tight">{title}</dt>
                <dd className="mt-1">{text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <Image
        src="/images/cutouts/cutout-comb.webp"
        alt=""
        width={667}
        height={2000}
        quality={70}
        sizes="(min-width: 900px) 240px, 1px"
        className="drift pointer-events-none absolute top-[7%] -right-[70px] hidden h-[88%] w-auto rotate-[10deg] drop-shadow-[0_30px_40px_rgb(0_0_0/0.45)] min-[900px]:block"
      />
    </section>
  );
}

/** Stays out of the page until src/content/stylists.ts has real people in it. */
export function Stylists() {
  if (!stylists.length) return null;
  return (
    <section id="stylists" className="on-light relative z-[2] bg-jasmine px-gutter py-section text-ink">
      <div className={wrap}>
        <h2 className="headline">Ask for them by name</h2>
        <ul className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 min-[900px]:grid-cols-4">
          {stylists.map((s) => (
            <li key={s.name}>
              <Image src={s.photo} alt={`Portrait of ${s.name}`} width={600} height={800} quality={70} sizes="(min-width: 900px) 22vw, 45vw" className="aspect-[3/4] w-full object-cover" />
              <h3 className="mt-3 text-[26px]">{s.name}</h3>
              <p className="text-bark">{s.speciality}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Rating() {
  const { rating, reviews, confirmed } = salon.google;
  return (
    <section id="reviews" className="on-light relative z-[2] overflow-hidden bg-talc px-gutter py-section text-ink">
      <div className={`${wrap} grid items-end gap-7 min-[900px]:grid-cols-[auto_1fr] min-[900px]:gap-[6vw]`}>
        <p aria-hidden="true" className="-ml-[0.03em] font-display text-[clamp(150px,44vw,400px)] leading-[0.74] tracking-[-0.05em]">
          {rating}
        </p>
        <div className="grid justify-items-start gap-4">
          <h2 className="text-[clamp(32px,4.6vw,56px)]">
            <span className="sr-only">{rating} </span>out of 5 on Google, from {reviews} reviews
          </h2>
          <p className="text-[18px]">Read what customers say, in their own words.</p>
          {!confirmed && <p className="text-[14px] text-bark">Figures to be re-checked before launch.</p>}
          <a href={salon.links.reviews} target="_blank" rel="noopener" className="btn btn-dark mt-1">
            Read the Google reviews
          </a>
        </div>
      </div>
    </section>
  );
}

export function Booking() {
  return (
    <section id="book" data-bar="hide" className="relative z-[2] bg-panel px-gutter py-section">
      <div className={wrap}>
        <h2 className="headline">Your chair, your time.</h2>
        <p className="mt-4 mb-11 max-w-[46ch] text-[18px]">
          Pick a service and a slot. Your request goes to the salon on WhatsApp and they reply to confirm.
        </p>
        <BookingForm />
      </div>
    </section>
  );
}

export function Visit() {
  const label = "text-[17px] font-semibold text-gold", link = "flex min-h-11 w-fit items-center text-[21px] underline decoration-1 underline-offset-[5px]";
  return (
    <section id="visit" className="relative z-[2] bg-ink px-gutter pt-section">
      <div className={`${wrap} grid gap-14`}>
        <h2 className="text-[clamp(32px,9.6vw,136px)] leading-none tracking-[-0.02em]">
          {salon.address.lines.map((l) => (
            <span key={l} className="block">
              {l}{" "}
            </span>
          ))}
        </h2>
        <div className="grid gap-8 min-[760px]:grid-cols-3">
          <div>
            <h3 className={`font-sans ${label}`}>Open</h3>
            <p className="text-[21px]">{salon.hours.label}</p>
            {!salon.hours.confirmed && <p className="text-[14px] opacity-80">Hours to be confirmed by the salon</p>}
          </div>
          <div>
            <h3 className={`font-sans ${label}`}>Call</h3>
            {salon.phones.map((p) => (
              <a key={p.tel} href={`tel:${p.tel}`} className={link}>
                {p.label}
              </a>
            ))}
          </div>
          <div>
            <h3 className={`font-sans ${label}`}>Find us</h3>
            <p className="text-[21px]">
              {salon.address.city} {salon.address.postcode}
            </p>
            <a href={salon.links.instagram} target="_blank" rel="noopener" className={link}>
              Instagram
            </a>
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          <a href={salon.links.directions} target="_blank" rel="noopener" className="btn">
            Get directions
          </a>
          <BookLink className="btn btn-line">Book a chair</BookLink>
        </div>
      </div>
    </section>
  );
}

export function Faq() {
  return (
    <section id="faq" className="relative z-[2] bg-ink px-gutter py-section">
      <div className={`${wrap} grid gap-7 min-[900px]:grid-cols-[4fr_8fr] min-[900px]:gap-[5vw]`}>
        <h2 className="text-[clamp(34px,4.4vw,56px)]">Before you come</h2>
        <div className="border-b border-jasmine/25">
          {faq.map(({ q, a }) => (
            <details key={q} className="group border-t border-jasmine/25">
              <summary className="flex min-h-16 list-none items-center justify-between gap-5 pt-0.5 text-[20px] font-medium [&::-webkit-details-marker]:hidden">
                {q}
                <ChevronDownIcon className="flex-none transition-transform duration-300 group-open:rotate-180" />
              </summary>
              <p className="max-w-[60ch] pr-8 pb-6 opacity-90">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  const links = [
    ["/#services", "Services"],
    ["/#studio", "Try a look"],
    ["/#looks", "Lookbook"],
    ["/book", "Book"],
    ["/#visit", "Visit"],
    ["/privacy", "Privacy"],
  ] as const;
  return (
    <footer className="ribs relative z-[2] overflow-hidden bg-panel px-gutter pt-[clamp(56px,8vw,110px)] pb-[calc(84px+env(safe-area-inset-bottom))] min-[900px]:pb-7">
      <i className="tube right-[7%] !left-auto" style={{ "--drop": "38%" } as CSSProperties} />
      <i className="tube right-[12%] !left-auto" style={{ "--drop": "22%" } as CSSProperties} />
      <HpSign className="mb-9 w-[clamp(150px,24vw,330px)]" />
      <p lang="hi" className="font-display text-[clamp(26px,5vw,60px)] leading-[1.3] text-gold">
        {salon.nameHindi}
      </p>
      <GiantWordmark />
      <div className="mt-10 flex flex-wrap items-center gap-x-7">
        <nav aria-label="Footer" className="flex flex-wrap gap-x-7">
          {links.map(([href, text]) => (
            <Link key={href} href={href} className="inline-flex min-h-11 min-w-11 items-center underline underline-offset-[5px]">
              {text}
            </Link>
          ))}
        </nav>
        {salon.demo && <p className="py-2 text-[14px] min-[900px]:ml-auto">Design concept for HP Hair Point, not the salon’s live website yet.</p>}
      </div>
    </footer>
  );
}
