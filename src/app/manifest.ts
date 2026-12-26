import type { MetadataRoute } from "next";
import { salon } from "@/config/salon";
import { seo } from "@/content/seo";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: salon.name,
    description: seo.description,
    start_url: "/",
    display: "browser",
    background_color: "#2a2f31",
    theme_color: "#2a2f31",
    icons: [192, 512].map((size) => ({ src: `/brand/icon-${size}.png`, sizes: `${size}x${size}`, type: "image/png" })),
  };
}
