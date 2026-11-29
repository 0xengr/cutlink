import { describe, expect, test } from "bun:test";
import { apiUrl } from "./api";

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
