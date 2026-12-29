import Database from "better-sqlite3";
import { ensureDatabase } from "./seed";

let connection: Database.Database | null = null;

export function getDb(): Database.Database {
  if (connection) return connection;

  const dbPath = ensureDatabase();
  connection = new Database(dbPath, { readonly: true, fileMustExist: true });
  connection.pragma("query_only = ON");
  return connection;
}

export function closeDb(): void {
  if (connection) {
    connection.close();
    connection = null;
  }
}
