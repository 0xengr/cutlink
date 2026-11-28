import { type NextRequest, NextResponse } from "next/server";
import { getReadLinkDeps } from "@/src/adapters";
import { requireOwnerId } from "@/src/auth";
import { toLinkJson } from "@/src/domain/link-json";
import { errorResponse } from "@/src/http-error-response";
import { withRequestLogging } from "@/src/logging";
import { listOwnerLinks } from "@/src/use-cases/list-owner-links";

export const GET = withRequestLogging(async (request: NextRequest) => {
  try {
    const ownerId = await requireOwnerId();
    const links = await listOwnerLinks(
      { ownerId, shortUrlBase: request.nextUrl.origin },
      getReadLinkDeps(),
    );
    return NextResponse.json({ links: links.map(toLinkJson) });
  } catch (error) {
    const handled = errorResponse(request, error);
    if (handled) return handled;
    throw error;
  }
});
