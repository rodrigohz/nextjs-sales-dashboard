import Link from "next/link";
import { EmptyState } from "@/components/empty-state";
import { SortLink, sortAria } from "@/components/sort-link";
import { StatusBadge } from "@/components/status-badge";
import { formatCurrency, formatDate, formatNumber, formatPercent } from "@/lib/format";
import { filtersToSearchParams, type SearchParamsInput } from "@/lib/filters";
import { firstParam, resolveFilters } from "@/lib/page-params";
import {
  CUSTOMER_SORT_KEYS,
  getCustomers,
  type CustomerSortKey,
} from "@/lib/queries/customers";
import { CustomerSearch } from "./customer-search";

function parseSort(value: string | undefined): CustomerSortKey {
  return CUSTOMER_SORT_KEYS.includes(value as CustomerSortKey)
    ? (value as CustomerSortKey)
    : "revenue";
}

export async function CustomersContent({
  searchParams,
}: {
  searchParams: Promise<SearchParamsInput>;
}) {
  const { params, filters } = await resolveFilters(searchParams);
  const q = firstParam(params.q) ?? "";
  const sort = parseSort(firstParam(params.sort));
  const dir = firstParam(params.dir) === "asc" ? "asc" : "desc";
  const rows = getCustomers(filters, { q, sort, dir });

  function sortHref(key: CustomerSortKey) {
    const nextDir = sort === key && dir === "desc" ? "asc" : "desc";
    const search = filtersToSearchParams(filters, {
      q: q || undefined,
      sort: key,
      dir: nextDir,
    });
    return `/customers?${search.toString()}`;
  }

  return (
    <div className="space-y-4">
      <CustomerSearch initialQuery={q} />
      {rows.length === 0 ? (
        <EmptyState
          title="No customers match these filters"
          description="Try a broader date range, another region, or a different search term."
        />
      ) : (
        <div
          className="overflow-x-auto rounded-2xl border border-border bg-surface shadow-card"
          tabIndex={0}
          role="region"
          aria-label="Customer sales summary"
        >
          <table className="min-w-full text-left text-sm">
            <caption className="sr-only">Customer sales summary</caption>
            <thead className="bg-surface-2 text-xs uppercase tracking-wide text-muted">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium" aria-sort={sortAria(sort === "name", dir)}>
                  <SortLink href={sortHref("name")} label="Customer" active={sort === "name"} dir={dir} />
                </th>
                <th scope="col" className="px-4 py-3 font-medium">Region</th>
                <th scope="col" className="px-4 py-3 font-medium">Sales rep</th>
                <th scope="col" className="px-4 py-3 font-medium">Status</th>
                <th scope="col" className="px-4 py-3 text-right font-medium" aria-sort={sortAria(sort === "orders", dir)}>
                  <SortLink href={sortHref("orders")} label="Orders" active={sort === "orders"} dir={dir} align="right" />
                </th>
                <th scope="col" className="px-4 py-3 text-right font-medium" aria-sort={sortAria(sort === "revenue", dir)}>
                  <SortLink href={sortHref("revenue")} label="Revenue" active={sort === "revenue"} dir={dir} align="right" />
                </th>
                <th scope="col" className="px-4 py-3 text-right font-medium" aria-sort={sortAria(sort === "marginPct", dir)}>
                  <SortLink href={sortHref("marginPct")} label="Margin" active={sort === "marginPct"} dir={dir} align="right" />
                </th>
                <th scope="col" className="px-4 py-3 font-medium" aria-sort={sortAria(sort === "lastOrder", dir)}>
                  <SortLink href={sortHref("lastOrder")} label="Last order" active={sort === "lastOrder"} dir={dir} />
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const detailQuery = filtersToSearchParams(filters).toString();
                return (
                  <tr key={row.id} className="border-t border-border hover:bg-surface-2/70">
                    <td className="px-4 py-3">
                      <Link
                        href={`/customers/${row.id}?${detailQuery}`}
                        className="font-medium text-accent hover:underline"
                      >
                        {row.name}
                      </Link>
                      <p className="text-xs text-muted">
                        {row.code} · {row.industry} · {row.city}, {row.state}
                      </p>
                    </td>
                    <td className="px-4 py-3">{row.region}</td>
                    <td className="px-4 py-3">{row.salesRep}</td>
                    <td className="px-4 py-3">
                      <StatusBadge value={row.status} />
                    </td>
                    <td className="px-4 py-3 text-right">{formatNumber(row.orders)}</td>
                    <td className="px-4 py-3 text-right">{formatCurrency(row.revenue)}</td>
                    <td className="px-4 py-3 text-right">{formatPercent(row.marginPct)}</td>
                    <td className="px-4 py-3">{row.lastOrder ? formatDate(row.lastOrder) : "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
