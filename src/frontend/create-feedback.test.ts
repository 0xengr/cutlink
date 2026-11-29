import { describe, expect, test } from "bun:test";
import { createFailure, retryAfterSeconds } from "./create-feedback";

function failed(
  status: number,
  error: string,
  retryAfter: string | null = null,
) {
  return { ok: false as const, status, error, retryAfter };
}

describe("Retry-After", () => {
  test("reads whole seconds from the header", () => {
    expect(retryAfterSeconds("30")).toBe(30);
    expect(retryAfterSeconds(" 2 ")).toBe(2);
    expect(retryAfterSeconds("0")).toBe(0);
  });

  test("ignores a missing or malformed header", () => {
    expect(retryAfterSeconds(null)).toBeNull();
    expect(retryAfterSeconds("soon")).toBeNull();
    expect(retryAfterSeconds("-1")).toBeNull();
  });
});

describe("create failure feedback", () => {
  test("a 400 is a field error using the server message", () => {
    expect(
      createFailure(failed(400, "Long URL must be a valid address")),
    ).toEqual({ kind: "field", message: "Long URL must be a valid address" });
  });

  test("a 409 shows a sign-up prompt", () => {
    const failure = createFailure(failed(409, "Quota exceeded"));
    expect(failure.kind).toBe("quota");
    expect(failure.message).toContain("Sign up");
  });

  test("a 429 uses the retry time from the header", () => {
    expect(createFailure(failed(429, "Too many link creations", "45"))).toEqual(
      {
        kind: "rate-limit",
        message: "Too many Link creations. Try again in 45 seconds.",
      },
    );
    expect(createFailure(failed(429, "Too many link creations", "1"))).toEqual({
      kind: "rate-limit",
      message: "Too many Link creations. Try again in 1 second.",
    });
    expect(createFailure(failed(429, "Too many link creations", "0"))).toEqual({
      kind: "rate-limit",
      message: "Too many Link creations. Try again in 0 seconds.",
    });
  });

  test("a 429 without a usable header still gives guidance", () => {
    expect(
      createFailure(failed(429, "Too many link creations", "soon")),
    ).toEqual({
      kind: "rate-limit",
      message: "Too many Link creations. Wait a moment and try again.",
    });
  });

  test("other failures keep the server message or a safe fallback", () => {
    expect(createFailure(failed(500, "Service unavailable"))).toEqual({
      kind: "generic",
      message: "Service unavailable",
    });
    expect(createFailure(failed(500, ""))).toEqual({
      kind: "generic",
      message: "Something went wrong. Please try again.",
    });
  });
});
