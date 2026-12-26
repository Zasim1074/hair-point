"use client";

import Link from "next/link";
import { useBooking, type Prefill } from "./booking-context";

interface Props extends Prefill {
  children: React.ReactNode;
  className?: string;
  /** Runs before the sheet opens, for example to close a dialog. */
  before?: () => void;
}

/** Opens the booking sheet. Without JavaScript, or in a new tab, it goes to /book with the same choices. */
export function BookLink({ service, look, children, className, before }: Props) {
  const booking = useBooking();
  const query = new URLSearchParams({ ...(service && { service }), ...(look && { look }) }).toString();
  return (
    <Link
      href={query ? `/book?${query}` : "/book"}
      prefetch={false}
      className={className}
      onPointerEnter={booking.warm}
      onTouchStart={booking.warm}
      onFocus={booking.warm}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        before?.();
        booking.open({ service, look });
      }}
    >
      {children}
    </Link>
  );
}
