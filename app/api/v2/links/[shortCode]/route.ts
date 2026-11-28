import type { NextRequest } from "next/server";
import { getReadLinkDeps } from "@/src/adapters";
import { requireOwnerId } from "@/src/auth";
import { toLinkJson } from "@/src/domain/link-json";
import { errorResponse } from "@/src/http-error-response";
import { withRequestLogging } from "@/src/logging";
import { deleteLink } from "@/src/use-cases/delete-link";
import { editLink } from "@/src/use-cases/edit-link";

type Context = { params: Promise<{ shortCode: string }> };

export const PATCH = withRequestLogging(
  async (request: NextRequest, { params }: Context) => {
    try {
      const ownerId = await requireOwnerId();
      const { shortCode } = await params;
      let body: unknown;
      try {
        body = await request.json();
      } catch {
        body = null;
      }

      const link = await editLink(
        { shortCode, ownerId, body, shortUrlBase: request.nextUrl.origin },
        getReadLinkDeps(),
      );
      return Response.json(toLinkJson(link));
    } catch (error) {
      const handled = errorResponse(request, error);
      if (handled) return handled;
      throw error;
    }
  },
);

export const DELETE = withRequestLogging(
  async (request: NextRequest, { params }: Context) => {
    try {
      const ownerId = await requireOwnerId();
      const { shortCode } = await params;
      await deleteLink({ shortCode, ownerId }, getReadLinkDeps());
      return new Response(null, { status: 204 });
    } catch (error) {
      const handled = errorResponse(request, error);
      if (handled) return handled;
      throw error;
    }
  },
);
