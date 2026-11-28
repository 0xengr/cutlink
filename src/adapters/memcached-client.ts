import { Client } from "memjs";

let client: Client | undefined;

/** One Memcached client per process, configured entirely from the environment. */
export function getMemcachedClient() {
  client ??= Client.create(
    process.env.MEMCACHIER_SERVERS ?? process.env.MEMCACHE_SERVERS,
    {
      username: process.env.MEMCACHIER_USERNAME,
      password: process.env.MEMCACHIER_PASSWORD,
    },
  );
  return client;
}
