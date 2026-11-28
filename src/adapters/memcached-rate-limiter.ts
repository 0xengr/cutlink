import type { Client } from "memjs";
import {
  CREATE_LIMIT_PER_MINUTE,
  CREATE_WINDOW_SECONDS,
  type RateLimitDecision,
  type RateLimiter,
} from "../domain/rate-limit";

function decideAllowed(count: number): RateLimitDecision {
  return count > CREATE_LIMIT_PER_MINUTE
    ? { allowed: false, retryAfterSeconds: CREATE_WINDOW_SECONDS }
    : { allowed: true };
}

/** Fixed-window Memcached counters, shared by the proxy and the handler. */
export class MemcachedRateLimiter implements RateLimiter {
  constructor(private readonly client: Client) {}

  async check(key: string): Promise<RateLimitDecision> {
    try {
      const { value } = await this.client.get(key);
      return decideAllowed(value ? Number(value.toString()) : 0);
    } catch {
      // A lost cache must never block a create.
      return { allowed: true };
    }
  }

  async consume(key: string): Promise<RateLimitDecision> {
    try {
      const { value } = await this.client.increment(key, 1, {
        initial: 1,
        expires: CREATE_WINDOW_SECONDS,
      });
      return decideAllowed(value ?? 0);
    } catch {
      // Fail open: rate limiting degrades, link creation does not.
      return { allowed: true };
    }
  }
}
