import { auth } from "@clerk/nextjs/server";
import { UnauthorizedError } from "./domain/errors";

/** Read the caller's Clerk id, or null for an anonymous caller. */
export async function getOwnerId(): Promise<string | null> {
  const { userId } = await auth();
  return userId ?? null;
}

/**
 * Require a signed-in Owner inside a route handler. Checking here, rather than
 * only in the proxy, keeps a protected call safe if the proxy matcher changes.
 */
export async function requireOwnerId(): Promise<string> {
  const ownerId = await getOwnerId();
  if (!ownerId) {
    throw new UnauthorizedError("Sign in to manage your links");
  }
  return ownerId;
}
