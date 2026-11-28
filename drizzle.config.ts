import { defineConfig } from "drizzle-kit";
import { resolveDatabaseConfig, toLibsqlCredentials } from "./db/config";

export default defineConfig({
  schema: "./db/schema.ts",
  out: "./drizzle",
  dialect: "turso",
  dbCredentials: toLibsqlCredentials(resolveDatabaseConfig(process.env)),
});
