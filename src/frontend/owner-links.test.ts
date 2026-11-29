import { describe, expect, test } from "bun:test";
import type { LinkJson } from "@/src/domain/link-json";
import type { ApiResult } from "./api";
import { type OwnerLinksPayload, ownerLinksOutcome } from "./owner-links";

const link: LinkJson = {
  shortUrl: "https://cutlink.test/abc",
  shortCode: "abc",
  longUrl: "https://example.com/a/long/address",
  clickCount: 3,
};

function success(links: LinkJson[]): ApiResult<OwnerLinksPayload> {
  return { ok: true, status: 200, data: { links } };
}

function failure(status: number, error: string): ApiResult<OwnerLinksPayload> {
  return { ok: false, status, error, retryAfter: null };
}

describe("owner Links list result", () => {
  test("a successful read shows the Owner's Links", () => {
    expect(ownerLinksOutcome(success([link]))).toEqual({
      kind: "links",
      links: [link],
    });
  });

  test("an empty list is still a successful result", () => {
    expect(ownerLinksOutcome(success([]))).toEqual({
      kind: "links",
      links: [],
    });
  });

  test("a 401 sends the visitor to sign in", () => {
    expect(
      ownerLinksOutcome(failure(401, "Sign in to manage your links")),
    ).toEqual({ kind: "sign-in" });
  });

  test("403 and 404 get plain-language messages", () => {
    expect(ownerLinksOutcome(failure(403, "Forbidden"))).toEqual({
      kind: "error",
      message: "You don't have access to these Links.",
    });
    expect(ownerLinksOutcome(failure(404, "Not found"))).toEqual({
      kind: "error",
      message: "These Links could not be found.",
    });
  });

  test("other failures keep the server message", () => {
    expect(ownerLinksOutcome(failure(500, "Service unavailable"))).toEqual({
      kind: "error",
      message: "Service unavailable",
    });
  });

  test("a failure without a message still gives plain-language guidance", () => {
    expect(ownerLinksOutcome(failure(500, ""))).toEqual({
      kind: "error",
      message: "Could not load your Links. Please try again.",
    });
  });
});
