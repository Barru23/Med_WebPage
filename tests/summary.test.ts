import { test } from "node:test";
import assert from "node:assert/strict";
import { migratedDb, seedActivity } from "./helpers/db.ts";
import { utcToWallTime } from "../src/lib/time.ts";
import {
  ACTIVITIES_SQL,
  HOURS_SQL,
  RECENT_SQL,
  TOTALS_SQL,
  byMonth,
} from "../src/lib/admin/summary.ts";

function shop() {
  const db = migratedDb();
  seedActivity(db);
  db.exec(`INSERT INTO activity_edition (id, activity_id, label, published)
             VALUES ('ed_old', 'act_1', 'Primavera', 1), ('ed_new', 'act_1', 'Tardor', 1);
           UPDATE activity SET current_edition_id = 'ed_new' WHERE id = 'act_1'`);
  const order = (
    id: string, edition: string, status: string, total: number, fee: number,
    refunded: number, paidAt: string | null, quantities: number[],
  ) => {
    db.prepare(
      `INSERT INTO "order" (id, activity_id, activity_edition_id, buyer_name, buyer_email,
                            total_cents, fee_cents, refunded_cents, status, paid_at, created_at)
       VALUES (?, 'act_1', ?, 'Anna', 'a@example.com', ?, ?, ?, ?, ?, COALESCE(?, '2026-12-01 10:00:00'))`,
    ).run(id, edition, total, fee, refunded, status, paidAt, paidAt);
    quantities.forEach((quantity, i) =>
      db.prepare(
        `INSERT INTO order_item (id, order_id, variant_id, quantity, ticket_code)
         VALUES (?, ?, 'var_bus', ?, ?)`,
      ).run(`${id}-${i}`, id, quantity, `${id}-${i}`),
    );
  };
  order("a", "ed_old", "paid", 5110, 110, 0, "2026-09-30 22:30:00", [1, 1]); // 1 October in Girona
  order("b", "ed_new", "paid", 2570, 70, 1000, "2026-12-05 10:00:00", [3]);
  order("c", "ed_new", "refunded", 2570, 70, 2570, "2026-12-06 10:00:00", [1]);
  order("d", "ed_new", "pending", 2570, 70, 0, null, [1]);
  order("e", "ed_new", "cancelled", 2570, 70, 0, null, [1]);
  return db;
}

test("totals count paid orders once, net of fees and refunds", () => {
  assert.deepEqual({ ...shop().prepare(TOTALS_SQL).get() }, {
    orders: 2, units: 5, revenue_cents: 5000 + 1500, refunded_cents: 3570,
  });
});

test("activities and months both add up to the total", () => {
  const db = shop();
  const activities = db.prepare(ACTIVITIES_SQL).all() as Array<{
    id: string; units: number; revenue_cents: number;
  }>;
  assert.deepEqual(
    activities.map((row) => [row.id, row.units, row.revenue_cents]),
    [["ed_old", 2, 5000], ["ed_new", 3, 1500]],
  );
  const months = byMonth(
    db.prepare(HOURS_SQL).all() as Parameters<typeof byMonth>[0],
    utcToWallTime,
  );
  assert.deepEqual(months, [
    { month: "2026-10", orders: 1, revenue_cents: 5000 },
    { month: "2026-11", orders: 0, revenue_cents: 0 },
    { month: "2026-12", orders: 1, revenue_cents: 1500 },
  ]);
});

test("the month gap crosses New Year", () => {
  const rows = ["2026-12-10 10:00:00", "2027-02-10 10:00:00"].map((hour) => ({
    hour, orders: 1, revenue_cents: 100,
  }));
  assert.deepEqual(byMonth(rows, (utc) => utc).map((row) => row.month), ["2026-12", "2027-01", "2027-02"]);
});

test("recent orders leave out abandoned checkouts", () => {
  const rows = shop().prepare(RECENT_SQL).all() as Array<{ id: string }>;
  assert.deepEqual(rows.map((row) => row.id), ["c", "b", "d", "a"]);
});
