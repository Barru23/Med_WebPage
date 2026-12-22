import type { Locale } from "@/lib/locales";

/**
 * Pick a localised content column with Catalan fallback.
 * pick(activity, "title", "es") → activity.title_es || activity.title_ca.
 *
 * Lives apart from i18n.ts so client components can use it without shipping
 * the three message dictionaries to the phone.
 */
export function pick<T extends object>(
  row: T,
  base: string,
  locale: Locale,
): string {
  const record = row as Record<string, unknown>;
  const localized = record[`${base}_${locale}`];
  if (typeof localized === "string" && localized.trim() !== "") return localized;
  const fallback = record[`${base}_ca`];
  return typeof fallback === "string" ? fallback : "";
}
