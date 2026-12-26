import { useSyncExternalStore } from "react";
import { emptyDraft, readDraft, type BookingDraft } from "./request";
import { today } from "./time";

/* One draft shared by the page section, the sheet and /book. Kept for this tab only. */

const KEY = "hair-point-booking";
const listeners = new Set<() => void>();
let draft: BookingDraft | undefined;

function current(): BookingDraft {
  if (draft) return draft;
  try {
    draft = readDraft(JSON.parse(sessionStorage.getItem(KEY) ?? "null"));
  } catch {
    draft = emptyDraft;
  }
  // A draft from yesterday must not come back with yesterday's date.
  if (draft.date && draft.date < today(Date.now())) draft = { ...draft, date: "", hour: null };
  return draft;
}

export function updateDraft(change: Partial<BookingDraft>) {
  draft = { ...current(), ...change };
  try {
    sessionStorage.setItem(KEY, JSON.stringify(draft));
  } catch {
    // Private browsing can refuse storage. The draft still lives in memory.
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

export const useDraft = () => useSyncExternalStore(subscribe, current, () => emptyDraft);

/** The current minute, or null while rendering on the server, where the visitor's "now" is unknown. */
const minute = () => Math.floor(Date.now() / 60_000) * 60_000;
function everyMinute(listener: () => void) {
  const timer = setInterval(listener, 15_000);
  return () => clearInterval(timer);
}
export const useNow = () => useSyncExternalStore<number | null>(everyMinute, minute, () => null);
