import { z } from "zod";
import { SHORT_CODE_PATTERN } from "./base62";

export type ValidationResult =
  | { ok: true; longUrl: string }
  | { ok: false; error: string };

const bodySchema = z.object({ longUrl: z.string() });
const MAX_LONG_URL_LENGTH = 2048;

/** Reduce a short URL base to its origin, falling back to the raw value. */
export function ownOrigin(shortUrlBase: string) {
  try {
    return new URL(shortUrlBase).origin;
  } catch {
    return shortUrlBase;
  }
}

function isOwnShortUrl(url: URL, ownOrigin: string) {
  let ownUrl: URL;

  try {
    ownUrl = new URL(ownOrigin);
  } catch {
    return false;
  }

  if (url.host !== ownUrl.host) return false;

  let pathname = url.pathname;
  try {
    pathname = decodeURIComponent(pathname);
  } catch {
    // A malformed escape cannot be a valid short code.
  }

  const trimmed = pathname.replace(/\/+$/, "");
  const code = trimmed.startsWith("/") ? trimmed.slice(1) : trimmed;

  return SHORT_CODE_PATTERN.test(code);
}

/** Parse and normalize a long URL, rejecting anything we cannot shorten safely. */
export function validateLongUrl(
  body: unknown,
  ownOrigin: string,
): ValidationResult {
  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return { ok: false, error: "A longUrl string is required" };
  }

  let url: URL;
  try {
    url = new URL(parsed.data.longUrl);
  } catch {
    return { ok: false, error: "Long URL must be a valid address" };
  }

  if (url.href.length > MAX_LONG_URL_LENGTH) {
    return { ok: false, error: "Long URL is too long" };
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    return { ok: false, error: "Long URL must use http or https" };
  }

  if (isOwnShortUrl(url, ownOrigin)) {
    return { ok: false, error: "Cannot shorten one of our own short URLs" };
  }

  return { ok: true, longUrl: url.href };
}
