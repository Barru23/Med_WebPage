import { headers } from "next/headers";
import Link from "next/link";
import { defaultLocale, getT, isLocale } from "@/lib/i18n";

export default async function NotFound() {
  const requested = (await headers()).get("x-locale") ?? "";
  const locale = isLocale(requested) ? requested : defaultLocale;
  const t = getT(locale);
  return (
    <main id="main-content" className="mx-auto max-w-md px-5 py-20 text-center">
      <h1 className="font-display text-4xl">{t("notFound.title")}</h1>
      <p className="mt-3 font-body text-ink/70">{t("notFound.body")}</p>
      <Link href={`/${locale}`} className="admin-btn mt-6 inline-block">{t("notFound.home")}</Link>
    </main>
  );
}
