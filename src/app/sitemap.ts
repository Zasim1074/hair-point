import type { MetadataRoute } from "next";
import { siteUrl } from "@/config/salon";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/book", "/privacy"].map((path) => ({ url: `${siteUrl}${path}` }));
}
