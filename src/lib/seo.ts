import type { Metadata } from "next";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { defaultLocale, locales, type Locale } from "@/lib/locales";

const OG_LOCALE: Record<Locale, string> = { ca: "ca_ES", es: "es_ES", en: "en_GB" };
const DEFAULT_IMAGE = { url: "/og.png", width: 1200, height: 630, alt: "XIVARRI" };

/** Public origin without a trailing slash, from the PUBLIC_BASE_URL variable. */
export async function siteBase(): Promise<string> {
  const { env } = await getCloudflareContext({ async: true });
  return (env.PUBLIC_BASE_URL?.trim() || "https://xivarri.invalid").replace(/\/$/, "");
}

/** hreflang map for a path that exists in every language. */
export function languageUrls(base: string, path: string): Record<string, string> {
  return {
    ...Object.fromEntries(locales.map((locale) => [locale, `${base}/${locale}${path}`])),
    "x-default": `${base}/${defaultLocale}${path}`,
  };
}

/** One line, at most `max` characters, cut at a word. */
export function summarise(text: string, max = 160): string {
  const line = text.replace(/\s+/g, " ").trim();
  if (line.length <= max) return line;
  return `${line.slice(0, max - 1).replace(/\s+\S*$/, "")}…`;
}

/** Title, description, canonical, hreflang and share card for a public page. */
export async function publicMetadata({
  locale,
  path,
  title,
  description,
  image,
  catalanOnly = false,
}: {
  locale: Locale;
  path: string; // after the locale: "" for home, "/a/medigala"
  title: string;
  description: string;
  image?: string | null;
  catalanOnly?: boolean; // same Catalan text under every locale
}): Promise<Metadata> {
  const base = await siteBase();
  const canonical = `${base}/${catalanOnly ? defaultLocale : locale}${path}`;
  const images = image ? [{ url: new URL(image, base).href, alt: title }] : [DEFAULT_IMAGE];
  return {
    title,
    description,
    alternates: {
      canonical,
      languages: catalanOnly ? undefined : languageUrls(base, path),
    },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: "XIVARRI",
      locale: OG_LOCALE[catalanOnly ? defaultLocale : locale],
      type: "website",
      images,
    },
    twitter: { card: "summary_large_image", title, description, images },
  };
}
