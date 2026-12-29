import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import Database from "better-sqlite3";
import { seedDatabase } from "@/lib/db/seed";
import { defaultDateRange } from "@/lib/filters";
import { getDatasetBounds } from "@/lib/queries/lookups";

export function createTestDb() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "northline-"));
  const dbPath = path.join(dir, "test.db");
  seedDatabase(dbPath);
  const db = new Database(dbPath, { readonly: true });
  const bounds = getDatasetBounds(db);
  const range = defaultDateRange(bounds);
  return {
    db,
    bounds,
    filters: { from: range.from, to: range.to, regionId: null, repId: null },
    cleanup() {
      db.close();
      fs.rmSync(dir, { recursive: true, force: true });
    },
  };
}
