import { drizzle } from "drizzle-orm/libsql";
import { migrate } from "drizzle-orm/libsql/migrator";
import { createLibsqlClient } from "../db/client";

const client = createLibsqlClient();

try {
  await migrate(drizzle(client), { migrationsFolder: "./drizzle" });
  console.log("Migrations applied successfully.");
} finally {
  client.close();
}
