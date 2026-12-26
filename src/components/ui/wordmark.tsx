import { salon } from "@/config/salon";

/** Decorative giant wordmark, drawn as live text so it stays sharp at any size. */
export const GiantWordmark = () => (
  <p aria-hidden="true" className="-ml-[0.02em] font-display text-[20.2vw] leading-[0.86] tracking-[-0.045em] whitespace-nowrap">
    {salon.name}
  </p>
);
