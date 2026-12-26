import { AudienceDialog } from "@/components/audience-dialog";
import { Lookbook } from "@/components/lookbook/lookbook";
import { Booking, Craft, Faq, Footer, Rating, Stylists, Visit } from "@/components/sections";
import { Services } from "@/components/services";
import { Story } from "@/components/story";
import { Studio } from "@/components/studio";
import { salon, siteUrl } from "@/config/salon";
import { seo } from "@/content/seo";

/** Only confirmed facts. Hours and the Google rating are left out on purpose. */
const structuredData = {
  "@context": "https://schema.org",
  "@type": "HairSalon",
  name: salon.name,
  alternateName: salon.nameHindi,
  description: seo.description,
  url: siteUrl,
  image: `${siteUrl}/brand/og-image.jpg`,
  telephone: salon.phones.map((p) => p.tel),
  address: {
    "@type": "PostalAddress",
    streetAddress: salon.address.street,
    addressLocality: salon.address.city,
    postalCode: salon.address.postcode,
    addressCountry: "IN",
  },
  sameAs: [salon.links.instagram],
};

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
      <main id="main">
        <Story />
        <Services />
        <Studio />
        <Lookbook />
        <Craft />
        <Stylists />
        <Rating />
        <Booking />
        <Visit />
        <Faq />
      </main>
      <Footer />
      <AudienceDialog />
    </>
  );
}
