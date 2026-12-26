import { photo } from "@/config/photos";
import type { Audience } from "@/lib/audience";

export const SERVICE_IDS = ["haircut", "fade-beard", "colour", "treatment", "beauty", "bridal", "children"] as const;
export type ServiceId = (typeof SERVICE_IDS)[number];

export interface Service {
  id: ServiceId;
  name: string;
  detail: string;
  /** For example "From ₹500". While null, the row only offers "Ask the price". */
  price: string | null;
  /** A service without a photo gets one small line under the list. */
  image?: string;
  alt?: string;
}

/** The owner still has to confirm this menu. When they have, set this to true to remove the note. */
export const servicesConfirmed = false;

export const services: readonly Service[] = [
  {
    id: "haircut",
    name: "Haircut and styling",
    detail: "Women’s and men’s cuts, layers, fringes, blow-dry.",
    price: null,
    image: "/images/services/service-haircut.webp",
    alt: "Scissors trim wet black hair held straight between two fingers.",
  },
  {
    id: "fade-beard",
    name: "Fade and beard",
    detail: "Skin fades, tapers, textured crops, beard shaping.",
    price: null,
    image: "/images/services/service-fade-beard.webp",
    alt: "A barber guides clippers along a fade behind the ear.",
  },
  {
    id: "colour",
    name: "Hair colour",
    detail: "Global colour, highlights, grey coverage, fashion shades.",
    price: null,
    image: "/images/services/service-colour.webp",
    alt: "A gloved stylist brushes copper colour onto hair laid over foil.",
  },
  {
    id: "treatment",
    name: "Smoothening and treatments",
    detail: "Hair spa, keratin-style smoothening, repair care.",
    price: null,
    image: "/images/services/service-treatment.webp",
    alt: "A stylist smooths cream through wet hair at a basin.",
  },
  {
    id: "beauty",
    name: "Skin and beauty",
    detail: "Clean-ups, facials, threading and party makeup.",
    price: null,
    image: "/images/services/service-beauty.webp",
    alt: "A beautician stretches a fine thread across an eyebrow.",
  },
  {
    id: "bridal",
    name: "Wedding and occasion",
    detail: "Buns, gajra, open curls, bridal and groom styling.",
    price: null,
    image: "/images/services/service-bridal.webp",
    alt: "A stylist pins fresh jasmine around a low bridal bun.",
  },
  {
    id: "children",
    name: "Children’s haircut",
    detail: "Simple cuts for boys and girls.",
    price: null,
  },
];

/** The same menu in the order, words and photos that suit the visitor. */
const dressed: Record<"Women" | "Men", readonly (Partial<Service> & { id: ServiceId })[]> = {
  Women: [
    { id: "haircut", detail: "Cuts, layers, fringes, blow-dry." },
    { id: "colour" },
    { id: "treatment" },
    { id: "beauty" },
    { id: "bridal", detail: "Buns, gajra, open curls and bridal styling." },
    { id: "children" },
  ],
  Men: [
    { id: "fade-beard" },
    {
      id: "haircut",
      detail: "Short and long cuts, side parts, blow-dry.",
      image: photo("looks/look-side-part"),
      alt: "A low taper complements a classic side part.",
    },
    { id: "colour" },
    { id: "treatment" },
    { id: "beauty", detail: "Clean-ups, facials and threading." },
    {
      id: "bridal",
      detail: "Groom styling, with the beard shaped to match.",
      image: photo("looks/look-groom"),
      alt: "A groom wears swept-back hair and a trimmed beard above an ivory sherwani.",
    },
    { id: "children" },
  ],
};
export const servicesFor = (audience: Audience): readonly Service[] =>
  audience ? dressed[audience].map((change) => ({ ...services.find((s) => s.id === change.id)!, ...change })) : services;

export const serviceName = (id: ServiceId) => services.find((s) => s.id === id)!.name;
export const isServiceId = (value: unknown): value is ServiceId => SERVICE_IDS.includes(value as ServiceId);
