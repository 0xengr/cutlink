import { expect, mock, test } from "bun:test";
import { mkdtempSync } from "node:fs";
import { join } from "node:path";
import { drizzle } from "drizzle-orm/libsql";
import { migrate } from "drizzle-orm/libsql/migrator";
import { NextRequest } from "next/server";

let clerkUserId: string | null = null;

mock.module("@clerk/nextjs/server", () => ({
  auth: async () => ({ userId: clerkUserId }),
}));

const { GET } = await import("./route");

// V1 routes still use the real store; give them an isolated database.
const testDir = mkdtempSync(join("/tmp/opencode", "cutlink-anonymous-"));
process.env.LIBSQL_URL = `file:${join(testDir, "test.db")}`;
delete process.env.LIBSQL_AUTH_TOKEN;

const { createLibsqlClient } = await import("@/db/client");
const migrationClient = createLibsqlClient();
await migrate(drizzle(migrationClient), { migrationsFolder: "./drizzle" });
migrationClient.close();

const { POST } = await import("../../v1/links/route");
const { GET: getLink } = await import("../../v1/links/[shortCode]/route");
const { GET: followLink } = await import("../../../[shortCode]/route");

function ownerRequest() {
  return new NextRequest("https://cutlink.test/api/v2/owner");
}

test("GET /api/v2/owner returns 401 when the caller is signed out", async () => {
  clerkUserId = null;

  const response = await GET(ownerRequest(), undefined);

  expect(response.status).toBe(401);
  expect(await response.json()).toEqual({
    error: "Sign in to manage your links",
  });
});

test("GET /api/v2/owner returns the caller's Clerk user id when signed in", async () => {
  clerkUserId = "user_2abc123";

  const response = await GET(ownerRequest(), undefined);

  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ ownerId: "user_2abc123" });
});

test("a signed-out caller can still create, read and follow a V1 link", async () => {
  clerkUserId = null;

  const createResponse = await POST(
    new NextRequest("https://cutlink.test/api/v1/links", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ longUrl: "https://example.com/anonymous" }),
    }),
    undefined,
  );
  expect(createResponse.status).toBe(201);
  const { shortCode } = await createResponse.json();

  const readResponse = await getLink(
    new NextRequest(`https://cutlink.test/api/v1/links/${shortCode}`),
    { params: Promise.resolve({ shortCode }) },
  );
  expect(readResponse.status).toBe(200);
  expect(await readResponse.json()).toMatchObject({
    longUrl: "https://example.com/anonymous",
  });

  const followResponse = await followLink(
    new NextRequest(`https://cutlink.test/${shortCode}`),
    { params: Promise.resolve({ shortCode }) },
  );
  expect(followResponse.status).toBe(302);
  expect(followResponse.headers.get("location")).toBe(
    "https://example.com/anonymous",
  );
});
