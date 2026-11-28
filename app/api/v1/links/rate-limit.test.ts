import { beforeEach, expect, setSystemTime, test } from "bun:test";
import { NextRequest } from "next/server";
import {
  failMemcached,
  resetMemcached,
  routeContext,
  setClerkUserId,
} from "@/src/testing/http";

beforeEach(resetMemcached);

const { POST } = await import("./route");
const { GET: followLink } = await import("../../../[shortCode]/route");
const { GET: analytics } = await import(
  "../../v2/links/[shortCode]/analytics/route"
);

function createRequest(tag: string, index: number, ip?: string) {
  return new NextRequest("https://cutlink.test/api/v1/links", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      ...(ip ? { "x-forwarded-for": ip } : {}),
    },
    body: JSON.stringify({
      longUrl: `https://example.com/limited-${tag}-${index}`,
    }),
  });
}

test("an 11th create within a minute returns JSON 429 with Retry-After", async () => {
  resetMemcached();
  setClerkUserId("owner-limit");

  for (let index = 1; index <= 10; index++) {
    expect(
      (await POST(createRequest("eleventh", index), undefined)).status,
    ).toBe(201);
  }

  const denied = await POST(createRequest("eleventh", 11), undefined);

  expect(denied.status).toBe(429);
  expect(denied.headers.get("retry-after")).toBe("60");
  expect(await denied.json()).toEqual({ error: "Too many link creations" });
});

test("the create limit is per Owner when signed in and per IP when anonymous", async () => {
  resetMemcached();

  setClerkUserId("owner-one");
  for (let index = 1; index <= 10; index++) {
    expect(
      (await POST(createRequest("owner-one", index), undefined)).status,
    ).toBe(201);
  }
  setClerkUserId("owner-two");
  expect((await POST(createRequest("owner-two", 1), undefined)).status).toBe(
    201,
  );

  setClerkUserId(null);
  for (let index = 1; index <= 10; index++) {
    expect(
      (await POST(createRequest("ip-a", index, "203.0.113.10"), undefined))
        .status,
    ).toBe(201);
  }
  expect(
    (await POST(createRequest("ip-b", 1, "203.0.113.11"), undefined)).status,
  ).toBe(201);
  expect(
    (await POST(createRequest("ip-a", 11, "203.0.113.10"), undefined)).status,
  ).toBe(429);
});

test("redirects and analytics reads are not rate limited", async () => {
  resetMemcached();
  setClerkUserId("owner-reads");

  let shortCode = "";
  for (let index = 1; index <= 10; index++) {
    const created = await POST(createRequest("reads", index), undefined);
    shortCode = (await created.json()).shortCode;
  }
  expect((await POST(createRequest("reads", 11), undefined)).status).toBe(429);

  const followed = await followLink(
    new NextRequest(`https://cutlink.test/${shortCode}`),
    routeContext(shortCode),
  );
  const read = await analytics(
    new NextRequest(
      `https://cutlink.test/api/v2/links/${shortCode}/analytics?view=1d`,
    ),
    routeContext(shortCode),
  );

  expect(followed.status).toBe(302);
  expect(read.status).toBe(200);
});

test("a rate limiter outage does not block creates", async () => {
  failMemcached(true);

  for (let index = 1; index <= 12; index++) {
    expect((await POST(createRequest("outage", index), undefined)).status).toBe(
      201,
    );
  }
});

test("the create counter starts a fresh window after 60 seconds", async () => {
  resetMemcached();
  setClerkUserId("owner-window");
  setSystemTime(new Date("2026-06-15T12:00:00.000Z"));
  try {
    for (let index = 1; index <= 10; index++) {
      expect(
        (await POST(createRequest("window", index), undefined)).status,
      ).toBe(201);
    }
    expect((await POST(createRequest("window", 11), undefined)).status).toBe(
      429,
    );

    setSystemTime(new Date("2026-06-15T12:01:01.000Z"));
    expect((await POST(createRequest("window", 12), undefined)).status).toBe(
      201,
    );
  } finally {
    setSystemTime();
  }
});
