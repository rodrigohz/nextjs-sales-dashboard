import type Database from "better-sqlite3";
import { getDb } from "@/lib/db/client";
import type { DashboardFilters } from "@/lib/filters";
import { LINE_COGS_SQL, LINE_REVENUE_SQL, orderFilterSql } from "./sql";

export const PRODUCT_SORT_KEYS = [
  "name",
  "revenue",
  "quantity",
  "marginPct",
  "margin",
] as const;

export type ProductSortKey = (typeof PRODUCT_SORT_KEYS)[number];

export type ProductMarginRow = {
  id: number;
  sku: string;
  name: string;
  category: string;
  uom: string;
  quantity: number;
  revenue: number;
  cogs: number;
  margin: number;
  marginPct: number;
};

export type CategoryMargin = {
  category: string;
  revenue: number;
  margin: number;
  marginPct: number;
};

const SORT_SQL: Record<ProductSortKey, string> = {
  name: "p.name",
  revenue: "revenue",
  quantity: "quantity",
  marginPct: "marginPct",
  margin: "margin",
};

export function getProductMargins(
  filters: DashboardFilters,
  options: { category?: string; sort?: ProductSortKey; dir?: "asc" | "desc" } = {},
  db: Database.Database = getDb(),
): ProductMarginRow[] {
  const { where, params } = orderFilterSql(filters);
  const sort = options.sort && SORT_SQL[options.sort] ? options.sort : "revenue";
  const dir = options.dir === "asc" ? "ASC" : "DESC";
  const category = options.category?.trim() || null;

  const sql = `
    SELECT
      p.id,
      p.sku,
      p.name,
      p.category,
      p.uom,
      COALESCE(SUM(l.quantity), 0) AS quantity,
      COALESCE(SUM(${LINE_REVENUE_SQL}), 0) AS revenue,
      COALESCE(SUM(${LINE_COGS_SQL}), 0) AS cogs,
      COALESCE(SUM(${LINE_REVENUE_SQL}) - SUM(${LINE_COGS_SQL}), 0) AS margin,
      CASE
        WHEN SUM(${LINE_REVENUE_SQL}) = 0 THEN 0
        ELSE (SUM(${LINE_REVENUE_SQL}) - SUM(${LINE_COGS_SQL})) * 100.0
             / SUM(${LINE_REVENUE_SQL})
      END AS marginPct
    FROM products p
    JOIN sales_order_lines l ON l.product_id = p.id
    JOIN sales_orders o ON o.id = l.order_id
    JOIN customers c ON c.id = o.customer_id
    WHERE ${where}
      AND (@category IS NULL OR p.category = @category)
    GROUP BY p.id
    ORDER BY ${SORT_SQL[sort]} ${dir}, p.name ASC
  `;

  return db.prepare(sql).all({ ...params, category }) as ProductMarginRow[];
}

export function getCategoryMargins(
  filters: DashboardFilters,
  db: Database.Database = getDb(),
): CategoryMargin[] {
  const { where, params } = orderFilterSql(filters);
  const sql = `
    SELECT
      p.category,
      COALESCE(SUM(${LINE_REVENUE_SQL}), 0) AS revenue,
      COALESCE(SUM(${LINE_REVENUE_SQL}) - SUM(${LINE_COGS_SQL}), 0) AS margin,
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
    GROUP BY p.category
    ORDER BY revenue DESC
  `;
  return db.prepare(sql).all(params) as CategoryMargin[];
}

export function getProductCategories(db: Database.Database = getDb()): string[] {
  const rows = db
    .prepare("SELECT DISTINCT category FROM products ORDER BY category")
    .all() as { category: string }[];
  return rows.map((row) => row.category);
}
