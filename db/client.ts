import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import { resolveDatabaseConfig, toLibsqlCredentials } from "./config";
import * as schema from "./schema";

/** Create a libSQL client from the current environment. */
export function createLibsqlClient(env: NodeJS.ProcessEnv = process.env) {
  return createClient(toLibsqlCredentials(resolveDatabaseConfig(env)));
}

function createDatabase() {
  return drizzle(createLibsqlClient(), { schema });
}

let database: ReturnType<typeof createDatabase> | undefined;

/** Return the process-wide database, creating it on first use. */
export function getDatabase() {
  database ??= createDatabase();
  return database;
}
