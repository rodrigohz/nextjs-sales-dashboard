import type Database from "better-sqlite3";
import { getDb } from "@/lib/db/client";
import type { DashboardFilters } from "@/lib/filters";
import { LINE_COGS_SQL, LINE_REVENUE_SQL, orderFilterSql } from "./sql";

export const CUSTOMER_SORT_KEYS = [
  "name",
  "revenue",
  "orders",
  "marginPct",
  "lastOrder",
] as const;

export type CustomerSortKey = (typeof CUSTOMER_SORT_KEYS)[number];

export type CustomerRow = {
  id: number;
  code: string;
  name: string;
  industry: string;
  city: string;
  state: string;
  region: string;
  salesRep: string;
  status: string;
  orders: number;
  revenue: number;
  marginPct: number;
  lastOrder: string | null;
};

export type CustomerDetail = {
  id: number;
  code: string;
  name: string;
  industry: string;
  city: string;
  state: string;
  region: string;
  salesRep: string;
  creditLimit: number;
  status: string;
  createdOn: string;
};

export type CustomerOrder = {
  id: number;
  orderNumber: string;
  orderDate: string;
  status: string;
  lines: number;
  revenue: number;
  marginPct: number;
};

const SORT_SQL: Record<CustomerSortKey, string> = {
  name: "c.name",
  revenue: "revenue",
  orders: "orders",
  marginPct: "marginPct",
  lastOrder: "lastOrder",
};

export function getCustomers(
  filters: DashboardFilters,
  options: { q?: string; sort?: CustomerSortKey; dir?: "asc" | "desc" } = {},
  db: Database.Database = getDb(),
): CustomerRow[] {
  const { where, params } = orderFilterSql(filters);
  const sort = options.sort && SORT_SQL[options.sort] ? options.sort : "revenue";
  const dir = options.dir === "asc" ? "ASC" : "DESC";
  const search = options.q?.trim();

  const sql = `
    SELECT
      c.id,
      c.code,
      c.name,
      c.industry,
      c.city,
      c.state,
      r.name AS region,
      sr.name AS salesRep,
      c.status,
      COUNT(DISTINCT o.id) AS orders,
      COALESCE(SUM(${LINE_REVENUE_SQL}), 0) AS revenue,
      CASE
        WHEN SUM(${LINE_REVENUE_SQL}) = 0 THEN 0
        ELSE (SUM(${LINE_REVENUE_SQL}) - SUM(${LINE_COGS_SQL})) * 100.0
             / SUM(${LINE_REVENUE_SQL})
      END AS marginPct,
      MAX(o.order_date) AS lastOrder
    FROM customers c
    JOIN regions r ON r.id = c.region_id
    JOIN sales_reps sr ON sr.id = c.sales_rep_id
    JOIN sales_orders o ON o.customer_id = c.id
    JOIN sales_order_lines l ON l.order_id = o.id
    WHERE ${where}
      AND (@q IS NULL OR c.name LIKE @q OR c.code LIKE @q OR c.city LIKE @q)
    GROUP BY c.id
    ORDER BY ${SORT_SQL[sort]} ${dir}, c.name ASC
  `;

  return db.prepare(sql).all({
    ...params,
    q: search ? `%${search}%` : null,
  }) as CustomerRow[];
}

export function getCustomerDetail(
  customerId: number,
  db: Database.Database = getDb(),
): CustomerDetail | null {
  const sql = `
    SELECT
      c.id,
      c.code,
      c.name,
      c.industry,
      c.city,
      c.state,
      r.name AS region,
      sr.name AS salesRep,
      c.credit_limit AS creditLimit,
      c.status,
      c.created_on AS createdOn
    FROM customers c
    JOIN regions r ON r.id = c.region_id
    JOIN sales_reps sr ON sr.id = c.sales_rep_id
    WHERE c.id = @customerId
  `;
  return (db.prepare(sql).get({ customerId }) as CustomerDetail | undefined) ?? null;
}

export function getCustomerOrders(
  customerId: number,
  filters: DashboardFilters,
  db: Database.Database = getDb(),
): CustomerOrder[] {
  const { where, params } = orderFilterSql(filters);
  const sql = `
    SELECT
      o.id,
      o.order_number AS orderNumber,
      o.order_date AS orderDate,
      o.status,
      COUNT(l.id) AS lines,
      COALESCE(SUM(${LINE_REVENUE_SQL}), 0) AS revenue,
      CASE
        WHEN SUM(${LINE_REVENUE_SQL}) = 0 THEN 0
        ELSE (SUM(${LINE_REVENUE_SQL}) - SUM(${LINE_COGS_SQL})) * 100.0
             / SUM(${LINE_REVENUE_SQL})
      END AS marginPct
    FROM sales_orders o
    JOIN customers c ON c.id = o.customer_id
    JOIN sales_order_lines l ON l.order_id = o.id
    WHERE ${where}
      AND o.customer_id = @customerId
    GROUP BY o.id
    ORDER BY o.order_date DESC, o.id DESC
  `;
  return db.prepare(sql).all({ ...params, customerId }) as CustomerOrder[];
}

export function getCustomerKpis(
  customerId: number,
  filters: DashboardFilters,
  db: Database.Database = getDb(),
) {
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
      AND o.customer_id = @customerId
  `;
  const row = db.prepare(sql).get({ ...params, customerId }) as {
    revenue: number;
    cogs: number;
    orders: number;
  };
  const revenue = row?.revenue ?? 0;
  const cogs = row?.cogs ?? 0;
  const orders = row?.orders ?? 0;
  return {
    revenue,
    orders,
    grossMarginPct: revenue === 0 ? 0 : ((revenue - cogs) / revenue) * 100,
    averageOrderValue: orders === 0 ? 0 : revenue / orders,
  };
}
