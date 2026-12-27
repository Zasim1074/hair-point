import type { Audience } from "@/lib/audience";
import { looks } from "./looks";
import type { ServiceId } from "./services";

const STYLE_IDS = ["long", "lob", "waves", "crop", "bun", "side", "slick", "tousled", "quiff", "flow", "classic", "undercut"] as const;
export type StyleId = (typeof STYLE_IDS)[number];
export type ShadeId = "black" | "espresso" | "chocolate" | "chestnut" | "mahogany" | "burgundy" | "copper" | "honey" | "ash";
export const TONE_IDS = ["fair", "wheatish", "dusky"] as const;
export type ToneId = (typeof TONE_IDS)[number];

export const styleNames: Record<StyleId, string> = {
  long: "Long and sleek",
  lob: "Blunt lob",
  waves: "Soft waves",
  crop: "Crop and fade",
  bun: "Bun and gajra",
  side: "Side part",
  slick: "Swept back",
  tousled: "Tousled waves",
  quiff: "Quiff",
  flow: "Wavy flow",
  classic: "Classic",
  undercut: "Slick undercut",
};

/** What the model is dressed for in the photos. */
export const occasions: Record<StyleId, string> = {
  long: "For festivals",
  lob: "For the office",
  waves: "For a casual day",
  crop: "For the weekend",
  bun: "For the wedding",
  side: "For the office",
  slick: "For the wedding",
  tousled: "For festivals",
  quiff: "For a party",
  flow: "For an evening out",
  classic: "For the office",
  undercut: "For the reception",
};

/** Button colours are a little brighter than the hair, so the dark shades stay readable. */
export const shades: Record<ShadeId, { name: string; swatch: string }> = {
  black: { name: "Natural black", swatch: "#0e0807" },
  espresso: { name: "Espresso", swatch: "#2c1a13" },
  chocolate: { name: "Chocolate", swatch: "#4a2415" },
  chestnut: { name: "Chestnut", swatch: "#74401f" },
  mahogany: { name: "Mahogany", swatch: "#6b2218" },
  burgundy: { name: "Burgundy", swatch: "#6d0e2c" },
  copper: { name: "Copper", swatch: "#b04a1c" },
  honey: { name: "Honey", swatch: "#b27c3c" },
  ash: { name: "Ash brown", swatch: "#6f5c4c" },
};
export const tones: Record<ToneId, { name: string; swatch: string }> = {
  fair: { name: "Fair", swatch: "#e6bd9a" },
  wheatish: { name: "Wheatish", swatch: "#c48d60" },
  dusky: { name: "Dusky", swatch: "#87573a" },
};

/** What suits whom, best first. From Indian hair colour guides (BBlunt, Nykaa, Garnier India, Urban Company), not studies: the salon's colourist should check it. */
const suits: Record<"Women" | "Men", Record<ToneId, readonly ShadeId[]>> = {
  Women: {
    fair: ["honey", "copper", "ash", "chocolate"],
    wheatish: ["burgundy", "mahogany", "chocolate", "honey"],
    dusky: ["chocolate", "mahogany", "burgundy", "black"],
  },
  Men: {
    fair: ["ash", "chestnut", "black"],
    wheatish: ["chestnut", "espresso", "ash"],
    dusky: ["espresso", "black", "chestnut"],
  },
};
/** Every shade with a photo in public/images/models/. */
const all: Record<"Women" | "Men", readonly ShadeId[]> = {
  Women: ["black", "chocolate", "mahogany", "burgundy", "copper", "honey", "ash"],
  Men: ["black", "espresso", "chestnut", "ash", "burgundy"],
};
/** The shades to offer for a style. Without a skin tone, all of them. */
export const shadesFor = (style: StyleId, tone: ToneId | null) => {
  const who = isMenStyle(style) ? "Men" : "Women";
  return tone ? suits[who][tone] : all[who];
};

export interface StudioLook {
  style: StyleId;
  shade: ShadeId;
}
export const defaultStudioLook: StudioLook = { style: "waves", shade: "burgundy" };

const menStyles: readonly StyleId[] = ["crop", "flow", "classic", "side", "quiff", "slick", "undercut", "tousled"];
export const isMenStyle = (style: StyleId) => menStyles.includes(style);
export const stylesFor = (audience: Audience): readonly StyleId[] =>
  audience === "Men" ? menStyles : audience === "Women" ? ["long", "lob", "waves", "bun"] : ["long", "lob", "waves", "flow", "crop", "bun", "quiff", "tousled"];

/** "waves-burgundy", as used in shared links. */
export const studioLookId = ({ style, shade }: StudioLook) => `${style}-${shade}`;

export function parseStudioLook(value: string | null | undefined): StudioLook | null {
  const [style, shade, ...rest] = (value ?? "").toLowerCase().split("-");
  if (rest.length || !STYLE_IDS.includes(style as StyleId) || !shadesFor(style as StyleId, null).includes(shade as ShadeId)) return null;
  return { style: style as StyleId, shade: shade as ShadeId };
}

export function serviceForStudioLook({ style, shade }: StudioLook): ServiceId {
  if (style === "crop") return "fade-beard";
  if (style === "bun") return "bridal";
  return shade === "black" ? "haircut" : "colour";
}

/** Name shown in the booking form for a lookbook photo or a studio look. Null if unknown. */
export function lookName(id: string): string | null {
  const photo = looks.find((l) => l.id === id);
  if (photo) return photo.name;
  const studio = parseStudioLook(id);
  return studio && `${styleNames[studio.style]}, ${shades[studio.shade].name.toLowerCase()}`;
}
