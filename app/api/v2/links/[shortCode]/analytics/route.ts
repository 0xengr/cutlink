import type { NextRequest } from "next/server";
import { getReadLinkDeps } from "@/src/adapters";
import { requireOwnerId } from "@/src/auth";
import { errorResponse } from "@/src/http-error-response";
import { withRequestLogging } from "@/src/logging";
import { readAnalytics } from "@/src/use-cases/read-analytics";

export const GET = withRequestLogging(
  async (
    request: NextRequest,
    { params }: { params: Promise<{ shortCode: string }> },
  ) => {
    try {
      const ownerId = await requireOwnerId();
      const { shortCode } = await params;
      const analytics = await readAnalytics(
        {
          shortCode,
          ownerId,
          view: request.nextUrl.searchParams.get("view"),
        },
        getReadLinkDeps(),
      );
      return Response.json(analytics);
    } catch (error) {
      const handled = errorResponse(request, error);
      if (handled) return handled;
      throw error;
    }
  },
);
