import { describe, expect, test } from "bun:test";
import {
  InMemoryCache,
  InMemoryIdMaker,
  InMemoryLinkStore,
} from "../testing/in-memory";
import { createLink } from "./create-link";
import { getLink } from "./get-link";
import { resolveLink } from "./resolve-link";

const BASE = "https://cutlink.test";

function setup() {
  const store = new InMemoryLinkStore();
  const cache = new InMemoryCache();
  return { store, cache, deps: { store } };
}

async function seedLink(store: InMemoryLinkStore) {
  const created = await createLink(
    { body: { longUrl: "https://example.com/a" }, shortUrlBase: BASE },
    { store, idMaker: new InMemoryIdMaker() },
  );
  return created.link.shortCode;
}

describe("get link", () => {
  test("returns the link with its short URL and zero clicks", async () => {
    const { deps, store } = setup();
    const shortCode = await seedLink(store);

    expect(
      await getLink({ shortCode, shortUrlBase: BASE }, deps),
    ).toMatchObject({
      shortCode,
      longUrl: "https://example.com/a",
      clickCount: 0,
      shortUrl: "https://cutlink.test/1",
    });
  });

  test("reports the click count after redirects", async () => {
    const { deps, store, cache } = setup();
    const shortCode = await seedLink(store);

    await resolveLink(shortCode, { store, cache });
    await resolveLink(shortCode, { store, cache });

    expect(
      await getLink({ shortCode, shortUrlBase: BASE }, deps),
    ).toMatchObject({ clickCount: 2 });
  });

  test("returns no link for an unknown short code", async () => {
    const { deps } = setup();

    expect(
      await getLink({ shortCode: "missing", shortUrlBase: BASE }, deps),
    ).toBeNull();
  });

  test("does not count a read as a click", async () => {
    const { deps, store, cache } = setup();
    const shortCode = await seedLink(store);
    await resolveLink(shortCode, { store, cache });

    const first = await getLink({ shortCode, shortUrlBase: BASE }, deps);
    const second = await getLink({ shortCode, shortUrlBase: BASE }, deps);

    expect(first?.clickCount).toBe(1);
    expect(second).toEqual(first);
  });
});
