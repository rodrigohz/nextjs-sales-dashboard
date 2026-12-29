import { describe, expect, it } from "vitest";
import {
  defaultDateRange,
  parseFilters,
  pctChange,
  previousPeriod,
} from "@/lib/filters";

const bounds = { start: "2025-01-01", end: "2026-12-28" };

describe("dashboard filters", () => {
  it("defaults to the current dataset year so the prior period is fully covered", () => {
    expect(defaultDateRange(bounds)).toEqual({
      from: "2026-01-01",
      to: "2026-12-28",
    });
  });

  it("parses URL state and clamps invalid dates", () => {
    const filters = parseFilters(
      { from: "2024-01-01", to: "2026-06-30", region: "3", rep: "8" },
      bounds,
    );
    expect(filters).toEqual({
      from: "2025-01-01",
      to: "2026-06-30",
      regionId: 3,
      repId: 8,
    });
  });

  it("computes an equal-length previous period", () => {
    expect(previousPeriod({ from: "2026-01-01", to: "2026-01-31", regionId: null, repId: null })).toEqual({
      from: "2025-12-01",
      to: "2025-12-31",
    });
  });

  it("returns null percent change when the prior value is zero", () => {
    expect(pctChange(10, 0)).toBeNull();
    expect(pctChange(0, 0)).toBe(0);
    expect(pctChange(120, 100)).toBeCloseTo(20);
  });
});
