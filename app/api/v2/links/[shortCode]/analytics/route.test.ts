import { beforeEach, expect, setSystemTime, test } from "bun:test";
import { NextRequest } from "next/server";
import { resetMemcached, setClerkUserId } from "@/src/testing/http";

beforeEach(resetMemcached);

const { GET } = await import("./route");
const { DELETE } = await import("../route");
const { POST } = await import("../../../../v1/links/route");
const { GET: followLink } = await import("../../../../../[shortCode]/route");

function context(shortCode: string) {
  return { params: Promise.resolve({ shortCode }) };
}

function analyticsRequest(shortCode: string, view = "1d") {
  return new NextRequest(
    `https://cutlink.test/api/v2/links/${shortCode}/analytics?view=${view}`,
  );
}

function followRequest(shortCode: string, headers?: Record<string, string>) {
  return new NextRequest(`https://cutlink.test/${shortCode}`, { headers });
}

async function createAs(ownerId: string, longUrl: string) {
  setClerkUserId(ownerId);
  return POST(
    new NextRequest("https://cutlink.test/api/v1/links", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ longUrl }),
    }),
    undefined,
  );
}

test("each successful redirect records one Click Event in the day's count", async () => {
  const created = await createAs(
    "owner-events",
    "https://example.com/recorded-events",
  );
  const { shortCode } = await created.json();

  expect(
    (await followLink(followRequest(shortCode), context(shortCode))).status,
  ).toBe(302);
  expect(
    (await followLink(followRequest(shortCode), context(shortCode))).status,
  ).toBe(302);

  const response = await GET(analyticsRequest(shortCode), context(shortCode));

  expect(response.status).toBe(200);
  const body = await response.json();
  const today = new Date().toISOString().slice(0, 10);
  expect(body.totalClicks).toBe(2);
  expect(body.daily).toEqual([{ date: today, clicks: 2 }]);
});

test("only a referrer host is kept; missing, own-host and private headers are not stored", async () => {
  const created = await createAs(
    "owner-referrer",
    "https://example.com/referrer-events",
  );
  const { shortCode } = await created.json();

  await followLink(
    followRequest(shortCode, {
      referer: "https://news.example.com/story?utm_source=private",
    }),
    context(shortCode),
  );
  await followLink(
    followRequest(shortCode, { referer: "https://cutlink.test/from-home" }),
    context(shortCode),
  );
  await followLink(
    followRequest(shortCode, {
      "x-forwarded-for": "203.0.113.77",
      "user-agent": "PrivateBrowser/9.1",
    }),
    context(shortCode),
  );

  const response = await GET(analyticsRequest(shortCode), context(shortCode));
  const body = await response.json();

  expect(body.byReferrerHost).toEqual([
    { host: "news.example.com", clicks: 1 },
    { host: null, clicks: 2 },
  ]);
  const serialized = JSON.stringify(body);
  expect(serialized).not.toContain("203.0.113.77");
  expect(serialized).not.toContain("PrivateBrowser");
  expect(serialized).not.toContain("utm_source");
});

test("7d and 30d Analytics Views zero-fill empty UTC days", async () => {
  setSystemTime(new Date("2026-06-15T12:00:00.000Z"));
  try {
    const created = await createAs(
      "owner-views",
      "https://example.com/view-events",
    );
    const { shortCode } = await created.json();

    await followLink(followRequest(shortCode), context(shortCode));
    await followLink(followRequest(shortCode), context(shortCode));
    await followLink(followRequest(shortCode), context(shortCode));

    setSystemTime(new Date("2026-06-13T12:00:00.000Z"));
    await followLink(followRequest(shortCode), context(shortCode));
    await followLink(followRequest(shortCode), context(shortCode));
    setSystemTime(new Date("2026-06-15T12:00:00.000Z"));

    const week = await (
      await GET(analyticsRequest(shortCode, "7d"), context(shortCode))
    ).json();
    expect(week.view).toBe("7d");
    expect(week.daily).toEqual([
      { date: "2026-06-09", clicks: 0 },
      { date: "2026-06-10", clicks: 0 },
      { date: "2026-06-11", clicks: 0 },
      { date: "2026-06-12", clicks: 0 },
      { date: "2026-06-13", clicks: 2 },
      { date: "2026-06-14", clicks: 0 },
      { date: "2026-06-15", clicks: 3 },
    ]);

    const month = await (
      await GET(analyticsRequest(shortCode, "30d"), context(shortCode))
    ).json();
    expect(month.daily).toHaveLength(30);
    expect(month.daily[0]).toEqual({ date: "2026-05-17", clicks: 0 });
    expect(month.daily[29]).toEqual({ date: "2026-06-15", clicks: 3 });
    expect(
      month.daily.reduce(
        (sum: number, day: { clicks: number }) => sum + day.clicks,
        0,
      ),
    ).toBe(5);
  } finally {
    setSystemTime();
  }
});

test("an unsupported Analytics View is rejected", async () => {
  const created = await createAs(
    "owner-bad-view",
    "https://example.com/bad-view",
  );
  const { shortCode } = await created.json();

  const unsupported = await GET(
    analyticsRequest(shortCode, "90d"),
    context(shortCode),
  );
  const missing = await GET(
    new NextRequest(`https://cutlink.test/api/v2/links/${shortCode}/analytics`),
    context(shortCode),
  );

  expect(unsupported.status).toBe(400);
  expect(missing.status).toBe(400);
});

test("analytics is private to the link's Owner", async () => {
  const created = await createAs(
    "owner-private",
    "https://example.com/private-analytics",
  );
  const { shortCode } = await created.json();

  setClerkUserId(null);
  const signedOut = await GET(analyticsRequest(shortCode), context(shortCode));
  setClerkUserId("not-the-owner");
  const wrongOwner = await GET(analyticsRequest(shortCode), context(shortCode));

  expect(signedOut.status).toBe(401);
  expect(wrongOwner.status).toBe(403);
});

test("analytics for a link that does not exist returns 404", async () => {
  setClerkUserId("owner-no-such-link");

  const response = await GET(
    analyticsRequest("no-such-code"),
    context("no-such-code"),
  );

  expect(response.status).toBe(404);
});

test("permission is checked before the Analytics View is parsed", async () => {
  const created = await createAs(
    "owner-order",
    "https://example.com/check-order",
  );
  const { shortCode } = await created.json();

  setClerkUserId(null);
  const signedOut = await GET(
    analyticsRequest(shortCode, "90d"),
    context(shortCode),
  );
  setClerkUserId("not-the-owner");
  const wrongOwner = await GET(
    analyticsRequest(shortCode, "90d"),
    context(shortCode),
  );
  setClerkUserId("owner-order");
  const missing = await GET(
    analyticsRequest("no-such-code", "90d"),
    context("no-such-code"),
  );

  expect(signedOut.status).toBe(401);
  expect(wrongOwner.status).toBe(403);
  expect(missing.status).toBe(404);
});

test("Click Events older than 90 days are pruned while the click total stays", async () => {
  setSystemTime(new Date("2026-01-01T12:00:00.000Z"));
  try {
    const created = await createAs(
      "owner-retention",
      "https://example.com/aged-events",
    );
    const { shortCode } = await created.json();
    await followLink(followRequest(shortCode), context(shortCode));

    setSystemTime(new Date("2026-04-02T12:00:00.000Z"));
    await followLink(followRequest(shortCode), context(shortCode));

    setSystemTime(new Date("2026-01-01T23:00:00.000Z"));
    const response = await GET(analyticsRequest(shortCode), context(shortCode));
    const body = await response.json();
    expect(body.daily).toEqual([{ date: "2026-01-01", clicks: 0 }]);
    expect(body.totalClicks).toBe(2);
  } finally {
    setSystemTime();
  }
});

test("an unsuccessful redirect does not record a Click Event", async () => {
  const created = await createAs(
    "owner-failed-click",
    "https://example.com/no-event",
  );
  const { shortCode } = await created.json();
  await followLink(followRequest(shortCode), context(shortCode));
  setClerkUserId("owner-failed-click");
  expect(
    (
      await DELETE(
        new NextRequest(`https://cutlink.test/api/v2/links/${shortCode}`),
        context(shortCode),
      )
    ).status,
  ).toBe(204);

  expect(
    (await followLink(followRequest(shortCode), context(shortCode))).status,
  ).toBe(404);

  const body = await (
    await GET(analyticsRequest(shortCode), context(shortCode))
  ).json();
  const today = new Date().toISOString().slice(0, 10);
  expect(body.daily).toEqual([{ date: today, clicks: 1 }]);
  expect(body.totalClicks).toBe(1);
});
