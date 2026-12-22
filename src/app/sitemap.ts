import type { MetadataRoute } from "next";
import { getDb } from "@/lib/db";
import { LEGAL_NAV } from "@/lib/legal";
import { defaultLocale, locales } from "@/lib/locales";
import { languageUrls, siteBase } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = await siteBase();
  const db = await getDb();
  const [{ results: departments }, { results: activities }] = await Promise.all([
    db.prepare(`SELECT slug FROM department`).all<{ slug: string }>(),
    db
      .prepare(
        `SELECT a.slug FROM activity a
          JOIN activity_edition ae ON ae.id = a.current_edition_id
         WHERE ae.published = 1 AND ae.ends_at IS NOT NULL AND a.archived = 0`,
      )
      .all<{ slug: string }>(),
  ]);
  const pages = [
    { path: "", changeFrequency: "daily" as const, priority: 1 },
    ...departments.map(({ slug }) => ({
      path: `/d/${slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...activities.map(({ slug }) => ({
      path: `/a/${slug}`,
      changeFrequency: "daily" as const,
      priority: 0.9,
    })),
  ];
  return [
    ...pages.flatMap(({ path, ...page }) =>
      locales.map((locale) => ({
        url: `${base}/${locale}${path}`,
        ...page,
        alternates: { languages: languageUrls(base, path) },
      })),
    ),
    // The legal texts exist in Catalan only.
    ...LEGAL_NAV.map(({ slug }) => ({
      url: `${base}/${defaultLocale}/legal/${slug}`,
      changeFrequency: "yearly" as const,
      priority: 0.2,
    })),
  ];
}
