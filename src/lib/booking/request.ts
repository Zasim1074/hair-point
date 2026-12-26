import { isServiceId, serviceName, type ServiceId } from "@/content/services";
import { lookName } from "@/content/studio";
import { hourLabel, longDate, openHours } from "./time";

export interface BookingDraft {
  service: ServiceId;
  /** Lookbook id or studio look id, or empty. */
  look: string;
  date: string;
  hour: number | null;
  name: string;
  phone: string;
  stylist: string;
  note: string;
}

export const LIMITS = { name: 60, stylist: 60, note: 400 } as const;

export const emptyDraft: BookingDraft = {
  service: "haircut",
  look: "",
  date: "",
  hour: null,
  name: "",
  phone: "",
  stylist: "",
  note: "",
};

/** Ten digits of an Indian mobile number, or null. Accepts spaces, dashes, 0 and +91. */
export function indianMobile(input: string): string | null {
  return /^(?:\+?91|0)?([6-9]\d{9})$/.exec(input.replace(/[\s()-]/g, ""))?.[1] ?? null;
}

export type BookingField = "date" | "hour" | "name" | "phone";
export type BookingErrors = Partial<Record<BookingField, string>>;

export function validate(draft: BookingDraft, now = Date.now()): BookingErrors {
  const errors: BookingErrors = {}, hours = draft.date ? openHours(draft.date, now) : [];
  if (!draft.date) errors.date = "Choose a day for your visit.";
  else if (!hours.length) errors.date = "That day has passed. Choose another one.";
  else if (draft.hour === null) errors.hour = "Choose a time for your visit.";
  else if (!hours.includes(draft.hour)) errors.hour = "That time has passed. Choose a later one.";
  if (draft.name.trim().length < 2) errors.name = "Enter your name so the salon knows who is coming.";
  if (!indianMobile(draft.phone)) errors.phone = "Enter a 10-digit Indian mobile number.";
  return errors;
}

/** The WhatsApp message. Unfinished fields read as gentle prompts, so it can be shown while typing. */
export function bookingMessage(draft: BookingDraft): string {
  const look = lookName(draft.look);
  const optional = (label: string, value: string | null) => (value?.trim() ? [`${label}: ${value.trim()}`] : []);
  return [
    "Hello Hair Point, I would like to request an appointment.",
    "",
    `Service: ${serviceName(draft.service)}`,
    ...optional("Look", look),
    `Day: ${draft.date ? longDate(draft.date) : "choose a day"}`,
    `Time: ${draft.hour === null ? "choose a time" : hourLabel(draft.hour)}`,
    `Name: ${draft.name.trim() || "your name"}`,
    ...optional("Phone", draft.phone),
    ...optional("Stylist", draft.stylist),
    ...optional("Note", draft.note),
    "",
    "Please confirm if this slot is free.",
  ].join("\n");
}

/** Accepts only known values, since drafts come from storage and links. */
export function readDraft(value: unknown): BookingDraft {
  const v = (typeof value === "object" && value ? value : {}) as Record<string, unknown>;
  const text = (key: string, max: number) => (typeof v[key] === "string" ? v[key].slice(0, max) : "");
  const look = text("look", 60), date = text("date", 10);
  return {
    service: isServiceId(v.service) ? v.service : emptyDraft.service,
    look: lookName(look) ? look : "",
    date: /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : "",
    hour: Number.isInteger(v.hour) && (v.hour as number) >= 0 && (v.hour as number) < 24 ? (v.hour as number) : null,
    name: text("name", LIMITS.name),
    phone: text("phone", 20),
    stylist: text("stylist", LIMITS.stylist),
    note: text("note", LIMITS.note),
  };
}
