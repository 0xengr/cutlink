import type { LinkStore } from "../domain/link";

export interface HandleUserDeletionDeps {
  store: LinkStore;
}

/**
 * A deleted Clerk user leaves their links behind: clear the Owner so nobody
 * can act as that person, while redirects and clicks carry on unchanged.
 */
export async function handleUserDeletion(
  ownerId: string,
  deps: HandleUserDeletionDeps,
): Promise<void> {
  await deps.store.clearOwner(ownerId);
}
