import type { MetadataRoute } from "next";
import { siteUrl } from "@/config/salon";

/** Crawling stays allowed in demo mode, because a crawler has to read the page to see its noindex tag. */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" }, sitemap: `${siteUrl}/sitemap.xml` };
}
