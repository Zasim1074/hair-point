"use client";

import { useEffect, useId, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon } from "@/components/ui/icons";
import { salon } from "@/config/salon";
import { looks } from "@/content/looks";
import { services } from "@/content/services";
import { lookName } from "@/content/studio";
import { bookingProvider, type BookingResult } from "@/lib/booking/provider";
import { bookingMessage, LIMITS, validate, type BookingDraft, type BookingErrors } from "@/lib/booking/request";
import { updateDraft, useDraft, useNow } from "@/lib/booking/store";
import { bookableDates, dayLabel, hourLabel, mostlyFree, openHours, shortDate } from "@/lib/booking/time";
import { PhonePreview } from "./phone-preview";

const field = "w-full min-h-12 rounded-sm border-[1.5px] border-jasmine/45 bg-well px-3.5 pt-2.75 pb-2 text-[16px] min-[900px]:min-h-13.5 min-[900px]:px-4 min-[900px]:pt-3.5 min-[900px]:pb-2.75 min-[900px]:text-[17px] placeholder:text-jasmine/70 aria-invalid:border-gold";
const legend = "mb-1.5 block font-semibold min-[900px]:mb-2.5";

function Problem({ id, children }: { id: string; children?: string }) {
  return (
    <p id={id} className="text-[15px] text-[#ffdcae] not-empty:mt-2">
      {children}
    </p>
  );
}

/** `stacked` keeps one column, for the sheet. Otherwise the message sits beside the form on laptops. Phones and tablets show no preview. */
export function BookingForm({ stacked = false }: { stacked?: boolean }) {
  const id = useId(), form = useRef<HTMLFormElement>(null);
  const draft = useDraft(), now = useNow();
  const [checked, setChecked] = useState(false);
  const [notice, setNotice] = useState("");
  const [result, setResult] = useState<BookingResult["status"] | null>(null);

  const dates = now ? bookableDates(now) : [];
  // Until a day is picked, or once the picked one has passed, show today's times so the form is never half empty.
  const kept = dates.includes(draft.date), date = kept ? draft.date : (dates[0] ?? ""), hours = now && date ? openHours(date, now) : [];
  const effective: BookingDraft = { ...draft, date, hour: kept ? draft.hour : null };
  const errors: BookingErrors = checked && now ? validate(effective, now) : {};
  const message = bookingMessage(effective);

  // Phones and tablets keep the two boxes most people skip behind a tap, unless there is something in them.
  const [more, setMore] = useState(false), folded = !more && !draft.stylist && !draft.note ? "max-[899px]:hidden" : "";

  const openMore = () => {
    flushSync(() => setMore(true));
    form.current!.querySelector<HTMLElement>(`[id="${id}-stylist"]`)!.focus();
  };

  const picks = useRef<HTMLDivElement>(null);
  // Phones swipe the services in one row. A service chosen elsewhere on the page may be out of view.
  useEffect(() => {
    const row = picks.current!, chip = row.querySelector<HTMLElement>("label:has(:checked)");
    if (chip) row.scrollLeft = chip.offsetLeft - (row.clientWidth - chip.offsetWidth) / 2;
  }, [draft.service]);

  const days = useRef<HTMLDivElement>(null), ready = dates.length > 0;
  const [later, setLater] = useState(false);
  // A day picked earlier, here or in the other form, may be past the first week. Bring it into view.
  useEffect(() => {
    const row = days.current!, picked = row.querySelector("label:has(:checked)")?.getBoundingClientRect(), box = row.getBoundingClientRect();
    if (picked) row.scrollTo({ left: picked.left - box.left - (box.width - picked.width) / 2, behavior: "instant" });
  }, [ready]);

  const change = (next: Partial<BookingDraft>) => {
    updateDraft(next);
    setNotice("");
    setResult(null);
  };
  const pickDate = (next: string) =>
    change({ date: next, hour: effective.hour !== null && now && openHours(next, now).includes(effective.hour) ? effective.hour : null });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setChecked(true);
    // Check against the clock right now: the form may have been open for a while.
    const [first] = Object.keys(validate(effective));
    if (first) {
      setNotice("Fill in the highlighted details first.");
      const target = form.current?.querySelector<HTMLElement>(`[data-field="${first}"]`);
      target?.focus({ preventScroll: true });
      target?.scrollIntoView({ block: "center" });
      return;
    }
    const { status } = await bookingProvider.submit(effective);
    setResult(status);
    setNotice(
      status === "preview"
        ? "This is a demo, so nothing was sent. On the live site this opens WhatsApp with the message above, and the salon replies to confirm."
        : "WhatsApp is opening. Press send there, and the salon will reply to confirm.",
    );
  }

  const customLook = draft.look && !looks.some((l) => l.id === draft.look) ? draft.look : null;
  const row = "no-scrollbar -mx-5 flex gap-2 overflow-x-auto overflow-y-hidden px-5 py-1";

  return (
    <form ref={form} onSubmit={submit} noValidate className={stacked ? "grid gap-5 min-[900px]:gap-9" : "grid gap-6 min-[900px]:gap-11 laptop:grid-cols-[7fr_5fr] laptop:grid-rows-[auto_1fr] laptop:gap-x-[6vw] laptop:gap-y-9"}>
      <div className="grid min-w-0 content-start gap-4 min-[900px]:gap-7">
        <fieldset className="min-w-0">
          <legend className={legend}>What are you coming in for?</legend>
          <div ref={picks} className={`${row} relative motion-safe:scroll-smooth min-[640px]:mx-0 min-[640px]:flex-wrap min-[640px]:px-0 min-[900px]:py-0`}>
            {services.map((s) => (
              <label key={s.id} className="chip relative">
                <input
                  type="radio"
                  name={`${id}-service`}
                  value={s.id}
                  checked={draft.service === s.id}
                  onChange={() => change({ service: s.id })}
                  className="absolute inset-0 cursor-pointer opacity-0"
                />
                {s.name}
              </label>
            ))}
          </div>
        </fieldset>

        <div>
          <label htmlFor={`${id}-look`} className={legend}>
            Which look? (optional)
          </label>
          <div className="relative">
            <select id={`${id}-look`} value={draft.look} onChange={(e) => change({ look: e.target.value })} className={`${field} appearance-none pr-12`}>
              <option value="">I will decide at the salon</option>
              {customLook && <option value={customLook}>{lookName(customLook)} (from the studio)</option>}
              {looks.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </select>
            <ChevronDownIcon className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2" />
          </div>
        </div>

        <fieldset className="relative min-w-0" aria-describedby={`${id}-date-problem`}>
          <legend className={legend}>Which day?</legend>
          {/* Fingers swipe the row. A mouse needs a button. A fieldset's box starts under its legend, so this sits beside the legend. */}
          <button
            type="button"
            onClick={() => days.current!.scrollTo({ left: later ? 0 : days.current!.scrollWidth })}
            className="absolute right-0 bottom-full hidden min-h-11 items-center gap-1 pt-0.5 text-[15px] font-medium hover:underline hover:underline-offset-[5px] min-[900px]:flex"
          >
            {later && <ChevronLeftIcon width={18} height={18} />}
            {later ? "This week" : "Later dates"}
            {!later && <ChevronRightIcon width={18} height={18} />}
          </button>
          {/* One row: seven days fill it where there is room, the rest are a scroll away. */}
          <div
            ref={days}
            onScroll={(e) => setLater(e.currentTarget.scrollLeft > 8)}
            className={`${row} min-h-15.5 motion-safe:scroll-smooth min-[900px]:-mx-2 min-[900px]:-my-1 min-[900px]:px-2 min-[900px]:py-2`}
          >
            {dates.map((d, i) => (
              <label key={d} className="chip relative min-w-19.5 flex-col px-4! pt-2 pb-1 leading-tight min-[900px]:min-w-21.5 min-[900px]:basis-[calc((100%-48px)/7)] min-[900px]:px-1!">
                <input
                  type="radio"
                  name={`${id}-date`}
                  value={d}
                  checked={date === d}
                  onChange={() => pickDate(d)}
                  data-field={i === 0 ? "date" : undefined}
                  className="peer absolute inset-0 cursor-pointer opacity-0"
                />
                <span className="text-[14px] font-normal">{dayLabel(d, now!)}</span>
                {shortDate(d)}
                {mostlyFree(d, now!) && (
                  <i className="absolute top-1.5 right-1.5 size-2 rounded-full bg-whatsapp not-italic peer-checked:bg-[#157a3c]">
                    <span className="sr-only">, usually more free slots</span>
                  </i>
                )}
              </label>
            ))}
          </div>
          {dates.some((d) => mostlyFree(d, now!)) && (
            <p className="mt-2 text-[14px] opacity-85">
              <i className="mr-2 inline-block size-2 rounded-full bg-whatsapp" />
              Usually more free slots{!salon.freeDays.confirmed && " (sample days)"}
            </p>
          )}
          <Problem id={`${id}-date-problem`}>{errors.date}</Problem>
        </fieldset>

        <fieldset className="min-w-0" aria-describedby={`${id}-hour-problem`}>
          <legend className={legend}>What time?</legend>
          <div className={`${row} min-h-13.5 min-[900px]:mx-0 min-[900px]:flex-wrap min-[900px]:px-0`}>
            {hours.map((h, i) => (
              <label key={h} className="chip relative">
                <input
                  type="radio"
                  name={`${id}-hour`}
                  value={h}
                  checked={effective.hour === h}
                  onChange={() => change({ hour: h, date })}
                  data-field={i === 0 ? "hour" : undefined}
                  className="absolute inset-0 cursor-pointer opacity-0"
                />
                {hourLabel(h)}
              </label>
            ))}
          </div>
          <Problem id={`${id}-hour-problem`}>{errors.hour}</Problem>
        </fieldset>

        <div className={`grid grid-cols-2 gap-3 min-[900px]:gap-6 ${stacked ? "min-[900px]:grid-cols-1" : ""}`}>
          <div>
            <label htmlFor={`${id}-name`} className={legend}>
              Your name
            </label>
            <input
              id={`${id}-name`}
              data-field="name"
              autoComplete="name"
              maxLength={LIMITS.name}
              value={draft.name}
              onChange={(e) => change({ name: e.target.value })}
              aria-invalid={!!errors.name}
              aria-describedby={`${id}-name-problem`}
              className={field}
            />
            <Problem id={`${id}-name-problem`}>{errors.name}</Problem>
          </div>
          <div>
            <label htmlFor={`${id}-phone`} className={legend}>
              Mobile number
            </label>
            <input
              id={`${id}-phone`}
              data-field="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              maxLength={20}
              placeholder="10 digits"
              value={draft.phone}
              onChange={(e) => change({ phone: e.target.value })}
              aria-invalid={!!errors.phone}
              aria-describedby={`${id}-phone-problem`}
              className={field}
            />
            <Problem id={`${id}-phone-problem`}>{errors.phone}</Problem>
          </div>
        </div>

        {folded && (
          <button type="button" onClick={openMore} className="text-link justify-self-start min-[900px]:hidden">
            Add a stylist or a note (optional)
          </button>
        )}
        <div className={folded}>
          <label htmlFor={`${id}-stylist`} className={legend}>
            Preferred stylist (optional)
          </label>
          <input
            id={`${id}-stylist`}
            maxLength={LIMITS.stylist}
            value={draft.stylist}
            onFocus={() => setMore(true)}
            onChange={(e) => change({ stylist: e.target.value })}
            className={field}
          />
        </div>
        <div className={folded}>
          <label htmlFor={`${id}-note`} className={legend}>
            Anything we should know? (optional)
          </label>
          <textarea
            id={`${id}-note`}
            rows={2}
            maxLength={LIMITS.note}
            placeholder="Hair length, old colour, a photo you will bring"
            value={draft.note}
            onFocus={() => setMore(true)}
            onChange={(e) => change({ note: e.target.value })}
            className={`${field} resize-y`}
          />
        </div>
      </div>

      <div className={`hidden laptop:block ${stacked ? "" : "laptop:sticky laptop:top-23 laptop:col-start-2 laptop:row-span-2 laptop:row-start-1 laptop:self-start"}`}>
        <PhonePreview message={message} now={now} />
      </div>

      <div className="grid content-start gap-2">
        <button type="submit" className="btn btn-green">
          Send on WhatsApp
        </button>
        {/* Without the preview, this is where a phone or tablet shows what was written. */}
        {notice && !Object.keys(errors).length && (
          <p data-testid="written-message" className="my-2 rounded-sm bg-well px-4 py-3 text-[16px] break-words whitespace-pre-line laptop:hidden">
            {message}
          </p>
        )}
        <p role="status" data-result={result ?? undefined} className="font-medium empty:hidden">
          {notice}
        </p>
        <p className="text-[15px] opacity-90">
          This asks for a slot. It is not a confirmed booking until the salon replies.
          {salon.demo && " Demo: nothing is sent."}
        </p>
      </div>
    </form>
  );
}
