import { ensureDatabase } from "../lib/db/seed";

const dbPath = ensureDatabase();
console.log(`SQLite database ready at ${dbPath}`);
