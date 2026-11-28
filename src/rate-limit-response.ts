import type { RateLimitDecision } from "./domain/rate-limit";

/** The one 429 contract shared by the proxy and the create handler. */
export function tooManyRequests(
  decision: Extract<RateLimitDecision, { allowed: false }>,
) {
  return Response.json(
    { error: "Too many link creations" },
    {
      status: 429,
      headers: { "Retry-After": String(decision.retryAfterSeconds) },
    },
  );
}
