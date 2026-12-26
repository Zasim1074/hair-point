import { salon } from "@/config/salon";
import { bookingMessage, type BookingDraft } from "./request";

export type BookingResult =
  /** Demo mode: the message was shown and nothing left the device. */
  | { status: "preview" }
  /** WhatsApp was opened with the message. The visitor still has to press send there. */
  | { status: "handed-over" };

/** Where a finished request goes. A backend can replace WhatsApp by implementing this. */
export interface BookingProvider {
  submit(draft: BookingDraft): Promise<BookingResult>;
}

export function whatsAppProvider(options: { number: string; demo: boolean; open: (url: string) => void }): BookingProvider {
  return {
    async submit(draft) {
      if (options.demo) return { status: "preview" };
      options.open(`https://wa.me/${options.number}?text=${encodeURIComponent(bookingMessage(draft))}`);
      return { status: "handed-over" };
    },
  };
}

export const bookingProvider = whatsAppProvider({
  number: salon.whatsapp,
  demo: salon.demo,
  open: (url) => window.location.assign(url),
});
