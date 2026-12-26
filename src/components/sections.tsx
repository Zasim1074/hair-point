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

/** The last screen: the sign on the wall, how to reach the salon, and the usual questions. With FooterBar it fills one laptop screen. */
export function Visit() {
  const row = "grid grid-cols-[88px_1fr] border-t border-jasmine/25 py-2 min-[900px]:block min-[900px]:border-0 min-[900px]:py-0";
  const label = "pt-[3px] font-semibold text-gold", link = "flex min-h-11 w-fit items-center underline decoration-1 underline-offset-[5px]";
  return (
    <section id="visit" className="wall ribs relative z-[2] overflow-hidden px-gutter pt-[82px] pb-12 min-[900px]:flex min-[900px]:min-h-[calc(100svh-68px)] min-[900px]:items-center min-[900px]:pt-[104px] min-[900px]:pb-8">
      <div className="absolute inset-0 bg-ink/75 min-[900px]:bg-transparent min-[900px]:bg-linear-to-r min-[900px]:from-ink/90 min-[900px]:via-ink/70 min-[900px]:to-ink/10" />
      <i className="tube !left-[88%] min-[900px]:!left-[56%] min-[900px]:!h-(--wide-drop)" style={{ "--drop": "168px", "--wide-drop": "min(34%, 260px)" } as CSSProperties} />
      <i className="tube !left-[97%] min-[900px]:!left-[97.5%] min-[900px]:!h-(--wide-drop)" style={{ "--drop": "124px", "--wide-drop": "min(22%, 170px)" } as CSSProperties} />
      <div className={`relative ${wrap} grid w-full gap-12 min-[900px]:grid-cols-[7fr_5fr] min-[900px]:items-center min-[900px]:gap-[5vw]`}>
        <div>
          <div className="flex items-center gap-5">
            <HpSign className="w-[clamp(104px,min(12vw,20svh),176px)]" />
            <p className="font-display text-[clamp(24px,2.4vw,36px)] leading-[1.15]">
              {salon.name}
              <span lang="hi" className="block text-gold">
                {salon.nameHindi}
              </span>
            </p>
          </div>
          <h2 className="mt-5 text-[clamp(30px,9.4vw,72px)] leading-none tracking-[-0.02em] min-[900px]:mt-7 min-[900px]:text-[clamp(40px,min(5vw,10svh),76px)]">
            {salon.address.lines.map((l) => (
              <span key={l} className="block">
                {l}{" "}
              </span>
            ))}
          </h2>
          <dl className="mt-5 text-[19px] min-[900px]:mt-7 min-[900px]:grid min-[900px]:grid-cols-3 min-[900px]:gap-6">
            <div className={row}>
              <dt className={label}>Open</dt>
              <dd className="py-1.5">
                {salon.hours.label}
                {!salon.hours.confirmed && <span className="block text-[14px] opacity-85">Hours to be confirmed by the salon</span>}
              </dd>
            </div>
            <div className={row}>
              <dt className={label}>Call</dt>
              <dd className="-mt-1 min-[900px]:mt-0">
                {salon.phones.map((p) => (
                  <a key={p.tel} href={`tel:${p.tel}`} className={link}>
                    {p.label}
                  </a>
                ))}
              </dd>
            </div>
            <div className={row}>
              <dt className={label}>Find us</dt>
              <dd className="pt-1.5">
                {salon.address.city} {salon.address.postcode}
                <a href={salon.links.instagram} target="_blank" rel="noopener" className={link}>
                  Instagram
                </a>
              </dd>
            </div>
          </dl>
          <div className="mt-5 flex gap-3">
            <a href={salon.links.directions} target="_blank" rel="noopener" className="btn flex-1 !px-3 min-[480px]:flex-none min-[480px]:!px-[26px]">
              Get directions
            </a>
            <BookLink className="btn btn-line flex-1 !px-3 min-[480px]:flex-none min-[480px]:!px-[26px]">Book a chair</BookLink>
          </div>
        </div>

        <div id="faq" className="on-light rounded-sm bg-jasmine px-5 pt-6 pb-3 text-ink shadow-[0_30px_80px_rgb(0_0_0/0.45)] min-[900px]:px-8 min-[900px]:pt-7">
          <h2 className="text-[clamp(28px,2.8vw,40px)]">Before you come</h2>
          <div className="mt-4">
            {faq.map(({ q, a }, i) => (
              // One name, so opening a question closes the last one and the card keeps its size.
              <details key={q} name="faq" open={i === 0} className="group border-t border-ink/20">
                <summary className="flex min-h-[54px] list-none items-center justify-between gap-5 pt-0.5 text-[18px] leading-snug font-medium [&::-webkit-details-marker]:hidden">
                  {q}
                  <ChevronDownIcon className="flex-none transition-transform duration-300 group-open:rotate-180" />
                </summary>
                <p className="max-w-[60ch] pr-6 pb-4 text-[16px] text-bark">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function FooterLinks() {
  const links = [
    ["/#services", "Services"],
    ["/#studio", "Try a look"],
    ["/#looks", "Lookbook"],
    ["/book", "Book"],
    ["/#visit", "Visit"],
    ["/privacy", "Privacy"],
  ] as const;
  return (
    <div className="flex flex-wrap items-center gap-x-7">
      <nav aria-label="Footer" className="flex flex-wrap gap-x-7">
        {links.map(([href, text]) => (
          <Link key={href} href={href} className="inline-flex min-h-11 min-w-11 items-center underline underline-offset-[5px]">
            {text}
          </Link>
        ))}
      </nav>
      {salon.demo && <p className="py-2 text-[14px] min-[900px]:ml-auto">Design concept for HP Hair Point, not the salon’s live website yet.</p>}
    </div>
  );
}

/** On the home page the sign already hangs in Visit, so only the links are left. */
export function FooterBar() {
  return (
    <footer className="relative z-[2] bg-ink px-gutter pt-3 pb-[calc(70px+env(safe-area-inset-bottom))] min-[900px]:pb-3">
      <div className={wrap}>
        <FooterLinks />
      </div>
    </footer>
  );
}

export function Footer() {
  return (
    <footer className="ribs relative z-[2] overflow-hidden bg-panel px-gutter pt-[clamp(56px,8vw,110px)] pb-[calc(84px+env(safe-area-inset-bottom))] min-[900px]:pb-7">
      <i className="tube right-[7%] !left-auto" style={{ "--drop": "38%" } as CSSProperties} />
      <i className="tube right-[12%] !left-auto" style={{ "--drop": "22%" } as CSSProperties} />
      <HpSign className="mb-9 w-[clamp(150px,24vw,330px)]" />
      <p lang="hi" className="font-display text-[clamp(26px,5vw,60px)] leading-[1.3] text-gold">
        {salon.nameHindi}
      </p>
      <GiantWordmark />
      <div className="mt-10">
        <FooterLinks />
      </div>
    </footer>
  );
}
