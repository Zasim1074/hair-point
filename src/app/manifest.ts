import type { MetadataRoute } from "next";
import { salon } from "@/config/salon";
import { seo } from "@/content/seo";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: salon.name,
    description: seo.description,
    start_url: "/",
    display: "browser",
    background_color: "#a3172a",
    theme_color: "#a3172a",
    icons: [192, 512].map((size) => ({ src: `/brand/icon-${size}.png`, sizes: `${size}x${size}`, type: "image/png" })),
  };
}
