"use client";

import { useId, useRef, useState } from "react";
import { ChevronDownIcon } from "@/components/ui/icons";
import { salon } from "@/config/salon";
import { looks } from "@/content/looks";
import { services } from "@/content/services";
import { lookName } from "@/content/studio";
import { bookingProvider, type BookingResult } from "@/lib/booking/provider";
import { bookingMessage, LIMITS, validate, type BookingDraft, type BookingErrors } from "@/lib/booking/request";
import { updateDraft, useDraft, useNow } from "@/lib/booking/store";
import { bookableDates, dayLabel, hourLabel, openHours, shortDate } from "@/lib/booking/time";

const field = "w-full min-h-[54px] rounded-sm border-[1.5px] border-jasmine/45 bg-lac-deep px-4 pt-[14px] pb-[11px] text-[17px] placeholder:text-jasmine/70 aria-[invalid=true]:border-brass";
const legend = "mb-2.5 block font-semibold";

function Problem({ id, children }: { id: string; children?: string }) {
  return (
    <p id={id} className="text-[15px] text-[#ffdcae] not-empty:mt-2">
      {children}
    </p>
  );
}

/** `stacked` keeps one column, for the sheet. Otherwise the message sits beside the form on wide screens. */
export function BookingForm({ stacked = false }: { stacked?: boolean }) {
  const id = useId(), form = useRef<HTMLFormElement>(null);
  const draft = useDraft(), now = useNow();
  const [checked, setChecked] = useState(false);
  const [notice, setNotice] = useState("");
  const [result, setResult] = useState<BookingResult["status"] | null>(null);

  const dates = now ? bookableDates(now) : [];
  // Until a day is picked, show today's times so the form is never half empty.
  const date = draft.date || dates[0] || "", hours = now && date ? openHours(date, now) : [];
  const effective: BookingDraft = { ...draft, date };
  const errors: BookingErrors = checked && now ? validate(effective, now) : {};
  const message = bookingMessage(effective);

  const change = (next: Partial<BookingDraft>) => {
    updateDraft(next);
    setNotice("");
    setResult(null);
  };
  const pickDate = (next: string) =>
    change({ date: next, hour: draft.hour !== null && now && openHours(next, now).includes(draft.hour) ? draft.hour : null });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setChecked(true);
    // Check against the clock right now: the form may have been open for a while.
    const [first] = Object.keys(validate(effective, Date.now()));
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

  async function copy() {
    try {
      await navigator.clipboard.writeText(message);
      setNotice("Message copied.");
    } catch {
      setNotice("Copying is blocked here. Select the message and copy it.");
    }
  }

  const customLook = draft.look && !looks.some((l) => l.id === draft.look) ? draft.look : null;
  const rail = "no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 py-1 min-[900px]:mx-0 min-[900px]:flex-wrap min-[900px]:px-0";

  return (
    <form ref={form} onSubmit={submit} noValidate className={stacked ? "grid gap-9" : "grid gap-11 min-[900px]:grid-cols-[7fr_5fr] min-[900px]:gap-[6vw]"}>
      <div className="grid min-w-0 content-start gap-7">
        <fieldset className="min-w-0">
          <legend className={legend}>What are you coming in for?</legend>
          <div className="flex flex-wrap gap-2">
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
              {customLook && <option value={customLook}>{lookName(customLook)} (from the 3D studio)</option>}
              {looks.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </select>
            <ChevronDownIcon className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2" />
          </div>
        </div>

        <fieldset className="min-w-0" aria-describedby={`${id}-date-problem`}>
          <legend className={legend}>Which day?</legend>
          <div className={`${rail} min-h-[62px]`}>
            {dates.map((d, i) => (
              <label key={d} className="chip relative min-w-[78px] flex-col !px-4 pt-2 pb-1 leading-tight">
                <input
                  type="radio"
                  name={`${id}-date`}
                  value={d}
                  checked={date === d}
                  onChange={() => pickDate(d)}
                  data-field={i === 0 ? "date" : undefined}
                  className="absolute inset-0 cursor-pointer opacity-0"
                />
                <span className="text-[14px] font-normal">{dayLabel(d, now!)}</span>
                {shortDate(d)}
              </label>
            ))}
          </div>
          <Problem id={`${id}-date-problem`}>{errors.date}</Problem>
        </fieldset>

        <fieldset className="min-w-0" aria-describedby={`${id}-hour-problem`}>
          <legend className={legend}>What time?</legend>
          <div className={`${rail} min-h-[54px]`}>
            {hours.map((h, i) => (
              <label key={h} className="chip relative">
                <input
                  type="radio"
                  name={`${id}-hour`}
                  value={h}
                  checked={draft.hour === h}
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

        <div className={stacked ? "grid gap-6" : "grid gap-6 min-[900px]:grid-cols-2"}>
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
              placeholder="10-digit mobile"
              value={draft.phone}
              onChange={(e) => change({ phone: e.target.value })}
              aria-invalid={!!errors.phone}
              aria-describedby={`${id}-phone-problem`}
              className={field}
            />
            <Problem id={`${id}-phone-problem`}>{errors.phone}</Problem>
          </div>
        </div>

        <div>
          <label htmlFor={`${id}-stylist`} className={legend}>
            Preferred stylist (optional)
          </label>
          <input
            id={`${id}-stylist`}
            maxLength={LIMITS.stylist}
            value={draft.stylist}
            onChange={(e) => change({ stylist: e.target.value })}
            className={field}
          />
        </div>
        <div>
          <label htmlFor={`${id}-note`} className={legend}>
            Anything we should know? (optional)
          </label>
          <textarea
            id={`${id}-note`}
            rows={2}
            maxLength={LIMITS.note}
            placeholder="Hair length, old colour, a photo you will bring"
            value={draft.note}
            onChange={(e) => change({ note: e.target.value })}
            className={`${field} resize-y`}
          />
        </div>
      </div>

      <div className={stacked ? "" : "min-[900px]:sticky min-[900px]:top-[110px] min-[900px]:self-start"}>
        <section aria-label="Message preview" className="on-light overflow-hidden rounded-sm bg-[#e9dfd6] text-[#1c1412]">
          <div className="bg-whatsapp px-[18px] pt-3.5 pb-2.5 text-white">
            <p className="font-semibold">Hair Point, Kamla Nagar</p>
            <p className="text-[14px] opacity-90">Your message, ready to send</p>
          </div>
          <p data-testid="booking-message" className="mt-5 mr-4 mb-3 ml-8 rounded-[10px_2px_10px_10px] bg-[#dcf5c8] px-4 pt-3.5 pb-2.5 text-[16px] [overflow-wrap:anywhere] whitespace-pre-line">
            {message}
          </p>
          <div className="grid gap-2 px-4 pt-1.5 pb-4">
            <button type="submit" className="btn btn-green">
              Send on WhatsApp
            </button>
            <button type="button" onClick={copy} className="text-link justify-self-center">
              Copy message
            </button>
            <p role="status" data-result={result ?? undefined} className="text-[15px] font-medium">
              {notice}
            </p>
            <p className="text-[14px] text-bark">
              This asks for a slot. It is not a confirmed booking until the salon replies.
              {salon.demo && " Demo: nothing is sent."}
            </p>
          </div>
        </section>
      </div>
    </form>
  );
}
