import { describe, expect, test } from "bun:test";
import {
  InMemoryCache,
  InMemoryIdMaker,
  InMemoryLinkStore,
} from "../testing/in-memory";
import { createLink } from "./create-link";
import { resolveLink } from "./resolve-link";

const BASE = "https://cutlink.test";

function setup() {
  const store = new InMemoryLinkStore();
  const cache = new InMemoryCache();
  return { store, cache, deps: { store, cache } };
}

async function seedLink(store: InMemoryLinkStore) {
  const created = await createLink(
    { body: { longUrl: "https://example.com/a" }, shortUrlBase: BASE },
    { store, idMaker: new InMemoryIdMaker() },
  );
  return created.link.shortCode;
}

describe("resolve link", () => {
  test("opens a short URL and reaches the long URL", async () => {
    const { deps, store } = setup();
    const shortCode = await seedLink(store);

    expect(await resolveLink(shortCode, deps)).toMatchObject({
      longUrl: "https://example.com/a",
      clickCount: 1,
    });
  });

  test("returns no long URL for an unknown short code", async () => {
    const { deps } = setup();

    expect(await resolveLink("missing", deps)).toBeNull();
  });

  test("counts each redirect as a click, including cache hits", async () => {
    const { deps, store } = setup();
    const shortCode = await seedLink(store);

    expect(await resolveLink(shortCode, deps)).toMatchObject({ clickCount: 1 });
    expect(await resolveLink(shortCode, deps)).toMatchObject({ clickCount: 2 });
  });

  test("does not follow a short code that only exists in a stale cache", async () => {
    const { cache, deps } = setup();
    await cache.set("stale", {
      longUrl: "https://example.com/a",
      expiresAt: null,
      deletedAt: null,
    });

    expect(await resolveLink("stale", deps)).toBeNull();
  });
});
