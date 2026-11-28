import type { Client } from "memjs";
import type { Cache, CachedLink } from "../domain/link";

const ONE_HOUR_SECONDS = 3600;

export function linkCacheKey(shortCode: string) {
  return `link:${shortCode}`;
}

interface StoredLink {
  longUrl: string;
  expiresAt: string | null;
  deletedAt: string | null;
}

/** Public short-URL state in Memcached, with an hour TTL and explicit removal. */
export class MemcachedCache implements Cache {
  constructor(private readonly client: Client) {}

  async get(shortCode: string): Promise<CachedLink | null> {
    try {
      const { value } = await this.client.get(linkCacheKey(shortCode));
      if (!value) return null;
      const stored = JSON.parse(value.toString()) as StoredLink;
      return {
        longUrl: stored.longUrl,
        expiresAt: stored.expiresAt ? new Date(stored.expiresAt) : null,
        deletedAt: stored.deletedAt ? new Date(stored.deletedAt) : null,
      };
    } catch {
      // The store is authoritative; a lost cache is simply a miss.
      return null;
    }
  }

  async set(shortCode: string, link: CachedLink) {
    try {
      await this.client.set(
        linkCacheKey(shortCode),
        JSON.stringify({
          longUrl: link.longUrl,
          expiresAt: link.expiresAt?.toISOString() ?? null,
          deletedAt: link.deletedAt?.toISOString() ?? null,
        } satisfies StoredLink),
        { expires: ONE_HOUR_SECONDS },
      );
    } catch {
      // Caching is an optimization; a failed write changes no behavior.
    }
  }

  async remove(shortCode: string) {
    try {
      await this.client.delete(linkCacheKey(shortCode));
    } catch {
      // The next redirect may use a stale value for at most an hour's TTL.
    }
  }
}
