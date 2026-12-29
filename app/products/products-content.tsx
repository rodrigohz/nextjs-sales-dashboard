import { CategoryMarginChart } from "@/components/charts/category-margin-chart";
import { EmptyState } from "@/components/empty-state";
import { SortLink, sortAria } from "@/components/sort-link";
import { formatCurrency, formatNumber, formatPercent } from "@/lib/format";
import { filtersToSearchParams, type SearchParamsInput } from "@/lib/filters";
import { firstParam, resolveFilters } from "@/lib/page-params";
import {
  PRODUCT_SORT_KEYS,
  getCategoryMargins,
  getProductCategories,
  getProductMargins,
  type ProductSortKey,
} from "@/lib/queries/products";
import { CategoryFilter } from "./category-filter";

function parseSort(value: string | undefined): ProductSortKey {
  return PRODUCT_SORT_KEYS.includes(value as ProductSortKey)
    ? (value as ProductSortKey)
    : "revenue";
}

export async function ProductsContent({
  searchParams,
}: {
  searchParams: Promise<SearchParamsInput>;
}) {
  const { params, filters } = await resolveFilters(searchParams);
  const category = firstParam(params.category) ?? "";
  const sort = parseSort(firstParam(params.sort));
  const dir = firstParam(params.dir) === "asc" ? "asc" : "desc";
  const rows = getProductMargins(filters, { category, sort, dir });
  const categories = getCategoryMargins(filters);
  const categoryOptions = getProductCategories();

  function sortHref(key: ProductSortKey) {
    const nextDir = sort === key && dir === "desc" ? "asc" : "desc";
    const search = filtersToSearchParams(filters, {
      category: category || undefined,
      sort: key,
      dir: nextDir,
    });
    return `/products?${search.toString()}`;
  }

  return (
    <div className="space-y-4">
      <CategoryFilter categories={categoryOptions} value={category} />
      <article className="min-w-0 rounded-2xl border border-border bg-surface p-4 shadow-card">
        <h2 className="text-sm font-semibold">Margin by category</h2>
        <p className="mb-3 text-xs text-muted">Gross margin percent for the current filters</p>
        {categories.length === 0 ? (
          <EmptyState
            title="No product sales in this range"
            description="Adjust the date range or clear region and sales-rep filters."
          />
        ) : (
          <CategoryMarginChart data={categories} />
        )}
      </article>
      {rows.length === 0 ? (
        <EmptyState
          title="No products match these filters"
          description="Try another category or a wider date range."
        />
      ) : (
        <div
          className="overflow-x-auto rounded-2xl border border-border bg-surface shadow-card"
          tabIndex={0}
          role="region"
          aria-label="Product margin analysis"
        >
          <table className="min-w-full text-left text-sm">
            <caption className="sr-only">Product margin analysis</caption>
            <thead className="bg-surface-2 text-xs uppercase tracking-wide text-muted">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">SKU</th>
                <th scope="col" className="px-4 py-3 font-medium" aria-sort={sortAria(sort === "name", dir)}>
                  <SortLink href={sortHref("name")} label="Product" active={sort === "name"} dir={dir} />
                </th>
                <th scope="col" className="px-4 py-3 font-medium">Category</th>
                <th scope="col" className="px-4 py-3 text-right font-medium" aria-sort={sortAria(sort === "quantity", dir)}>
                  <SortLink href={sortHref("quantity")} label="Qty" active={sort === "quantity"} dir={dir} align="right" />
                </th>
                <th scope="col" className="px-4 py-3 text-right font-medium" aria-sort={sortAria(sort === "revenue", dir)}>
                  <SortLink href={sortHref("revenue")} label="Revenue" active={sort === "revenue"} dir={dir} align="right" />
                </th>
                <th scope="col" className="px-4 py-3 text-right font-medium">COGS</th>
                <th scope="col" className="px-4 py-3 text-right font-medium" aria-sort={sortAria(sort === "margin", dir)}>
                  <SortLink href={sortHref("margin")} label="Margin $" active={sort === "margin"} dir={dir} align="right" />
                </th>
                <th scope="col" className="whitespace-nowrap px-4 py-3 text-right font-medium" aria-sort={sortAria(sort === "marginPct", dir)}>
                  <SortLink href={sortHref("marginPct")} label="Margin %" active={sort === "marginPct"} dir={dir} align="right" />
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-t border-border">
                  <td className="px-4 py-3 font-mono text-xs">{row.sku}</td>
                  <td className="px-4 py-3">{row.name}</td>
                  <td className="px-4 py-3 text-muted">{row.category}</td>
                  <td className="px-4 py-3 text-right">{formatNumber(row.quantity)}</td>
                  <td className="px-4 py-3 text-right">{formatCurrency(row.revenue)}</td>
                  <td className="px-4 py-3 text-right">{formatCurrency(row.cogs)}</td>
                  <td className="px-4 py-3 text-right">{formatCurrency(row.margin)}</td>
                  <td className="px-4 py-3 text-right">{formatPercent(row.marginPct)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
