import type { Metadata } from "next";
import { Footer } from "@/components/sections";
import { salon } from "@/config/salon";

export const metadata: Metadata = { title: "Privacy", description: "What this website does with your details." };

const sections = [
  [
    "What you type in the booking form",
    "Your name, number and notes stay on your own device until you choose to send them. This website has no database and no account. The draft is kept in this browser tab, so you do not lose it if you close the form, and it is gone when you close the tab.",
  ],
  [
    "When you send a request",
    salon.demo
      ? "This is a demo, so nothing is sent. On the live site the button opens WhatsApp with your message ready, and nothing goes to the salon until you press send there."
      : "The button opens WhatsApp with your message ready. Nothing goes to the salon until you press send there. After that, WhatsApp’s own privacy policy applies.",
  ],
  [
    "Cookies and tracking",
    "None. There are no analytics, advertising tags or tracking cookies on this site. Your browser remembers one thing between visits: whether you chose Women, Men or Unisex, so we do not ask again. It never leaves your device.",
  ],
  [
    "Links to other sites",
    "The directions, reviews and Instagram links open Google and Instagram, which follow their own policies.",
  ],
] as const;

export default function PrivacyPage() {
  return (
    <>
      <main id="main" className="on-light bg-talc px-gutter pt-[120px] pb-section text-ink min-[900px]:pt-[150px]">
        <div className="mx-auto max-w-[1360px]">
          <h1 className="headline">Your details stay yours.</h1>
          <div className="mt-12 grid max-w-[64ch] gap-9">
            {sections.map(([title, text]) => (
              <section key={title}>
                <h2 className="text-[28px]">{title}</h2>
                <p className="mt-2.5 text-[18px]">{text}</p>
              </section>
            ))}
            <section>
              <h2 className="text-[28px]">Questions</h2>
              <p className="mt-2.5 text-[18px]">
                Call the salon on{" "}
                <a href={`tel:${salon.phones[0].tel}`} className="underline underline-offset-4">
                  {salon.phones[0].label}
                </a>
                .
              </p>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
