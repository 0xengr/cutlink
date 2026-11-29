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
 * Mutation status and Retry-After stay visible so callers can interpret them
 * in the browser, as ADR 0009 requires; the shared message fallback is not a
 * substitute for that interpretation.
 */
export type ApiResult<T> =
  | { ok: true; status: number; data: T }
  | { ok: false; status: number; error: string; retryAfter: string | null };

type ApiRequestOptions = {
  method: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  origin?: string;
};

/** One same-origin JSON request helper for every frontend call. */
export async function apiFetch<T>(
  path: string,
  options: ApiRequestOptions,
): Promise<ApiResult<T>> {
  const response = await fetch(apiUrl(path, options.origin), {
    method: options.method,
    ...(options.body === undefined
      ? {}
      : {
          headers: { "content-type": "application/json" },
          body: JSON.stringify(options.body),
        }),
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

/** Create a Link from a Long URL through the existing create endpoint. */
export function createLink(longUrl: string, origin?: string) {
  return apiFetch<LinkJson>("/api/v1/links", {
    method: "POST",
    body: { longUrl },
    origin,
  });
}
