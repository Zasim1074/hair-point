import type { Metadata, Viewport } from "next";
import { Anek_Latin, Rozha_One } from "next/font/google";
import { ActionBar } from "@/components/action-bar";
import { BookingProvider } from "@/components/booking/booking-context";
import { Nav } from "@/components/nav";
import { salon, siteUrl } from "@/config/salon";
import { seo } from "@/content/seo";
import "./globals.css";

// Devanagari is only used in the footer, so its file is left out of the preload.
const rozha = Rozha_One({ weight: "400", subsets: ["latin"], display: "swap", variable: "--font-rozha" });
const anek = Anek_Latin({ subsets: ["latin"], display: "swap", variable: "--font-anek" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: seo.title, template: `%s | ${salon.name}` },
  description: seo.description,
  applicationName: salon.name,
  alternates: { canonical: "./" },
  robots: salon.demo ? { index: false, follow: false } : { index: true, follow: true },
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: salon.name,
    title: seo.title,
    description: seo.description,
    images: [{ url: "/brand/og-image.jpg", width: 1200, height: 630, alt: "Hair Point, Kamla Nagar, Delhi" }],
  },
  twitter: { card: "summary_large_image" },
  icons: {
    icon: [
      { url: "/brand/favicon.ico", sizes: "48x48" },
      { url: "/brand/monogram.svg", type: "image/svg+xml" },
    ],
    apple: "/brand/apple-touch-icon.png",
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = { themeColor: "#a3172a", viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" data-scroll-behavior="smooth" className={`${rozha.variable} ${anek.variable}`}>
      <body>
        <a href="#main" className="btn fixed top-2 left-2 z-50 -translate-y-20 focus:translate-y-0">
          Skip to content
        </a>
        <BookingProvider>
          <Nav />
          {children}
          <ActionBar />
        </BookingProvider>
      </body>
    </html>
  );
}
