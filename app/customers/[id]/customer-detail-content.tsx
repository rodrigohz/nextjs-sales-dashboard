import Link from "next/link";
import { notFound } from "next/navigation";
import { EmptyState } from "@/components/empty-state";
import { KpiCard } from "@/components/kpi-card";
import { PageHeader } from "@/components/page-header";
import { StatusBadge } from "@/components/status-badge";
import { formatCurrency, formatDate, formatNumber, formatPercent } from "@/lib/format";
import { filtersToSearchParams, type SearchParamsInput } from "@/lib/filters";
import { resolveFilters } from "@/lib/page-params";
import {
  getCustomerDetail,
  getCustomerKpis,
  getCustomerOrders,
} from "@/lib/queries/customers";

export async function CustomerDetailContent({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<SearchParamsInput>;
}) {
  const { id } = await params;
  const customerId = Number(id);
  if (!Number.isInteger(customerId) || customerId <= 0) notFound();

  const customer = getCustomerDetail(customerId);
  if (!customer) notFound();

  const { filters } = await resolveFilters(searchParams);
  const kpis = getCustomerKpis(customerId, filters);
  const orders = getCustomerOrders(customerId, filters);
  const backQuery = filtersToSearchParams(filters).toString();

  return (
    <div className="space-y-4">
      <p>
        <Link href={`/customers?${backQuery}`} className="text-sm text-accent hover:underline">
          ← Back to customers
        </Link>
      </p>
      <PageHeader
        title={customer.name}
        description={`${customer.code} · ${customer.industry} · ${customer.city}, ${customer.state} · ${customer.region}`}
      />
      <div className="flex flex-wrap gap-3 text-sm text-muted">
        <StatusBadge value={customer.status} />
        <span>Owner: {customer.salesRep}</span>
        <span>Credit limit: {formatCurrency(customer.creditLimit)}</span>
        <span>Customer since {formatDate(customer.createdOn)}</span>
      </div>
      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Revenue" value={formatCurrency(kpis.revenue)} change={null} hint="Selected period" />
        <KpiCard label="Orders" value={formatNumber(kpis.orders)} change={null} hint="Selected period" />
        <KpiCard
          label="Gross margin"
          value={formatPercent(kpis.grossMarginPct)}
          change={null}
          hint="Selected period"
        />
        <KpiCard
          label="Average order value"
          value={formatCurrency(kpis.averageOrderValue)}
          change={null}
          hint="Selected period"
        />
      </section>
      {orders.length === 0 ? (
        <EmptyState
          title="No orders in this range"
          description="This account has no sales documents for the current filters."
        />
      ) : (
        <div
          className="overflow-x-auto rounded-2xl border border-border bg-surface shadow-card"
          tabIndex={0}
          role="region"
          aria-label={`Order history for ${customer.name}`}
        >
          <table className="min-w-full text-left text-sm">
            <caption className="sr-only">Order history for {customer.name}</caption>
            <thead className="bg-surface-2 text-xs uppercase tracking-wide text-muted">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">Order</th>
                <th scope="col" className="px-4 py-3 font-medium">Date</th>
                <th scope="col" className="px-4 py-3 font-medium">Status</th>
                <th scope="col" className="px-4 py-3 text-right font-medium">Lines</th>
                <th scope="col" className="px-4 py-3 text-right font-medium">Revenue</th>
                <th scope="col" className="px-4 py-3 text-right font-medium">Margin</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id} className="border-t border-border">
                  <td className="px-4 py-3 font-mono text-xs">{order.orderNumber}</td>
                  <td className="px-4 py-3">{formatDate(order.orderDate)}</td>
                  <td className="px-4 py-3">
                    <StatusBadge value={order.status} />
                  </td>
                  <td className="px-4 py-3 text-right">{formatNumber(order.lines)}</td>
                  <td className="px-4 py-3 text-right">{formatCurrency(order.revenue)}</td>
                  <td className="px-4 py-3 text-right">{formatPercent(order.marginPct)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
