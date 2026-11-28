import { type Cache, isUnavailable, type LinkStore } from "../domain/link";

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
  const cached = await deps.cache.get(shortCode);
  let longUrl: string;

  if (cached) {
    if (isUnavailable(cached)) return null;
    longUrl = cached.longUrl;
  } else {
    const link = await deps.store.findByShortCode(shortCode);
    if (!link || isUnavailable(link)) return null;
    longUrl = link.longUrl;
    await deps.cache.set(shortCode, {
      longUrl: link.longUrl,
      expiresAt: link.expiresAt,
      deletedAt: link.deletedAt,
    });
  }

  const clickCount = await deps.store.recordClick({
    shortCode,
    occurredAt: new Date(),
    referrerHost,
  });
  if (clickCount === null) return null;

  return { longUrl, clickCount };
}
