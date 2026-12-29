import path from "node:path";

export const DB_FILENAME = "northline.db";

export function getDataDir(): string {
  return path.join(process.cwd(), "data");
}

export function getDbPath(): string {
  return path.join(process.cwd(), "data", DB_FILENAME);
}

export function getSchemaPath(): string {
  return path.join(process.cwd(), "lib", "db", "schema.sql");
}
