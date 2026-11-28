import { describe, expect, test } from "bun:test";
import { SHORT_CODE_PATTERN } from "../domain/base62";
import { ValidationError } from "../domain/errors";
import { InMemoryIdMaker, InMemoryLinkStore } from "../testing/in-memory";
import { createLink } from "./create-link";

const BASE = "https://cutlink.test";

function setup() {
  const store = new InMemoryLinkStore();
  const idMaker = new InMemoryIdMaker();
  return { store, idMaker, deps: { store, idMaker } };
}

describe("create link", () => {
  test("creates a link with the first base-62 code and zero clicks", async () => {
    const { deps } = setup();
    const result = await createLink(
      { body: { longUrl: "HTTPS://Example.com/a" }, shortUrlBase: BASE },
      deps,
    );

    expect(result.created).toBe(true);
    expect(result.link).toMatchObject({
      shortCode: "1",
      longUrl: "https://example.com/a",
      clickCount: 0,
      shortUrl: "https://cutlink.test/1",
    });
  });

  test("returns the existing link for the same long URL", async () => {
    const { deps } = setup();
    const input = {
      body: { longUrl: "https://example.com/a" },
      shortUrlBase: BASE,
    };
    const first = await createLink(input, deps);
    const second = await createLink(input, deps);

    expect(second.created).toBe(false);
    expect(second.link).toEqual(first.link);

    const other = await createLink(
      { body: { longUrl: "https://example.com/b" }, shortUrlBase: BASE },
      deps,
    );
    expect(other.link.shortCode).toBe("2");
  });

  test("gives different long URLs different short codes", async () => {
    const { deps } = setup();
    const first = await createLink(
      { body: { longUrl: "https://example.com/a" }, shortUrlBase: BASE },
      deps,
    );
    const second = await createLink(
      { body: { longUrl: "https://example.com/b" }, shortUrlBase: BASE },
      deps,
    );

    expect(first.link.shortCode).toBe("1");
    expect(second.link.shortCode).toBe("2");
    expect(first.link.shortCode).not.toBe(second.link.shortCode);
    for (const code of [first.link.shortCode, second.link.shortCode]) {
      expect(code).toMatch(SHORT_CODE_PATTERN);
    }
  });

  test("rejects invalid input before reserving an ID", async () => {
    const { deps } = setup();
    const invalid = [
      null,
      { longUrl: "ftp://example.com/a" },
      { longUrl: `${BASE}/1` },
    ];

    for (const body of invalid) {
      await expect(
        createLink({ body, shortUrlBase: BASE }, deps),
      ).rejects.toBeInstanceOf(ValidationError);
    }

    const next = await createLink(
      { body: { longUrl: "https://example.com/a" }, shortUrlBase: BASE },
      deps,
    );
    expect(next.link.shortCode).toBe("1");
  });

  test("ends with one link when two creates race for the same long URL", async () => {
    const { deps } = setup();
    const input = {
      body: { longUrl: "https://example.com/a" },
      shortUrlBase: BASE,
    };

    const [first, second] = await Promise.all([
      createLink(input, deps),
      createLink(input, deps),
    ]);

    expect(first.link.shortCode).toBe(second.link.shortCode);
    expect([first.created, second.created].filter(Boolean)).toHaveLength(1);

    const repeat = await createLink(input, deps);
    expect(repeat.created).toBe(false);
    expect(repeat.link).toEqual(first.link);
  });
});
