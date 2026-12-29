import type Database from "better-sqlite3";
import { getDb } from "@/lib/db/client";
import {
  pctChange,
  previousPeriod,
  type DashboardFilters,
} from "@/lib/filters";
import { LINE_COGS_SQL, LINE_REVENUE_SQL, orderFilterSql } from "./sql";

export type KpiSnapshot = {
  revenue: number;
  cogs: number;
  grossMargin: number;
  grossMarginPct: number;
  orders: number;
  averageOrderValue: number;
};

export type OverviewKpis = KpiSnapshot & {
  previous: KpiSnapshot;
  revenueChange: number | null;
  marginChange: number | null;
  ordersChange: number | null;
  aovChange: number | null;
};

export type TrendPoint = { month: string; revenue: number; orders: number };
export type TopProduct = {
  id: number;
  sku: string;
  name: string;
  category: string;
  revenue: number;
  quantity: number;
  marginPct: number;
};
export type RegionSales = {
  id: number;
  name: string;
  revenue: number;
  orders: number;
  marginPct: number;
};

function emptyKpis(): KpiSnapshot {
  return {
    revenue: 0,
    cogs: 0,
    grossMargin: 0,
    grossMarginPct: 0,
    orders: 0,
    averageOrderValue: 0,
  };
}

function toKpis(row: {
  revenue: number | null;
  cogs: number | null;
  orders: number | null;
}): KpiSnapshot {
  const revenue = row.revenue ?? 0;
  const cogs = row.cogs ?? 0;
  const orders = row.orders ?? 0;
  const grossMargin = revenue - cogs;
  return {
    revenue,
    cogs,
    grossMargin,
    grossMarginPct: revenue === 0 ? 0 : (grossMargin / revenue) * 100,
    orders,
    averageOrderValue: orders === 0 ? 0 : revenue / orders,
  };
}

export function getKpiSnapshot(
  filters: DashboardFilters,
  db: Database.Database = getDb(),
): KpiSnapshot {
  const { where, params } = orderFilterSql(filters);
  const sql = `
    SELECT
      COALESCE(SUM(${LINE_REVENUE_SQL}), 0) AS revenue,
      COALESCE(SUM(${LINE_COGS_SQL}), 0) AS cogs,
      COUNT(DISTINCT o.id) AS orders
    FROM sales_orders o
    JOIN customers c ON c.id = o.customer_id
    JOIN sales_order_lines l ON l.order_id = o.id
    WHERE ${where}
  `;
  const row = db.prepare(sql).get(params) as {
    revenue: number | null;
    cogs: number | null;
    orders: number | null;
  };
  return row ? toKpis(row) : emptyKpis();
}

export function getOverviewKpis(
  filters: DashboardFilters,
  db: Database.Database = getDb(),
): OverviewKpis {
  const current = getKpiSnapshot(filters, db);
  const previousRange = previousPeriod(filters);
  const previous = getKpiSnapshot(
    { ...filters, from: previousRange.from, to: previousRange.to },
    db,
  );

  return {
    ...current,
    previous,
    revenueChange: pctChange(current.revenue, previous.revenue),
    marginChange: pctChange(current.grossMarginPct, previous.grossMarginPct),
    ordersChange: pctChange(current.orders, previous.orders),
    aovChange: pctChange(current.averageOrderValue, previous.averageOrderValue),
  };
}

export function getRevenueTrend(
  filters: DashboardFilters,
  db: Database.Database = getDb(),
): TrendPoint[] {
  const { where, params } = orderFilterSql(filters);
  const sql = `
    SELECT
      substr(o.order_date, 1, 7) AS month,
      COALESCE(SUM(${LINE_REVENUE_SQL}), 0) AS revenue,
      COUNT(DISTINCT o.id) AS orders
    FROM sales_orders o
    JOIN customers c ON c.id = o.customer_id
    JOIN sales_order_lines l ON l.order_id = o.id
    WHERE ${where}
    GROUP BY substr(o.order_date, 1, 7)
    ORDER BY month
  `;
  return db.prepare(sql).all(params) as TrendPoint[];
}

export function getTopProducts(
  filters: DashboardFilters,
  limit = 8,
  db: Database.Database = getDb(),
): TopProduct[] {
  const { where, params } = orderFilterSql(filters);
  const sql = `
    SELECT
      p.id,
      p.sku,
      p.name,
      p.category,
      COALESCE(SUM(${LINE_REVENUE_SQL}), 0) AS revenue,
      COALESCE(SUM(l.quantity), 0) AS quantity,
      CASE
        WHEN SUM(${LINE_REVENUE_SQL}) = 0 THEN 0
        ELSE (SUM(${LINE_REVENUE_SQL}) - SUM(${LINE_COGS_SQL})) * 100.0
             / SUM(${LINE_REVENUE_SQL})
      END AS marginPct
    FROM sales_orders o
    JOIN customers c ON c.id = o.customer_id
    JOIN sales_order_lines l ON l.order_id = o.id
    JOIN products p ON p.id = l.product_id
    WHERE ${where}
    GROUP BY p.id
    ORDER BY revenue DESC
    LIMIT @limit
  `;
  return db.prepare(sql).all({ ...params, limit }) as TopProduct[];
}

export function getSalesByRegion(
  filters: DashboardFilters,
  db: Database.Database = getDb(),
): RegionSales[] {
  const { where, params } = orderFilterSql(filters);
  const sql = `
    SELECT
      r.id,
      r.name,
      COALESCE(SUM(${LINE_REVENUE_SQL}), 0) AS revenue,
      COUNT(DISTINCT o.id) AS orders,
      CASE
        WHEN SUM(${LINE_REVENUE_SQL}) = 0 THEN 0
        ELSE (SUM(${LINE_REVENUE_SQL}) - SUM(${LINE_COGS_SQL})) * 100.0
             / SUM(${LINE_REVENUE_SQL})
      END AS marginPct
    FROM sales_orders o
    JOIN customers c ON c.id = o.customer_id
    JOIN regions r ON r.id = c.region_id
    JOIN sales_order_lines l ON l.order_id = o.id
    WHERE ${where}
    GROUP BY r.id
    ORDER BY revenue DESC
  `;
  return db.prepare(sql).all(params) as RegionSales[];
}
