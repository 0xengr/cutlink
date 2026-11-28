import { beforeEach, expect, test } from "bun:test";
import { NextRequest } from "next/server";
import { resetMemcached, setClerkUserId } from "@/src/testing/http";

beforeEach(resetMemcached);

const { default: proxy } = await import("./proxy");
const { POST } = await import("./app/api/v1/links/route");

function createRequest(index: number) {
  return new NextRequest("https://cutlink.test/api/v1/links", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      longUrl: `https://example.com/proxy-limit-${index}`,
    }),
  });
}

test("the proxy rejects a create after the limit is exhausted", async () => {
  resetMemcached();
  setClerkUserId("owner-proxy");

  for (let index = 1; index <= 11; index++) {
    await POST(createRequest(index), undefined);
  }

  const blocked = await proxy(
    new NextRequest("https://cutlink.test/api/v1/links", { method: "POST" }),
    undefined as never,
  );

  expect(blocked?.status).toBe(429);
  expect(blocked?.headers.get("retry-after")).toBe("60");
});

test("the proxy does not rate limit reads", async () => {
  resetMemcached();
  setClerkUserId(null);

  for (let index = 1; index <= 11; index++) {
    await POST(
      new NextRequest("https://cutlink.test/api/v1/links", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-forwarded-for": "198.51.100.7",
        },
        body: JSON.stringify({
          longUrl: `https://example.com/proxy-read-${index}`,
        }),
      }),
      undefined,
    );
  }

  const passed = await proxy(
    new NextRequest("https://cutlink.test/some-code", { method: "GET" }),
    undefined as never,
  );

  expect(passed?.status).toBe(200);
});
