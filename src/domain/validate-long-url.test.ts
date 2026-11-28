import { describe, expect, test } from "bun:test";
import { validateLongUrl } from "./validate-long-url";

const OWN_ORIGIN = "http://localhost:3000";

describe("long URL validation", () => {
  test("accepts an http URL and returns its normalized form", () => {
    const result = validateLongUrl(
      { longUrl: "HTTPS://Example.com:443/A?b=1#c" },
      OWN_ORIGIN,
    );
    expect(result).toEqual({
      ok: true,
      longUrl: "https://example.com/A?b=1#c",
    });
  });

  test("rejects a malformed request body", () => {
    expect(validateLongUrl(null, OWN_ORIGIN).ok).toBe(false);
    expect(validateLongUrl({}, OWN_ORIGIN).ok).toBe(false);
    expect(validateLongUrl({ longUrl: 42 }, OWN_ORIGIN).ok).toBe(false);
  });

  test("rejects an unparseable address", () => {
    expect(validateLongUrl({ longUrl: "not a url" }, OWN_ORIGIN).ok).toBe(
      false,
    );
  });

  test("rejects schemes other than http and https", () => {
    expect(
      validateLongUrl({ longUrl: "ftp://example.com/a" }, OWN_ORIGIN).ok,
    ).toBe(false);
    expect(
      validateLongUrl({ longUrl: "javascript:alert(1)" }, OWN_ORIGIN).ok,
    ).toBe(false);
  });

  test("rejects a raw address longer than 2,048 characters", () => {
    const longUrl = `https://example.com/${"a".repeat(2030)}`;
    expect(validateLongUrl({ longUrl }, OWN_ORIGIN).ok).toBe(false);
  });

  test("rejects an address whose normalized form exceeds 2,048 characters", () => {
    const longUrl = `https://example.com/${"é".repeat(1900)}`;
    expect(longUrl.length).toBeLessThan(2048);
    expect(validateLongUrl({ longUrl }, OWN_ORIGIN).ok).toBe(false);
  });

  test("rejects one of our own short URLs", () => {
    const paths = [
      "/1",
      "/aB3/",
      "/ZZZZZZZ",
      "/1?x=1",
      "/%31",
      "/%31?x=1",
      "https://localhost:3000/1",
    ];

    for (const path of paths) {
      const longUrl = path.startsWith("http") ? path : `${OWN_ORIGIN}${path}`;
      expect(validateLongUrl({ longUrl }, OWN_ORIGIN).ok).toBe(false);
    }
  });

  test("allows a different origin or a longer path on our own host", () => {
    const other = validateLongUrl(
      { longUrl: "http://localhost:3001/1" },
      OWN_ORIGIN,
    );
    const path = validateLongUrl(
      { longUrl: `${OWN_ORIGIN}/api/v1/links` },
      OWN_ORIGIN,
    );
    expect(other.ok).toBe(true);
    expect(path.ok).toBe(true);
  });
});
