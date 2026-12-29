export type SearchParamsInput = Record<string, string | string[] | undefined>;

export type DashboardFilters = {
  from: string;
  to: string;
  regionId: number | null;
  repId: number | null;
};

export type DatasetBounds = {
  start: string;
  end: string;
};

function firstValue(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value;
}

function isIsoDate(value: string | undefined): value is string {
  return Boolean(value && /^\d{4}-\d{2}-\d{2}$/.test(value));
}

function parseId(value: string | undefined): number | null {
  if (!value) return null;
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}

export function defaultDateRange(bounds: DatasetBounds): { from: string; to: string } {
  const endYear = Number(bounds.end.slice(0, 4));
  const fromCandidate = `${endYear}-01-01`;
  const from = fromCandidate < bounds.start ? bounds.start : fromCandidate;
  return { from, to: bounds.end };
}

export function parseFilters(
  searchParams: SearchParamsInput,
  bounds: DatasetBounds,
): DashboardFilters {
  const defaults = defaultDateRange(bounds);
  const rawFrom = firstValue(searchParams.from);
  const rawTo = firstValue(searchParams.to);

  let from = isIsoDate(rawFrom) ? rawFrom : defaults.from;
  let to = isIsoDate(rawTo) ? rawTo : defaults.to;

  if (from < bounds.start) from = bounds.start;
  if (to > bounds.end) to = bounds.end;
  if (from > to) {
    from = defaults.from;
    to = defaults.to;
  }

  return {
    from,
    to,
    regionId: parseId(firstValue(searchParams.region)),
    repId: parseId(firstValue(searchParams.rep)),
  };
}

export function filtersToSearchParams(
  filters: DashboardFilters,
  extra: Record<string, string | undefined> = {},
): URLSearchParams {
  const params = new URLSearchParams();
  params.set("from", filters.from);
  params.set("to", filters.to);
  if (filters.regionId) params.set("region", String(filters.regionId));
  if (filters.repId) params.set("rep", String(filters.repId));
  for (const [key, value] of Object.entries(extra)) {
    if (value) params.set(key, value);
  }
  return params;
}

export function previousPeriod(filters: DashboardFilters): { from: string; to: string } {
  const fromMs = Date.parse(`${filters.from}T00:00:00Z`);
  const toMs = Date.parse(`${filters.to}T00:00:00Z`);
  const lengthDays = Math.round((toMs - fromMs) / 86_400_000) + 1;
  const prevTo = new Date(fromMs - 86_400_000);
  const prevFrom = new Date(prevTo.getTime() - (lengthDays - 1) * 86_400_000);
  return {
    from: prevFrom.toISOString().slice(0, 10),
    to: prevTo.toISOString().slice(0, 10),
  };
}

export function pctChange(current: number, previous: number): number | null {
  if (previous === 0) return current === 0 ? 0 : null;
  return ((current - previous) / previous) * 100;
}
