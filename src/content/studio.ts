import type { Audience } from "@/lib/audience";
import { looks } from "./looks";
import type { ServiceId } from "./services";

export const STYLE_IDS = ["long", "lob", "waves", "crop", "bun", "side", "slick"] as const;
export type StyleId = (typeof STYLE_IDS)[number];
export const SHADE_IDS = ["black", "chocolate", "burgundy", "copper", "honey"] as const;
export type ShadeId = (typeof SHADE_IDS)[number];

export const styleNames: Record<StyleId, string> = {
  long: "Long and sleek",
  lob: "Blunt lob",
  waves: "Soft waves",
  crop: "Crop and fade",
  bun: "Bun and gajra",
  side: "Side part",
  slick: "Swept back",
};

/** Button colours are a little brighter than the hair, so the dark shades stay readable. */
export const shades: Record<ShadeId, { name: string; swatch: string }> = {
  black: { name: "Black", swatch: "#0e0807" },
  chocolate: { name: "Chocolate", swatch: "#4a2415" },
  burgundy: { name: "Burgundy", swatch: "#6d0e22" },
  copper: { name: "Copper", swatch: "#a8431a" },
  honey: { name: "Honey", swatch: "#a86c30" },
};

export interface StudioLook {
  style: StyleId;
  shade: ShadeId;
}
export const defaultStudioLook = (audience: Audience): StudioLook => (audience === "Men" ? { style: "crop", shade: "chocolate" } : { style: "waves", shade: "burgundy" });

const menStyles: readonly StyleId[] = ["crop", "side", "slick"];
export const isMenStyle = (style: StyleId) => menStyles.includes(style);
export const stylesFor = (audience: Audience): readonly StyleId[] =>
  audience === "Men" ? menStyles : audience === "Women" ? ["long", "lob", "waves", "bun"] : ["long", "lob", "waves", "crop", "bun"];

/** "waves-burgundy", as used in shared links. */
export const studioLookId = ({ style, shade }: StudioLook) => `${style}-${shade}`;

export function parseStudioLook(value: string | null | undefined): StudioLook | null {
  const [style, shade, ...rest] = (value ?? "").toLowerCase().split("-");
  if (rest.length || !STYLE_IDS.includes(style as StyleId) || !SHADE_IDS.includes(shade as ShadeId)) return null;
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
