# MemCachier's free Memcached tier without TLS

V2 uses MemCachier's free Memcached tier through memjs and accepts that the supported setup has no native TLS. Cached entries are public **Short URL** lookup data, and 25 MB holds roughly 80,000–90,000 entries, which fits the 1-hour TTL at our traffic. The cache stays behind the `Cache` port so it can be swapped later. Consequence: SASL credentials cross the network unencrypted and cached data can be evicted or lost, so the cache must never hold private data or act as a source of truth.
