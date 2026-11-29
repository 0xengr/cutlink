import type { ApiResult } from "./api";

export type CreateFailure =
  | { kind: "field"; message: string }
  | { kind: "quota"; message: string }
  | { kind: "rate-limit"; message: string }
  | { kind: "generic"; message: string };

const FALLBACK_MESSAGE = "Something went wrong. Please try again.";

export const EXISTING_LINK_MESSAGE =
  "You already have a Link for this Long URL.";

export const NETWORK_FAILURE: CreateFailure = {
  kind: "generic",
  message: "Could not reach the server. Please try again.",
};

type FailedResult = Extract<ApiResult<unknown>, { ok: false }>;

/** Read the delta-seconds form of Retry-After; other forms give no usable time. */
export function retryAfterSeconds(value: string | null): number | null {
  if (value === null) return null;
  const seconds = value.trim();
  if (!/^\d+$/.test(seconds)) return null;
  return Number(seconds);
}

/** Turn a failed create response into guidance a visitor can act on. */
export function createFailure({ status, error, retryAfter }: FailedResult) {
  if (status === 400) {
    return { kind: "field", message: error || FALLBACK_MESSAGE } as const;
  }

  if (status === 409) {
    return {
      kind: "quota",
      message: "You've used your one free Link. Sign up to create more.",
    } as const;
  }

  if (status === 429) {
    const seconds = retryAfterSeconds(retryAfter);
    return {
      kind: "rate-limit",
      message:
        seconds !== null
          ? `Too many Link creations. Try again in ${seconds} second${seconds === 1 ? "" : "s"}.`
          : "Too many Link creations. Wait a moment and try again.",
    } as const;
  }

  return { kind: "generic", message: error || FALLBACK_MESSAGE } as const;
}
