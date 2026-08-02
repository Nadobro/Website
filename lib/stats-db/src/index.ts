/**
 * Read-only connection to the Nadobro bot's Postgres.
 *
 * Deliberately separate from `@workspace/db`: that package points at the
 * website's own DATABASE_URL, while the builder stats read model is written and
 * migrated by the bot. Keeping the pools apart means `drizzle-kit push` on the
 * website schema can never touch tables the bot owns.
 *
 * Provision `STATS_DATABASE_URL` with a Postgres role that has SELECT and
 * nothing else. This process must never write here.
 */
import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";

import * as schema from "./schema";

const { Pool } = pg;

const connectionString = process.env["STATS_DATABASE_URL"];

if (!connectionString) {
  throw new Error(
    "STATS_DATABASE_URL must be set — read-only connection to the Nadobro bot database.",
  );
}

export const statsPool = new Pool({
  connectionString,
  max: Number(process.env["STATS_DB_POOL_MAX"] ?? 4),
  idleTimeoutMillis: 30_000,
});

export const statsDb = drizzle(statsPool, { schema });

export * from "./schema";
