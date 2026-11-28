import type { NextRequest } from "next/server";
import { getResolveLinkDeps } from "@/src/adapters";
import { withRequestLogging } from "@/src/logging";
import { resolveLink } from "@/src/use-cases/resolve-link";

export const GET = withRequestLogging(
  async (
    _request: NextRequest,
    { params }: { params: Promise<{ shortCode: string }> },
  ) => {
    const { shortCode } = await params;
    const resolved = await resolveLink(shortCode, getResolveLinkDeps());

    if (!resolved) {
      return new Response("Short URL not found", {
        status: 404,
        headers: { "content-type": "text/plain; charset=utf-8" },
      });
    }

    return new Response(null, {
      status: 302,
      headers: { location: resolved.longUrl },
    });
  },
);
