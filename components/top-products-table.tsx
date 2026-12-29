import { formatCurrency, formatNumber, formatPercent } from "@/lib/format";
import type { TopProduct } from "@/lib/queries/overview";

export function TopProductsTable({ rows }: { rows: TopProduct[] }) {
  return (
    <div className="max-w-full overflow-x-auto" tabIndex={0} role="region" aria-label="Top products by revenue">
      <table className="min-w-full text-left text-sm">
        <caption className="sr-only">Top products by revenue</caption>
        <thead className="text-xs uppercase tracking-wide text-muted">
          <tr>
            <th scope="col" className="py-2 pr-3 font-medium">SKU</th>
            <th scope="col" className="py-2 pr-3 font-medium">Product</th>
            <th scope="col" className="hidden py-2 pr-3 font-medium sm:table-cell">Category</th>
            <th scope="col" className="py-2 pr-3 text-right font-medium">Qty</th>
            <th scope="col" className="py-2 pr-3 text-right font-medium">Revenue</th>
            <th scope="col" className="py-2 text-right font-medium">Margin</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className="border-t border-border">
              <td className="py-2 pr-3 font-mono text-xs">{row.sku}</td>
              <td className="py-2 pr-3">{row.name}</td>
              <td className="hidden py-2 pr-3 text-muted sm:table-cell">{row.category}</td>
              <td className="py-2 pr-3 text-right">{formatNumber(row.quantity)}</td>
              <td className="py-2 pr-3 text-right">{formatCurrency(row.revenue)}</td>
              <td className="py-2 text-right">{formatPercent(row.marginPct)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
