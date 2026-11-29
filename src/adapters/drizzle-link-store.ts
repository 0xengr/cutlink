import { LibsqlError } from "@libsql/client";
import { and, eq, gte, isNull, lt, sql } from "drizzle-orm";
import type { LibSQLDatabase } from "drizzle-orm/libsql";
import * as schema from "../../db/schema";
import {
  CLICK_EVENT_RETENTION_DAYS,
  type ClickRecord,
  DAY_MS,
  type DailyClickCount,
  type ReferrerCount,
} from "../domain/analytics";
import { DuplicateError } from "../domain/errors";
import type { Link, LinkStore, NewLink } from "../domain/link";

type Database = LibSQLDatabase<typeof schema>;

function toLink(stored: typeof schema.links.$inferSelect): Link {
  return {
    id: stored.id,
    shortCode: stored.shortCode,
    longUrl: stored.longUrl,
    clickCount: stored.clickCount,
    createdAt: stored.createdAt,
    expiresAt: stored.expiresAt,
    deletedAt: stored.deletedAt,
    ownerId: stored.ownerId,
  };
}

function inWindow(linkId: number, since: Date, until: Date) {
  return and(
    eq(schema.clickEvents.linkId, linkId),
    gte(schema.clickEvents.occurredAt, since),
    lt(schema.clickEvents.occurredAt, until),
  );
}

function isUniqueViolation(error: unknown) {
  return (
    error instanceof LibsqlError &&
    (error.extendedCode === "SQLITE_CONSTRAINT_UNIQUE" ||
      error.code === "SQLITE_CONSTRAINT")
  );
}

export class DrizzleLinkStore implements LinkStore {
  constructor(private readonly db: Database) {}

  async findByShortCode(shortCode: string) {
    const [stored] = await this.db
      .select()
      .from(schema.links)
      .where(eq(schema.links.shortCode, shortCode))
      .limit(1);
    return stored ? toLink(stored) : null;
  }

  async findByLongUrl(longUrl: string) {
    const [stored] = await this.db
      .select()
      .from(schema.links)
      .where(eq(schema.links.longUrl, longUrl))
      .limit(1);
    return stored ? toLink(stored) : null;
  }

  async findByOwnerId(ownerId: string) {
    const stored = await this.db
      .select()
      .from(schema.links)
      .where(eq(schema.links.ownerId, ownerId))
      .orderBy(schema.links.id);
    return stored.map(toLink);
  }

  async insert(input: NewLink) {
    try {
      const [stored] = await this.db
        .insert(schema.links)
        .values({
          id: input.id,
          shortCode: input.shortCode,
          longUrl: input.longUrl,
          ownerId: input.ownerId,
          expiresAt: input.expiresAt,
        })
        .returning();
      return toLink(stored);
    } catch (error) {
      if (isUniqueViolation(error)) throw new DuplicateError();
      throw error;
    }
  }

  async claim(shortCode: string, ownerId: string) {
    const claimed = await this.db
      .update(schema.links)
      .set({ ownerId })
      .where(
        and(
          eq(schema.links.shortCode, shortCode),
          isNull(schema.links.ownerId),
        ),
      )
      .returning();
    return claimed[0] ? toLink(claimed[0]) : null;
  }

  async clearOwner(ownerId: string) {
    await this.db
      .update(schema.links)
      .set({ ownerId: null })
      .where(eq(schema.links.ownerId, ownerId));
  }

  async updateLongUrl(shortCode: string, longUrl: string) {
    const updated = await this.db
      .update(schema.links)
      .set({ longUrl })
      .where(eq(schema.links.shortCode, shortCode))
      .returning();
    return updated[0] ? toLink(updated[0]) : null;
  }

  async softDelete(shortCode: string) {
    const deleted = await this.db
      .update(schema.links)
      .set({ deletedAt: sql`(unixepoch())` })
      .where(eq(schema.links.shortCode, shortCode))
      .returning();
    return deleted[0] ? toLink(deleted[0]) : null;
  }

  async recordClick(click: ClickRecord) {
    return this.db.transaction(async (tx) => {
      const rows = await tx
        .update(schema.links)
        .set({ clickCount: sql`${schema.links.clickCount} + 1` })
        .where(eq(schema.links.shortCode, click.shortCode))
        .returning({
          linkId: schema.links.id,
          clickCount: schema.links.clickCount,
        });
      if (!rows[0]) return null;

      await tx.insert(schema.clickEvents).values({
        linkId: rows[0].linkId,
        occurredAt: click.occurredAt,
        referrerHost: click.referrerHost,
      });
      // Prune with the write so storage stays bounded as new Clicks arrive.
      await tx
        .delete(schema.clickEvents)
        .where(
          lt(
            schema.clickEvents.occurredAt,
            new Date(
              click.occurredAt.getTime() - CLICK_EVENT_RETENTION_DAYS * DAY_MS,
            ),
          ),
        );
      return rows[0].clickCount;
    });
  }

  async readDailyClickCounts(
    linkId: number,
    since: Date,
    until: Date,
  ): Promise<DailyClickCount[]> {
    const day = sql<string>`strftime('%Y-%m-%d', ${schema.clickEvents.occurredAt}, 'unixepoch')`;
    const rows = await this.db
      .select({ date: day, clicks: sql<number>`count(*)` })
      .from(schema.clickEvents)
      .where(inWindow(linkId, since, until))
      .groupBy(day);
    return rows.map((row) => ({ date: row.date, clicks: Number(row.clicks) }));
  }

  async readReferrerCounts(
    linkId: number,
    since: Date,
    until: Date,
  ): Promise<ReferrerCount[]> {
    const rows = await this.db
      .select({
        host: schema.clickEvents.referrerHost,
        clicks: sql<number>`count(*)`,
      })
      .from(schema.clickEvents)
      .where(inWindow(linkId, since, until))
      .groupBy(schema.clickEvents.referrerHost)
      .orderBy(
        sql`${schema.clickEvents.referrerHost} is null`,
        schema.clickEvents.referrerHost,
      );
    return rows.map((row) => ({
      host: row.host,
      clicks: Number(row.clicks),
    }));
  }

  async deleteClickEventsBefore(cutoff: Date) {
    await this.db
      .delete(schema.clickEvents)
      .where(lt(schema.clickEvents.occurredAt, cutoff));
  }
}
