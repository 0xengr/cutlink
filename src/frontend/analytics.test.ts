import { describe, expect, test } from "bun:test";
import {
  analyticsFailure,
  formatClickCount,
  formatUtcDay,
  referrerHostLabel,
  resolveAnalyticsView,
} from "./analytics";

function failure(status: number, error: string) {
  return { ok: false as const, status, error, retryAfter: null };
}

describe("Analytics View from the page address", () => {
  test("each supported view is kept", () => {
    expect(resolveAnalyticsView("1d")).toBe("1d");
    expect(resolveAnalyticsView("7d")).toBe("7d");
    expect(resolveAnalyticsView("30d")).toBe("30d");
  });

  test("a missing or repeated value falls back to 7d", () => {
    expect(resolveAnalyticsView(undefined)).toBe("7d");
    expect(resolveAnalyticsView(null)).toBe("7d");
    expect(resolveAnalyticsView(["7d", "30d"])).toBe("7d");
  });

  test("an unknown view falls back to 7d", () => {
    expect(resolveAnalyticsView("90d")).toBe("7d");
    expect(resolveAnalyticsView("today")).toBe("7d");
  });
});

describe("Analytics numbers and labels", () => {
  test("Click counts use one consistent grouping", () => {
    expect(formatClickCount(0)).toBe("0");
    expect(formatClickCount(42)).toBe("42");
    expect(formatClickCount(1234)).toBe("1,234");
    expect(formatClickCount(1_234_567)).toBe("1,234,567");
  });

  test("UTC days are labelled independently of the reader's timezone", () => {
    expect(formatUtcDay("2026-06-15")).toBe("15 Jun");
    expect(formatUtcDay("2026-01-01")).toBe("1 Jan");
  });

  test("a missing referrer host has a clear label", () => {
    expect(referrerHostLabel(null)).toBe("No referrer host");
    expect(referrerHostLabel("news.example.com")).toBe("news.example.com");
  });
});

describe("Analytics read failures", () => {
  test("a 401 sends the visitor to sign in", () => {
    expect(analyticsFailure(failure(401, "Sign in"))).toEqual({
      kind: "sign-in",
    });
  });

  test("403 and 404 give different plain-language messages", () => {
    expect(analyticsFailure(failure(403, "This link is not yours"))).toEqual({
      kind: "forbidden",
      message: "These analytics are private to this Link's Owner.",
    });
    expect(analyticsFailure(failure(404, "Short code not found"))).toEqual({
      kind: "not-found",
      message: "This Link was not found.",
    });
  });

  test("other failures keep the server message or a safe fallback", () => {
    expect(
      analyticsFailure(failure(400, "view must be 1d, 7d or 30d")),
    ).toEqual({
      kind: "generic",
      message: "view must be 1d, 7d or 30d",
    });
    expect(analyticsFailure(failure(500, ""))).toEqual({
      kind: "generic",
      message: "Something went wrong. Please try again.",
    });
  });
});
