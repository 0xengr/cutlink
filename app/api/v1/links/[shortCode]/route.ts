import type { NextRequest } from "next/server";
import { getReadLinkDeps } from "@/src/adapters";
import { toLinkJson } from "@/src/domain/link-json";
import { getLink } from "@/src/use-cases/get-link";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ shortCode: string }> },
) {
  const { shortCode } = await params;
  const link = await getLink(
    { shortCode, shortUrlBase: request.nextUrl.origin },
    getReadLinkDeps(),
  );

  if (!link) {
    return Response.json({ error: "Short code not found" }, { status: 404 });
  }

  return Response.json(toLinkJson(link));
}
