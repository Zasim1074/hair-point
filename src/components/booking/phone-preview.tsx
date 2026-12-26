import { HpMark } from "@/components/ui/hp-mark";
import { salon } from "@/config/salon";
import { clock } from "@/lib/booking/time";

const line = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round", strokeLinejoin: "round" } as const;

/** The request as it will look in WhatsApp on an iPhone. Only the message is real; the rest is a drawing. */
export function PhonePreview({ message, now }: { message: string; now: number | null }) {
  const time = now === null ? "9:41 AM" : clock(now);
  return (
    <section aria-label="Message preview" className="iphone">
      <div className="iphone-body">
        <i className="iphone-key" style={{ top: "18.5%", height: "3.6%" }} />
        <i className="iphone-key" style={{ top: "25%", height: "7%" }} />
        <i className="iphone-key" style={{ top: "33.6%", height: "7%" }} />
        <i className="iphone-key right" style={{ top: "29%", height: "11.2%" }} />
        <div className="iphone-screen">
          <div className="wa-top" aria-hidden="true">
            <div className="wa-status">
              <span>{time.split(" ")[0]}</span>
              <i />
              <svg viewBox="0 0 78 14" fill="currentColor">
                <path d="M0 9.2h3.2V13H0zM5 6.8h3.2V13H5zM10 4h3.2v9H10zM15 1h3.2v12H15z" />
                <path d="M33.5 2.6c2.6 0 5 1 6.8 2.7l1.3-1.4A11.7 11.7 0 0 0 33.5.7c-3.1 0-5.9 1.2-8.1 3.2l1.3 1.4a9.9 9.9 0 0 1 6.8-2.7Zm0 4.2c1.5 0 2.9.6 3.9 1.5l1.3-1.4a7.6 7.6 0 0 0-10.4 0l1.3 1.4c1-.9 2.4-1.5 3.9-1.5Zm0 4c-.8 0-1.4.3-1.9.8l1.9 2 1.9-2c-.5-.5-1.1-.8-1.9-.8Z" />
                <rect x="49.5" y="1" width="24" height="12" rx="3.6" fill="none" stroke="currentColor" opacity=".4" />
                <rect x="51.2" y="2.7" width="17" height="8.6" rx="2.2" />
                <path d="M75 5v4c.9-.3 1.5-1.1 1.5-2S75.9 5.3 75 5Z" opacity=".5" />
              </svg>
            </div>
            <div className="wa-head">
              <svg {...line} strokeWidth={2.3}>
                <path d="m15 5-7 7 7 7" />
              </svg>
              <span className="wa-face">
                <HpMark />
              </span>
              <span className="wa-name">
                <b>{salon.name}</b>
                tap here for contact info
              </span>
              <svg {...line}>
                <rect x="2.5" y="6.5" width="13" height="11" rx="3" />
                <path d="m15.5 11 5-3.2v8.4l-5-3.2" />
              </svg>
              <svg {...line}>
                <path d="M7.2 3.8 9.3 8 7.5 10c1.1 2.7 3.3 5 6.3 6.4l2.1-1.8 4.2 2.2c-.3 2.4-1.9 3.7-4.1 3.5C9.6 19.7 4.3 14.3 3.7 8c-.2-2.3 1.2-3.9 3.5-4.2Z" />
              </svg>
            </div>
          </div>
          <div className="wa-chat">
            <span className="wa-day" aria-hidden="true">
              Today
            </span>
            <div className="wa-bubble">
              <p data-testid="booking-message">{message}</p>
              <span className="wa-meta" aria-hidden="true">
                {time}
                {/* WhatsApp's own sign for "not sent yet". */}
                <svg {...line} strokeWidth={2}>
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 7v5l3 2" />
                </svg>
              </span>
            </div>
          </div>
          <div className="wa-type" aria-hidden="true">
            <svg {...line} strokeWidth={2}>
              <path d="M12 5v14M5 12h14" />
            </svg>
            <span>
              <svg {...line}>
                <path d="M20 12.5V8a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v8a4 4 0 0 0 4 4h4.5L20 12.5Zm0 0h-3.5a4 4 0 0 0-4 4V20" />
              </svg>
            </span>
            <svg {...line}>
              <path d="M8.5 6.5 10 4.5h4l1.5 2H18a3 3 0 0 1 3 3V16a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V9.5a3 3 0 0 1 3-3h2.5Z" />
              <circle cx="12" cy="12.5" r="3.5" />
            </svg>
            <svg {...line}>
              <rect x="9" y="3" width="6" height="11" rx="3" />
              <path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3" />
            </svg>
            <i />
          </div>
        </div>
      </div>
    </section>
  );
}
