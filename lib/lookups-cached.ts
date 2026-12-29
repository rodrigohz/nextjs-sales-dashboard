import { cacheLife } from "next/cache";
import { getDatasetBounds, getRegions, getSalesReps } from "@/lib/queries/lookups";

export async function getCachedLookups() {
  "use cache";
  cacheLife("max");
  return {
    bounds: getDatasetBounds(),
    regions: getRegions(),
    reps: getSalesReps(),
  };
}
