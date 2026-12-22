import type { MetadataRoute } from "next";
import { siteBase } from "@/lib/seo";

export const dynamic = "force-dynamic";

// Tickets (/t) and orders (/o) are not listed here on purpose: they carry
// noindex, and a crawler has to be able to fetch the page to see it.
export default async function robots(): Promise<MetadataRoute.Robots> {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api/"] }],
    sitemap: `${await siteBase()}/sitemap.xml`,
  };
}
