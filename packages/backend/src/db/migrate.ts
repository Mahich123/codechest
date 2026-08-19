import { migrate } from "drizzle-orm/postgres-js/migrator";
import { db } from ".";

// Run before the server starts so a fresh database is always up to date.
await migrate(db, { migrationsFolder: "./drizzle" });

console.log("migrations applied");
process.exit(0);
