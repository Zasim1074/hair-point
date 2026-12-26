import type { Metadata } from "next";
import { BookingForm } from "@/components/booking/booking-form";
import { ReadBookingLink } from "@/components/booking/read-booking-link";
import { Footer } from "@/components/sections";

export const metadata: Metadata = {
  title: "Book a chair",
  description: "Request an appointment at Hair Point, Kamla Nagar. Pick a service, a day and a time, and the salon replies on WhatsApp.",
};

export default function BookPage() {
  return (
    <>
      <main id="main" data-bar="hide" className="relative bg-panel px-gutter pt-[120px] pb-section min-[900px]:pt-[150px]">
        <div className="mx-auto max-w-[1360px]">
          <h1 className="headline">Your chair, your time.</h1>
          <p className="mt-4 mb-11 max-w-[46ch] text-[18px]">
            Pick a service and a slot. Your request goes to the salon on WhatsApp and they reply to confirm.
          </p>
          <ReadBookingLink />
          <BookingForm />
        </div>
      </main>
      <Footer />
    </>
  );
}
