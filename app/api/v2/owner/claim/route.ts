import { type NextRequest, NextResponse } from "next/server";
import { getReadLinkDeps } from "@/src/adapters";
import {
  ANONYMOUS_LINK_COOKIE,
  readAnonymousShortCode,
} from "@/src/anonymous-link-cookie";
import { getOwnerId } from "@/src/auth";
import { withRequestLogging } from "@/src/logging";
import { claimAnonymousLink } from "@/src/use-cases/claim-anonymous-link";

/** Signup flow: attach the browser's anonymous link, then continue to the app. */
export const GET = withRequestLogging(async (request: NextRequest) => {
  const ownerId = await getOwnerId();
  if (!ownerId) {
    return NextResponse.redirect(new URL("/sign-in", request.url));
  }

  const claimed = await claimAnonymousLink(
    await readAnonymousShortCode(request),
    ownerId,
    getReadLinkDeps(),
  );

  const response = NextResponse.redirect(new URL("/", request.url));
  if (claimed) response.cookies.delete(ANONYMOUS_LINK_COOKIE);
  return response;
});
