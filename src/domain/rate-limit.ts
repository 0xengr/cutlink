export const CREATE_LIMIT_PER_MINUTE = 10;
export const CREATE_WINDOW_SECONDS = 60;

export type RateLimitDecision =
  | { allowed: true }
  | { allowed: false; retryAfterSeconds: number };

export interface RateLimiter {
  /** Read the current window without consuming a token. */
  check(key: string): Promise<RateLimitDecision>;
  /** Consume one token and decide whether the caller is still within the limit. */
  consume(key: string): Promise<RateLimitDecision>;
}
