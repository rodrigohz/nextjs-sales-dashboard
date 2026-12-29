import Link from "next/link";
import { EmptyState } from "@/components/empty-state";
import { formatCurrency } from "@/lib/format";
import { filtersToSearchParams, type SearchParamsInput } from "@/lib/filters";
import { firstParam, resolveFilters } from "@/lib/page-params";
import { REPORTS, parseReportType, runReport } from "@/lib/queries/reports";

const MONEY_KEYS = new Set(["revenue", "cogs", "margin"]);

export async function ReportsContent({
  searchParams,
}: {
  searchParams: Promise<SearchParamsInput>;
}) {
  const { params, filters } = await resolveFilters(searchParams);
  const report = parseReportType(firstParam(params.report));
  const result = runReport(report, filters);
  const query = filtersToSearchParams(filters, { report });
  const exportHref = `/api/reports/export?${query.toString()}`;

  return (
    <div className="space-y-4">
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
        {REPORTS.map((item) => {
          const href = `/reports?${filtersToSearchParams(filters, { report: item.id }).toString()}`;
          const active = item.id === report;
          return (
            <Link
              key={item.id}
              href={href}
              className={`rounded-2xl border p-4 shadow-card ${
                active ? "border-accent bg-accent-soft" : "border-border bg-surface hover:bg-surface-2"
              }`}
            >
              <p className="text-sm font-semibold">{item.title}</p>
              <p className="mt-1 text-xs text-muted">{item.description}</p>
            </Link>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">
          {result.rows.length.toLocaleString()} rows
          {report === "order-register" ? " (latest 500 orders)" : ""}
        </p>
        <a
          href={exportHref}
          className="inline-flex h-10 items-center rounded-lg bg-accent px-4 text-sm font-medium text-white dark:text-slate-950"
        >
          Export CSV
        </a>
      </div>

      {result.rows.length === 0 ? (
        <EmptyState
          title="No rows for this report"
          description="The current filters returned no sales documents."
        />
      ) : (
        <div
          className="overflow-x-auto rounded-2xl border border-border bg-surface shadow-card"
          tabIndex={0}
          role="region"
          aria-label="Report results"
        >
          <table className="min-w-full text-left text-sm">
            <caption className="sr-only">{REPORTS.find((item) => item.id === report)?.title}</caption>
            <thead className="bg-surface-2 text-xs uppercase tracking-wide text-muted">
              <tr>
                {result.columns.map((column) => (
                  <th
                    key={column.key}
                    scope="col"
                    className={`px-4 py-3 font-medium ${column.align === "right" ? "text-right" : ""}`}
                  >
                    {column.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {result.rows.map((row, index) => (
                <tr key={index} className="border-t border-border">
                  {result.columns.map((column) => {
                    const value = row[column.key];
                    const display =
                      typeof value === "number" && MONEY_KEYS.has(column.key)
                        ? formatCurrency(value, true)
                        : (value ?? "—");
                    return (
                      <td
                        key={column.key}
                        className={`px-4 py-3 ${column.align === "right" ? "text-right" : ""}`}
                      >
                        {display}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
