import { encodeBase62 } from "../domain/base62";
import { DuplicateError, ValidationError } from "../domain/errors";
import type {
  IdMaker,
  Link,
  LinkStore,
  LinkWithShortUrl,
} from "../domain/link";
import { validateLongUrl } from "../domain/validate-long-url";

export interface CreateLinkInput {
  body: unknown;
  shortUrlBase: string;
}

export interface CreateLinkDeps {
  store: LinkStore;
  idMaker: IdMaker;
}

export interface CreateLinkResult {
  link: LinkWithShortUrl;
  created: boolean;
}

function ownOrigin(shortUrlBase: string) {
  try {
    return new URL(shortUrlBase).origin;
  } catch {
    return shortUrlBase;
  }
}

function withShortUrl(link: Link, base: string): LinkWithShortUrl {
  return {
    ...link,
    shortUrl: `${base.replace(/\/+$/, "")}/${link.shortCode}`,
  };
}

/** Create a link for a long URL, reusing an existing one when present. */
export async function createLink(
  input: CreateLinkInput,
  deps: CreateLinkDeps,
): Promise<CreateLinkResult> {
  const validation = validateLongUrl(input.body, ownOrigin(input.shortUrlBase));
  if (!validation.ok) throw new ValidationError(validation.error);

  const existing = await deps.store.findByLongUrl(validation.longUrl);
  if (existing) {
    return {
      link: withShortUrl(existing, input.shortUrlBase),
      created: false,
    };
  }

  const id = await deps.idMaker.nextId();
  const shortCode = encodeBase62(id);

  try {
    const link = await deps.store.insert({
      id,
      shortCode,
      longUrl: validation.longUrl,
    });
    return { link: withShortUrl(link, input.shortUrlBase), created: true };
  } catch (error) {
    if (!(error instanceof DuplicateError)) throw error;

    const winner = await deps.store.findByLongUrl(validation.longUrl);
    if (!winner) throw error;

    return { link: withShortUrl(winner, input.shortUrlBase), created: false };
  }
}
