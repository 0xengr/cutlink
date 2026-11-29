import type { LinkJson } from "@/src/domain/link-json";

/**
 * Build a same-origin API URL.
 *
 * Browser mutations omit `origin` and keep the relative path. Server reads pass
 * the incoming request origin so the absolute URL is never guessed from
 * environment variables (ADR 0009).
 */
export function apiUrl(path: string, origin?: string): string {
  return origin ? new URL(path, origin).toString() : path;
}

/**
 * Mutation status and Retry-After stay visible so callers can give specific
 * guidance in the browser, as ADR 0009 requires.
 */
export type ApiResult<T> =
  | { ok: true; status: number; data: T }
  | { ok: false; status: number; error: string; retryAfter: string | null };

type ApiRequestOptions = {
  method: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  origin?: string;
  /** Server reads forward the session cookie; browser calls never set this. */
  cookie?: string;
};

/** One same-origin JSON request helper for every frontend call. */
export async function apiFetch<T>(
  path: string,
  options: ApiRequestOptions,
): Promise<ApiResult<T>> {
  const headers: Record<string, string> = {};
  if (options.cookie) headers.cookie = options.cookie;
  if (options.body !== undefined) headers["content-type"] = "application/json";

  const response = await fetch(apiUrl(path, options.origin), {
    method: options.method,
    headers,
    ...(options.body === undefined
      ? {}
      : { body: JSON.stringify(options.body) }),
  });

  const payload: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const error =
      payload !== null &&
      typeof payload === "object" &&
      "error" in payload &&
      typeof payload.error === "string"
        ? payload.error
        : "Something went wrong. Please try again.";

    return {
      ok: false,
      status: response.status,
      error,
      retryAfter: response.headers.get("retry-after"),
    };
  }

  return { ok: true, status: response.status, data: payload as T };
}

/** Server reads need an absolute same-origin URL and the caller's session. */
export function serverReadOptions(requestHeaders: {
  get(name: string): string | null;
}): { origin: string; cookie: string | undefined } | null {
  const host =
    requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host");
  if (!host) return null;
  return {
    origin: `${requestHeaders.get("x-forwarded-proto") ?? "http"}://${host}`,
    cookie: requestHeaders.get("cookie") ?? undefined,
  };
}

/** Create a Link from a Long URL through the existing create endpoint. */
export function createLink(longUrl: string, origin?: string) {
  return apiFetch<LinkJson>("/api/v1/links", {
    method: "POST",
    body: { longUrl },
    origin,
  });
}
