"use client";

import dynamic from "next/dynamic";
import { createContext, use, useCallback, useState } from "react";
import type { ServiceId } from "@/content/services";
import { updateDraft } from "@/lib/booking/store";

const loadSheet = () => import("./booking-sheet");
const BookingSheet = dynamic(() => loadSheet().then((m) => m.BookingSheet), { ssr: false });

export interface Prefill {
  service?: ServiceId;
  look?: string;
}
interface Booking {
  open: (prefill: Prefill) => void;
  /** Fetches the sheet early, when a visitor is about to tap. */
  warm: () => void;
}
const Context = createContext<Booking | null>(null);

export function useBooking() {
  const booking = use(Context);
  if (!booking) throw new Error("useBooking needs a BookingProvider above it");
  return booking;
}

export function BookingProvider({ children }: { children: React.ReactNode }) {
  const [used, setUsed] = useState(false), [open, setOpen] = useState(false);
  const show = useCallback(({ service, look }: Prefill) => {
    // A plain "Book" keeps whatever the visitor already chose. Asking for a service clears an older look.
    if (service) updateDraft({ service, look: look ?? "" });
    // The form is already the whole page there.
    if (location.pathname === "/book") return scrollTo({ top: 0 });
    setUsed(true);
    setOpen(true);
  }, []);
  const warm = useCallback(() => void loadSheet(), []);
  return (
    <Context value={{ open: show, warm }}>
      {children}
      {used && <BookingSheet open={open} onOpenChange={setOpen} />}
    </Context>
  );
}
