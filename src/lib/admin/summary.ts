// The money rules behind the Resum screen. No imports, so the tests run these
// exact statements against the real schema.

/**
 * What an order leaves for the promotion: the service fee and anything
 * refunded taken out. The same rule getSales() applies to a single activity,
 * so the summary and the sales screens always add up. Requires alias `o`.
 */
export const NET_CENTS = `MAX(o.total_cents - o.fee_cents - o.refunded_cents, 0)`;

const UNITS = `(SELECT COALESCE(SUM(oi.quantity), 0) FROM order_item oi WHERE oi.order_id = o.id)`;

export const TOTALS_SQL = `
  SELECT COUNT(CASE WHEN o.status = 'paid' THEN 1 END) AS orders,
         COALESCE(SUM(CASE WHEN o.status = 'paid' THEN ${UNITS} END), 0) AS units,
         COALESCE(SUM(CASE WHEN o.status = 'paid' THEN ${NET_CENTS} END), 0) AS revenue_cents,
         COALESCE(SUM(o.refunded_cents), 0) AS refunded_cents
    FROM "order" o`;

/** Every edition of every activity, past and archived ones included. */
export const ACTIVITIES_SQL = `
  SELECT ae.id, a.slug, a.title_ca, ae.label AS edition, a.archived, ae.published,
         ae.id = a.current_edition_id AS is_current,
         ae.ends_at IS NOT NULL AND ae.ends_at < datetime('now') AS ended,
         COUNT(o.id) AS orders,
         COALESCE(SUM(${UNITS}), 0) AS units,
         COALESCE(SUM(${NET_CENTS}), 0) AS revenue_cents
    FROM activity_edition ae
    JOIN activity a ON a.id = ae.activity_id
    LEFT JOIN "order" o ON o.activity_edition_id = ae.id AND o.status = 'paid'
   GROUP BY ae.id
   ORDER BY revenue_cents DESC, units DESC, a.title_ca, ae.label`;

/** Paid orders by UTC hour: fine enough to land in the right Girona month. */
export const HOURS_SQL = `
  SELECT substr(COALESCE(o.paid_at, o.created_at), 1, 13) || ':00:00' AS hour,
         COUNT(*) AS orders,
         SUM(${NET_CENTS}) AS revenue_cents
    FROM "order" o WHERE o.status = 'paid'
   GROUP BY 1 ORDER BY 1`;

/** Cancelled orders are mostly checkouts nobody finished, so they stay out. */
export const RECENT_SQL = `
  SELECT o.id, o.buyer_name, o.status, o.dispute_status, o.created_at,
         a.slug, a.title_ca, ae.label AS edition,
         ${UNITS} AS units, ${NET_CENTS} AS net_cents
    FROM "order" o
    JOIN activity a ON a.id = o.activity_id
    LEFT JOIN activity_edition ae ON ae.id = o.activity_edition_id
   WHERE o.status != 'cancelled'
   ORDER BY o.created_at DESC, o.id LIMIT 10`;

export interface SummaryTotals {
  orders: number;
  units: number;
  revenue_cents: number;
  refunded_cents: number;
}

export interface SummaryActivity {
  id: string;
  slug: string;
  title_ca: string;
  edition: string;
  archived: number;
  published: number;
  is_current: number;
  ended: number;
  orders: number;
  units: number;
  revenue_cents: number;
}

export interface SummaryOrder {
  id: string;
  buyer_name: string;
  status: string;
  dispute_status: string;
  created_at: string;
  slug: string;
  title_ca: string;
  edition: string | null;
  units: number;
  net_cents: number;
}

export interface MonthRow {
  month: string; // "2026-12"
  orders: number;
  revenue_cents: number;
}

/**
 * Add hours up into local months, oldest first. Months without sales in
 * between are kept at zero: skipping them would hide the gap.
 */
export function byMonth(
  hours: Array<{ hour: string; orders: number; revenue_cents: number }>,
  toLocal: (utc: string) => string,
): MonthRow[] {
  const months: MonthRow[] = [];
  for (const row of hours) {
    const month = toLocal(row.hour).slice(0, 7);
    let last = months.at(-1);
    while (last && last.month < month) {
      const [year, number] = last.month.split("-").map(Number);
      const next = number === 12 ? `${year + 1}-01` : `${year}-${String(number + 1).padStart(2, "0")}`;
      last = { month: next, orders: 0, revenue_cents: 0 };
      months.push(last);
    }
    if (!last) {
      last = { month, orders: 0, revenue_cents: 0 };
      months.push(last);
    }
    last.orders += row.orders;
    last.revenue_cents += row.revenue_cents;
  }
  return months;
}
