import { photo } from "@/config/photos";
import type { ServiceId } from "./services";

export const LOOK_FILTERS = ["All", "Women", "Men", "Children", "Colour", "Occasion"] as const;
export type LookFilter = (typeof LOOK_FILTERS)[number];

export interface Look {
  id: string;
  name: string;
  image: string;
  alt: string;
  tags: readonly Exclude<LookFilter, "All">[];
  /** Service chosen for the visitor when they ask for this look. */
  service: ServiceId;
}

const look = (id: string, name: string, alt: string, service: ServiceId, ...tags: Look["tags"]): Look => ({
  id,
  name,
  image: photo(`looks/look-${id}`),
  alt,
  tags,
  service,
});

/** There are no photos of children: this filter only says that the salon cuts their hair too. */
export const childrenCard = {
  title: "Children are welcome too.",
  text: "Tell us your child’s age and the cut you have in mind.",
  ask: "Ask about a child’s haircut",
};

/** Illustrations for the concept. Replace with the salon's own photos at launch. */
export const looksIllustrative = true;

export const looks: readonly Look[] = [
  look("bridal-bun", "Low bun with gajra", "A bride wears a low bun wrapped in jasmine beside a gold jhumka.", "bridal", "Women", "Occasion"),
  look("textured-crop", "Textured crop, mid fade", "A textured crop blends into a mid skin fade at the back.", "fade-beard", "Men"),
  look("copper-lob", "Copper lob", "A blunt copper lob ends at the collarbone.", "colour", "Women", "Colour"),
  look("natural-curls", "Natural curls", "Defined black curls frame a woman’s face in profile.", "haircut", "Women"),
  look("groom", "Groom, swept back", "A groom wears swept-back hair and a trimmed beard above an ivory sherwani.", "bridal", "Men", "Occasion"),
  look("burgundy-waves", "Burgundy waves", "Deep burgundy waves rest on a woman’s shoulders.", "colour", "Women", "Colour", "Occasion"),
  look("long-black", "Long and glassy", "Straight glossy black hair falls down a woman’s back to her waist.", "haircut", "Women"),
  look("fade-beard", "Fade with full beard", "A short fade meets a full beard with a sharply defined edge.", "fade-beard", "Men"),
  look("honey-lengths", "Honey lengths", "Honey balayage runs through long dark brown waves.", "colour", "Women", "Colour"),
  look("side-part", "Classic side part", "A low taper complements a classic side part.", "haircut", "Men"),
  look("chocolate-waves", "Chocolate waves", "Soft chocolate brown waves fall down a woman’s back.", "colour", "Women", "Colour"),
  look("curly-fade", "Curls with a high fade", "A man wears black curls above closely faded sides.", "fade-beard", "Men"),
];
