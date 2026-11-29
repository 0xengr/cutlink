import { describe, expect, test } from "bun:test";
import type { LinkJson } from "@/src/domain/link-json";
import type { ApiResult } from "./api";
import { deleteFailure, editFailure, linkDetailOutcome } from "./link-detail";
import type { OwnerLinksPayload } from "./owner-links";

const link: LinkJson = {
  shortUrl: "https://cutlink.test/abc",
  shortCode: "abc",
  longUrl: "https://example.com/a/long/address",
  clickCount: 3,
};

function ok<T>(data: T): ApiResult<T> {
  return { ok: true, status: 200, data };
}

function failure(status: number, error: string) {
  return { ok: false as const, status, error, retryAfter: null };
}

describe("edit failure feedback", () => {
  test("a 400 keeps the validation or duplicate message", () => {
    expect(
      editFailure(failure(400, "Long URL must be a valid address")),
    ).toEqual({ kind: "field", message: "Long URL must be a valid address" });
    expect(editFailure(failure(400, "Long URL already has a link"))).toEqual({
      kind: "field",
      message: "Long URL already has a link",
    });
  });

  test("a 400 without a message uses the create form's fallback", () => {
    expect(editFailure(failure(400, ""))).toEqual({
      kind: "field",
      message: "Something went wrong. Please try again.",
    });
  });

  test("403 and 404 say different things", () => {
    expect(editFailure(failure(403, "Forbidden"))).toEqual({
      kind: "forbidden",
      message: "This Link is not yours to edit.",
    });
    expect(editFailure(failure(404, "Not found"))).toEqual({
      kind: "not-found",
      message: "This Link was not found.",
    });
  });

  test("a 401 sends the visitor to sign in", () => {
    expect(editFailure(failure(401, "Sign in"))).toEqual({ kind: "sign-in" });
  });

  test("other failures keep the server message or a safe fallback", () => {
    expect(editFailure(failure(500, "Service unavailable"))).toEqual({
      kind: "generic",
      message: "Service unavailable",
    });
    expect(editFailure(failure(500, ""))).toEqual({
      kind: "generic",
      message: "Something went wrong. Please try again.",
    });
  });
});

describe("delete failure feedback", () => {
  test("a 403 says the Link is not the Owner's to delete", () => {
    expect(deleteFailure(failure(403, "This link is not yours"))).toEqual({
      kind: "forbidden",
      message: "This Link is not yours to delete.",
    });
  });

  test("a 404 says the Link is already gone or never existed", () => {
    expect(deleteFailure(failure(404, "Short code not found"))).toEqual({
      kind: "not-found",
      message: "This Link was already deleted or does not exist.",
    });
  });

  test("a 401 sends the visitor to sign in", () => {
    expect(deleteFailure(failure(401, "Sign in"))).toEqual({ kind: "sign-in" });
  });

  test("other failures keep the server message or a safe fallback", () => {
    expect(deleteFailure(failure(500, "Service unavailable"))).toEqual({
      kind: "generic",
      message: "Service unavailable",
    });
    expect(deleteFailure(failure(500, ""))).toEqual({
      kind: "generic",
      message: "Something went wrong. Please try again.",
    });
  });
});

describe("Link detail read", () => {
  test("a Link owned by the current Owner is shown", () => {
    expect(
      linkDetailOutcome(ok(link), ok<OwnerLinksPayload>({ links: [link] })),
    ).toEqual({ kind: "link", link });
  });

  test("a Link outside the Owner's list is forbidden", () => {
    expect(
      linkDetailOutcome(ok(link), ok<OwnerLinksPayload>({ links: [] })),
    ).toEqual({ kind: "forbidden" });
  });

  test("a missing Link is distinguishable from a forbidden one", () => {
    expect(
      linkDetailOutcome(
        failure(404, "Short code not found"),
        ok<OwnerLinksPayload>({ links: [] }),
      ),
    ).toEqual({ kind: "not-found" });
  });

  test("a 401 sends the visitor to sign in", () => {
    expect(
      linkDetailOutcome(ok(link), failure(401, "Sign in to manage your links")),
    ).toEqual({ kind: "sign-in" });
  });

  test("a 403 on the Link read is not a generic error", () => {
    expect(
      linkDetailOutcome(
        failure(403, "Forbidden"),
        ok<OwnerLinksPayload>({ links: [] }),
      ),
    ).toEqual({
      kind: "forbidden",
    });
  });

  test("an ownership check that reports 403 or 404 is interpreted too", () => {
    expect(linkDetailOutcome(ok(link), failure(403, "Forbidden"))).toEqual({
      kind: "forbidden",
    });
    expect(linkDetailOutcome(ok(link), failure(404, "Not found"))).toEqual({
      kind: "not-found",
    });
  });

  test("other failures keep the server message", () => {
    expect(
      linkDetailOutcome(
        failure(500, "Service unavailable"),
        ok<OwnerLinksPayload>({ links: [link] }),
      ),
    ).toEqual({ kind: "error", message: "Service unavailable" });
  });
});
