import { useSyncExternalStore } from "react";

/** Who the page is dressed for. Null shows everything. The words double as button labels and lookbook tags. */
export type Audience = "Women" | "Men" | null;

interface State {
  audience: Audience;
  /** The popup is open. */
  asking: boolean;
  answered: boolean;
}

/* In memory only, on purpose: a refresh starts clean and asks again. */
const first: State = { audience: null, asking: false, answered: false };
let state = first;
const listeners = new Set<() => void>();
const set = (change: Partial<State>) => {
  state = { ...state, ...change };
  listeners.forEach((l) => l());
};

export const askAudience = () => set({ asking: true });
export const chooseAudience = (audience: Audience) => set({ audience, asking: false, answered: true });
/** Skip or Escape: whatever was showing stays. */
export const skipAudience = () => set({ asking: false, answered: true });

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}
export const useAudience = () => useSyncExternalStore(subscribe, () => state, () => first);
