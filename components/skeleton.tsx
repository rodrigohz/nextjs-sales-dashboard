export function DashboardSkeleton() {
  return (
    <div className="animate-pulse space-y-4" aria-hidden="true">
      <div className="h-24 rounded-2xl bg-surface-2" />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="h-28 rounded-2xl bg-surface-2" />
        ))}
      </div>
      <div className="grid gap-4 xl:grid-cols-3">
        <div className="h-80 rounded-2xl bg-surface-2 xl:col-span-2" />
        <div className="h-80 rounded-2xl bg-surface-2" />
      </div>
    </div>
  );
}

export function TableSkeleton() {
  return (
    <div className="animate-pulse space-y-3" aria-busy="true" aria-live="polite">
      <p className="sr-only">Loading report data</p>
      <div className="h-24 rounded-2xl bg-surface-2" />
      <div className="h-96 rounded-2xl bg-surface-2" />
    </div>
  );
}
