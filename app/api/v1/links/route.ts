import type { NextRequest } from "next/server";
import { getCreateLinkDeps } from "@/src/adapters";
import { ValidationError } from "@/src/domain/errors";
import { type CreateLinkResult, createLink } from "@/src/use-cases/create-link";

function toJson(result: CreateLinkResult) {
  const { link } = result;
  return Response.json(
    {
      shortUrl: link.shortUrl,
      shortCode: link.shortCode,
      longUrl: link.longUrl,
      clickCount: link.clickCount,
    },
    { status: result.created ? 201 : 200 },
  );
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    body = null;
  }

  try {
    const result = await createLink(
      { body, shortUrlBase: request.nextUrl.origin },
      getCreateLinkDeps(),
    );
    return toJson(result);
  } catch (error) {
    if (error instanceof ValidationError) {
      return Response.json({ error: error.message }, { status: 400 });
    }
    throw error;
  }
}
