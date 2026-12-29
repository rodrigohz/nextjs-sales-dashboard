import { parseFilters, type SearchParamsInput } from "@/lib/filters";
import { getDatasetBounds } from "@/lib/queries/lookups";

export async function resolveFilters(
  searchParams: Promise<SearchParamsInput> | SearchParamsInput,
) {
  const params = await searchParams;
  const bounds = getDatasetBounds();
  return {
    params,
    bounds,
    filters: parseFilters(params, bounds),
  };
}

export function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}
