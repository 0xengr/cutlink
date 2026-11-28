import { DuplicateError } from "../domain/errors";
import type { Cache, IdMaker, Link, LinkStore, NewLink } from "../domain/link";

export class InMemoryIdMaker implements IdMaker {
  private next = 1;

  async nextId() {
    return this.next++;
  }
}

export class InMemoryLinkStore implements LinkStore {
  private readonly links: Link[] = [];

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

  async incrementClickCount(shortCode: string) {
    const link = await this.findByShortCode(shortCode);
    if (!link) return null;
    link.clickCount++;
    return link.clickCount;
  }
}

export class InMemoryCache implements Cache {
  private readonly entries = new Map<string, string>();

  async get(shortCode: string) {
    return this.entries.get(shortCode) ?? null;
  }

  async set(shortCode: string, longUrl: string) {
    this.entries.set(shortCode, longUrl);
  }
}
