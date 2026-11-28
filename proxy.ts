import { clerkMiddleware } from "@clerk/nextjs/server";
import { getRateLimiter } from "@/src/adapters";
import { createRateLimitKey } from "@/src/rate-limit-key";
import { tooManyRequests } from "@/src/rate-limit-response";

export default clerkMiddleware(async (auth, request) => {
  if (
    request.method === "POST" &&
    request.nextUrl.pathname === "/api/v1/links"
  ) {
    const { userId } = await auth();
    // A read-only peek: the handler consumes the token authoritatively, so a
    // request that passes both layers is still counted exactly once.
    const decision = await getRateLimiter().check(
      createRateLimitKey(request, userId ?? null),
    );
    if (!decision.allowed) return tooManyRequests(decision);
  }
});

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
