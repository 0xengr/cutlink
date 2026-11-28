import { auth } from "@clerk/nextjs/server";
import { UnauthorizedError } from "./domain/errors";

/**
 * Read the signed-in Owner's Clerk id inside a route handler. Checking here,
 * rather than only in the proxy, keeps a protected call safe if the proxy
 * matcher changes.
 */
export async function requireOwnerId(): Promise<string> {
  const { userId } = await auth();
  if (!userId) {
    throw new UnauthorizedError("Sign in to manage your links");
  }
  return userId;
}
