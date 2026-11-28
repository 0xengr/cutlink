import { mock } from "bun:test";
import { mkdtempSync } from "node:fs";
import { join } from "node:path";
import { drizzle } from "drizzle-orm/libsql";
import { migrate } from "drizzle-orm/libsql/migrator";

// One Clerk mock and one database for every HTTP-seam test file: Bun shares
// module state between files, so a per-file setup would point at a stale db.
let clerkUserId: string | null = null;

mock.module("@clerk/nextjs/server", () => ({
  auth: async () => ({ userId: clerkUserId }),
}));

export function setClerkUserId(userId: string | null) {
  clerkUserId = userId;
}

const testDir = mkdtempSync(join("/tmp/opencode", "cutlink-http-"));
process.env.LIBSQL_URL = `file:${join(testDir, "test.db")}`;
delete process.env.LIBSQL_AUTH_TOKEN;

const { createLibsqlClient } = await import("@/db/client");
const migrationClient = createLibsqlClient();
await migrate(drizzle(migrationClient), { migrationsFolder: "./drizzle" });
migrationClient.close();

/** The Cookie request-header value to send back on a following request. */
export function cookieHeaderFrom(response: Response) {
  return response.headers.get("set-cookie")?.split(";")[0] ?? "";
}
