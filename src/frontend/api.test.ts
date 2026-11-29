import { describe, expect, test } from "bun:test";
import { apiUrl, serverReadOptions } from "./api";

describe("API URLs", () => {
  test("a browser mutation stays on the same origin", () => {
    expect(apiUrl("/api/v1/links")).toBe("/api/v1/links");
  });

  test("a server read builds an absolute URL from the request origin", () => {
    expect(apiUrl("/api/v1/links", "https://cutlink.example")).toBe(
      "https://cutlink.example/api/v1/links",
    );
  });

  test("query strings survive the origin", () => {
    expect(apiUrl("/api/v2/links/abc?view=7d", "http://localhost:3000")).toBe(
      "http://localhost:3000/api/v2/links/abc?view=7d",
    );
  });
});

describe("server read options", () => {
  function headers(values: Record<string, string>) {
    return { get: (name: string) => values[name] ?? null };
  }

  test("uses the request host and forwards the session cookie", () => {
    expect(
      serverReadOptions(
        headers({
          host: "localhost:3000",
          cookie: "__session=abc",
        }),
      ),
    ).toEqual({ origin: "http://localhost:3000", cookie: "__session=abc" });
  });

  test("prefers forwarded host and protocol when present", () => {
    expect(
      serverReadOptions(
        headers({
          host: "internal:3000",
          "x-forwarded-host": "cutlink.example",
          "x-forwarded-proto": "https",
        }),
      ),
    ).toEqual({ origin: "https://cutlink.example", cookie: undefined });
  });

  test("no host means no safe absolute URL", () => {
    expect(serverReadOptions(headers({}))).toBeNull();
  });
});
