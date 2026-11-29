import {
  CLICK_EVENT_RETENTION_DAYS,
  type ClickEvent,
  type ClickRecord,
  DAY_MS,
  type DailyClickCount,
  type ReferrerCount,
} from "../domain/analytics";
import { DuplicateError } from "../domain/errors";
import type {
  Cache,
  CachedLink,
  IdMaker,
  Link,
  LinkStore,
  NewLink,
} from "../domain/link";

export class InMemoryIdMaker implements IdMaker {
  private next = 1;

  async nextId() {
    return this.next++;
  }
}

export class InMemoryLinkStore implements LinkStore {
  private readonly links: Link[] = [];
  private readonly clickEvents: ClickEvent[] = [];

  async findByShortCode(shortCode: string) {
    return this.links.find((link) => link.shortCode === shortCode) ?? null;
  }

  async findByLongUrl(longUrl: string) {
    return this.links.find((link) => link.longUrl === longUrl) ?? null;
  }

  async findByOwnerId(ownerId: string) {
    return this.links.filter((link) => link.ownerId === ownerId);
  }

  async insert(input: NewLink) {
    await Promise.resolve();

    if (
      this.links.some(
        (link) =>
          link.longUrl === input.longUrl || link.shortCode === input.shortCode,
      )
    ) {
      throw new DuplicateError();
    }

    const link: Link = {
      ...input,
      clickCount: 0,
      createdAt: new Date(0),
      expiresAt: input.expiresAt,
      deletedAt: null,
      ownerId: input.ownerId,
    };
    this.links.push(link);
    return link;
  }

  async claim(shortCode: string, ownerId: string) {
    const link = await this.findByShortCode(shortCode);
    if (!link || link.ownerId !== null) return null;
    link.ownerId = ownerId;
    return link;
  }

  async clearOwner(ownerId: string) {
    for (const link of this.links) {
      if (link.ownerId === ownerId) link.ownerId = null;
    }
  }

  async updateLongUrl(shortCode: string, longUrl: string) {
    const link = await this.findByShortCode(shortCode);
    if (!link) return null;
    link.longUrl = longUrl;
    return link;
  }

  async softDelete(shortCode: string) {
    const link = await this.findByShortCode(shortCode);
    if (!link) return null;
    link.deletedAt = new Date();
    return link;
  }

  async recordClick(click: ClickRecord) {
    const link = await this.findByShortCode(click.shortCode);
    if (!link) return null;
    link.clickCount++;
    this.clickEvents.push({
      id: this.clickEvents.length + 1,
      linkId: link.id,
      occurredAt: click.occurredAt,
      referrerHost: click.referrerHost,
    });
    await this.deleteClickEventsBefore(
      new Date(
        click.occurredAt.getTime() - CLICK_EVENT_RETENTION_DAYS * DAY_MS,
      ),
    );
    return link.clickCount;
  }

  private eventsInWindow(linkId: number, since: Date, until: Date) {
    return this.clickEvents.filter(
      (event) =>
        event.linkId === linkId &&
        event.occurredAt >= since &&
        event.occurredAt < until,
    );
  }

  async readDailyClickCounts(
    linkId: number,
    since: Date,
    until: Date,
  ): Promise<DailyClickCount[]> {
    const counts = new Map<string, number>();
    for (const event of this.eventsInWindow(linkId, since, until)) {
      const date = event.occurredAt.toISOString().slice(0, 10);
      counts.set(date, (counts.get(date) ?? 0) + 1);
    }
    return Array.from(counts, ([date, clicks]) => ({ date, clicks }));
  }

  async readReferrerCounts(
    linkId: number,
    since: Date,
    until: Date,
  ): Promise<ReferrerCount[]> {
    const counts = new Map<string | null, number>();
    for (const event of this.eventsInWindow(linkId, since, until)) {
      counts.set(event.referrerHost, (counts.get(event.referrerHost) ?? 0) + 1);
    }
    const hosts = Array.from(counts.keys()).sort((a, b) => {
      if (a === null) return 1;
      if (b === null) return -1;
      return a.localeCompare(b);
    });
    return hosts.map((host) => ({ host, clicks: counts.get(host) ?? 0 }));
  }

  async deleteClickEventsBefore(cutoff: Date) {
    for (let index = this.clickEvents.length - 1; index >= 0; index--) {
      if (this.clickEvents[index].occurredAt < cutoff) {
        this.clickEvents.splice(index, 1);
      }
    }
  }
}

export class InMemoryCache implements Cache {
  private readonly entries = new Map<string, CachedLink>();

  async get(shortCode: string) {
    return this.entries.get(shortCode) ?? null;
  }

  async set(shortCode: string, link: CachedLink) {
    this.entries.set(shortCode, link);
  }

  async remove(shortCode: string) {
    this.entries.delete(shortCode);
  }
}
