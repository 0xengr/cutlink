import type { ClickRecord, DailyClickCount, ReferrerCount } from "./analytics";

export interface Link {
  id: number;
  shortCode: string;
  longUrl: string;
  clickCount: number;
  createdAt: Date;
  expiresAt: Date | null;
  deletedAt: Date | null;
  ownerId: string | null;
}

/** A link stops working once its expiry has passed, even if it is cached. */
export function isExpired(
  link: Pick<Link, "expiresAt">,
  now: Date = new Date(),
) {
  return link.expiresAt !== null && link.expiresAt.getTime() <= now.getTime();
}

/** Cached and stored link state must both pass this before a redirect. */
export function isUnavailable(
  link: Pick<Link, "expiresAt" | "deletedAt">,
  now: Date = new Date(),
) {
  return link.deletedAt !== null || isExpired(link, now);
}

export interface NewLink {
  id: number;
  shortCode: string;
  longUrl: string;
  ownerId: string | null;
  expiresAt: Date | null;
}

export type LinkWithShortUrl = Link & { shortUrl: string };

export interface LinkStore {
  findByShortCode(shortCode: string): Promise<Link | null>;
  findByLongUrl(longUrl: string): Promise<Link | null>;
  findByOwnerId(ownerId: string): Promise<Link[]>;
  insert(link: NewLink): Promise<Link>;
  /** Attach an anonymous link to an Owner, unless another Owner got there first. */
  claim(shortCode: string, ownerId: string): Promise<Link | null>;
  /**
   * Clear the Owner on every link held by this id, leaving links and clicks
   * intact. Idempotent: a repeated deletion has nothing left to clear.
   */
  clearOwner(ownerId: string): Promise<void>;
  /** Change only the long URL; the short code stays put. */
  updateLongUrl(shortCode: string, longUrl: string): Promise<Link | null>;
  /** Soft delete: keep the record and its clicks, but stop it redirecting. */
  softDelete(shortCode: string): Promise<Link | null>;
  /**
   * Count a click and store its Click Event atomically; return the new count,
   * or null if the link is gone.
   */
  recordClick(click: ClickRecord): Promise<number | null>;
  /** UTC daily Click Event counts for a link inside a half-open time window. */
  readDailyClickCounts(
    linkId: number,
    since: Date,
    until: Date,
  ): Promise<DailyClickCount[]>;
  /** Click Event counts per referrer host, with null hosts last. */
  readReferrerCounts(
    linkId: number,
    since: Date,
    until: Date,
  ): Promise<ReferrerCount[]>;
  /** Drop Click Events older than the retention window. */
  deleteClickEventsBefore(cutoff: Date): Promise<void>;
}

export interface IdMaker {
  nextId(): Promise<number>;
}

/** The public state a redirect needs; the cache is never a source of truth. */
export interface CachedLink {
  longUrl: string;
  expiresAt: Date | null;
  deletedAt: Date | null;
}

export interface Cache {
  get(shortCode: string): Promise<CachedLink | null>;
  set(shortCode: string, link: CachedLink): Promise<void>;
  remove(shortCode: string): Promise<void>;
}
