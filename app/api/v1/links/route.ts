import { type NextRequest, NextResponse } from "next/server";
import { getCreateLinkDeps } from "@/src/adapters";
import {
  ANONYMOUS_LINK_COOKIE,
  anonymousCookieOptions,
  readAnonymousShortCode,
  signAnonymousShortCode,
} from "@/src/anonymous-link-cookie";
import { getOwnerId } from "@/src/auth";
import { toLinkJson } from "@/src/domain/link-json";
import { errorResponse } from "@/src/http-error-response";
import { withRequestLogging } from "@/src/logging";
import { createRateLimitKey } from "@/src/rate-limit-key";
import { tooManyRequests } from "@/src/rate-limit-response";
import { createLink } from "@/src/use-cases/create-link";

export const POST = withRequestLogging(async (request: NextRequest) => {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    body = null;
  }

  try {
    const ownerId = await getOwnerId();
    const deps = getCreateLinkDeps();
    const limit = await deps.rateLimiter.consume(
      createRateLimitKey(request, ownerId),
    );
    if (!limit.allowed) return tooManyRequests(limit);

    const anonymousShortCode = ownerId
      ? null
      : await readAnonymousShortCode(request);
    const result = await createLink(
      {
        body,
        shortUrlBase: request.nextUrl.origin,
        ownerId,
        anonymousShortCode,
      },
      deps,
    );

    const response = NextResponse.json(toLinkJson(result.link), {
      status: result.created ? 201 : 200,
    });
    if (!ownerId && result.created) {
      response.cookies.set(
        ANONYMOUS_LINK_COOKIE,
        await signAnonymousShortCode(result.link.shortCode),
        anonymousCookieOptions,
      );
    }
    return response;
  } catch (error) {
    const handled = errorResponse(request, error);
    if (handled) return handled;
    throw error;
  }
});
