import type { NextRequest } from "next/server";

const KEY_PREFIX = "create-limit:";

/** Per Owner when signed in, per client IP when anonymous. */
export function createRateLimitKey(
  request: NextRequest,
  ownerId: string | null,
) {
  if (ownerId) return `${KEY_PREFIX}owner:${ownerId}`;
  const forwarded = request.headers.get("x-forwarded-for");
  return `${KEY_PREFIX}ip:${forwarded?.split(",")[0]?.trim() || "unknown"}`;
}
