import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { pctChange, previousPeriod } from "@/lib/filters";
import { toCsv } from "@/lib/csv";
import { getCustomers, getCustomerDetail, getCustomerOrders } from "@/lib/queries/customers";
import {
  getKpiSnapshot,
  getOverviewKpis,
  getRevenueTrend,
  getSalesByRegion,
  getTopProducts,
} from "@/lib/queries/overview";
import { getCategoryMargins, getProductMargins } from "@/lib/queries/products";
import { runReport } from "@/lib/queries/reports";
import { createTestDb } from "./helpers";

describe("query and aggregation layer", () => {
  const ctx = createTestDb();

  beforeAll(() => {
    expect(ctx.bounds.start).toBe("2025-01-01");
    expect(ctx.bounds.end).toBe("2026-12-28");
  });

  afterAll(() => {
    ctx.cleanup();
  });

  it("computes KPI revenue as the sum of discounted line amounts", () => {
    const kpis = getKpiSnapshot(ctx.filters, ctx.db);
    const expected = ctx.db
      .prepare(
        `
        SELECT
          ROUND(SUM(l.quantity * l.unit_price * (1 - l.discount_pct / 100.0)), 2) AS revenue,
          COUNT(DISTINCT o.id) AS orders
        FROM sales_orders o
        JOIN sales_order_lines l ON l.order_id = o.id
        WHERE o.status != 'cancelled'
          AND o.order_date >= ?
          AND o.order_date <= ?
      `,
      )
      .get(ctx.filters.from, ctx.filters.to) as { revenue: number; orders: number };

    expect(kpis.orders).toBe(expected.orders);
    expect(kpis.revenue).toBeCloseTo(expected.revenue, 2);
    expect(kpis.grossMargin).toBeCloseTo(kpis.revenue - kpis.cogs, 6);
    expect(kpis.averageOrderValue).toBeCloseTo(kpis.revenue / kpis.orders, 6);
  });

  it("excludes cancelled orders from revenue", () => {
    const cancelled = ctx.db
      .prepare(
        `
        SELECT COALESCE(SUM(l.quantity * l.unit_price * (1 - l.discount_pct / 100.0)), 0) AS revenue
        FROM sales_orders o
        JOIN sales_order_lines l ON l.order_id = o.id
        WHERE o.status = 'cancelled'
          AND o.order_date >= ?
          AND o.order_date <= ?
      `,
      )
      .get(ctx.filters.from, ctx.filters.to) as { revenue: number };

    const allStatuses = ctx.db
      .prepare(
        `
        SELECT COALESCE(SUM(l.quantity * l.unit_price * (1 - l.discount_pct / 100.0)), 0) AS revenue
        FROM sales_orders o
        JOIN sales_order_lines l ON l.order_id = o.id
        WHERE o.order_date >= ?
          AND o.order_date <= ?
      `,
      )
      .get(ctx.filters.from, ctx.filters.to) as { revenue: number };

    const kpis = getKpiSnapshot(ctx.filters, ctx.db);
    expect(cancelled.revenue).toBeGreaterThan(0);
    expect(kpis.revenue).toBeCloseTo(allStatuses.revenue - cancelled.revenue, 2);
  });

  it("applies region filters to KPI totals", () => {
    const northeast = getKpiSnapshot({ ...ctx.filters, regionId: 1 }, ctx.db);
    const all = getKpiSnapshot(ctx.filters, ctx.db);
    expect(northeast.revenue).toBeGreaterThan(0);
    expect(northeast.revenue).toBeLessThan(all.revenue);
    expect(northeast.orders).toBeLessThan(all.orders);
  });

  it("builds a contiguous monthly revenue trend", () => {
    const trend = getRevenueTrend(ctx.filters, ctx.db);
    expect(trend.length).toBeGreaterThan(6);
    const summed = trend.reduce((total, point) => total + point.revenue, 0);
    const kpis = getKpiSnapshot(ctx.filters, ctx.db);
    expect(summed).toBeCloseTo(kpis.revenue, 2);
    expect(trend[0]?.month <= trend[trend.length - 1]!.month).toBe(true);
  });

  it("ranks top products and regions by revenue", () => {
    const products = getTopProducts(ctx.filters, 5, ctx.db);
    const regions = getSalesByRegion(ctx.filters, ctx.db);
    expect(products).toHaveLength(5);
    expect(products[0]!.revenue).toBeGreaterThanOrEqual(products[1]!.revenue);
    expect(regions.length).toBe(5);
    expect(regions.reduce((total, row) => total + row.revenue, 0)).toBeCloseTo(
      getKpiSnapshot(ctx.filters, ctx.db).revenue,
      2,
    );
  });

  it("returns period-over-period KPI deltas", () => {
    const overview = getOverviewKpis(ctx.filters, ctx.db);
    const previous = previousPeriod(ctx.filters);
    expect(previous.to < ctx.filters.from).toBe(true);
    expect(overview.previous.orders).toBeGreaterThan(0);
    expect(overview.revenueChange).toBe(
      pctChange(overview.revenue, overview.previous.revenue),
    );
  });

  it("sorts and searches customers", () => {
    const byRevenue = getCustomers(ctx.filters, { sort: "revenue", dir: "desc" }, ctx.db);
    const searched = getCustomers(ctx.filters, { q: "Harborline" }, ctx.db);
    expect(byRevenue.length).toBeGreaterThan(10);
    expect(byRevenue[0]!.revenue).toBeGreaterThanOrEqual(byRevenue[1]!.revenue);
    expect(searched).toHaveLength(1);
    expect(searched[0]?.name).toBe("Harborline Fabrication");
  });

  it("loads customer detail and order history", () => {
    const customer = getCustomerDetail(1, ctx.db);
    const orders = getCustomerOrders(1, ctx.filters, ctx.db);
    expect(customer?.code).toBe("C0001");
    expect(orders.length).toBeGreaterThan(0);
    expect(orders[0]!.orderDate >= orders[orders.length - 1]!.orderDate).toBe(true);
  });

  it("calculates product and category margins", () => {
    const products = getProductMargins(ctx.filters, { sort: "marginPct", dir: "desc" }, ctx.db);
    const categories = getCategoryMargins(ctx.filters, ctx.db);
    expect(products.length).toBeGreaterThan(20);
    expect(products[0]!.marginPct).toBeGreaterThanOrEqual(products[1]!.marginPct);
    expect(categories.length).toBeGreaterThan(3);
    const revenue = categories.reduce((total, row) => total + row.revenue, 0);
    expect(revenue).toBeCloseTo(getKpiSnapshot(ctx.filters, ctx.db).revenue, 2);
  });

  it("runs each named report and can serialize CSV", () => {
    const report = runReport("sales-by-rep", ctx.filters, ctx.db);
    expect(report.rows.length).toBe(10);
    const csv = toCsv(report.columns, report.rows);
    expect(csv.split("\n")[0]).toContain("Sales rep");
    expect(csv.split("\n").length).toBe(report.rows.length + 1);
  });
});
