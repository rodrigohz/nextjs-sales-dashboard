import type { DashboardFilters } from "@/lib/filters";

export type SqlParams = Record<string, string | number>;

export function orderFilterSql(filters: DashboardFilters): {
  where: string;
  params: SqlParams;
} {
  const clauses = [
    "o.status != 'cancelled'",
    "o.order_date >= @from",
    "o.order_date <= @to",
  ];
  const params: SqlParams = {
    from: filters.from,
    to: filters.to,
  };

  if (filters.regionId) {
    clauses.push("c.region_id = @regionId");
    params.regionId = filters.regionId;
  }

  if (filters.repId) {
    clauses.push("o.sales_rep_id = @repId");
    params.repId = filters.repId;
  }

  return { where: clauses.join("\n    AND "), params };
}

/** Line revenue after discount. Used across every sales report. */
export const LINE_REVENUE_SQL =
  "l.quantity * l.unit_price * (1 - l.discount_pct / 100.0)";

export const LINE_COGS_SQL = "l.quantity * l.unit_cost";
