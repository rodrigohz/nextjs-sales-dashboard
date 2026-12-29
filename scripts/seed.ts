import { seedDatabase } from "../lib/db/seed";
import { getDbPath } from "../lib/db/paths";

const dbPath = getDbPath();
const counts = seedDatabase(dbPath);
console.log(
  `Seeded ${dbPath} with ${counts.orders.toLocaleString()} orders and ${counts.lines.toLocaleString()} lines.`,
);
