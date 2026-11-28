import { beforeEach, expect, test } from "bun:test";
import { NextRequest } from "next/server";
import {
  failMemcached,
  resetMemcached,
  routeContext,
  seedCachedLink,
  setClerkUserId,
} from "@/src/testing/http";

beforeEach(resetMemcached);

const { POST } = await import("../api/v1/links/route");
const { GET: followLink } = await import("./route");
const { PATCH, DELETE } = await import("../api/v2/links/[shortCode]/route");

function followRequest(shortCode: string) {
  return new NextRequest(`https://cutlink.test/${shortCode}`);
}

async function createLink(longUrl: string) {
  setClerkUserId("owner-cache");
  return POST(
    new NextRequest("https://cutlink.test/api/v1/links", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ longUrl }),
    }),
    undefined,
  );
}

test("a redirect is served from cached link state", async () => {
  resetMemcached();
  const created = await createLink("https://example.com/from-db");
  const { shortCode } = await created.json();
  seedCachedLink(shortCode, {
    longUrl: "https://example.com/from-cache",
    expiresAt: null,
    deletedAt: null,
  });

  const followed = await followLink(
    followRequest(shortCode),
    routeContext(shortCode),
  );

  expect(followed.status).toBe(302);
  expect(followed.headers.get("location")).toBe(
    "https://example.com/from-cache",
  );
});

test("a cached expired or deleted link still returns 404", async () => {
  resetMemcached();
  const expired = await createLink("https://example.com/cached-expired");
  const { shortCode: expiredCode } = await expired.json();
  seedCachedLink(expiredCode, {
    longUrl: "https://example.com/cached-expired",
    expiresAt: new Date(Date.now() - 60_000).toISOString(),
    deletedAt: null,
  });

  const deleted = await createLink("https://example.com/cached-deleted");
  const { shortCode: deletedCode } = await deleted.json();
  seedCachedLink(deletedCode, {
    longUrl: "https://example.com/cached-deleted",
    expiresAt: null,
    deletedAt: new Date().toISOString(),
  });

  expect(
    (await followLink(followRequest(expiredCode), routeContext(expiredCode)))
      .status,
  ).toBe(404);
  expect(
    (await followLink(followRequest(deletedCode), routeContext(deletedCode)))
      .status,
  ).toBe(404);
});

test("editing a link removes its cached entry", async () => {
  resetMemcached();
  const created = await createLink("https://example.com/original-url");
  const { shortCode } = await created.json();
  seedCachedLink(shortCode, {
    longUrl: "https://example.com/stale-url",
    expiresAt: null,
    deletedAt: null,
  });

  const edited = await PATCH(
    new NextRequest(`https://cutlink.test/api/v2/links/${shortCode}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ longUrl: "https://example.com/edited-url" }),
    }),
    routeContext(shortCode),
  );

  expect(edited.status).toBe(200);
  const followed = await followLink(
    followRequest(shortCode),
    routeContext(shortCode),
  );
  expect(followed.headers.get("location")).toBe(
    "https://example.com/edited-url",
  );
});

test("a cache outage falls back to the store", async () => {
  const created = await createLink("https://example.com/cache-outage");
  const { shortCode } = await created.json();
  failMemcached(true);

  const followed = await followLink(
    followRequest(shortCode),
    routeContext(shortCode),
  );

  expect(followed.status).toBe(302);
  expect(followed.headers.get("location")).toBe(
    "https://example.com/cache-outage",
  );
});

test("deleting a link removes its cached entry", async () => {
  resetMemcached();
  const created = await createLink("https://example.com/delete-me");
  const { shortCode } = await created.json();
  seedCachedLink(shortCode, {
    longUrl: "https://example.com/delete-me",
    expiresAt: null,
    deletedAt: null,
  });

  const deleted = await DELETE(
    new NextRequest(`https://cutlink.test/api/v2/links/${shortCode}`, {
      method: "DELETE",
    }),
    routeContext(shortCode),
  );

  expect(deleted.status).toBe(204);
  expect(
    (await followLink(followRequest(shortCode), routeContext(shortCode)))
      .status,
  ).toBe(404);
});
