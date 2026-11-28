import type { NextRequest } from "next/server";
import { requireOwnerId } from "@/src/auth";
import { UnauthorizedError } from "@/src/domain/errors";
import { logError, withRequestLogging } from "@/src/logging";

export const GET = withRequestLogging(async (request: NextRequest) => {
  try {
    const ownerId = await requireOwnerId();
    return Response.json({ ownerId });
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      logError(request, error);
      return Response.json({ error: error.message }, { status: 401 });
    }
    throw error;
  }
});
