import { FilterBar } from "@/components/filter-bar";
import { defaultDateRange } from "@/lib/filters";
import { getCachedLookups } from "@/lib/lookups-cached";

export async function FilterBarLoader() {
  const lookups = await getCachedLookups();
  const defaults = defaultDateRange(lookups.bounds);
  return (
    <FilterBar
      regions={lookups.regions}
      reps={lookups.reps}
      bounds={lookups.bounds}
      defaultFrom={defaults.from}
      defaultTo={defaults.to}
    />
  );
}
