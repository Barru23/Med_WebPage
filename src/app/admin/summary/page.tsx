import Link from "next/link";
import { getSummary } from "@/lib/admin/queries";
import { STATUS_LABELS } from "@/lib/admin/labels";
import type { SummaryActivity } from "@/lib/admin/summary";
import { requireAdminPage } from "@/lib/auth";
import { formatDate, formatPrice } from "@/lib/format";

export const dynamic = "force-dynamic";

const euros = (cents: number) => formatPrice(cents, "ca");

function salesHref(slug: string, edition: string | null): string {
  return `/admin/sales/${slug}${edition ? `?edition=${encodeURIComponent(edition)}` : ""}`;
}

function monthLabel(month: string): string {
  return new Intl.DateTimeFormat("ca-ES", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${month}-01T00:00:00Z`));
}

function state(activity: SummaryActivity): string {
  if (activity.archived) return "Arxivada";
  if (!activity.is_current) return "Edició anterior";
  if (!activity.published) return "Esborrany";
  return activity.ended ? "Acabada" : "Publicada";
}

const HEAD = "border-b border-ink text-left uppercase tracking-widest text-ink/70";

export default async function SummaryPage() {
  await requireAdminPage();
  const { totals, activities, months, recent } = await getSummary();
  const best = Math.max(1, ...months.map((month) => month.revenue_cents));

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="font-display text-3xl tracking-tight">Resum</h1>

      <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          ["Ingressos", euros(totals.revenue_cents)],
          ["Unitats venudes", totals.units],
          ["Comandes pagades", totals.orders],
          ["Reemborsat", euros(totals.refunded_cents)],
        ].map(([label, value]) => (
          <div key={label} className="admin-card flex flex-col-reverse justify-end p-4 text-center">
            <dt className="admin-label !mb-0">{label}</dt>
            <dd className="font-display text-2xl sm:text-3xl">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-2 font-mono text-xs text-ink/70">
        Tots els ingressos d’aquesta pàgina són de comandes pagades, sense les despeses de gestió i
        amb els reemborsaments ja restats. Per això no coincideixen amb el total de Stripe.
      </p>

      <section className="mt-10">
        <h2 className="admin-label">Per mesos</h2>
        {months.length === 0 ? (
          <p className="font-mono text-sm text-ink/70">Encara no hi ha vendes.</p>
        ) : (
          <table className="w-full border-collapse font-mono text-xs">
            <thead>
              <tr className={HEAD}>
                <th className="py-2 pr-3">Mes</th>
                <th className="w-full py-2" aria-hidden />
                <th className="py-2 pl-3 text-right">Comandes</th>
                <th className="py-2 pl-3 text-right">Ingressos</th>
              </tr>
            </thead>
            <tbody>
              {months.map((month) => (
                <tr key={month.month}>
                  <th scope="row" className="whitespace-nowrap py-2 pr-3 text-left font-normal">
                    {monthLabel(month.month)}
                  </th>
                  <td aria-hidden className="border-l border-ink/40">
                    <div
                      className="h-3 rounded-r bg-ink"
                      style={{ width: `${(month.revenue_cents / best) * 100}%` }}
                    />
                  </td>
                  <td className="py-2 pl-3 text-right tabular-nums">{month.orders}</td>
                  <td className="whitespace-nowrap py-2 pl-3 text-right tabular-nums">
                    {euros(month.revenue_cents)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section className="mt-10">
        <h2 className="admin-label">Per activitat</h2>
        <table className="w-full border-collapse font-mono text-xs">
          <thead>
            <tr className={HEAD}>
              <th className="py-2 pr-3">Activitat</th>
              <th className="py-2 pl-3 text-right">Unitats</th>
              <th className="py-2 pl-3 text-right">Ingressos</th>
            </tr>
          </thead>
          <tbody>
            {activities.map((activity) => (
              <tr key={activity.id} className="border-b border-sand">
                <td className="py-2 pr-3">
                  <Link
                    href={salesHref(activity.slug, activity.edition)}
                    className="inline-block py-1 font-body text-sm font-semibold underline decoration-sand underline-offset-4 outline-none hover:decoration-signal focus-visible:ring-2 focus-visible:ring-signal"
                  >
                    {activity.title_ca}
                  </Link>
                  <span className="block text-ink/70">
                    {activity.edition} · {state(activity)}
                  </span>
                </td>
                <td className="py-2 pl-3 text-right tabular-nums">{activity.units}</td>
                <td className="whitespace-nowrap py-2 pl-3 text-right tabular-nums">
                  {euros(activity.revenue_cents)}
                </td>
              </tr>
            ))}
            {activities.length === 0 && (
              <tr>
                <td colSpan={3} className="py-4 text-center text-ink/70">
                  Encara no hi ha cap activitat.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </section>

      <section className="mt-10">
        <h2 className="admin-label">Últimes comandes</h2>
        <ul className="border-t border-ink font-mono text-xs">
          {recent.map((order) => (
            <li key={order.id} className="flex justify-between gap-3 border-b border-sand py-2">
              <div className="min-w-0">
                <p className="break-words font-body text-sm font-semibold">{order.buyer_name}</p>
                <Link
                  href={salesHref(order.slug, order.edition)}
                  className="inline-block py-1 underline decoration-sand underline-offset-4 outline-none hover:decoration-signal focus-visible:ring-2 focus-visible:ring-signal"
                >
                  {order.title_ca} ×{order.units}
                </Link>
                <p className="text-ink/70">{formatDate(order.created_at, "ca")}</p>
              </div>
              <div className="shrink-0 text-right">
                <p className="tabular-nums">{euros(order.net_cents)}</p>
                <p className="mt-1 text-ink/70">{STATUS_LABELS[order.status] ?? order.status}</p>
                {order.dispute_status === "open" && <p>Disputa oberta</p>}
              </div>
            </li>
          ))}
          {recent.length === 0 && (
            <li className="py-4 text-center text-ink/70">Encara no hi ha comandes.</li>
          )}
        </ul>
      </section>
    </div>
  );
}
