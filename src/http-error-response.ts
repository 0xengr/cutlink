import type { NextRequest } from "next/server";
import {
  ForbiddenError,
  NotFoundError,
  QuotaExceededError,
  UnauthorizedError,
  ValidationError,
} from "./domain/errors";
import { logError } from "./logging";

/** Map a handled error to its JSON response, logging it once; null if unexpected. */
export function errorResponse(request: NextRequest, error: unknown) {
  let status: number;
  let message: string;

  if (error instanceof ValidationError) {
    status = 400;
    message = error.message;
  } else if (error instanceof QuotaExceededError) {
    status = 409;
    message = error.message;
  } else if (error instanceof UnauthorizedError) {
    status = 401;
    message = error.message;
  } else if (error instanceof ForbiddenError) {
    status = 403;
    message = error.message;
  } else if (error instanceof NotFoundError) {
    status = 404;
    message = error.message;
  } else {
    return null;
  }

  logError(request, error);
  return Response.json({ error: message }, { status });
}
