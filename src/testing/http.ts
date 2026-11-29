import { mock } from "bun:test";
import { mkdtempSync } from "node:fs";
import { join } from "node:path";
import { drizzle } from "drizzle-orm/libsql";
import { migrate } from "drizzle-orm/libsql/migrator";
import { type NextRequest, NextResponse } from "next/server";
import { linkCacheKey } from "@/src/adapters/memcached-cache";

// One Clerk mock and one database for every HTTP-seam test file: Bun shares
// module state between files, so a per-file setup would point at a stale db.
let clerkUserId: string | null = null;

mock.module("@clerk/nextjs/server", () => ({
  auth: async () => ({ userId: clerkUserId }),
  clerkMiddleware: (
    handler: (
      auth: () => Promise<{ userId: string | null }>,
      request: NextRequest,
    ) => unknown,
  ) => {
    return async (request: NextRequest) =>
      (await handler(
        () => Promise.resolve({ userId: clerkUserId }),
        request,
      )) ?? NextResponse.next();
  },
}));

export function setClerkUserId(userId: string | null) {
  clerkUserId = userId;
}

// Webhook deliveries carry no user session, so Clerk's signature check is the
// only gate. Fake it at the HTTP boundary; tests control the event and failures.
let clerkWebhookEvent: unknown = null;
let clerkWebhookFailing = false;

mock.module("@clerk/nextjs/webhooks", () => ({
  verifyWebhook: async () => {
    if (clerkWebhookFailing) throw new Error("Invalid Clerk signature");
    return clerkWebhookEvent;
  },
}));

export function setClerkWebhookEvent(event: unknown) {
  clerkWebhookEvent = event;
}

export function failClerkWebhookVerification(failing: boolean) {
  clerkWebhookFailing = failing;
}

// One Memcached fake for every HTTP-seam test file: Bun shares module state
// between files. Tests reset it to isolate counters and cache entries.
interface FakeEntry {
  value: string;
  expiresAt: number | null;
}
const memcached = new Map<string, FakeEntry>();
let memcachedFailing = false;

function liveEntry(key: string) {
  const entry = memcached.get(key);
  if (!entry) return null;
  if (entry.expiresAt !== null && Date.now() >= entry.expiresAt) {
    memcached.delete(key);
    return null;
  }
  return entry;
}

function failIfDown() {
  if (memcachedFailing) throw new Error("Memcached unavailable");
}

const fakeMemcachedClient = {
  async get(key: string) {
    failIfDown();
    const entry = liveEntry(key);
    return { value: entry ? Buffer.from(entry.value) : null, flags: null };
  },
  async set(
    key: string,
    value: string | Buffer,
    options?: { expires?: number },
  ) {
    failIfDown();
    memcached.set(key, {
      value: value.toString(),
      expiresAt: options?.expires ? Date.now() + options.expires * 1000 : null,
    });
    return true;
  },
  async increment(
    key: string,
    amount: number,
    options?: { initial?: number; expires?: number },
  ) {
    failIfDown();
    const entry = liveEntry(key);
    const value = entry
      ? Number(entry.value) + amount
      : (options?.initial ?? 0);
    memcached.set(key, {
      value: String(value),
      // Memcached sets the expiration only when it creates the counter.
      expiresAt:
        entry?.expiresAt ??
        (options?.expires ? Date.now() + options.expires * 1000 : null),
    });
    return { success: true, value };
  },
  async delete(key: string) {
    failIfDown();
    memcached.delete(key);
    return true;
  },
};

mock.module("memjs", () => ({ Client: { create: () => fakeMemcachedClient } }));

export function resetMemcached() {
  memcached.clear();
  memcachedFailing = false;
}

/** Simulate a Memcached outage at the boundary. */
export function failMemcached(failing: boolean) {
  memcachedFailing = failing;
}

/** Seed a cache entry at the Memcached boundary for a redirect test. */
export function seedCachedLink(shortCode: string, link: unknown) {
  memcached.set(linkCacheKey(shortCode), {
    value: JSON.stringify(link),
    expiresAt: Date.now() + 3600_000,
  });
}

/** Route-handler parameters for a short-code path. */
export function routeContext(shortCode: string) {
  return { params: Promise.resolve({ shortCode }) };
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
