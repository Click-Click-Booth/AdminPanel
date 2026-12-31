import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";
import { isDatabaseConfigured } from "@/lib/env";

type DbInstance = PostgresJsDatabase<typeof schema>;

const globalForDb = globalThis as unknown as {
  __pgClient?: ReturnType<typeof postgres>;
  __drizzleDb?: DbInstance;
};

export function getDb(): DbInstance | null {
  if (!isDatabaseConfigured()) {
    return null;
  }

  if (!globalForDb.__drizzleDb) {
    const client = postgres(process.env.DATABASE_URL!, {
      prepare: false,
      max: 5,
    });
    globalForDb.__pgClient = client;
    globalForDb.__drizzleDb = drizzle(client, { schema });
  }

  return globalForDb.__drizzleDb;
}

export function requireDb(): DbInstance {
  const db = getDb();
  if (!db) {
    throw new Error(
      "Database is not configured. Add DATABASE_URL in .env.local to enable database reads and writes."
    );
  }
  return db;
}

export { schema };
