import type { NextRequest } from "next/server";
import { getCreateLinkDeps } from "@/src/adapters";
import { ValidationError } from "@/src/domain/errors";
import { toLinkJson } from "@/src/domain/link-json";
import { logError, withRequestLogging } from "@/src/logging";
import { createLink } from "@/src/use-cases/create-link";

export const POST = withRequestLogging(async (request: NextRequest) => {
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
    return Response.json(toLinkJson(result.link), {
      status: result.created ? 201 : 200,
    });
  } catch (error) {
    if (error instanceof ValidationError) {
      logError(request, error);
      return Response.json({ error: error.message }, { status: 400 });
    }
    throw error;
  }
});
