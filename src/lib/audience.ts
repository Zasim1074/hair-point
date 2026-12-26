import { useSyncExternalStore } from "react";

/** Who the page is dressed for. Null shows everything. The words double as button labels and lookbook tags. */
export type Audience = "Women" | "Men" | null;

interface State {
  audience: Audience;
  /** The popup is open. */
  asking: boolean;
  answered: boolean;
}

/* The answer, or a skip, is kept in this browser, so the popup asks only once. */
const KEY = "hair-point-audience";
const first: State = { audience: null, asking: false, answered: false };
let state = first;
const listeners = new Set<() => void>();
const set = (change: Partial<State>) => {
  state = { ...state, ...change };
  listeners.forEach((l) => l());
};

export const askAudience = () => set({ asking: true });
export function chooseAudience(audience: Audience) {
  set({ audience, asking: false, answered: true });
  try {
    localStorage.setItem(KEY, audience ?? "Unisex");
  } catch {
    // Private browsing can refuse storage. Then the popup asks again next time.
  }
}
/** Skip or Escape: whatever was showing stays. */
export const skipAudience = () => chooseAudience(state.audience);
/** Uses the answer from an earlier visit. False if there is none. */
export function recallAudience() {
  let saved: string | null = null;
  try {
    saved = localStorage.getItem(KEY);
  } catch {}
  if (!saved) return false;
  set({ audience: saved === "Women" || saved === "Men" ? saved : null, answered: true });
  return true;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}
export const useAudience = () => useSyncExternalStore(subscribe, () => state, () => first);
