import type { Audience } from "@/lib/audience";
import type { ServiceId } from "./services";

export interface Chapter {
  title: string;
  /** File in public/images/models/. */
  image: string;
  text: string;
  /** What "Ask for…" fills into the booking form. */
  ask?: { label: string; service: ServiceId; look: string };
  /** Scroll length of the chapter, in small viewport heights. */
  length: number;
}

const chapters: readonly Chapter[] = [
  {
    title: "Good hair has an address.",
    image: "story-long-black",
    text: "D-30, Bhatia Chowk, Kamla Nagar. Cuts, colour and styling for men and women.",
    length: 115,
  },
  {
    title: "It starts with one clean line.",
    image: "story-lob-black",
    text: "Blunt lob, long layers, a fringe or just the ends. Bring a photo, or describe it from the chair.",
    ask: { label: "Ask for this cut", service: "haircut", look: "lob-black" },
    length: 135,
  },
  {
    title: "Then colour that catches the sun.",
    image: "story-lob-copper",
    text: "Copper, burgundy, chocolate, honey. Pick your shade here and ask in the salon what your hair can take.",
    ask: { label: "Ask for this colour", service: "colour", look: "lob-copper" },
    length: 135,
  },
  {
    title: "Waves for the fest and the farewell.",
    image: "story-waves-chocolate",
    text: "Soft, brushed-out waves that move when you do. Made for North Campus evenings.",
    ask: { label: "Ask for these waves", service: "haircut", look: "waves-chocolate" },
    length: 125,
  },
  {
    title: "A crop with a proper fade.",
    image: "story-crop-black",
    text: "Texture on top, tight at the neck. Get the beard shaped in the same sitting.",
    ask: { label: "Ask for this fade", service: "fade-beard", look: "crop-black" },
    length: 125,
  },
  {
    title: "Shaadi season, sorted.",
    image: "story-bun-black",
    text: "A low bun wrapped in fresh gajra, for the bride, her sisters and the whole baraat side.",
    ask: { label: "Ask for this bun", service: "bridal", look: "bun-black" },
    length: 130,
  },
];
const [hero, , , , crop] = chapters as readonly [Chapter, Chapter, Chapter, Chapter, Chapter];

const women: readonly Chapter[] = [
  { ...hero, text: "D-30, Bhatia Chowk, Kamla Nagar. Cuts, colour and styling for women." },
  ...chapters.slice(1).filter((c) => c !== crop),
];

const men: readonly Chapter[] = [
  { ...hero, image: "story-natural-black", text: "D-30, Bhatia Chowk, Kamla Nagar. Cuts, fades, beards and colour for men." },
  { ...crop, length: 135 },
  {
    title: "Swept back, neat at the sides.",
    image: "story-slick-black",
    text: "Keep the length on top and taper the rest. Good for the office, better for the wedding after it.",
    ask: { label: "Ask for this style", service: "haircut", look: "slick-black" },
    length: 135,
  },
  {
    title: "Colour, but keep it quiet.",
    image: "story-slick-chocolate",
    text: "A soft chocolate that only shows when the light hits it. Ask in the salon what suits your hair.",
    ask: { label: "Ask for this colour", service: "colour", look: "slick-chocolate" },
    length: 130,
  },
];

export const chaptersFor = (audience: Audience) => (audience === "Men" ? men : audience === "Women" ? women : chapters);
