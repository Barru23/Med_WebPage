import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { defaultLocale, getT, isLocale, pick, type Locale } from "@/lib/i18n";
import { getOrderReceipt } from "@/lib/queries";
import PendingRefresh from "./PendingRefresh";

export const dynamic = "force-dynamic";

// Buyer names live here: keep it out of search engines.
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: getT(isLocale(locale) ? locale : defaultLocale)("meta.orderTitle"),
    robots: { index: false, follow: false },
  };
}

export default async function OrderReceiptPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  if (!isLocale(locale)) notFound();
  const t = getT(locale);
  const l = locale as Locale;

  const order = await getOrderReceipt(id);
  if (!order) {
    return (
      <div className="mx-auto max-w-md px-5 py-16 text-center">
        <p className="font-mono text-sm text-ink/60">{t("order.notFound")}</p>
      </div>
    );
  }

  const activityTitle = pick(order, "activity_title", l);
  const state = order.dispute_status === "open" ? "disputed" : order.status;
  const pending = state === "pending";
  const statusKey = `order.${state}Banner`;

  return (
    <div className="mx-auto max-w-md px-5 py-10">
      {pending && <PendingRefresh />}
      <p className="font-mono text-[0.65rem] uppercase tracking-[0.25em] text-signal">
        {activityTitle}
      </p>
      <h1 className="mt-1 font-display text-3xl tracking-tight text-ink">
        {t("order.title")}
      </h1>
      <p className="mt-1 font-mono text-xs text-ink/60">{order.buyer_name}</p>

      <p
        className={`mt-4 inline-block border px-3 py-1 font-mono text-xs uppercase tracking-widest ${
          state === "paid" ? "border-ink text-ink" : "border-signal text-signal"
        }`}
      >
        {t(statusKey)}
      </p>

      {pending && <p className="mt-3 font-body text-sm text-ink/70">{t("ticket.pendingBody")}</p>}

      <h2 className="mt-8 font-mono text-[0.7rem] uppercase tracking-[0.2em] text-ink/70">
        {t("order.tickets")}
      </h2>
      <ul className="mt-3 divide-y divide-sand border-y border-sand">
        {order.items.map((item) => {
          const variantName = pick(item, "variant_name", l);
          return (
            <li key={item.ticket_code} className="flex items-center justify-between gap-3 py-3">
              <span className="font-body text-ink">
                {variantName}
                {item.quantity > 1 ? ` ×${item.quantity}` : ""}
              </span>
              <Link
                href={`/${locale}/t/${item.ticket_code}`}
                className="font-mono text-xs uppercase tracking-widest text-signal underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-signal"
              >
                {t("order.viewTicket")} →
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
