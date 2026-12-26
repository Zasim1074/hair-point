import { salon } from "@/config/salon";

/* All dates are plain "YYYY-MM-DD" strings in India time, whatever the visitor's device says. */

const INDIA_OFFSET = 5.5 * 3_600_000;
const DAY = 86_400_000;

/** Shifts a moment so that its UTC fields read as India wall-clock time. India has no daylight saving. */
const india = (now: number) => new Date(now + INDIA_OFFSET);
const isoDate = (d: Date) => d.toISOString().slice(0, 10);
const format = (date: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-IN", { ...options, timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));

export const today = (now: number) => isoDate(india(now));

/** Hours that can still be requested on a date: never in the past, never outside opening hours. */
export function openHours(date: string, now: number): number[] {
  const current = india(now), first = isoDate(current);
  if (date < first) return [];
  const { open, close } = salon.hours;
  return Array.from({ length: close - open }, (_, i) => open + i).filter((h) => date > first || h > current.getUTCHours());
}

/** The next bookable dates. Today is left out once its last slot has passed. */
export function bookableDates(now: number): string[] {
  return Array.from({ length: salon.bookingDays }, (_, i) => isoDate(india(now + i * DAY))).filter((d) => openHours(d, now).length);
}

/**
 * A day that usually has plenty of room, with most of its hours still to come.
 * shortcut: the owner's list of weekdays, not real bookings. Needs a live calendar to know those.
 */
export function mostlyFree(date: string, now: number) {
  const { open, close } = salon.hours, weekday = new Date(`${date}T00:00:00Z`).getUTCDay();
  return (salon.freeDays.weekdays as readonly number[]).includes(weekday) && openHours(date, now).length > (close - open) / 2;
}

export function dayLabel(date: string, now: number) {
  if (date === today(now)) return "Today";
  if (date === today(now + DAY)) return "Tomorrow";
  return format(date, { weekday: "short" });
}
export const shortDate = (date: string) => format(date, { day: "numeric", month: "short" });
export const longDate = (date: string) => format(date, { weekday: "long", day: "numeric", month: "long" });
/** "2:10 PM" */
export const clock = (now: number) => {
  const d = india(now);
  return `${d.getUTCHours() % 12 || 12}:${String(d.getUTCMinutes()).padStart(2, "0")} ${d.getUTCHours() < 12 ? "AM" : "PM"}`;
};
export const hourLabel = (h: number) => `${h % 12 || 12} ${h < 12 ? "AM" : "PM"}`;
