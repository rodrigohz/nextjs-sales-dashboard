import type Database from "better-sqlite3";
import { getDb } from "@/lib/db/client";
import type { DashboardFilters } from "@/lib/filters";
import { LINE_COGS_SQL, LINE_REVENUE_SQL, orderFilterSql } from "./sql";

export const REPORT_TYPES = [
  "sales-by-customer",
  "sales-by-product",
  "sales-by-region",
  "sales-by-rep",
  "order-register",
] as const;

export type ReportType = (typeof REPORT_TYPES)[number];

export type ReportDefinition = {
  id: ReportType;
  title: string;
  description: string;
};

export const REPORTS: ReportDefinition[] = [
  {
    id: "sales-by-customer",
    title: "Sales by customer",
    description: "Revenue, orders, and margin rolled up to each billed account.",
  },
  {
    id: "sales-by-product",
    title: "Sales by product",
    description: "Units, revenue, cost, and gross margin by SKU.",
  },
  {
    id: "sales-by-region",
    title: "Sales by region",
    description: "Territory performance for the selected date range.",
  },
  {
    id: "sales-by-rep",
    title: "Sales by sales rep",
    description: "Book of business by account owner, including order count.",
  },
  {
    id: "order-register",
    title: "Order register",
    description: "Document-level listing of sales orders, similar to an ERP sales analysis.",
  },
];

export type ReportResult = {
  columns: { key: string; label: string; align?: "left" | "right" }[];
  rows: Record<string, string | number | null>[];
};

function isReportType(value: string | undefined): value is ReportType {
  return Boolean(value && (REPORT_TYPES as readonly string[]).includes(value));
}

export function parseReportType(value: string | undefined): ReportType {
  return isReportType(value) ? value : "sales-by-customer";
}

export function runReport(
  type: ReportType,
  filters: DashboardFilters,
  db: Database.Database = getDb(),
): ReportResult {
  switch (type) {
    case "sales-by-customer":
      return salesByCustomer(filters, db);
    case "sales-by-product":
      return salesByProduct(filters, db);
    case "sales-by-region":
      return salesByRegion(filters, db);
    case "sales-by-rep":
      return salesByRep(filters, db);
    case "order-register":
      return orderRegister(filters, db);
  }
}

function salesByCustomer(filters: DashboardFilters, db: Database.Database): ReportResult {
  const { where, params } = orderFilterSql(filters);
  const sql = `
    SELECT
      c.code AS customerCode,
      c.name AS customer,
      r.name AS region,
      sr.name AS salesRep,
      COUNT(DISTINCT o.id) AS orders,
      ROUND(SUM(${LINE_REVENUE_SQL}), 2) AS revenue,
      ROUND(SUM(${LINE_COGS_SQL}), 2) AS cogs,
      ROUND(SUM(${LINE_REVENUE_SQL}) - SUM(${LINE_COGS_SQL}), 2) AS margin
    FROM sales_orders o
    JOIN customers c ON c.id = o.customer_id
    JOIN regions r ON r.id = c.region_id
    JOIN sales_reps sr ON sr.id = o.sales_rep_id
    JOIN sales_order_lines l ON l.order_id = o.id
    WHERE ${where}
    GROUP BY c.id
    ORDER BY revenue DESC
  `;
  return {
    columns: [
      { key: "customerCode", label: "Code" },
      { key: "customer", label: "Customer" },
      { key: "region", label: "Region" },
      { key: "salesRep", label: "Sales rep" },
      { key: "orders", label: "Orders", align: "right" },
      { key: "revenue", label: "Revenue", align: "right" },
      { key: "cogs", label: "COGS", align: "right" },
      { key: "margin", label: "Margin", align: "right" },
    ],
    rows: db.prepare(sql).all(params) as ReportResult["rows"],
  };
}

function salesByProduct(filters: DashboardFilters, db: Database.Database): ReportResult {
  const { where, params } = orderFilterSql(filters);
  const sql = `
    SELECT
      p.sku,
      p.name AS product,
      p.category,
      SUM(l.quantity) AS quantity,
      ROUND(SUM(${LINE_REVENUE_SQL}), 2) AS revenue,
      ROUND(SUM(${LINE_COGS_SQL}), 2) AS cogs,
      ROUND(SUM(${LINE_REVENUE_SQL}) - SUM(${LINE_COGS_SQL}), 2) AS margin
    FROM sales_orders o
    JOIN customers c ON c.id = o.customer_id
    JOIN sales_order_lines l ON l.order_id = o.id
    JOIN products p ON p.id = l.product_id
    WHERE ${where}
    GROUP BY p.id
    ORDER BY revenue DESC
  `;
  return {
    columns: [
      { key: "sku", label: "SKU" },
      { key: "product", label: "Product" },
      { key: "category", label: "Category" },
      { key: "quantity", label: "Qty", align: "right" },
      { key: "revenue", label: "Revenue", align: "right" },
      { key: "cogs", label: "COGS", align: "right" },
      { key: "margin", label: "Margin", align: "right" },
    ],
    rows: db.prepare(sql).all(params) as ReportResult["rows"],
  };
}

function salesByRegion(filters: DashboardFilters, db: Database.Database): ReportResult {
  const { where, params } = orderFilterSql(filters);
  const sql = `
    SELECT
      r.code AS regionCode,
      r.name AS region,
      COUNT(DISTINCT o.id) AS orders,
      COUNT(DISTINCT c.id) AS customers,
      ROUND(SUM(${LINE_REVENUE_SQL}), 2) AS revenue,
      ROUND(SUM(${LINE_REVENUE_SQL}) - SUM(${LINE_COGS_SQL}), 2) AS margin
    FROM sales_orders o
    JOIN customers c ON c.id = o.customer_id
    JOIN regions r ON r.id = c.region_id
    JOIN sales_order_lines l ON l.order_id = o.id
    WHERE ${where}
    GROUP BY r.id
    ORDER BY revenue DESC
  `;
  return {
    columns: [
      { key: "regionCode", label: "Code" },
      { key: "region", label: "Region" },
      { key: "orders", label: "Orders", align: "right" },
      { key: "customers", label: "Customers", align: "right" },
      { key: "revenue", label: "Revenue", align: "right" },
      { key: "margin", label: "Margin", align: "right" },
    ],
    rows: db.prepare(sql).all(params) as ReportResult["rows"],
  };
}

function salesByRep(filters: DashboardFilters, db: Database.Database): ReportResult {
  const { where, params } = orderFilterSql(filters);
  const sql = `
    SELECT
      sr.name AS salesRep,
      r.name AS region,
      COUNT(DISTINCT o.id) AS orders,
      COUNT(DISTINCT c.id) AS customers,
      ROUND(SUM(${LINE_REVENUE_SQL}), 2) AS revenue,
      ROUND(SUM(${LINE_REVENUE_SQL}) - SUM(${LINE_COGS_SQL}), 2) AS margin
    FROM sales_orders o
    JOIN customers c ON c.id = o.customer_id
    JOIN sales_reps sr ON sr.id = o.sales_rep_id
    JOIN regions r ON r.id = sr.region_id
    JOIN sales_order_lines l ON l.order_id = o.id
    WHERE ${where}
    GROUP BY sr.id
    ORDER BY revenue DESC
  `;
  return {
    columns: [
      { key: "salesRep", label: "Sales rep" },
      { key: "region", label: "Region" },
      { key: "orders", label: "Orders", align: "right" },
      { key: "customers", label: "Customers", align: "right" },
      { key: "revenue", label: "Revenue", align: "right" },
      { key: "margin", label: "Margin", align: "right" },
    ],
    rows: db.prepare(sql).all(params) as ReportResult["rows"],
  };
}

function orderRegister(filters: DashboardFilters, db: Database.Database): ReportResult {
  const { where, params } = orderFilterSql(filters);
  const sql = `
    SELECT
      o.order_number AS orderNumber,
      o.order_date AS orderDate,
      o.status,
      c.name AS customer,
      sr.name AS salesRep,
      r.name AS region,
      COUNT(l.id) AS lines,
      ROUND(SUM(${LINE_REVENUE_SQL}), 2) AS revenue
    FROM sales_orders o
    JOIN customers c ON c.id = o.customer_id
    JOIN sales_reps sr ON sr.id = o.sales_rep_id
    JOIN regions r ON r.id = c.region_id
    JOIN sales_order_lines l ON l.order_id = o.id
    WHERE ${where}
    GROUP BY o.id
    ORDER BY o.order_date DESC, o.id DESC
    LIMIT 500
  `;
  return {
    columns: [
      { key: "orderNumber", label: "Order" },
      { key: "orderDate", label: "Date" },
      { key: "status", label: "Status" },
      { key: "customer", label: "Customer" },
      { key: "salesRep", label: "Sales rep" },
      { key: "region", label: "Region" },
      { key: "lines", label: "Lines", align: "right" },
      { key: "revenue", label: "Revenue", align: "right" },
    ],
    rows: db.prepare(sql).all(params) as ReportResult["rows"],
  };
}
