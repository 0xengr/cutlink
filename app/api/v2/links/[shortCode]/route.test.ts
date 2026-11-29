import { beforeEach, expect, setSystemTime, test } from "bun:test";
import { NextRequest } from "next/server";
import { resetMemcached, setClerkUserId } from "@/src/testing/http";

beforeEach(resetMemcached);

const { PATCH: editLinkRoute, DELETE: deleteLinkRoute } = await import(
  "./route"
);
const { POST: createLinkRoute } = await import("../../../v1/links/route");
const { GET: readLinkRoute } = await import(
  "../../../v1/links/[shortCode]/route"
);
const { GET: followLinkRoute } = await import("../../../../[shortCode]/route");
const { GET: analyticsRoute } = await import("./analytics/route");

function context(shortCode: string) {
  return { params: Promise.resolve({ shortCode }) };
}

function patchRequest(shortCode: string, longUrl: string) {
  return new NextRequest(`https://cutlink.test/api/v2/links/${shortCode}`, {
    method: "PATCH",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ longUrl }),
  });
}

function deleteRequest(shortCode: string) {
  return new NextRequest(`https://cutlink.test/api/v2/links/${shortCode}`, {
    method: "DELETE",
  });
}

function followRequest(shortCode: string) {
  return new NextRequest(`https://cutlink.test/${shortCode}`);
}

async function createAs(ownerId: string, longUrl: string, expiresAt?: string) {
  setClerkUserId(ownerId);
  return createLinkRoute(
    new NextRequest("https://cutlink.test/api/v1/links", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        longUrl,
        ...(expiresAt ? { expiresAt } : {}),
      }),
    }),
    undefined,
  );
}

test("an Owner can change the long URL without changing the short code", async () => {
  const created = await createAs("owner-edit", "https://example.com/original");
  const { shortCode } = await created.json();

  const edited = await editLinkRoute(
    patchRequest(shortCode, "https://example.com/updated"),
    context(shortCode),
  );

  expect(edited.status).toBe(200);
  expect(await edited.json()).toMatchObject({
    shortCode,
    longUrl: "https://example.com/updated",
    shortUrl: `https://cutlink.test/${shortCode}`,
  });
  const followed = await followLinkRoute(
    followRequest(shortCode),
    context(shortCode),
  );
  expect(followed.headers.get("location")).toBe("https://example.com/updated");
});

test("an invalid replacement long URL is rejected and leaves the link alone", async () => {
  const created = await createAs(
    "owner-invalid-edit",
    "https://example.com/keep",
  );
  const { shortCode } = await created.json();

  const edited = await editLinkRoute(
    patchRequest(shortCode, "ftp://example.com/nope"),
    context(shortCode),
  );

  expect(edited.status).toBe(400);
  const read = await readLinkRoute(
    new NextRequest(`https://cutlink.test/api/v1/links/${shortCode}`),
    context(shortCode),
  );
  expect((await read.json()).longUrl).toBe("https://example.com/keep");
});

test("an Owner can set a future expiry at creation", async () => {
  const expiresAt = new Date(Date.now() + 60_000).toISOString();

  const created = await createAs(
    "owner-expiry",
    "https://example.com/expires",
    expiresAt,
  );

  expect(created.status).toBe(201);
  expect((await created.json()).shortCode).toBeTruthy();
});

test("a past or malformed expiry is rejected with 400", async () => {
  const past = new Date(Date.now() - 60_000).toISOString();

  const pastResult = await createAs(
    "owner-expiry",
    "https://example.com/past",
    past,
  );
  expect(pastResult.status).toBe(400);
  expect((await pastResult.json()).error).toContain("future");

  const malformed = await createAs(
    "owner-expiry",
    "https://example.com/malformed",
    "tomorrow",
  );
  expect(malformed.status).toBe(400);
});

test("a redirect to an expired link returns 404", async () => {
  const created = await createAs(
    "owner-expired",
    "https://example.com/will-expire",
    new Date(Date.now() + 60_000).toISOString(),
  );
  const { shortCode } = await created.json();
  expect(
    (await followLinkRoute(followRequest(shortCode), context(shortCode)))
      .status,
  ).toBe(302);

  setSystemTime(new Date(Date.now() + 120_000));
  try {
    const followed = await followLinkRoute(
      followRequest(shortCode),
      context(shortCode),
    );
    expect(followed.status).toBe(404);
  } finally {
    setSystemTime();
  }
});

test("an Owner can soft-delete a link; it stops redirecting but keeps clicks", async () => {
  const created = await createAs(
    "owner-delete",
    "https://example.com/deleteme",
  );
  const { shortCode } = await created.json();
  await followLinkRoute(followRequest(shortCode), context(shortCode));

  const deleted = await deleteLinkRoute(
    deleteRequest(shortCode),
    context(shortCode),
  );

  expect(deleted.status).toBe(204);
  expect(
    (await followLinkRoute(followRequest(shortCode), context(shortCode)))
      .status,
  ).toBe(404);
  const analytics = await analyticsRoute(
    new NextRequest(
      `https://cutlink.test/api/v2/links/${shortCode}/analytics?view=7d`,
    ),
    context(shortCode),
  );
  expect((await analytics.json()).totalClicks).toBe(1);
});

test("the single-link read returns 404 for a soft-deleted link", async () => {
  const created = await createAs(
    "owner-detail-soft-delete",
    "https://example.com/detail-deleted",
  );
  const { shortCode } = await created.json();

  expect(
    (await deleteLinkRoute(deleteRequest(shortCode), context(shortCode)))
      .status,
  ).toBe(204);
  const read = await readLinkRoute(
    new NextRequest(`https://cutlink.test/api/v1/links/${shortCode}`),
    context(shortCode),
  );
  expect(read.status).toBe(404);
});

test("the single-link read returns 404 for an expired link", async () => {
  const created = await createAs(
    "owner-detail-expiry",
    "https://example.com/detail-expired",
    new Date(Date.now() + 60_000).toISOString(),
  );
  const { shortCode } = await created.json();

  setSystemTime(new Date(Date.now() + 120_000));
  try {
    const read = await readLinkRoute(
      new NextRequest(`https://cutlink.test/api/v1/links/${shortCode}`),
      context(shortCode),
    );
    expect(read.status).toBe(404);
  } finally {
    setSystemTime();
  }
});

test("signed-out owner actions return 401", async () => {
  setClerkUserId(null);

  const edited = await editLinkRoute(
    patchRequest("missing", "https://example.com/nope"),
    context("missing"),
  );
  const deleted = await deleteLinkRoute(
    deleteRequest("missing"),
    context("missing"),
  );

  expect(edited.status).toBe(401);
  expect(deleted.status).toBe(401);
});

test("a wrong Owner gets 403", async () => {
  const created = await createAs("owner-real", "https://example.com/not-yours");
  const { shortCode } = await created.json();
  setClerkUserId("owner-wrong");

  const edited = await editLinkRoute(
    patchRequest(shortCode, "https://example.com/stolen"),
    context(shortCode),
  );
  const deleted = await deleteLinkRoute(
    deleteRequest(shortCode),
    context(shortCode),
  );

  expect(edited.status).toBe(403);
  expect(deleted.status).toBe(403);
});

test("a missing link gives 404, not a permission error", async () => {
  setClerkUserId("owner-missing");

  const edited = await editLinkRoute(
    patchRequest("no-such-code", "https://example.com/nope"),
    context("no-such-code"),
  );
  const deleted = await deleteLinkRoute(
    deleteRequest("no-such-code"),
    context("no-such-code"),
  );

  expect(edited.status).toBe(404);
  expect(deleted.status).toBe(404);
});
