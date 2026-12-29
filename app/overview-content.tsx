import { TopProductsTable } from "@/components/top-products-table";
import { EmptyState } from "@/components/empty-state";
import { KpiCard } from "@/components/kpi-card";
import { CategoryMarginChart } from "@/components/charts/category-margin-chart";
import { RegionBarChart } from "@/components/charts/region-bar-chart";
import { RevenueTrendChart } from "@/components/charts/revenue-trend-chart";
import { formatCurrency, formatNumber, formatPercent } from "@/lib/format";
import { resolveFilters } from "@/lib/page-params";
import {
  getOverviewKpis,
  getRevenueTrend,
  getSalesByRegion,
  getTopProducts,
} from "@/lib/queries/overview";
import { getCategoryMargins } from "@/lib/queries/products";
import type { SearchParamsInput } from "@/lib/filters";

export async function OverviewContent({
  searchParams,
}: {
  searchParams: Promise<SearchParamsInput>;
}) {
  const { filters } = await resolveFilters(searchParams);
  const kpis = getOverviewKpis(filters);
  const trend = getRevenueTrend(filters);
  const topProducts = getTopProducts(filters);
  const regions = getSalesByRegion(filters);
  const categories = getCategoryMargins(filters);

  if (kpis.orders === 0) {
    return (
      <EmptyState
        title="No orders in this range"
        description="Widen the date range or clear region and sales-rep filters to see activity."
      />
    );
  }

  return (
    <div className="space-y-4">
      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="Key performance indicators">
        <KpiCard
          label="Revenue"
          value={formatCurrency(kpis.revenue)}
          change={kpis.revenueChange}
          hint="Invoiced and open sales, excluding cancellations"
        />
        <KpiCard
          label="Gross margin"
          value={formatPercent(kpis.grossMarginPct)}
          change={kpis.marginChange}
          hint={`${formatCurrency(kpis.grossMargin)} contribution after cost`}
        />
        <KpiCard
          label="Orders"
          value={formatNumber(kpis.orders)}
          change={kpis.ordersChange}
          hint="Distinct sales orders in the selected period"
        />
        <KpiCard
          label="Average order value"
          value={formatCurrency(kpis.averageOrderValue)}
          change={kpis.aovChange}
          hint="Revenue divided by order count"
        />
      </section>

      <section className="grid gap-4 xl:grid-cols-3">
        <article className="min-w-0 rounded-2xl border border-border bg-surface p-4 shadow-card xl:col-span-2">
          <h2 className="text-sm font-semibold">Revenue trend</h2>
          <p className="mb-3 text-xs text-muted">Monthly billed revenue for the current filters</p>
          <RevenueTrendChart data={trend} />
        </article>
        <article className="min-w-0 rounded-2xl border border-border bg-surface p-4 shadow-card">
          <h2 className="text-sm font-semibold">Sales by region</h2>
          <p className="mb-3 text-xs text-muted">Territory contribution</p>
          <RegionBarChart data={regions} />
        </article>
      </section>

      <section className="grid gap-4 xl:grid-cols-3">
        <article className="min-w-0 rounded-2xl border border-border bg-surface p-4 shadow-card xl:col-span-2">
          <h2 className="mb-3 text-sm font-semibold">Top products</h2>
          <TopProductsTable rows={topProducts} />
        </article>
        <article className="min-w-0 rounded-2xl border border-border bg-surface p-4 shadow-card">
          <h2 className="text-sm font-semibold">Margin by category</h2>
          <p className="mb-3 text-xs text-muted">Gross margin percent</p>
          <CategoryMarginChart data={categories} />
        </article>
      </section>
    </div>
  );
}
