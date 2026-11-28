import { type Cache, isExpired, type LinkStore } from "../domain/link";

export interface ResolveLinkDeps {
  store: LinkStore;
  cache: Cache;
}

export interface ResolvedLink {
  longUrl: string;
  clickCount: number;
}

/** Follow a short code to its long URL, counting a click when it still works. */
export async function resolveLink(
  shortCode: string,
  deps: ResolveLinkDeps,
  referrerHost: string | null = null,
): Promise<ResolvedLink | null> {
  const link = await deps.store.findByShortCode(shortCode);
  if (!link || link.deletedAt !== null || isExpired(link)) return null;

  const cachedLongUrl = await deps.cache.get(shortCode);
  if (cachedLongUrl === null) await deps.cache.set(shortCode, link.longUrl);
  const longUrl = cachedLongUrl ?? link.longUrl;

  const clickCount = await deps.store.recordClick({
    shortCode,
    linkId: link.id,
    occurredAt: new Date(),
    referrerHost,
  });
  if (clickCount === null) return null;

  return { longUrl, clickCount };
}
