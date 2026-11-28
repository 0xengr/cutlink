import type { NextRequest } from "next/server";

type RouteHandler<C> = (request: NextRequest, context: C) => Promise<Response>;

function routeMetadata(request: NextRequest) {
  // The pathname omits the query string, which may carry private data.
  return { method: request.method, path: new URL(request.url).pathname };
}

/**
 * Log an error class and route metadata only: never error messages, headers,
 * bodies, query strings, long URLs or credentials.
 */
export function logError(request: NextRequest, error: unknown) {
  console.error(
    JSON.stringify({
      event: "error",
      ...routeMetadata(request),
      error: error instanceof Error ? error.constructor.name : "UnknownError",
    }),
  );
}

/**
 * Log route metadata only: never headers, bodies, query strings, long URLs or
 * error messages, any of which can carry private data.
 */
export function withRequestLogging<C>(
  handler: RouteHandler<C>,
): RouteHandler<C> {
  return async (request, context) => {
    console.log(
      JSON.stringify({ event: "request", ...routeMetadata(request) }),
    );

    try {
      return await handler(request, context);
    } catch (error) {
      logError(request, error);
      throw error;
    }
  };
}
