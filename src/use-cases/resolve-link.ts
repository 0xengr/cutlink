import type { Cache, LinkStore } from "../domain/link";

export interface ResolveLinkDeps {
  store: LinkStore;
  cache: Cache;
}

export interface ResolvedLink {
  longUrl: string;
  clickCount: number;
}

/** Follow a short code to its long URL, warming the cache and counting a click. */
export async function resolveLink(
  shortCode: string,
  deps: ResolveLinkDeps,
): Promise<ResolvedLink | null> {
  const cachedLongUrl = await deps.cache.get(shortCode);
  let longUrl = cachedLongUrl;

  if (longUrl === null) {
    const link = await deps.store.findByShortCode(shortCode);
    if (!link) return null;
    longUrl = link.longUrl;
    await deps.cache.set(shortCode, longUrl);
  }

  const clickCount = await deps.store.incrementClickCount(shortCode);
  if (clickCount === null) return null;

  return { longUrl, clickCount };
}
