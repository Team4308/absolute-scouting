import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

export * as schema from "./schema";

export function createDb(databaseUrl: string) {
  const client = postgres(databaseUrl, { max: 10 });
  return drizzle({ client });
}

export type Db = ReturnType<typeof createDb>;
