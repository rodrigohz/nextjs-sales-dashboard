"use client";

export default function ErrorState({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="rounded-2xl border border-border bg-surface px-6 py-12 text-center">
      <h1 className="text-lg font-semibold">This report could not be loaded</h1>
      <p className="mx-auto mt-2 max-w-md text-sm text-muted">
        The dashboard hit an unexpected error while reading the SQLite reporting database.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-4 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white dark:text-slate-950"
      >
        Try again
      </button>
    </div>
  );
}
