import { encodeBase62 } from "../domain/base62";
import {
  DuplicateError,
  QuotaExceededError,
  ValidationError,
} from "../domain/errors";
import type { IdMaker, LinkStore, LinkWithShortUrl } from "../domain/link";
import { withShortUrl } from "../domain/short-url";
import { validateExpiresAt } from "../domain/validate-expires-at";
import { ownOrigin, validateLongUrl } from "../domain/validate-long-url";

export interface CreateLinkInput {
  body: unknown;
  shortUrlBase: string;
  ownerId?: string | null;
  /** The short code already stored in the caller's anonymous-link cookie. */
  anonymousShortCode?: string | null;
}

export interface CreateLinkDeps {
  store: LinkStore;
  idMaker: IdMaker;
}

export interface CreateLinkResult {
  link: LinkWithShortUrl;
  created: boolean;
}

/** Create a link for a long URL, reusing an existing one when present. */
export async function createLink(
  input: CreateLinkInput,
  deps: CreateLinkDeps,
): Promise<CreateLinkResult> {
  const validation = validateLongUrl(input.body, ownOrigin(input.shortUrlBase));
  if (!validation.ok) throw new ValidationError(validation.error);

  const expiry = validateExpiresAt(input.body);
  if (!expiry.ok) throw new ValidationError(expiry.error);

  const existing = await deps.store.findByLongUrl(validation.longUrl);
  if (existing) {
    return {
      link: withShortUrl(existing, input.shortUrlBase),
      created: false,
    };
  }

  if (!input.ownerId && input.anonymousShortCode) {
    throw new QuotaExceededError(
      "You have used your one free link. Sign up to create more.",
    );
  }

  const id = await deps.idMaker.nextId();
  const shortCode = encodeBase62(id);

  try {
    const link = await deps.store.insert({
      id,
      shortCode,
      longUrl: validation.longUrl,
      ownerId: input.ownerId ?? null,
      expiresAt: expiry.expiresAt,
    });
    return { link: withShortUrl(link, input.shortUrlBase), created: true };
  } catch (error) {
    if (!(error instanceof DuplicateError)) throw error;

    const winner = await deps.store.findByLongUrl(validation.longUrl);
    if (!winner) throw error;

    return { link: withShortUrl(winner, input.shortUrlBase), created: false };
  }
}
