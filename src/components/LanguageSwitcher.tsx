"use client";

import { usePathname, useRouter } from "next/navigation";
import { locales, localeLabels, type Locale } from "@/lib/locales";

export default function LanguageSwitcher({
  currentLocale,
  label,
}: {
  currentLocale: Locale;
  label: string;
}) {
  const pathname = usePathname();
  const router = useRouter();

  function switchTo(next: Locale) {
    if (next === currentLocale) return;
    // Browser cookie mutation is the intended side effect of this user action.
    // eslint-disable-next-line react-hooks/immutability
    document.cookie = `NEXT_LOCALE=${next}; path=/; max-age=31536000; samesite=lax`;
    const parts = pathname.split("/");
    parts[1] = next; // replace the leading locale segment
    router.push(parts.join("/") || `/${next}`);
  }

  return (
    <nav aria-label={label} className="flex items-center font-mono text-xs">
      {locales.map((loc, i) => (
        <span key={loc} className="flex items-center">
          {i > 0 && <span aria-hidden className="text-sand">/</span>}
          <button
            type="button"
            onClick={() => switchTo(loc)}
            aria-current={loc === currentLocale ? "true" : undefined}
            // 44px tall to the thumb; the negative margin keeps the header as is.
            className={`-my-3.5 min-h-11 min-w-6 ${
              loc === currentLocale
                ? "text-signal"
                : "text-ink/70 transition-colors hover:text-ink"
            }`}
          >
            {localeLabels[loc]}
          </button>
        </span>
      ))}
    </nav>
  );
}
