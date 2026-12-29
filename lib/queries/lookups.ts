import type Database from "better-sqlite3";
import { getDb } from "@/lib/db/client";
import type { DatasetBounds } from "@/lib/filters";

export type RegionOption = { id: number; code: string; name: string };
export type RepOption = { id: number; name: string; regionId: number };

export function getDatasetBounds(db: Database.Database = getDb()): DatasetBounds {
  const rows = db
    .prepare("SELECT key, value FROM meta WHERE key IN ('dataset_start', 'dataset_end')")
    .all() as { key: string; value: string }[];
  const map = Object.fromEntries(rows.map((row) => [row.key, row.value]));
  return {
    start: map.dataset_start ?? "2025-01-01",
    end: map.dataset_end ?? "2026-12-28",
  };
}

export function getRegions(db: Database.Database = getDb()): RegionOption[] {
  return db
    .prepare("SELECT id, code, name FROM regions ORDER BY name")
    .all() as RegionOption[];
}

export function getSalesReps(db: Database.Database = getDb()): RepOption[] {
  return db
    .prepare(
      `SELECT id, name, region_id AS regionId
       FROM sales_reps
       ORDER BY name`,
    )
    .all() as RepOption[];
}
