import { getDatabase } from "../../db/client";
import { DrizzleLinkStore } from "./drizzle-link-store";
import { LibsqlIdMaker } from "./libsql-id-maker";
import { MemcachedCache } from "./memcached-cache";
import { getMemcachedClient } from "./memcached-client";
import { MemcachedRateLimiter } from "./memcached-rate-limiter";

/** Build the real ports for a request, using the configured database. */
export function getCreateLinkDeps() {
  const db = getDatabase();
  return {
    store: new DrizzleLinkStore(db),
    idMaker: new LibsqlIdMaker(db),
    rateLimiter: new MemcachedRateLimiter(getMemcachedClient()),
  };
}

/** The shared create limiter, used by both the proxy and the handler. */
export function getRateLimiter() {
  return new MemcachedRateLimiter(getMemcachedClient());
}

/** Build the redirect flow's ports; the cache is disposable, never authoritative. */
export function getResolveLinkDeps() {
  return {
    store: new DrizzleLinkStore(getDatabase()),
    cache: new MemcachedCache(getMemcachedClient()),
  };
}

/** Build the read flow's ports for a request. */
export function getReadLinkDeps() {
  return {
    store: new DrizzleLinkStore(getDatabase()),
    cache: new MemcachedCache(getMemcachedClient()),
  };
}
