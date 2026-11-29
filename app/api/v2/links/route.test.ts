import { beforeEach, expect, setSystemTime, test } from "bun:test";
import { NextRequest } from "next/server";
import {
  cookieHeaderFrom,
  resetMemcached,
  setClerkUserId,
} from "@/src/testing/http";

beforeEach(resetMemcached);

const { GET: listLinks } = await import("./route");
const { DELETE: deleteLinkRoute } = await import("./[shortCode]/route");
const { GET: claimLink } = await import("../owner/claim/route");
const { POST: createLink } = await import("../../v1/links/route");

function createRequest(longUrl: string, cookie?: string, expiresAt?: string) {
  return new NextRequest("https://cutlink.test/api/v1/links", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      ...(cookie ? { cookie } : {}),
    },
    body: JSON.stringify({
      longUrl,
      ...(expiresAt ? { expiresAt } : {}),
    }),
  });
}

function listRequest(cookie?: string) {
  return new NextRequest("https://cutlink.test/api/v2/links", {
    headers: cookie ? { cookie } : {},
  });
}

test("the first anonymous create returns a short URL and a signed cookie", async () => {
  setClerkUserId(null);

  const response = await createLink(
    createRequest("https://example.com/first"),
    undefined,
  );

  expect(response.status).toBe(201);
  const link = await response.json();
  expect(link.shortUrl).toBe(`https://cutlink.test/${link.shortCode}`);
  expect(cookieHeaderFrom(response)).toContain("cutlink_anonymous=");
  expect(response.headers.get("set-cookie")).toContain("HttpOnly");
});

test("a second anonymous create is rejected with a clear message", async () => {
  setClerkUserId(null);
  const first = await createLink(
    createRequest("https://example.com/quota-first"),
    undefined,
  );

  const second = await createLink(
    createRequest("https://example.com/quota-second", cookieHeaderFrom(first)),
    undefined,
  );

  expect(second.status).toBe(409);
  expect((await second.json()).error).toContain("Sign up");
});

test("a failed validation does not consume the anonymous quota", async () => {
  setClerkUserId(null);

  const invalid = await createLink(
    createRequest("ftp://example.com/invalid"),
    undefined,
  );
  expect(invalid.status).toBe(400);

  const valid = await createLink(
    createRequest("https://example.com/after-invalid"),
    undefined,
  );
  expect(valid.status).toBe(201);
});

test("a duplicate long URL does not consume the anonymous quota", async () => {
  setClerkUserId("owner-duplicate");
  const owned = await createLink(
    createRequest("https://example.com/shared"),
    undefined,
  );
  expect(owned.status).toBe(201);

  setClerkUserId(null);
  const duplicate = await createLink(
    createRequest("https://example.com/shared"),
    undefined,
  );
  expect(duplicate.status).toBe(200);
  expect(duplicate.headers.get("set-cookie")).toBeNull();

  const fresh = await createLink(
    createRequest("https://example.com/after-duplicate"),
    undefined,
  );
  expect(fresh.status).toBe(201);
});

test("signing up claims the browser's anonymous link", async () => {
  setClerkUserId(null);
  const anonymous = await createLink(
    createRequest("https://example.com/claim-me"),
    undefined,
  );
  const { shortCode } = await anonymous.json();
  const cookie = cookieHeaderFrom(anonymous);

  setClerkUserId("owner-a");
  const claimed = await claimLink(
    new NextRequest("https://cutlink.test/api/v2/owner/claim", {
      headers: { cookie },
    }),
    undefined,
  );

  expect(claimed.headers.get("location")).toBe("https://cutlink.test/");
  expect(claimed.headers.get("set-cookie")).toContain("cutlink_anonymous=;");

  const listed = await listLinks(listRequest(), undefined);
  expect(await listed.json()).toEqual({
    links: [
      {
        shortCode,
        longUrl: "https://example.com/claim-me",
        shortUrl: `https://cutlink.test/${shortCode}`,
        clickCount: 0,
      },
    ],
  });
});

test("listing alone does not claim an anonymous link", async () => {
  setClerkUserId(null);
  const anonymous = await createLink(
    createRequest("https://example.com/no-claim"),
    undefined,
  );

  setClerkUserId("owner-no-claim");
  const listed = await listLinks(
    listRequest(cookieHeaderFrom(anonymous)),
    undefined,
  );

  expect(await listed.json()).toEqual({ links: [] });
  expect(listed.headers.get("set-cookie")).toBeNull();
});

test("a signed-out signup claim redirects to sign-in", async () => {
  setClerkUserId(null);

  const claimed = await claimLink(
    new NextRequest("https://cutlink.test/api/v2/owner/claim"),
    undefined,
  );

  expect(claimed.headers.get("location")).toBe("https://cutlink.test/sign-in");
});

test("an Owner sees only their own links", async () => {
  setClerkUserId("owner-b");

  const listed = await listLinks(listRequest(), undefined);

  expect(await listed.json()).toEqual({ links: [] });
});

test("a link created in another browser is never claimed", async () => {
  setClerkUserId(null);
  const browserA = await createLink(
    createRequest("https://example.com/browser-a"),
    undefined,
  );
  const browserB = await createLink(
    createRequest("https://example.com/browser-b"),
    undefined,
  );
  const { shortCode: codeA } = await browserA.json();
  const { shortCode: codeB } = await browserB.json();

  setClerkUserId("owner-c");
  await claimLink(
    new NextRequest("https://cutlink.test/api/v2/owner/claim", {
      headers: { cookie: cookieHeaderFrom(browserA) },
    }),
    undefined,
  );
  const listed = await listLinks(listRequest(), undefined);
  const codes = (await listed.json()).links.map(
    (link: { shortCode: string }) => link.shortCode,
  );

  expect(codes).toContain(codeA);
  expect(codes).not.toContain(codeB);
});

test("a signed-in Owner can create more than one link", async () => {
  setClerkUserId("owner-many");
  await createLink(createRequest("https://example.com/many-1"), undefined);
  await createLink(createRequest("https://example.com/many-2"), undefined);

  const listed = await listLinks(listRequest(), undefined);
  const longUrls = (await listed.json()).links.map(
    (link: { longUrl: string }) => link.longUrl,
  );

  expect(longUrls).toEqual([
    "https://example.com/many-1",
    "https://example.com/many-2",
  ]);
});

test("a signed-out caller cannot list Owner links", async () => {
  setClerkUserId(null);

  const listed = await listLinks(listRequest(), undefined);

  expect(listed.status).toBe(401);
});

test("the owner list hides soft-deleted links", async () => {
  setClerkUserId("owner-list-soft-delete");
  await createLink(createRequest("https://example.com/list-keep"), undefined);
  const created = await createLink(
    createRequest("https://example.com/list-delete"),
    undefined,
  );
  const { shortCode } = await created.json();

  const deleted = await deleteLinkRoute(
    new NextRequest(`https://cutlink.test/api/v2/links/${shortCode}`, {
      method: "DELETE",
    }),
    { params: Promise.resolve({ shortCode }) },
  );
  expect(deleted.status).toBe(204);

  const listed = await listLinks(listRequest(), undefined);
  const longUrls = (await listed.json()).links.map(
    (link: { longUrl: string }) => link.longUrl,
  );
  expect(longUrls).toEqual(["https://example.com/list-keep"]);
});

test("the owner list hides expired links", async () => {
  setClerkUserId("owner-list-expiry");
  await createLink(
    createRequest("https://example.com/list-not-expired"),
    undefined,
  );
  const expiring = await createLink(
    createRequest(
      "https://example.com/list-expired",
      undefined,
      new Date(Date.now() + 60_000).toISOString(),
    ),
    undefined,
  );
  expect(expiring.status).toBe(201);

  setSystemTime(new Date(Date.now() + 120_000));
  try {
    const listed = await listLinks(listRequest(), undefined);
    const longUrls = (await listed.json()).links.map(
      (link: { longUrl: string }) => link.longUrl,
    );
    expect(longUrls).toEqual(["https://example.com/list-not-expired"]);
  } finally {
    setSystemTime();
  }
});
