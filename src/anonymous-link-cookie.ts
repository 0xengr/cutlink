import type { NextRequest } from "next/server";

export const ANONYMOUS_LINK_COOKIE = "cutlink_anonymous";

const MAX_AGE_SECONDS = 60 * 60 * 24 * 365;
const DEVELOPMENT_SECRET = "cutlink-development-anonymous-cookie-secret";

export const anonymousCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  path: "/",
  maxAge: MAX_AGE_SECONDS,
  secure: process.env.NODE_ENV === "production",
};

function secret() {
  const configured = process.env.ANONYMOUS_LINK_COOKIE_SECRET;
  if (configured) return configured;
  if (process.env.NODE_ENV === "production") {
    throw new Error("ANONYMOUS_LINK_COOKIE_SECRET must be set in production");
  }
  return DEVELOPMENT_SECRET;
}

async function hmacKey() {
  return crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

function toBase64Url(bytes: ArrayBuffer) {
  const binary = Array.from(new Uint8Array(bytes), (byte) =>
    String.fromCharCode(byte),
  ).join("");
  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function fromBase64Url(value: string) {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(padded.padEnd(Math.ceil(padded.length / 4) * 4, "="));
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

/** Sign the short code stored in the browser's anonymous-link cookie. */
export async function signAnonymousShortCode(shortCode: string) {
  const signature = await crypto.subtle.sign(
    "HMAC",
    await hmacKey(),
    new TextEncoder().encode(shortCode),
  );
  return `${shortCode}.${toBase64Url(signature)}`;
}

/** Verify the cookie and return its short code, or null if it is missing or tampered with. */
export async function readAnonymousShortCode(request: NextRequest) {
  const value = request.cookies.get(ANONYMOUS_LINK_COOKIE)?.value;
  if (!value) return null;

  const separator = value.lastIndexOf(".");
  if (separator < 1) return null;
  const shortCode = value.slice(0, separator);

  try {
    return (await crypto.subtle.verify(
      "HMAC",
      await hmacKey(),
      fromBase64Url(value.slice(separator + 1)),
      new TextEncoder().encode(shortCode),
    ))
      ? shortCode
      : null;
  } catch {
    return null;
  }
}
