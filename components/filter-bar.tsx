"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useTransition } from "react";
import type { DatasetBounds } from "@/lib/filters";
import type { RegionOption, RepOption } from "@/lib/queries/lookups";

export function FilterBar({
  regions,
  reps,
  bounds,
  defaultFrom,
  defaultTo,
}: {
  regions: RegionOption[];
  reps: RepOption[];
  bounds: DatasetBounds;
  defaultFrom: string;
  defaultTo: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [pending, startTransition] = useTransition();

  const from = searchParams.get("from") ?? defaultFrom;
  const to = searchParams.get("to") ?? defaultTo;
  const region = searchParams.get("region") ?? "";
  const rep = searchParams.get("rep") ?? "";

  const visibleReps = useMemo(() => {
    if (!region) return reps;
    return reps.filter((item) => String(item.regionId) === region);
  }, [region, reps]);

  function update(next: Record<string, string>) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(next)) {
      if (value) params.set(key, value);
      else params.delete(key);
    }
    startTransition(() => {
      router.push(`${pathname}?${params.toString()}`);
    });
  }

  return (
    <form
      className="mb-5 grid gap-3 rounded-2xl border border-border bg-surface p-4 shadow-card sm:grid-cols-2 xl:grid-cols-5"
      onSubmit={(event) => event.preventDefault()}
      aria-label="Dashboard filters"
    >
      <label className="grid gap-1 text-xs font-medium text-muted">
        From
        <input
          type="date"
          min={bounds.start}
          max={bounds.end}
          value={from}
          onChange={(event) => update({ from: event.target.value })}
          className="h-10 rounded-lg border border-border bg-background px-3 text-sm text-foreground"
        />
      </label>
      <label className="grid gap-1 text-xs font-medium text-muted">
        To
        <input
          type="date"
          min={bounds.start}
          max={bounds.end}
          value={to}
          onChange={(event) => update({ to: event.target.value })}
          className="h-10 rounded-lg border border-border bg-background px-3 text-sm text-foreground"
        />
      </label>
      <label className="grid gap-1 text-xs font-medium text-muted">
        Region
        <select
          value={region}
          onChange={(event) => update({ region: event.target.value, rep: "" })}
          className="h-10 rounded-lg border border-border bg-background px-3 text-sm text-foreground"
        >
          <option value="">All regions</option>
          {regions.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-1 text-xs font-medium text-muted">
        Sales rep
        <select
          value={rep}
          onChange={(event) => update({ rep: event.target.value })}
          className="h-10 rounded-lg border border-border bg-background px-3 text-sm text-foreground"
        >
          <option value="">All reps</option>
          {visibleReps.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
      </label>
      <div className="flex items-end">
        <button
          type="button"
          onClick={() =>
            update({
              from: "",
              to: "",
              region: "",
              rep: "",
            })
          }
          className="h-10 w-full rounded-lg border border-border px-3 text-sm hover:bg-surface-2"
        >
          {pending ? "Updating…" : "Reset filters"}
        </button>
      </div>
    </form>
  );
}
