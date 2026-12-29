import { formatDelta } from "@/lib/format";

export function KpiCard({
  label,
  value,
  change,
  hint,
}: {
  label: string;
  value: string;
  change: number | null;
  hint: string;
}) {
  const tone =
    change === null ? "text-muted" : change > 0 ? "text-success" : change < 0 ? "text-danger" : "text-muted";

  return (
    <article className="rounded-2xl border border-border bg-surface p-4 shadow-card">
      <p className="text-xs font-medium uppercase tracking-wide text-muted">{label}</p>
      <p className="mt-2 text-2xl font-semibold tracking-tight">{value}</p>
      {change !== null ? (
        <p className={`mt-2 text-sm ${tone}`}>{formatDelta(change)} vs prior period</p>
      ) : null}
      <p className="mt-1 text-xs text-muted">{hint}</p>
    </article>
  );
}
